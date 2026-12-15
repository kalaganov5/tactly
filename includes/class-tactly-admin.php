<?php
/**
 * Admin: Settings → Tactly page, live preview, GTM file, plugin list links.
 *
 * @package Tactly
 */

defined( 'ABSPATH' ) || exit;

/**
 * Admin UI.
 */
class Tactly_Admin {

	const PAGE = 'tactly';

	/**
	 * Page hook suffix.
	 *
	 * @var string
	 */
	private static $hook = '';

	/**
	 * Register hooks.
	 */
	public static function init() {
		add_action( 'admin_menu', array( __CLASS__, 'menu' ) );
		add_action( 'admin_init', array( __CLASS__, 'register' ) );
		add_action( 'admin_init', array( __CLASS__, 'privacy_policy' ) );
		add_action( 'admin_enqueue_scripts', array( __CLASS__, 'assets' ) );
		add_action( 'wp_ajax_tactly_preview', array( __CLASS__, 'ajax_preview' ) );
		add_action( 'admin_post_tactly_gtm', array( __CLASS__, 'download_gtm' ) );
		add_filter( 'plugin_action_links_' . plugin_basename( TACTLY_FILE ), array( __CLASS__, 'action_links' ) );
		add_filter( 'plugin_row_meta', array( __CLASS__, 'row_meta' ), 10, 2 );
	}

	/**
	 * Settings → Tactly.
	 */
	public static function menu() {
		self::$hook = (string) add_options_page(
			__( 'Tactly', 'tactly' ),
			__( 'Tactly', 'tactly' ),
			'manage_options',
			self::PAGE,
			array( __CLASS__, 'render' )
		);
	}

	/**
	 * Suggested text for the site privacy policy (Settings → Privacy).
	 */
	public static function privacy_policy() {
		if ( ! function_exists( 'wp_add_privacy_policy_content' ) ) {
			return;
		}

		$paragraphs = array(
			__( 'This site shows a contact widget (Tactly Contact Button) with links to our messengers and social profiles.', 'tactly' ),
			__( 'The widget does not use cookies and does not collect personal data. To remember whether you folded or hid the widget, it stores a small technical record in your browser (localStorage and sessionStorage); it is never sent to our server.', 'tactly' ),
			__( 'When you click a messenger or social network button, you leave this site and the chosen service (for example Telegram, WhatsApp or Facebook) processes your data under its own privacy policy.', 'tactly' ),
			__( 'If this site uses web analytics, the widget reports anonymous interaction events (for example which channel was clicked) to the analytics tools described elsewhere in this policy. Account names, phone numbers and email addresses are never sent.', 'tactly' ),
		);

		$content = '<p><strong class="privacy-policy-tutorial">' . esc_html__( 'Suggested text:', 'tactly' ) . ' </strong>' . esc_html( array_shift( $paragraphs ) ) . '</p>';
		foreach ( $paragraphs as $paragraph ) {
			$content .= '<p>' . esc_html( $paragraph ) . '</p>';
		}

		wp_add_privacy_policy_content( 'Tactly Contact Button', wp_kses_post( $content ) );
	}

	/**
	 * Register the option with the Settings API.
	 */
	public static function register() {
		register_setting(
			'tactly',
			TACTLY_OPTION,
			array(
				'type'              => 'array',
				'sanitize_callback' => array( __CLASS__, 'sanitize' ),
				'default'           => Tactly_Settings::defaults(),
				'show_in_rest'      => false,
			)
		);
	}

	/**
	 * Settings API sanitize callback. WordPress may call it twice on the first
	 * save (add_option path), so errors are reported once per request.
	 *
	 * @param mixed $input Raw input.
	 * @return array
	 */
	public static function sanitize( $input ) {
		static $done = false;
		$report      = ! $done;
		$done        = true;
		return Tactly_Settings::sanitize( $input, $report );
	}

	/**
	 * "Settings" link in the plugin list.
	 *
	 * @param array $links Links.
	 * @return array
	 */
	public static function action_links( $links ) {
		array_unshift(
			$links,
			sprintf( '<a href="%s">%s</a>', esc_url( self::page_url() ), esc_html__( 'Settings', 'tactly' ) )
		);
		return $links;
	}

	/**
	 * "Plugin page" and "Developer site" links under the plugin description.
	 *
	 * @param array  $meta Row meta.
	 * @param string $file Plugin file.
	 * @return array
	 */
	public static function row_meta( $meta, $file ) {
		if ( plugin_basename( TACTLY_FILE ) === $file ) {
			$meta[] = sprintf( '<a href="%s" target="_blank" rel="noopener">%s</a>', esc_url( TACTLY_PAGE ), esc_html__( 'Plugin page', 'tactly' ) );
			$meta[] = sprintf( '<a href="https://kalaganov5.com/" target="_blank" rel="noopener">%s</a>', esc_html__( 'Developer site', 'tactly' ) );
		}
		return $meta;
	}

	/**
	 * Settings page URL.
	 *
	 * @return string
	 */
	public static function page_url() {
		return admin_url( 'options-general.php?page=' . self::PAGE );
	}

	/**
	 * Admin language code (two letters) for catalog names.
	 *
	 * @return string
	 */
	private static function admin_lang() {
		return strtolower( substr( determine_locale(), 0, 2 ) );
	}

