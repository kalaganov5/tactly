<?php
/**
 * Settings: defaults, reading and sanitizing. All settings live in one option.
 *
 * @package Tactly
 */

defined( 'ABSPATH' ) || exit;

/**
 * Plugin settings.
 */
class Tactly_Settings {

	/**
	 * Numeric settings: key => array( min, max, default, step ).
	 */
	const NUMBERS = array(
		'lang_interval'         => array( 5, 15, 10, 1 ),
		'offset_desktop_bottom' => array( 0, 300, 40, 1 ),
		'offset_desktop_right'  => array( 0, 300, 24, 1 ),
		'offset_mobile_bottom'  => array( 0, 300, 36, 1 ),
		'offset_mobile_right'   => array( 0, 300, 16, 1 ),
		'delay'                 => array( 0, 120, 0, 1 ),
		'icon_interval'         => array( 1, 6, 2.5, 0.5 ),
		'collapse_after'        => array( 0, 600, 30, 1 ),
		'remember_tab_days'     => array( 1, 365, 7, 1 ),
	);

	/**
	 * Boolean settings with defaults.
	 */
	const BOOLEANS = array(
		'enabled'       => true,
		'admin_only'    => false,
		'pulse'         => true,
		'hide_controls' => true,
		'hide_menu_tab' => true,
		'hide_menu_1h'  => true,
		'hide_menu_1d'  => true,
		'show_mobile'   => true,
		'show_desktop'  => true,
		'ga4_gtag'      => false,
		'legacy_events' => false,
		'debug'         => false,
		'site_font'     => false,
	);

	/**
	 * Allowed values of choice settings; the first one is the default.
	 */
	const CHOICES = array(
		'lang_mode'        => array( 'visitor', 'page', 'rotate', 'fixed' ),
		'remember_tab'     => array( 'session', 'days' ),
		'analytics_target' => array( 'datalayer', 'both', 'metrika' ),
		'side'             => array( 'right', 'left' ),
	);

	const DEFAULT_COLOR = '#0F6476';

	/**
	 * Request cache.
	 *
	 * @var array|null
	 */
	private static $cache = null;

	/**
	 * Default settings.
	 *
	 * @return array
	 */
	public static function defaults() {
		$langs    = Tactly_I18n::starting_languages();
		$settings = array(
			'channels'      => array(
				array(
					'id'      => 'c1',
					'type'    => 'ig_dm',
					'value'   => '',
					'label'   => '',
					'icon'    => '',
					'enabled' => true,
				),
				array(
					'id'      => 'c2',
					'type'    => 'fb_msg',
					'value'   => '',
					'label'   => '',
					'icon'    => '',
					'enabled' => true,
				),
				array(
					'id'      => 'c3',
					'type'    => 'tg',
					'value'   => '',
					'label'   => '',
					'icon'    => '',
					'enabled' => true,
				),
				array(
					'id'      => 'c4',
					'type'    => 'ig_profile',
					'value'   => '',
					'label'   => '',
					'icon'    => '',
					'enabled' => true,
				),
			),
			'languages'     => array_combine( $langs, array_map( array( 'Tactly_I18n', 'blank_language' ), $langs ) ),
			'primary_lang'  => $langs[0],
			'color'         => self::DEFAULT_COLOR,
			'exclude_paths' => '',
			'include_paths' => '',
			'quiet_paths'   => '',
			'metrika_id'    => '',
		);

		foreach ( self::BOOLEANS as $key => $default ) {
			$settings[ $key ] = $default;
		}
		foreach ( self::NUMBERS as $key => $range ) {
			$settings[ $key ] = $range[2];
		}
		foreach ( self::CHOICES as $key => $choices ) {
			$settings[ $key ] = $choices[0];
		}

		return $settings;
	}

	/**
	 * Saved settings merged over defaults.
	 *
	 * @return array
	 */
	public static function get() {
		if ( null === self::$cache ) {
			$saved = get_option( TACTLY_OPTION, array() );
			$saved = is_array( $saved ) ? $saved : array();

			$settings = array_merge( self::defaults(), $saved );
			if ( empty( $settings['languages'] ) || ! is_array( $settings['languages'] ) ) {
				$settings['languages'] = self::defaults()['languages'];
			}
			if ( ! isset( $settings['languages'][ $settings['primary_lang'] ] ) ) {
				$settings['primary_lang'] = (string) key( $settings['languages'] );
			}
			if ( ! is_array( $settings['channels'] ) ) {
				$settings['channels'] = array();
			}

			self::$cache = $settings;
		}

		return self::$cache;
	}

