<?php
/**
 * Updates from GitHub releases.
 *
 * The plugin header has "Update URI: https://github.com/kalaganov5/tactly", so
 * WordPress asks this class (filter update_plugins_github.com) instead of
 * WordPress.org. The latest release is found through the github.com redirect,
 * not the rate-limited API, and its readme.txt gives the details popup.
 *
 * Turn it off with add_filter( 'tactly_github_updates', '__return_false' ).
 *
 * @package Tactly
 */

defined( 'ABSPATH' ) || exit;

/**
 * GitHub release updater.
 */
class Tactly_Updater {

	const REPO      = 'kalaganov5/tactly';
	const SLUG      = 'tactly';
	const ASSET     = 'tactly.zip';
	const TRANSIENT = 'tactly_release';
	const TTL       = 12 * HOUR_IN_SECONDS;
	const RETRY     = HOUR_IN_SECONDS;
	const AUTO_FLAG = 'tactly_auto_update_default';

	/**
	 * Register hooks.
	 */
	public static function init() {
		/**
		 * Filters whether Tactly looks for updates in its GitHub releases.
		 *
		 * @param bool $enabled Default true.
		 */
		if ( ! apply_filters( 'tactly_github_updates', true ) ) {
			return;
		}

		add_filter( 'update_plugins_github.com', array( __CLASS__, 'check' ), 10, 3 );
		add_filter( 'plugins_api', array( __CLASS__, 'details' ), 20, 3 );
		add_filter( 'upgrader_source_selection', array( __CLASS__, 'keep_folder' ), 10, 4 );
		add_action( 'upgrader_process_complete', array( __CLASS__, 'flush' ) );
		add_action( 'load-update-core.php', array( __CLASS__, 'maybe_flush' ) );
		add_action( 'admin_init', array( __CLASS__, 'auto_update_default' ) );
	}

	/**
	 * Turn on WordPress auto-updates for Tactly once.
	 *
	 * Only the first time: the plugin is added to the core list of
	 * auto-updated plugins and a flag is stored. The toggle in the Plugins
	 * list keeps working, and a site that turns auto-updates off stays off.
	 */
	public static function auto_update_default() {
		if ( get_site_option( self::AUTO_FLAG ) ) {
			return;
		}

		/**
		 * Filters whether Tactly turns on its own auto-updates once.
		 *
		 * @param bool $enabled Default true.
		 */
		if ( apply_filters( 'tactly_auto_update_default', true ) ) {
			$list = (array) get_site_option( 'auto_update_plugins', array() );
			$file = self::basename();
			if ( ! in_array( $file, $list, true ) ) {
				$list[] = $file;
				update_site_option( 'auto_update_plugins', array_values( array_unique( $list ) ) );
			}
		}

		update_site_option( self::AUTO_FLAG, 1 );
	}

	/**
	 * Plugin basename, e.g. tactly/tactly.php.
	 *
	 * @return string
	 */
	private static function basename() {
		return plugin_basename( TACTLY_FILE );
	}

	/**
	 * Update data for WordPress (filter update_plugins_github.com).
	 *
	 * Returned for every check, newer or not: WordPress then shows the
	 * "View details" link and the auto-update toggle for the plugin.
	 *
	 * @param array|false $update      Update data from an earlier filter.
	 * @param array       $plugin_data Plugin headers.
	 * @param string      $plugin_file Plugin basename.
	 * @return array|false
	 */
	public static function check( $update, $plugin_data, $plugin_file ) {
		if ( self::basename() !== $plugin_file || ! empty( $update ) ) {
			return $update;
		}

		$release = self::release();
		if ( ! $release ) {
			return $update;
		}

		$images = self::images( $release['tag'] );

		return array(
			'id'           => 'https://github.com/' . self::REPO,
			'slug'         => self::SLUG,
			'plugin'       => $plugin_file,
			'version'      => $release['version'],
			'new_version'  => $release['version'],
			'url'          => 'https://github.com/' . self::REPO,
			'package'      => $release['package'],
			'requires'     => $release['requires'],
			'tested'       => $release['tested'],
			'requires_php' => $release['requires_php'],
			'icons'        => $images['icons'],
			'banners'      => $images['banners'],
		);
	}

