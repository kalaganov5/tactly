<?php
/**
 * Display rules: decided on the server so hidden pages load no script at all.
 *
 * @package Tactly
 */

defined( 'ABSPATH' ) || exit;

/**
 * Where to show the widget.
 */
class Tactly_Rules {

	const HIDE   = 'hide';
	const NORMAL = 'normal';
	const QUIET  = 'quiet';

	/**
	 * Decide the display mode for the current request.
	 *
	 * Order: enabled / admin-only → per-post checkbox → exclude masks →
	 * include masks → `tactly_show` filter → quiet masks.
	 *
	 * @param array $settings Settings.
	 * @return string One of the class constants.
	 */
	public static function mode( array $settings ) {
		if ( empty( $settings['enabled'] ) ) {
			return self::HIDE;
		}
		if ( ! empty( $settings['admin_only'] ) && ! current_user_can( 'manage_options' ) ) {
			return self::HIDE;
		}
		if ( empty( $settings['show_mobile'] ) && empty( $settings['show_desktop'] ) ) {
			return self::HIDE;
		}

		$post = is_singular() ? get_queried_object() : null;
		$post = $post instanceof WP_Post ? $post : null;
		$show = true;

		if ( $post && get_post_meta( $post->ID, TACTLY_META_HIDE, true ) ) {
			$show = false;
		}

		$paths = self::current_paths();

		if ( $show && self::matches_any( $paths, $settings['exclude_paths'] ) ) {
			$show = false;
		}
		if ( $show && '' !== trim( (string) $settings['include_paths'] ) && ! self::matches_any( $paths, $settings['include_paths'] ) ) {
			$show = false;
		}

		/**
		 * Filters whether the widget is shown on the current page.
		 *
		 * @param bool         $show Whether to show the widget.
		 * @param WP_Post|null $post Current post on singular pages, otherwise null.
		 */
		$show = (bool) apply_filters( 'tactly_show', $show, $post );

		if ( ! $show ) {
			return self::HIDE;
		}

		return self::matches_any( $paths, $settings['quiet_paths'] ) ? self::QUIET : self::NORMAL;
	}

	/**
	 * Path of the current request without domain and query, plus the same path
	 * relative to the home URL (for sites installed in a subdirectory).
	 *
	 * @return string[]
	 */
	public static function current_paths() {
		$uri  = isset( $_SERVER['REQUEST_URI'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REQUEST_URI'] ) ) : '/';
		$path = (string) wp_parse_url( $uri, PHP_URL_PATH );
		$path = '' === $path ? '/' : rawurldecode( $path );

		$paths = array( $path );

		$home = (string) wp_parse_url( home_url( '/' ), PHP_URL_PATH );
		$home = rtrim( $home, '/' );
		if ( '' !== $home && 0 === strpos( $path, $home . '/' ) ) {
			$paths[] = substr( $path, strlen( $home ) );
		}

		return array_unique( $paths );
	}

	/**
	 * Whether any path matches any mask from a newline separated list.
	 *
	 * @param string[] $paths Paths.
	 * @param string   $masks Masks, one per line.
	 * @return bool
	 */
	public static function matches_any( array $paths, $masks ) {
		foreach ( preg_split( '/\R/', (string) $masks ) as $mask ) {
			$mask = trim( $mask );
			if ( '' === $mask ) {
				continue;
			}
			foreach ( $paths as $path ) {
				if ( self::match( $path, $mask ) ) {
					return true;
				}
			}
		}
		return false;
	}

	/**
	 * Match a path against a mask. "*" means any characters, including "/".
	 * A trailing slash is ignored on both sides.
	 *
	 * @param string $path Path, e.g. /course/lesson-3/.
	 * @param string $mask Mask, e.g. /course/*.
	 * @return bool
	 */
	public static function match( $path, $mask ) {
		$path = self::trim_slash( $path );
		$mask = self::trim_slash( $mask );

		$regex = '#^' . str_replace( '\*', '.*', preg_quote( $mask, '#' ) ) . '$#iu';
		return (bool) preg_match( $regex, $path );
	}

	/**
	 * Remove a trailing slash, keep the root.
	 *
	 * @param string $path Path.
	 * @return string
	 */
	private static function trim_slash( $path ) {
		$path = '/' . ltrim( (string) $path, '/' );
		return '/' === $path ? $path : rtrim( $path, '/' );
	}
}
