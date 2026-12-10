<?php
/**
 * Languages of the widget: catalog, default texts and service strings.
 *
 * Widget texts (pill, panel) are typed by the admin per language.
 * Service strings (hide menu, Close, screen reader labels, channel names)
 * come from the plugin .po/.mo files in the widget language, which may
 * differ from the site locale, so they are read from the .mo file directly.
 *
 * @package Tactly
 */

defined( 'ABSPATH' ) || exit;

/**
 * Widget languages.
 */
class Tactly_I18n {

	/**
	 * Text fields of a language.
	 */
	const FIELDS = array( 'line1', 'line2', 'title', 'subtitle', 'chat', 'social' );

	/**
	 * Loaded MO files by language code.
	 *
	 * @var array<string,MO|false>
	 */
	private static $mo = array();

	/**
	 * Option that caches translated service strings.
	 */
	const CACHE_OPTION = 'tactly_l10n';

	/**
	 * Translated strings by language code, null until read.
	 *
	 * @var array<string,array<string,string>>|null
	 */
	private static $strings = null;

	/**
	 * New strings were translated in this request.
	 *
	 * @var bool
	 */
	private static $dirty = false;

	/**
	 * Languages the admin can add: ISO 639-1 code => endonym.
	 *
	 * @return array<string,string>
	 */
	public static function catalog() {
		$catalog = array(
			'ru' => 'Русский',
			'de' => 'Deutsch',
			'en' => 'English',
			'uk' => 'Українська',
			'pl' => 'Polski',
			'fr' => 'Français',
			'es' => 'Español',
			'it' => 'Italiano',
			'pt' => 'Português',
			'nl' => 'Nederlands',
			'tr' => 'Türkçe',
			'kk' => 'Қазақша',
			'be' => 'Беларуская',
			'uz' => 'Oʻzbekcha',
			'az' => 'Azərbaycanca',
			'hy' => 'Հայերեն',
			'ka' => 'ქართული',
			'cs' => 'Čeština',
			'sk' => 'Slovenčina',
			'sl' => 'Slovenščina',
			'hr' => 'Hrvatski',
			'sr' => 'Српски',
			'bg' => 'Български',
			'ro' => 'Română',
			'hu' => 'Magyar',
			'el' => 'Ελληνικά',
			'fi' => 'Suomi',
			'sv' => 'Svenska',
			'da' => 'Dansk',
			'no' => 'Norsk',
			'et' => 'Eesti',
			'lv' => 'Latviešu',
			'lt' => 'Lietuvių',
			'he' => 'עברית',
			'ar' => 'العربية',
			'zh' => '中文',
			'ja' => '日本語',
			'ko' => '한국어',
		);

		/**
		 * Filters the language catalog offered in the admin.
		 *
		 * @param array $catalog ISO 639-1 code => endonym.
		 */
		return (array) apply_filters( 'tactly_language_catalog', $catalog );
	}

	/**
	 * Default texts for languages that have them.
	 *
	 * @return array<string,array<string,string>>
	 */
	public static function default_texts() {
		return array(
			'ru' => array(
				'line1'    => 'Остались вопросы?',
				'line2'    => 'Служба поддержки на связи!',
				'title'    => 'Напишите нам',
				'subtitle' => 'Выберите мессенджер, откроется переписка с нами',
				'chat'     => 'Откроется переписка',
				'social'   => 'Мы в соцсетях',
			),
			'de' => array(
				'line1'    => 'Noch Fragen?',
				'line2'    => 'Unser Support ist erreichbar.',
				'title'    => 'Schreiben Sie uns',
				'subtitle' => 'Wählen Sie einen Messenger, der Chat mit uns öffnet sich direkt',
				'chat'     => 'Chat öffnet sich direkt',
				'social'   => 'Wir in sozialen Netzwerken',
			),
			'en' => array(
				'line1'    => 'Any questions?',
				'line2'    => 'Our support team is here!',
				'title'    => 'Write to us',
				'subtitle' => 'Choose a messenger to open a chat with us',
				'chat'     => 'Opens the chat',
				'social'   => 'Follow us',
			),
		);
	}

	/**
	 * Starting widget language: the site language if the plugin has default
	 * texts for it, English otherwise.
	 *
	 * @return string ISO 639-1 code.
	 */
	public static function site_language() {
		$code = strtolower( substr( (string) get_locale(), 0, 2 ) );
		return isset( self::default_texts()[ $code ] ) ? $code : 'en';
	}

	/**
	 * A language record with defaults (or empty fields).
	 *
	 * @param string $code ISO 639-1 code.
	 * @return array
	 */
	public static function blank_language( $code ) {
		$catalog  = self::catalog();
		$defaults = self::default_texts();
		$record   = array( 'name' => isset( $catalog[ $code ] ) ? $catalog[ $code ] : strtoupper( $code ) );

		foreach ( self::FIELDS as $field ) {
			$record[ $field ] = isset( $defaults[ $code ][ $field ] ) ? $defaults[ $code ][ $field ] : '';
		}

		return $record;
	}