	/**
	 * The "View details" popup (filter plugins_api).
	 *
	 * @param false|object|array $result Earlier result.
	 * @param string             $action API action.
	 * @param object             $args   Request arguments.
	 * @return false|object|array
	 */
	public static function details( $result, $action, $args ) {
		if ( 'plugin_information' !== $action || ! isset( $args->slug ) || self::SLUG !== $args->slug ) {
			return $result;
		}

		$release = self::release();
		if ( ! $release ) {
			return $result;
		}

		$images = self::images( $release['tag'] );

		return (object) array(
			'name'          => 'Tactly Contact Button',
			'slug'          => self::SLUG,
			'version'       => $release['version'],
			'author'        => '<a href="https://kalaganov5.com/">Vladimir Kalaganov</a>',
			'homepage'      => 'https://github.com/' . self::REPO,
			'requires'      => $release['requires'],
			'tested'        => $release['tested'],
			'requires_php'  => $release['requires_php'],
			'download_link' => $release['package'],
			'sections'      => $release['sections'],
			'banners'       => $images['banners'],
			'icons'         => $images['icons'],
			'external'      => true,
		);
	}

	/**
	 * Keep the installed folder name when the zip unpacks into another one.
	 *
	 * The release zip contains "tactly/". A site that installed the plugin
	 * into another folder (for example tactly-main) would otherwise get a
	 * second copy and lose the active plugin.
	 *
	 * @param string|WP_Error $source        Unpacked folder.
	 * @param string          $remote_source Parent folder of $source.
	 * @param WP_Upgrader     $upgrader      Upgrader.
	 * @param array           $hook_extra    Extra arguments.
	 * @return string|WP_Error
	 */
	public static function keep_folder( $source, $remote_source, $upgrader, $hook_extra = array() ) {
		global $wp_filesystem;

		if ( is_wp_error( $source ) || empty( $hook_extra['plugin'] ) || self::basename() !== $hook_extra['plugin'] ) {
			return $source;
		}

		$wanted = trailingslashit( $remote_source ) . dirname( $hook_extra['plugin'] ) . '/';
		if ( untrailingslashit( $source ) === untrailingslashit( $wanted ) ) {
			return $source;
		}
		if ( $wp_filesystem && $wp_filesystem->move( untrailingslashit( $source ), untrailingslashit( $wanted ), true ) ) {
			return $wanted;
		}

		return new WP_Error( 'tactly_folder', __( 'Could not rename the update folder.', 'tactly' ) );
	}

	/**
	 * Forget the cached release.
	 */
	public static function flush() {
		delete_site_transient( self::TRANSIENT );
	}

	/**
	 * "Check again" on Dashboard → Updates also checks GitHub again.
	 */
	public static function maybe_flush() {
		// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- Read-only flag of the core "Check again" link; only clears a cache.
		if ( isset( $_GET['force-check'] ) && current_user_can( 'update_plugins' ) ) {
			self::flush();
		}
	}

	/**
	 * The latest release, cached.
	 *
	 * @return array|null Keys: tag, version, package, requires, tested, requires_php, sections.
	 */
	public static function release() {
		$cached = get_site_transient( self::TRANSIENT );
		if ( is_array( $cached ) ) {
			return empty( $cached['version'] ) ? null : $cached;
		}

		$release = self::fetch();
		set_site_transient( self::TRANSIENT, $release ? $release : array( 'failed' => time() ), $release ? self::TTL : self::RETRY );

		return $release;
	}

	/**
	 * Ask GitHub for the latest release.
	 *
	 * @return array|null
	 */
	private static function fetch() {
		$args = array(
			'timeout'     => 10,
			'redirection' => 0,
			// A neutral agent: the default one would send the site address to GitHub.
			'user-agent'  => 'Tactly/' . TACTLY_VERSION,
		);

		// https://github.com/{repo}/releases/latest redirects to .../releases/tag/{tag}.
		$head     = wp_safe_remote_head( 'https://github.com/' . self::REPO . '/releases/latest', $args );
		$location = is_wp_error( $head ) ? '' : (string) wp_remote_retrieve_header( $head, 'location' );
		if ( ! preg_match( '#/releases/tag/([^/?\#]+)$#', $location, $m ) ) {
			return null;
		}
		$tag     = rawurldecode( $m[1] );
		$version = ltrim( $tag, 'vV' );
		if ( ! preg_match( '/^\d+(\.\d+)*([-.+][0-9A-Za-z.-]+)?$/', $version ) ) {
			return null;
		}

		$args['redirection'] = 3;
		$readme              = wp_safe_remote_get( 'https://raw.githubusercontent.com/' . self::REPO . '/' . rawurlencode( $tag ) . '/readme.txt', $args );
		$text                = ( ! is_wp_error( $readme ) && 200 === wp_remote_retrieve_response_code( $readme ) ) ? wp_remote_retrieve_body( $readme ) : '';
		$parsed              = self::parse_readme( $text );

		return array(
			'tag'          => $tag,
			'version'      => $version,
			'package'      => 'https://github.com/' . self::REPO . '/releases/download/' . rawurlencode( $tag ) . '/' . self::ASSET,
			'requires'     => $parsed['headers']['requires at least'] ?? '',
			'tested'       => $parsed['headers']['tested up to'] ?? '',
			'requires_php' => $parsed['headers']['requires php'] ?? '',
			'sections'     => $parsed['sections'],
		);
	}