	/**
	 * Drop the request cache (after saving).
	 */
	public static function flush() {
		self::$cache = null;
	}

	/**
	 * Sanitize the whole settings array coming from the settings form.
	 *
	 * @param mixed $input        Raw input.
	 * @param bool  $report_errors Whether to add settings errors for invalid values.
	 * @return array
	 */
	public static function sanitize( $input, $report_errors = true ) {
		$defaults = self::defaults();

		if ( ! is_array( $input ) ) {
			return $defaults;
		}

		if ( ! empty( $input['_reset'] ) ) {
			if ( $report_errors ) {
				add_settings_error( TACTLY_OPTION, 'tactly_reset', __( 'Settings were reset to defaults.', 'tactly' ), 'updated' );
			}
			return $defaults;
		}

		$out = array();

		foreach ( self::BOOLEANS as $key => $default ) {
			$out[ $key ] = ! empty( $input[ $key ] );
		}

		foreach ( self::NUMBERS as $key => $range ) {
			$out[ $key ] = self::clamp( isset( $input[ $key ] ) ? $input[ $key ] : $range[2], $range );
		}

		foreach ( self::CHOICES as $key => $choices ) {
			$value       = isset( $input[ $key ] ) ? sanitize_key( $input[ $key ] ) : $choices[0];
			$out[ $key ] = in_array( $value, $choices, true ) ? $value : $choices[0];
		}

		$color        = isset( $input['color'] ) ? sanitize_hex_color( $input['color'] ) : '';
		$out['color'] = $color ? strtoupper( $color ) : self::DEFAULT_COLOR;

		foreach ( array( 'exclude_paths', 'include_paths', 'quiet_paths' ) as $key ) {
			$out[ $key ] = self::sanitize_masks( isset( $input[ $key ] ) ? $input[ $key ] : '' );
		}

		$out['metrika_id'] = isset( $input['metrika_id'] ) ? preg_replace( '/\D+/', '', (string) $input['metrika_id'] ) : '';
		$out['metrika_id'] = substr( $out['metrika_id'], 0, 12 );

		$out['channels'] = self::sanitize_channels( isset( $input['channels'] ) ? $input['channels'] : array(), $report_errors );

		list( $out['languages'], $out['primary_lang'] ) = self::sanitize_languages(
			isset( $input['languages'] ) ? $input['languages'] : array(),
			isset( $input['primary_lang'] ) ? $input['primary_lang'] : ''
		);

		if ( $report_errors && 'datalayer' !== $out['analytics_target'] && '' === $out['metrika_id'] ) {
			add_settings_error( TACTLY_OPTION, 'tactly_metrika', __( 'Direct sending to Yandex Metrica is on, but the counter number is empty: goals will not be sent.', 'tactly' ), 'warning' );
		}

		self::flush();

		return $out;
	}

	/**
	 * Clamp a number into a range and snap it to the step.
	 *
	 * @param mixed $value Raw value.
	 * @param array $range array( min, max, default, step ).
	 * @return int|float
	 */
	public static function clamp( $value, $range ) {
		list( $min, $max, $default, $step ) = $range;

		if ( ! is_numeric( str_replace( ',', '.', (string) $value ) ) ) {
			return $default;
		}
		$value = (float) str_replace( ',', '.', (string) $value );
		$value = max( $min, min( $max, $value ) );
		$value = round( $value / $step ) * $step;

		return ( floor( $step ) === (float) $step ) ? absint( $value ) : (float) $value;
	}

	/**
	 * Sanitize a list of URL masks: one per line, each starting with "/".
	 *
	 * @param string $raw Raw textarea value.
	 * @return string
	 */
	public static function sanitize_masks( $raw ) {
		$lines = preg_split( '/\R/', (string) $raw );
		$out   = array();

		foreach ( $lines as $line ) {
			$line = trim( sanitize_text_field( $line ) );
			if ( '' === $line ) {
				continue;
			}
			// A full URL pasted: keep the path.
			if ( preg_match( '#^https?://#i', $line ) ) {
				$path = wp_parse_url( $line, PHP_URL_PATH );
				$line = $path ? $path : '/';
			}
			$line = preg_replace( '/\s+/', '', $line );
			if ( '/' !== substr( $line, 0, 1 ) ) {
				$line = '/' . $line;
			}
			$out[] = $line;
		}

		return implode( "\n", array_unique( $out ) );
	}