	/**
	 * Enqueue admin assets on the plugin page.
	 *
	 * @param string $hook Current admin page hook.
	 */
	public static function assets( $hook ) {
		if ( $hook !== self::$hook ) {
			return;
		}

		wp_enqueue_style( 'tactly-admin', TACTLY_URL . 'assets/css/admin.css', array(), TACTLY_VERSION );
		wp_enqueue_script( 'tactly-admin', TACTLY_URL . 'assets/js/admin.js', array(), TACTLY_VERSION, true );

		$data = array(
			'ajax'   => admin_url( 'admin-ajax.php' ),
			'nonce'  => wp_create_nonce( 'tactly_preview' ),
			'option' => TACTLY_OPTION,
			'script' => TACTLY_URL . 'assets/js/tactly.js?ver=' . TACTLY_VERSION,
			'langs'  => Tactly_I18n::catalog(),
			'texts'  => Tactly_I18n::default_texts(),
			'l10n'   => array(
				'confirmReset'  => __( 'Reset all Tactly settings to defaults?', 'tactly' ),
				/* translators: %s: language name. */
				'confirmLang'   => __( 'Remove the language “%s” and its texts?', 'tactly' ),
				'primary'       => __( 'primary', 'tactly' ),
				'copied'        => __( 'Copied', 'tactly' ),
				/* translators: %s: contrast ratio, e.g. 3.2. */
				'contrast'      => __( 'White text on this color has a contrast of %s:1, below 4.5:1. Choose a darker color so the text stays readable.', 'tactly' ),
				'noChannels'    => __( 'Fill in at least one channel: without channels the widget is not shown.', 'tactly' ),
				'previewError'  => __( 'Preview could not be updated.', 'tactly' ),
				'previewSample' => __( 'Your website', 'tactly' ),
			),
		);

		wp_add_inline_script( 'tactly-admin', 'window.tactlyAdmin=' . wp_json_encode( $data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP ) . ';', 'before' );
	}

	/**
	 * AJAX: build the widget config from unsaved form values for the preview.
	 */
	public static function ajax_preview() {
		check_ajax_referer( 'tactly_preview' );
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_send_json_error( null, 403 );
		}

		// Sanitized below by Tactly_Settings::sanitize().
		$raw      = isset( $_POST[ TACTLY_OPTION ] ) ? wp_unslash( $_POST[ TACTLY_OPTION ] ) : array(); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized
		$settings = Tactly_Settings::sanitize( is_array( $raw ) ? $raw : array(), false );
		$mode     = ! empty( $_POST['quiet'] ) ? Tactly_Rules::QUIET : Tactly_Rules::NORMAL;