	/**
	 * Icons and banners from the repository at a tag.
	 *
	 * @param string $tag Release tag.
	 * @return array{icons:array,banners:array}
	 */
	private static function images( $tag ) {
		$base = 'https://raw.githubusercontent.com/' . self::REPO . '/' . rawurlencode( $tag ) . '/.wordpress-org/';

		return array(
			'icons'   => array(
				'1x'  => $base . 'icon-128x128.png',
				'2x'  => $base . 'icon-256x256.png',
				'svg' => $base . 'icon.svg',
			),
			'banners' => array(
				'low'  => $base . 'banner-772x250.png',
				'high' => $base . 'banner-1544x500.png',
			),
		);
	}

	/**
	 * Headers and sections of a WordPress readme.txt.
	 *
	 * @param string $text Readme text.
	 * @return array{headers:array,sections:array}
	 */
	public static function parse_readme( $text ) {
		$text     = str_replace( array( "\r\n", "\r" ), "\n", (string) $text );
		$headers  = array();
		$sections = array();
		$current  = null;
		$wanted   = array(
			'description'                => 'description',
			'installation'               => 'installation',
			'frequently asked questions' => 'faq',
			'changelog'                  => 'changelog',
		);

		foreach ( explode( "\n", $text ) as $line ) {
			if ( preg_match( '/^==\s*(.+?)\s*==\s*$/', $line, $m ) && ! preg_match( '/^===/', $line ) ) {
				$name    = strtolower( $m[1] );
				$current = isset( $wanted[ $name ] ) ? $wanted[ $name ] : '';
				if ( $current ) {
					$sections[ $current ] = '';
				}
				continue;
			}
			if ( null === $current ) {
				if ( preg_match( '/^([A-Za-z ]+):\s*(.+)$/', $line, $m ) ) {
					$headers[ strtolower( trim( $m[1] ) ) ] = trim( $m[2] );
				}
				continue;
			}
			if ( $current ) {
				$sections[ $current ] .= $line . "\n";
			}
		}

		return array(
			'headers'  => $headers,
			'sections' => array_map( array( __CLASS__, 'to_html' ), $sections ),
		);
	}

	/**
	 * Readme markup to simple HTML: = headings =, lists, `code`, paragraphs.
	 *
	 * @param string $text Section text.
	 * @return string
	 */
	private static function to_html( $text ) {
		$html   = '';
		$list   = '';
		$para   = array();
		$flush  = static function () use ( &$html, &$list, &$para ) {
			if ( $para ) {
				$html .= '<p>' . implode( ' ', $para ) . "</p>\n";
				$para  = array();
			}
			if ( $list ) {
				$html .= '</' . $list . ">\n";
				$list  = '';
			}
		};
		$inline = static function ( $s ) {
			$s = esc_html( trim( $s ) );
			$s = preg_replace( '/`([^`]+)`/', '<code>$1</code>', $s );
			return make_clickable( $s );
		};

		foreach ( explode( "\n", $text ) as $line ) {
			if ( '' === trim( $line ) ) {
				$flush();
				continue;
			}
			if ( preg_match( '/^=\s*(.+?)\s*=\s*$/', $line, $m ) ) {
				$flush();
				$html .= '<h4>' . $inline( $m[1] ) . "</h4>\n";
				continue;
			}
			if ( preg_match( '/^\s*(\*|\d+\.)\s+(.+)$/', $line, $m ) ) {
				$type = '*' === $m[1] ? 'ul' : 'ol';
				if ( $para || $list !== $type ) {
					$flush();
					$list  = $type;
					$html .= '<' . $type . ">\n";
				}
				$html .= '<li>' . $inline( $m[2] ) . "</li>\n";
				continue;
			}
			if ( $list ) {
				$flush();
			}
			$para[] = $inline( $line );
		}
		$flush();

		return wp_kses_post( $html );
	}
}