	/**
	 * Service strings in English (msgids of the plugin .po files).
	 *
	 * @return array<string,string>
	 */
	public static function ui_source() {
		return array(
			'hide_link' => 'Hide widget',
			'menu_tab'  => 'Move to the edge',
			'menu_1h'   => 'Hide for 1 hour',
			'menu_1d'   => 'Hide until tomorrow',
			'close'     => 'Close',
			'open'      => 'Open contact panel',
			'expand'    => 'Open widget',
			'grip'      => 'Drag right to collapse',
			'contact'   => 'Contact us',
			'new_tab'   => 'opens in a new tab',
		);
	}

	/**
	 * Service strings translated into a widget language.
	 *
	 * @param string $code ISO 639-1 code.
	 * @return array<string,string>
	 */
	public static function ui_strings( $code ) {
		$out = array();
		foreach ( self::ui_source() as $key => $msgid ) {
			$out[ $key ] = self::translate( $msgid, $code );
		}

		/**
		 * Filters service strings of the widget for a language.
		 *
		 * @param array  $out  Key => translated string.
		 * @param string $code Language code.
		 */
		return (array) apply_filters( 'tactly_ui_strings', $out, $code );
	}

	/**
	 * Translate an English string into a widget language using the plugin .mo files.
	 *
	 * Lookup order: wp-content/languages/plugins/tactly-{locale}.mo,
	 * then the bundled languages/tactly-{locale}.mo. English or a missing file
	 * returns the English source.
	 *
	 * @param string $msgid English string.
	 * @param string $code  ISO 639-1 code.
	 * @return string
	 */
	public static function translate( $msgid, $code ) {
		$code = strtolower( preg_replace( '/[^a-zA-Z]/', '', (string) $code ) );
		if ( '' === $code || 'en' === $code ) {
			return $msgid;
		}

		self::load_cache();
		if ( isset( self::$strings[ $code ][ $msgid ] ) ) {
			return self::$strings[ $code ][ $msgid ];
		}

		$mo          = self::mo_for( $code );
		$translation = $mo ? $mo->translate( $msgid ) : $msgid;

		self::$strings[ $code ][ $msgid ] = $translation;
		if ( ! self::$dirty ) {
			self::$dirty = true;
			add_action( 'shutdown', array( __CLASS__, 'save_cache' ) );
		}

		return $translation;
	}

	/**
	 * Read the translation cache once per request.
	 *
	 * Parsing .mo files on every page view is the most expensive part of the
	 * widget config, so translated service strings are kept in a small
	 * autoloaded option, versioned by the plugin version.
	 */
	private static function load_cache() {
		if ( null !== self::$strings ) {
			return;
		}
		$cache         = get_option( self::CACHE_OPTION );
		self::$strings = ( is_array( $cache ) && isset( $cache['v'], $cache['s'] ) && TACTLY_VERSION === $cache['v'] && is_array( $cache['s'] ) )
			? $cache['s']
			: array();
	}

	/**
	 * Store new translations at the end of the request.
	 */
	public static function save_cache() {
		if ( ! self::$dirty || ! is_array( self::$strings ) ) {
			return;
		}
		self::$dirty = false;
		update_option(
			self::CACHE_OPTION,
			array(
				'v' => TACTLY_VERSION,
				's' => self::$strings,
			),
			true
		);
	}

	/**
	 * Drop the translation cache (language packs updated, settings saved).
	 */
	public static function flush_cache() {
		self::$strings = null;
		self::$dirty   = false;
		self::$mo      = array();
		delete_option( self::CACHE_OPTION );
	}

	/**
	 * Find and load the .mo file for a language code.
	 *
	 * @param string $code ISO 639-1 code.
	 * @return MO|false
	 */
	private static function mo_for( $code ) {
		$code = strtolower( preg_replace( '/[^a-zA-Z]/', '', (string) $code ) );
		if ( '' === $code || 'en' === $code ) {
			return false;
		}
		if ( array_key_exists( $code, self::$mo ) ) {
			return self::$mo[ $code ];
		}

		self::$mo[ $code ] = false;

		$dirs = array( WP_LANG_DIR . '/plugins', TACTLY_DIR . 'languages' );
		foreach ( $dirs as $dir ) {
			$files = array_merge(
				(array) glob( $dir . '/tactly-' . $code . '.mo' ),
				(array) glob( $dir . '/tactly-' . $code . '_*.mo' )
			);
			$files = array_filter( $files );
			if ( ! $files ) {
				continue;
			}
			// Prefer the "main" locale, e.g. de_DE over de_AT.
			$main = $dir . '/tactly-' . $code . '_' . strtoupper( $code ) . '.mo';
			$file = in_array( $main, $files, true ) ? $main : reset( $files );

			if ( ! class_exists( 'MO' ) ) {
				require_once ABSPATH . WPINC . '/pomo/mo.php';
			}
			$mo = new MO();
			if ( $mo->import_from_file( $file ) ) {
				self::$mo[ $code ] = $mo;
				break;
			}
		}

		return self::$mo[ $code ];
	}

	/**
	 * Current page language from Polylang or WPML, or an empty string.
	 *
	 * @return string
	 */
	public static function page_language() {
		$lang = '';

		if ( function_exists( 'pll_current_language' ) ) {
			$lang = (string) pll_current_language( 'slug' );
		}

		if ( '' === $lang && has_filter( 'wpml_current_language' ) ) {
			$lang = (string) apply_filters( 'wpml_current_language', null ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WPML hook.
		}

		return strtolower( substr( $lang, 0, 2 ) );
	}
}