		wp_send_json_success( Tactly_Config::build( $settings, $mode, true ) );
	}

	/**
	 * Download the GTM container with the saved Metrica counter filled in.
	 */
	public static function download_gtm() {
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_die( esc_html__( 'Sorry, you are not allowed to do that.', 'tactly' ), 403 );
		}
		check_admin_referer( 'tactly_gtm' );

		$file = TACTLY_DIR . 'assets/gtm/gtm-container-tactly.json';
		$json = file_exists( $file ) ? file_get_contents( $file ) : ''; // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- Local file.
		$data = json_decode( (string) $json, true );
		if ( ! is_array( $data ) ) {
			wp_die( esc_html__( 'The GTM file is missing.', 'tactly' ) );
		}

		$settings = Tactly_Settings::get();
		if ( '' !== $settings['metrika_id'] && ! empty( $data['containerVersion']['variable'] ) ) {
			foreach ( $data['containerVersion']['variable'] as &$variable ) {
				if ( 'Tactly Metrika ID' === $variable['name'] ) {
					foreach ( $variable['parameter'] as &$param ) {
						if ( 'value' === $param['key'] ) {
							$param['value'] = $settings['metrika_id'];
						}
					}
					unset( $param );
				}
			}
			unset( $variable );
		}
		$data['exportTime'] = gmdate( 'Y-m-d H:i:s' );

		nocache_headers();
		header( 'Content-Type: application/json; charset=utf-8' );
		header( 'Content-Disposition: attachment; filename="gtm-container-tactly.json"' );
		echo wp_json_encode( $data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- JSON file download.
		exit;
	}

	// Rendering helpers.

	/**
	 * Field name.
	 *
	 * @param string $key Key path, e.g. "color" or "languages][ru][line1".
	 * @return string
	 */
	private static function name( $key ) {
		return TACTLY_OPTION . '[' . $key . ']';
	}

	/**
	 * Switch (checkbox).
	 *
	 * @param array  $s     Settings.
	 * @param string $key   Setting key.
	 * @param string $label Label.
	 * @param string $help  Optional help text.
	 */
	private static function toggle( $s, $key, $label, $help = '' ) {
		?>
		<label class="tactly-switch">
			<input type="checkbox" name="<?php echo esc_attr( self::name( $key ) ); ?>" value="1" <?php checked( ! empty( $s[ $key ] ) ); ?> />
			<span class="tactly-switch__track" aria-hidden="true"></span>
			<span class="tactly-switch__label"><?php echo esc_html( $label ); ?>
				<?php if ( $help ) : ?>
					<span class="tactly-help"><?php echo esc_html( $help ); ?></span>
				<?php endif; ?>
			</span>
		</label>
		<?php
	}

	/**
	 * Number input with a unit.
	 *
	 * @param array  $s    Settings.
	 * @param string $key  Setting key.
	 * @param string $unit Unit after the field.
	 */
	private static function number( $s, $key, $unit = '' ) {
		$range = Tactly_Settings::NUMBERS[ $key ];
		printf(
			'<input type="number" class="small-text" id="tactly-%1$s" name="%2$s" value="%3$s" min="%4$s" max="%5$s" step="%6$s" data-preview />',
			esc_attr( $key ),
			esc_attr( self::name( $key ) ),
			esc_attr( (string) $s[ $key ] ),
			esc_attr( (string) $range[0] ),
			esc_attr( (string) $range[1] ),
			esc_attr( (string) $range[3] )
		);
		if ( $unit ) {
			echo ' <span class="tactly-unit">' . esc_html( $unit ) . '</span>';
		}
	}

	/**
	 * Radio group.
	 *
	 * @param array  $s       Settings.
	 * @param string $key     Setting key.
	 * @param array  $options value => array( label, hint ).
	 */
	private static function radios( $s, $key, $options ) {
		echo '<div class="tactly-radios">';
		foreach ( $options as $value => $option ) {
			printf(
				'<label class="tactly-radio"><input type="radio" name="%1$s" value="%2$s" %3$s /> <span><strong>%4$s</strong>%5$s</span></label>',
				esc_attr( self::name( $key ) ),
				esc_attr( $value ),
				checked( $s[ $key ], $value, false ),
				esc_html( $option[0] ),
				! empty( $option[1] ) ? ' <span class="tactly-help">' . esc_html( $option[1] ) . '</span>' : ''
			);
		}
		echo '</div>';
	}

	/**
	 * One channel row.
	 *
	 * @param array $item Channel settings.
	 */
	private static function channel_row( $item ) {
		$record = Tactly_Channels::get( $item['type'] );
		if ( ! $record ) {
			return;
		}
		$icons  = Tactly_Channels::icons();
		$base   = 'channels][' . $item['id'];
		$icon   = 'custom' === $item['type'] && $item['icon'] ? $item['icon'] : $record['icon'];
		$kind   = 'chat' === $record['kind'] ? __( 'Chat', 'tactly' ) : __( 'Profile', 'tactly' );
		$custom = 'custom' === $item['type'];
		$name   = Tactly_I18n::translate( $record['name'], self::admin_lang() );
		$value  = $item['value'];
		$bad    = '' !== $value && ! Tactly_Channels::is_valid( $item['type'], $value );
		?>
		<li class="tactly-ch<?php echo $item['enabled'] ? '' : ' is-off'; ?>" data-type="<?php echo esc_attr( $item['type'] ); ?>" data-id="<?php echo esc_attr( $item['id'] ); ?>">
			<button type="button" class="tactly-ch__drag" draggable="true" title="<?php esc_attr_e( 'Drag to reorder or use the arrow keys', 'tactly' ); ?>" aria-label="<?php echo esc_attr( sprintf( /* translators: %s: channel name. */ __( 'Move %s: arrow up or down', 'tactly' ), $name ) ); ?>"><span aria-hidden="true">⋮⋮</span></button>
			<input type="hidden" name="<?php echo esc_attr( self::name( $base . '][id' ) ); ?>" value="<?php echo esc_attr( $item['id'] ); ?>" />
			<input type="hidden" name="<?php echo esc_attr( self::name( $base . '][type' ) ); ?>" value="<?php echo esc_attr( $item['type'] ); ?>" />
			<span class="tactly-ch__icon" style="background:<?php echo esc_attr( $record['bg'] ); ?>">
				<?php echo $icons[ isset( $icons[ $icon ] ) ? $icon : 'chat' ]; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Static SVG. ?>
			</span>
			<span class="tactly-ch__meta">
				<strong class="tactly-ch__name"><?php echo esc_html( $name ); ?></strong>
				<span class="tactly-ch__kind tactly-ch__kind--<?php echo esc_attr( $record['kind'] ); ?>"><?php echo esc_html( $kind ); ?></span>
			</span>
			<span class="tactly-ch__fields">
				<span class="tactly-ch__value">
					<?php if ( $record['prefix'] ) : ?>
						<span class="tactly-ch__prefix"><?php echo esc_html( $record['prefix'] ); ?></span>
					<?php endif; ?>
					<input type="text" class="tactly-ch__input<?php echo $bad ? ' is-invalid' : ''; ?>" name="<?php echo esc_attr( self::name( $base . '][value' ) ); ?>" value="<?php echo esc_attr( $value ); ?>" placeholder="<?php echo esc_attr( $record['input'] ); ?>" aria-label="<?php echo esc_attr( $name . ': ' . $record['input'] ); ?>" data-pattern="<?php echo esc_attr( $record['pattern'] ); ?>" spellcheck="false" autocomplete="off" data-preview />
				</span>
				<span class="tactly-ch__extra">
					<input type="text" class="tactly-ch__label" name="<?php echo esc_attr( self::name( $base . '][label' ) ); ?>" value="<?php echo esc_attr( $item['label'] ); ?>" placeholder="<?php echo esc_attr( $custom ? __( 'Name', 'tactly' ) : __( 'Button name (optional)', 'tactly' ) ); ?>" aria-label="<?php esc_attr_e( 'Button name', 'tactly' ); ?>" maxlength="40" data-preview />
					<?php if ( $custom ) : ?>
						<select name="<?php echo esc_attr( self::name( $base . '][icon' ) ); ?>" aria-label="<?php esc_attr_e( 'Icon', 'tactly' ); ?>" data-preview>
							<?php foreach ( Tactly_Channels::custom_icons() as $key ) : ?>
								<option value="<?php echo esc_attr( $key ); ?>" <?php selected( $icon, $key ); ?>><?php echo esc_html( ucfirst( $key ) ); ?></option>
							<?php endforeach; ?>
						</select>
					<?php endif; ?>
				</span>
				<span class="tactly-ch__error" role="alert"<?php echo $bad ? '' : ' hidden'; ?>>
					<?php
					/* translators: %s: expected input, e.g. "account name without @". */
					echo esc_html( sprintf( __( 'Check the value: expected %s.', 'tactly' ), $record['input'] ) );
					?>
				</span>
				<?php if ( ! empty( $record['hint'] ) ) : ?>
					<span class="tactly-ch__hint"><?php echo esc_html( $record['hint'] ); ?></span>
				<?php endif; ?>
			</span>
			<label class="tactly-switch tactly-switch--compact" title="<?php esc_attr_e( 'Enabled', 'tactly' ); ?>">
				<input type="checkbox" class="tactly-ch__on" name="<?php echo esc_attr( self::name( $base . '][enabled' ) ); ?>" value="1" <?php checked( $item['enabled'] ); ?> data-preview />
				<span class="tactly-switch__track" aria-hidden="true"></span>
				<span class="screen-reader-text"><?php esc_html_e( 'Enabled', 'tactly' ); ?></span>
			</label>
			<button type="button" class="tactly-ch__remove button-link" aria-label="<?php echo esc_attr( sprintf( /* translators: %s: channel name. */ __( 'Remove %s', 'tactly' ), $name ) ); ?>">
				<span class="dashicons dashicons-trash" aria-hidden="true"></span>
			</button>
		</li>
		<?php
	}

	/**
	 * Tab with texts of one language.
	 *
	 * @param string $code    Language code.
	 * @param array  $record  Language record.
	 * @param bool   $primary Whether it is the primary language.
	 */
	private static function language_panel( $code, $record, $primary ) {
		$labels = array(
			'line1'    => array( __( 'Pill, line 1', 'tactly' ), 30 ),
			'line2'    => array( __( 'Pill, line 2', 'tactly' ), 30 ),
			'title'    => array( __( 'Panel title', 'tactly' ), 120 ),
			'subtitle' => array( __( 'Panel subtitle', 'tactly' ), 120 ),
			'chat'     => array( __( 'Caption under a chat button', 'tactly' ), 120 ),
			'social'   => array( __( 'Title above profiles', 'tactly' ), 120 ),
		);
		$base   = 'languages][' . $code;
		?>
		<div class="tactly-lang" data-code="<?php echo esc_attr( $code ); ?>" role="tabpanel" id="tactly-lang-<?php echo esc_attr( $code ); ?>" <?php echo $primary ? '' : 'hidden'; ?>>
			<input type="hidden" class="tactly-lang__name" name="<?php echo esc_attr( self::name( $base . '][name' ) ); ?>" value="<?php echo esc_attr( $record['name'] ); ?>" />
			<div class="tactly-grid">
				<?php foreach ( $labels as $field => $meta ) : ?>
					<?php $id = 'tactly-' . $code . '-' . $field; ?>
					<p class="tactly-field">
						<label for="<?php echo esc_attr( $id ); ?>"><?php echo esc_html( $meta[0] ); ?></label>
						<span class="tactly-count-wrap">
							<input type="text" class="regular-text tactly-text" id="<?php echo esc_attr( $id ); ?>" name="<?php echo esc_attr( self::name( $base . '][' . $field ) ); ?>" value="<?php echo esc_attr( isset( $record[ $field ] ) ? $record[ $field ] : '' ); ?>" maxlength="<?php echo esc_attr( (string) $meta[1] ); ?>" data-field="<?php echo esc_attr( $field ); ?>" dir="auto" data-preview />
							<?php if ( 30 === $meta[1] ) : ?>
								<span class="tactly-count" aria-live="polite"></span>
							<?php endif; ?>
						</span>
					</p>
				<?php endforeach; ?>
			</div>
			<p class="tactly-lang__actions">
				<button type="button" class="button tactly-lang__primary"><?php esc_html_e( 'Make primary', 'tactly' ); ?></button>
				<button type="button" class="button-link tactly-lang__remove"><?php esc_html_e( 'Remove language', 'tactly' ); ?></button>
			</p>
		</div>
		<?php
	}

	// Page.

	/**
	 * Render the settings page.
	 */
	public static function render() {
		if ( ! current_user_can( 'manage_options' ) ) {
			return;
		}

		$s          = Tactly_Settings::get();
		$catalog    = Tactly_Channels::catalog();
		$lang       = self::admin_lang();
		$lang_names = Tactly_I18n::catalog();
		$has_value  = false;
		foreach ( $s['channels'] as $item ) {
			if ( $item['enabled'] && '' !== Tactly_Channels::build_url( $item['type'], $item['value'] ) ) {
				$has_value = true;
				break;
			}
		}
		$gtm_url = wp_nonce_url( admin_url( 'admin-post.php?action=tactly_gtm' ), 'tactly_gtm' );
		$goals   = array( 'tactly_lead', 'tactly_lead_ig_dm', 'tactly_lead_fb_msg', 'tactly_lead_tg', 'tactly_lead_wa', 'tactly_panel_open' );
		foreach ( $s['channels'] as $item ) {
			if ( isset( $catalog[ $item['type'] ] ) && 'chat' === $catalog[ $item['type'] ]['kind'] ) {
				$goals[] = 'tactly_lead_' . $item['type'];
			}
		}
		$goals = array_values( array_unique( $goals ) );
		?>
		<div class="wrap tactly-wrap">
			<form method="post" action="options.php" id="tactly-form" novalidate>
				<?php settings_fields( 'tactly' ); ?>

				<div class="tactly-head">
					<h1><?php esc_html_e( 'Tactly', 'tactly' ); ?> <span class="tactly-head__tagline"><?php esc_html_e( 'a contact button that does not get in the way', 'tactly' ); ?></span></h1>
					<div class="tactly-head__actions">
						<button type="submit" class="button" name="<?php echo esc_attr( self::name( '_reset' ) ); ?>" value="1" id="tactly-reset"><?php esc_html_e( 'Reset to defaults', 'tactly' ); ?></button>
						<?php submit_button( __( 'Save Changes', 'tactly' ), 'primary', 'submit', false ); ?>
					</div>
				</div>

				<?php if ( ! $has_value ) : ?>
					<div class="notice notice-warning inline"><p><?php esc_html_e( 'Fill in at least one channel: without channels the widget is not shown.', 'tactly' ); ?></p></div>
				<?php endif; ?>

				<div class="tactly-layout">
					<div class="tactly-main">

						<section class="tactly-card" id="tactly-basic">
							<h2><?php esc_html_e( '1. General', 'tactly' ); ?></h2>
							<?php
							self::toggle( $s, 'enabled', __( 'Widget is on', 'tactly' ) );
							self::toggle( $s, 'admin_only', __( 'Show to administrators only (test mode)', 'tactly' ), __( 'Visitors do not see the widget while you set it up.', 'tactly' ) );
							?>
						</section>

						<section class="tactly-card" id="tactly-channels">
							<h2><?php esc_html_e( '2. Channels', 'tactly' ); ?></h2>
							<p class="description"><?php esc_html_e( 'A chat channel opens a conversation with you: it is a button in the panel and rotates in the circle. A profile opens a page, profile or channel: profiles are a row of icons at the bottom of the panel. Drag ⋮⋮ to reorder.', 'tactly' ); ?></p>
							<ul class="tactly-chs" id="tactly-chs">
								<?php
								foreach ( $s['channels'] as $item ) {
									self::channel_row( $item );
								}
								?>
							</ul>
							<div class="tactly-add">
								<label for="tactly-add-channel" class="screen-reader-text"><?php esc_html_e( 'Add a channel', 'tactly' ); ?></label>
								<select id="tactly-add-channel">
									<option value=""><?php esc_html_e( '+ Add a channel', 'tactly' ); ?></option>
									<optgroup label="<?php esc_attr_e( 'Chat', 'tactly' ); ?>">
										<?php foreach ( $catalog as $key => $record ) : ?>
											<?php if ( 'chat' === $record['kind'] ) : ?>
												<option value="<?php echo esc_attr( $key ); ?>"><?php echo esc_html( Tactly_I18n::translate( $record['name'], $lang ) ); ?></option>
											<?php endif; ?>
										<?php endforeach; ?>
									</optgroup>
									<optgroup label="<?php esc_attr_e( 'Profile, page, channel', 'tactly' ); ?>">
										<?php foreach ( $catalog as $key => $record ) : ?>
											<?php if ( 'profile' === $record['kind'] ) : ?>
												<option value="<?php echo esc_attr( $key ); ?>"><?php echo esc_html( Tactly_I18n::translate( $record['name'], $lang ) ); ?></option>
											<?php endif; ?>
										<?php endforeach; ?>
									</optgroup>
								</select>
							</div>
						</section>

						<section class="tactly-card" id="tactly-languages">
							<h2><?php esc_html_e( '3. Languages and texts', 'tactly' ); ?></h2>
							<h3 class="tactly-sub"><?php esc_html_e( 'Which language to show', 'tactly' ); ?></h3>
							<?php
							self::radios(
								$s,
								'lang_mode',
								array(
									'visitor' => array( __( 'Visitor language', 'tactly' ), __( 'from the browser settings', 'tactly' ) ),
									'page'    => array( __( 'Page language', 'tactly' ), __( 'Polylang, WPML or <html lang>', 'tactly' ) ),
									'rotate'  => array( __( 'All languages in turn', 'tactly' ), __( 'the pill text changes smoothly', 'tactly' ) ),
									'fixed'   => array( __( 'Always the primary language', 'tactly' ), '' ),
								)
							);
							?>
							<p class="tactly-inline" data-show-if="lang_mode=rotate">
								<label for="tactly-lang_interval"><?php esc_html_e( 'Change language every', 'tactly' ); ?></label>
								<?php self::number( $s, 'lang_interval', __( 's, through all languages below', 'tactly' ) ); ?>
							</p>

							<input type="hidden" id="tactly-primary" name="<?php echo esc_attr( self::name( 'primary_lang' ) ); ?>" value="<?php echo esc_attr( $s['primary_lang'] ); ?>" data-preview />
							<div class="tactly-tabs" role="tablist" aria-label="<?php esc_attr_e( 'Languages', 'tactly' ); ?>" id="tactly-tabs">
								<?php foreach ( $s['languages'] as $code => $record ) : ?>
									<button type="button" role="tab" class="tactly-tab<?php echo $code === $s['primary_lang'] ? ' is-active' : ''; ?>" data-code="<?php echo esc_attr( $code ); ?>" aria-controls="tactly-lang-<?php echo esc_attr( $code ); ?>" aria-selected="<?php echo $code === $s['primary_lang'] ? 'true' : 'false'; ?>">
										<code><?php echo esc_html( $code ); ?></code> <?php echo esc_html( $record['name'] ); ?>
										<em class="tactly-tab__primary"<?php echo $code === $s['primary_lang'] ? '' : ' hidden'; ?>><?php esc_html_e( 'primary', 'tactly' ); ?></em>
									</button>
								<?php endforeach; ?>
								<span class="tactly-add-lang">
									<label for="tactly-add-lang" class="screen-reader-text"><?php esc_html_e( 'Add a language', 'tactly' ); ?></label>
									<select id="tactly-add-lang">
										<option value=""><?php esc_html_e( '+ Add a language', 'tactly' ); ?></option>
										<?php foreach ( $lang_names as $code => $name ) : ?>
											<option value="<?php echo esc_attr( $code ); ?>"<?php echo isset( $s['languages'][ $code ] ) ? ' disabled' : ''; ?>><?php echo esc_html( $code . ' · ' . $name ); ?></option>
										<?php endforeach; ?>
									</select>
								</span>
							</div>
							<div id="tactly-langs">
								<?php
								foreach ( $s['languages'] as $code => $record ) {
									self::language_panel( $code, $record, $code === $s['primary_lang'] );
								}
								?>
							</div>
							<p class="description"><?php esc_html_e( 'An empty field takes the text of the primary language. The primary language is shown when the visitor language is not in the list.', 'tactly' ); ?></p>
						</section>

						<section class="tactly-card" id="tactly-look">
							<h2><?php esc_html_e( '4. Look and behaviour', 'tactly' ); ?></h2>
							<div class="tactly-rows">
								<div class="tactly-row">
									<label for="tactly-color"><?php esc_html_e( 'Widget color', 'tactly' ); ?></label>
									<div>
										<span class="tactly-color">
											<input type="color" id="tactly-color-picker" value="<?php echo esc_attr( $s['color'] ); ?>" aria-label="<?php esc_attr_e( 'Widget color', 'tactly' ); ?>" />
											<input type="text" class="code" id="tactly-color" name="<?php echo esc_attr( self::name( 'color' ) ); ?>" value="<?php echo esc_attr( $s['color'] ); ?>" maxlength="7" pattern="#[0-9A-Fa-f]{6}" data-preview />
										</span>
										<p class="tactly-warn" id="tactly-contrast" role="status" hidden></p>
									</div>
								</div>
								<div class="tactly-row">
									<span><?php esc_html_e( 'Font', 'tactly' ); ?></span>
									<div><?php self::toggle( $s, 'site_font', __( 'Use the site font', 'tactly' ), __( 'Only the font family is taken from the site, sizes stay the same.', 'tactly' ) ); ?></div>
								</div>
								<div class="tactly-row">
									<span><?php esc_html_e( 'Corner of the screen', 'tactly' ); ?></span>
									<div>
										<?php
										self::radios(
											$s,
											'side',
											array(
												'right' => array( __( 'Bottom right', 'tactly' ), '' ),
												'left'  => array( __( 'Bottom left', 'tactly' ), '' ),
											)
										);
										?>
									</div>
								</div>
								<div class="tactly-row">
									<span><?php esc_html_e( 'Offset bottom / side, desktop', 'tactly' ); ?></span>
									<div class="tactly-pair">
										<?php self::number( $s, 'offset_desktop_bottom' ); ?> / <?php self::number( $s, 'offset_desktop_right', 'px' ); ?>
									</div>
								</div>
								<div class="tactly-row">
									<span><?php esc_html_e( 'Offset bottom / side, phone', 'tactly' ); ?></span>
									<div class="tactly-pair">
										<?php self::number( $s, 'offset_mobile_bottom' ); ?> / <?php self::number( $s, 'offset_mobile_right', 'px' ); ?>
									</div>
								</div>
								<div class="tactly-row">
									<label for="tactly-delay"><?php esc_html_e( 'Show after page load in', 'tactly' ); ?></label>
									<div><?php self::number( $s, 'delay', __( 's', 'tactly' ) ); ?></div>
								</div>
								<div class="tactly-row">
									<label for="tactly-icon_interval"><?php esc_html_e( 'Change icons every', 'tactly' ); ?></label>
									<div><?php self::number( $s, 'icon_interval', __( 's', 'tactly' ) ); ?></div>
								</div>
								<div class="tactly-row">
									<label for="tactly-collapse_after"><?php esc_html_e( 'Fold into the circle after', 'tactly' ); ?></label>
									<div><?php self::number( $s, 'collapse_after', __( 's, 0 = never', 'tactly' ) ); ?></div>
								</div>
								<div class="tactly-row">
									<span><?php esc_html_e( 'Pulse', 'tactly' ); ?></span>
									<div><?php self::toggle( $s, 'pulse', __( 'Pulsing ring around the circle', 'tactly' ) ); ?></div>
								</div>
							</div>
						</section>

						<section class="tactly-card" id="tactly-where">
							<h2><?php esc_html_e( '5. Hiding and where to show', 'tactly' ); ?></h2>
							<?php self::toggle( $s, 'hide_controls', __( '“Hide widget” link and the grip', 'tactly' ), __( 'Visitors can move the widget to the edge or hide it for a while.', 'tactly' ) ); ?>
							<fieldset class="tactly-checks" data-show-if="hide_controls">
								<legend><?php esc_html_e( 'Menu items', 'tactly' ); ?></legend>
								<?php
								self::toggle( $s, 'hide_menu_tab', __( 'Move to the edge', 'tactly' ) );
								self::toggle( $s, 'hide_menu_1h', __( 'Hide for 1 hour', 'tactly' ) );
								self::toggle( $s, 'hide_menu_1d', __( 'Hide until tomorrow', 'tactly' ) );
								?>
							</fieldset>
							<div class="tactly-inline" data-show-if="hide_controls">
								<span><?php esc_html_e( 'Remember the edge tab', 'tactly' ); ?></span>
								<label><input type="radio" name="<?php echo esc_attr( self::name( 'remember_tab' ) ); ?>" value="session" <?php checked( $s['remember_tab'], 'session' ); ?> /> <?php esc_html_e( 'until the browser session ends', 'tactly' ); ?></label>
								<label><input type="radio" name="<?php echo esc_attr( self::name( 'remember_tab' ) ); ?>" value="days" <?php checked( $s['remember_tab'], 'days' ); ?> /> <?php esc_html_e( 'for', 'tactly' ); ?></label>
								<?php self::number( $s, 'remember_tab_days', __( 'days', 'tactly' ) ); ?>
							</div>

							<div class="tactly-masks">
								<p class="tactly-field">
									<label for="tactly-exclude"><?php esc_html_e( 'Do not show on pages', 'tactly' ); ?></label>
									<textarea id="tactly-exclude" class="code" rows="3" name="<?php echo esc_attr( self::name( 'exclude_paths' ) ); ?>" placeholder="/checkout/*"><?php echo esc_textarea( $s['exclude_paths'] ); ?></textarea>
								</p>
								<p class="tactly-field">
									<label for="tactly-include"><?php esc_html_e( 'Show only on pages', 'tactly' ); ?></label>
									<textarea id="tactly-include" class="code" rows="3" name="<?php echo esc_attr( self::name( 'include_paths' ) ); ?>" placeholder="<?php esc_attr_e( 'empty = everywhere', 'tactly' ); ?>"><?php echo esc_textarea( $s['include_paths'] ); ?></textarea>
								</p>
								<p class="tactly-field">
									<label for="tactly-quiet"><?php esc_html_e( 'Quiet mode on pages', 'tactly' ); ?></label>
									<textarea id="tactly-quiet" class="code" rows="3" name="<?php echo esc_attr( self::name( 'quiet_paths' ) ); ?>" placeholder="/course/*"><?php echo esc_textarea( $s['quiet_paths'] ); ?></textarea>
								</p>
							</div>
							<p class="description"><?php esc_html_e( 'One mask per line, starting with /. * means any characters: /course/* matches /course/lesson-3 and /course/a/b. To hide the widget on a single page, tick the box in the editor of that page.', 'tactly' ); ?></p>
							<?php
							self::toggle( $s, 'show_desktop', __( 'Show on desktop', 'tactly' ) );
							self::toggle( $s, 'show_mobile', __( 'Show on phones', 'tactly' ), __( 'Phone = screen up to 767 px wide.', 'tactly' ) );
							?>
						</section>

						<section class="tactly-card" id="tactly-analytics">
							<h2><?php esc_html_e( '6. Analytics and Google Tag Manager', 'tactly' ); ?></h2>
							<h3 class="tactly-sub"><?php esc_html_e( 'Where to send events', 'tactly' ); ?></h3>
							<?php
							self::radios(
								$s,
								'analytics_target',
								array(
									'datalayer' => array( __( 'dataLayer only (Google Tag Manager)', 'tactly' ), '' ),
									'both'      => array( __( 'dataLayer and directly to Yandex Metrica', 'tactly' ), '' ),
									'metrika'   => array( __( 'Yandex Metrica only (site without GTM)', 'tactly' ), '' ),
								)
							);
							?>
							<p class="tactly-warn" data-show-if="analytics_target=both"><?php esc_html_e( 'If Metrica tags are already set up in GTM, do not turn on direct sending: goals will be counted twice.', 'tactly' ); ?></p>
							<p class="tactly-inline">
								<label for="tactly-metrika"><?php esc_html_e( 'Yandex Metrica counter number', 'tactly' ); ?></label>
								<input type="text" inputmode="numeric" class="regular-text code" id="tactly-metrika" name="<?php echo esc_attr( self::name( 'metrika_id' ) ); ?>" value="<?php echo esc_attr( $s['metrika_id'] ); ?>" pattern="[0-9]*" maxlength="12" />
								<span class="tactly-help"><?php esc_html_e( 'needed only for direct sending; the Metrica counter itself must be on the site', 'tactly' ); ?></span>
							</p>
							<?php
							self::toggle( $s, 'ga4_gtag', __( 'Also send events to Google Analytics 4 with gtag()', 'tactly' ), __( 'For sites where GA4 is installed without GTM, for example with Site Kit. Chat clicks also send tactly_lead: mark it as a key event in GA4. Do not turn on if GA4 tags for Tactly are set up in GTM: events will be counted twice.', 'tactly' ) );
							// Kept only for sites that already use it: event names of an older widget.
							if ( ! empty( $s['legacy_events'] ) ) {
								self::toggle( $s, 'legacy_events', __( 'Duplicate old iec_* events', 'tactly' ), __( 'For GTM containers with triggers of the old widget: iec_show, iec_click, iec_error_setting.', 'tactly' ) );
							}
							self::toggle( $s, 'debug', __( 'Debug mode (events in the browser console)', 'tactly' ), __( 'Also available on any page with ?tactly_debug=1.', 'tactly' ) );
							?>
							<div class="tactly-events">
								<p><strong><?php esc_html_e( 'Events in dataLayer', 'tactly' ); ?></strong><br />
									<code>tactly_click</code> (channel, channel_type, place) · <code>tactly_panel_open</code> (from) · <code>tactly_view</code> · <code>tactly_fan_open</code> · <code>tactly_collapse</code> (how) · <code>tactly_hide</code> (period) · <code>tactly_restore</code> · <code>tactly_lang</code> · <code>tactly_error</code> (reason)</p>
								<p><strong><?php esc_html_e( 'Goals for Metrica and the GA4 key event', 'tactly' ); ?></strong><br />
									<code id="tactly-goals"><?php echo esc_html( implode( "\n", $goals ) ); ?></code></p>
								<p class="tactly-buttons">
									<a class="button button-secondary" href="<?php echo esc_url( $gtm_url ); ?>"><span class="dashicons dashicons-download" aria-hidden="true"></span> <?php esc_html_e( 'Download the GTM import file', 'tactly' ); ?></a>
									<button type="button" class="button" id="tactly-copy-goals" data-target="tactly-goals"><?php esc_html_e( 'Copy the goal list', 'tactly' ); ?></button>
								</p>
								<p class="description"><?php esc_html_e( 'Import: GTM → Admin → Import container → Merge. After import set the GA4 measurement ID and the Metrica counter number in the two constant variables.', 'tactly' ); ?></p>
							</div>
						</section>

						<p class="submit">
							<?php submit_button( __( 'Save Changes', 'tactly' ), 'primary', 'submit-bottom', false ); ?>
						</p>
					</div>

					<aside class="tactly-side">
						<div class="tactly-card tactly-preview" id="tactly-preview">
							<div class="tactly-preview__bar">
								<h2><?php esc_html_e( 'Preview', 'tactly' ); ?></h2>
								<div class="tactly-seg" role="group" aria-label="<?php esc_attr_e( 'Device', 'tactly' ); ?>">
									<button type="button" class="is-active" data-device="desktop" aria-pressed="true"><?php esc_html_e( 'Desktop', 'tactly' ); ?></button>
									<button type="button" data-device="mobile" aria-pressed="false"><?php esc_html_e( 'Phone', 'tactly' ); ?></button>
								</div>
							</div>
							<div class="tactly-preview__langs" id="tactly-preview-langs" role="group" aria-label="<?php esc_attr_e( 'Preview language', 'tactly' ); ?>"></div>
							<div class="tactly-preview__frame" id="tactly-frame-wrap">
								<iframe id="tactly-frame" title="<?php esc_attr_e( 'Widget preview', 'tactly' ); ?>" tabindex="-1"></iframe>
							</div>
							<label class="tactly-preview__quiet"><input type="checkbox" id="tactly-preview-quiet" /> <?php esc_html_e( 'Quiet mode', 'tactly' ); ?></label>
							<p class="description"><?php esc_html_e( 'Changes right away as you edit; reaches the site after “Save Changes”.', 'tactly' ); ?></p>
						</div>

						<div class="tactly-card tactly-about">
							<h2><?php esc_html_e( 'About the plugin', 'tactly' ); ?></h2>
							<p class="tactly-about__name"><strong>Tactly <?php echo esc_html( TACTLY_VERSION ); ?></strong><br /><?php esc_html_e( 'Contact, with tact', 'tactly' ); ?></p>
							<p>
								<?php
								printf(
									/* translators: %s: developer name with link. */
									esc_html__( 'Developer: %s, WordPress webmaster for small businesses.', 'tactly' ),
									'<a href="https://kalaganov5.com/" target="_blank" rel="noopener">' . esc_html__( 'Vladimir Kalaganov', 'tactly' ) . '</a>'
								);
								?>
							</p>
							<p class="tactly-buttons">
								<a class="button" href="<?php echo esc_url( TACTLY_PAGE ); ?>" target="_blank" rel="noopener"><?php esc_html_e( 'Plugin page', 'tactly' ); ?></a>
								<a class="button" href="https://kalaganov5.com/" target="_blank" rel="noopener">kalaganov5.com</a>
								<a class="button" href="https://t.me/kalaganov5" target="_blank" rel="noopener"><?php esc_html_e( 'Message on Telegram', 'tactly' ); ?></a>
							</p>
							<p class="description"><?php esc_html_e( 'Need a change, another site or help with the setup? Write to me.', 'tactly' ); ?></p>
						</div>
					</aside>
				</div>

				<p class="tactly-footer">
					<?php
					printf(
						/* translators: 1: version, 2: developer site link. */
						esc_html__( 'Tactly %1$s · Development: %2$s', 'tactly' ),
						esc_html( TACTLY_VERSION ),
						'<a href="https://kalaganov5.com/" target="_blank" rel="noopener">kalaganov5.com</a>'
					);
					?>
				</p>
			</form>

			<template id="tactly-lang-tpl">
				<?php self::language_panel( '__CODE__', array( 'name' => '__NAME__' ), false ); ?>
			</template>
			<?php foreach ( array_keys( $catalog ) as $type ) : ?>
				<template id="tactly-ch-tpl-<?php echo esc_attr( $type ); ?>">
					<?php
					self::channel_row(
						array(
							'id'      => '__ID__',
							'type'    => $type,
							'value'   => '',
							'label'   => '',
							'icon'    => '',
							'enabled' => true,
						)
					);
					?>
				</template>
			<?php endforeach; ?>
		</div>
		<?php
	}
}
