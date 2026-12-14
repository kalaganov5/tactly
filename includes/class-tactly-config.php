<?php
/**
 * Builds the JSON config the front-end widget reads.
 *
 * @package Tactly
 */

defined( 'ABSPATH' ) || exit;

/**
 * Front-end config.
 */
class Tactly_Config {

	/**
	 * Build the widget config.
	 *
	 * @param array  $settings Sanitized settings.
	 * @param string $mode     normal or quiet.
	 * @param bool   $preview  Admin preview (no storage, no analytics).
	 * @return array
	 */
	public static function build( array $settings, $mode = Tactly_Rules::NORMAL, $preview = false ) {
		$languages = self::languages( $settings );
		$codes     = wp_list_pluck( $languages, 'code' );
		$channels  = array();
		$icons     = Tactly_Channels::icons();
		$used      = array( 'chat' => true );

		foreach ( $settings['channels'] as $item ) {
			if ( empty( $item['enabled'] ) ) {
				continue;
			}
			$record = Tactly_Channels::get( $item['type'] );
			$href   = Tactly_Channels::build_url( $item['type'], $item['value'] );
			if ( ! $record || '' === $href ) {
				continue;
			}

			$icon = $record['icon'];
			if ( 'custom' === $item['type'] && '' !== $item['icon'] ) {
				$icon = $item['icon'];
			}
			$used[ $icon ] = true;

			$names = array();
			foreach ( $codes as $code ) {
				$names[ $code ] = '' !== $item['label'] ? $item['label'] : Tactly_I18n::translate( $record['name'], $code );
			}

			$channels[] = array(
				'key'    => $item['type'],
				'kind'   => $record['kind'],
				'href'   => $href,
				'bg'     => $record['bg'],
				'ring'   => isset( $record['ring'] ) ? $record['ring'] : $settings['color'],
				'icon'   => $icon,
				'names'  => $names,
				'legacy' => isset( $record['legacy'] ) ? $record['legacy'] : '',
			);
		}

		$config = array(
			'v'             => TACTLY_VERSION,
			'mode'          => Tactly_Rules::QUIET === $mode ? 'quiet' : 'normal',
			'preview'       => (bool) $preview,
			'color'         => $settings['color'],
			'siteFont'      => (bool) $settings['site_font'],
			'side'          => $settings['side'],
			'pos'           => array(
				'db' => (int) $settings['offset_desktop_bottom'],
				'dr' => (int) $settings['offset_desktop_right'],
				'mb' => (int) $settings['offset_mobile_bottom'],
				'mr' => (int) $settings['offset_mobile_right'],
			),
			'delay'         => $preview ? 0 : (int) $settings['delay'],
			'iconInterval'  => (float) $settings['icon_interval'],
			'collapseAfter' => (int) $settings['collapse_after'],
			'pulse'         => (bool) $settings['pulse'],
			'hide'          => array(
				'controls' => (bool) $settings['hide_controls'],
				'tab'      => (bool) $settings['hide_menu_tab'],
				'h1'       => (bool) $settings['hide_menu_1h'],
				'd1'       => (bool) $settings['hide_menu_1d'],
				'remember' => $settings['remember_tab'],
				'days'     => (int) $settings['remember_tab_days'],
			),
			'show'          => array(
				'mobile'  => $preview ? true : (bool) $settings['show_mobile'],
				'desktop' => $preview ? true : (bool) $settings['show_desktop'],
			),
			'langMode'      => $settings['lang_mode'],
			'langInterval'  => (int) $settings['lang_interval'],
			'primary'       => $settings['primary_lang'],
			'pageLang'      => $preview ? '' : Tactly_I18n::page_language(),
			'langs'         => $languages,
			'channels'      => $channels,
			'icons'         => array_intersect_key( $icons, $used ),
			'analytics'     => array(
				'target'  => $settings['analytics_target'],
				'metrika' => $settings['metrika_id'],
				'gtag'    => (bool) $settings['ga4_gtag'],
				'legacy'  => (bool) $settings['legacy_events'],
				'debug'   => (bool) $settings['debug'],
			),
		);

		/**
		 * Filters the front-end config of the widget.
		 *
		 * @param array  $config   Config.
		 * @param array  $settings Settings.
		 * @param string $mode     normal or quiet.
		 */
		return (array) apply_filters( 'tactly_config', $config, $settings, $mode );
	}

	/**
	 * Languages in order, with service strings for each language.
	 *
	 * Texts are shown as saved. An empty field of another language takes the
	 * primary language text; an empty field of the primary language stays
	 * empty and is not replaced with a ready text.
	 *
	 * @param array $settings Settings.
	 * @return array
	 */
	public static function languages( array $settings ) {
		$primary_code = $settings['primary_lang'];
		$primary      = isset( $settings['languages'][ $primary_code ] ) ? $settings['languages'][ $primary_code ] : array();
		$out          = array();

		foreach ( $settings['languages'] as $code => $record ) {
			$texts = array();
			foreach ( Tactly_I18n::FIELDS as $field ) {
				$value = isset( $record[ $field ] ) ? trim( (string) $record[ $field ] ) : '';
				if ( '' === $value ) {
					$value = isset( $primary[ $field ] ) ? trim( (string) $primary[ $field ] ) : '';
				}
				$texts[ $field ] = $value;
			}

			$out[] = array(
				'code' => (string) $code,
				't'    => $texts,
				'ui'   => Tactly_I18n::ui_strings( (string) $code ),
			);
		}

		return $out;
	}
}