	/**
	 * Sanitize channels. Order of the input is kept.
	 *
	 * @param mixed $raw           Raw channels.
	 * @param bool  $report_errors Whether to add settings errors.
	 * @return array
	 */
	public static function sanitize_channels( $raw, $report_errors = true ) {
		if ( ! is_array( $raw ) ) {
			return array();
		}

		$out = array();
		$ids = array();
		$n   = 0;

		foreach ( $raw as $item ) {
			if ( ! is_array( $item ) || empty( $item['type'] ) ) {
				continue;
			}
			$type   = sanitize_key( $item['type'] );
			$record = Tactly_Channels::get( $type );
			if ( ! $record ) {
				continue;
			}

			++$n;
			$id = isset( $item['id'] ) ? sanitize_key( $item['id'] ) : '';
			if ( '' === $id || isset( $ids[ $id ] ) ) {
				$id = 'c' . substr( md5( uniqid( (string) $n, true ) ), 0, 8 );
			}
			$ids[ $id ] = true;

			$value = Tactly_Channels::normalize_value( $type, isset( $item['value'] ) ? $item['value'] : '' );
			$label = isset( $item['label'] ) ? mb_substr( sanitize_text_field( $item['label'] ), 0, 40 ) : '';
			$icon  = isset( $item['icon'] ) ? sanitize_key( $item['icon'] ) : '';
			if ( ! in_array( $icon, Tactly_Channels::custom_icons(), true ) ) {
				$icon = '';
			}

			if ( $report_errors && '' !== $value && ! Tactly_Channels::is_valid( $type, $value ) ) {
				add_settings_error(
					TACTLY_OPTION,
					'tactly_channel_' . $id,
					sprintf(
						/* translators: 1: channel name, 2: value, 3: expected input. */
						__( '%1$s: “%2$s” does not look right, expected %3$s. The channel is saved, please check it.', 'tactly' ),
						$record['name'],
						$value,
						$record['input']
					),
					'warning'
				);
			}

			$out[] = array(
				'id'      => $id,
				'type'    => $type,
				'value'   => $value,
				'label'   => $label,
				'icon'    => $icon,
				'enabled' => ! empty( $item['enabled'] ),
			);
		}

		return $out;
	}

	/**
	 * Sanitize languages and the primary language.
	 *
	 * @param mixed  $raw     Raw languages keyed by code.
	 * @param string $primary Raw primary code.
	 * @return array array( languages, primary code ).
	 */
	public static function sanitize_languages( $raw, $primary ) {
		$out = array();

		if ( is_array( $raw ) ) {
			foreach ( $raw as $code => $item ) {
				$code = strtolower( preg_replace( '/[^a-zA-Z]/', '', (string) $code ) );
				if ( strlen( $code ) < 2 || strlen( $code ) > 3 || isset( $out[ $code ] ) || ! is_array( $item ) ) {
					continue;
				}
				$record = array(
					'name' => isset( $item['name'] ) ? mb_substr( sanitize_text_field( $item['name'] ), 0, 40 ) : '',
				);
				if ( '' === $record['name'] ) {
					$record['name'] = Tactly_I18n::blank_language( $code )['name'];
				}
				foreach ( Tactly_I18n::FIELDS as $field ) {
					$max              = in_array( $field, array( 'line1', 'line2' ), true ) ? 30 : 120;
					$record[ $field ] = isset( $item[ $field ] ) ? mb_substr( sanitize_text_field( $item[ $field ] ), 0, $max ) : '';
				}
				$out[ $code ] = $record;
			}
		}

		if ( ! $out ) {
			$out = self::defaults()['languages'];
		}

		$primary = strtolower( preg_replace( '/[^a-zA-Z]/', '', (string) $primary ) );
		if ( ! isset( $out[ $primary ] ) ) {
			$primary = (string) key( $out );
		}

		return array( $out, $primary );
	}
}
