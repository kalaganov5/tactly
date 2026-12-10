<?php
/**
 * Front end: enqueue the widget where the rules allow it.
 *
 * @package Tactly
 */

defined( 'ABSPATH' ) || exit;

/**
 * Front-end loader.
 */
class Tactly_Frontend {

	/**
	 * Register hooks.
	 */
	public static function init() {
		add_action( 'wp_enqueue_scripts', array( __CLASS__, 'enqueue' ) );
	}

	/**
	 * Enqueue the widget script with its config.
	 */
	public static function enqueue() {
		if ( is_admin() || is_feed() || is_embed() || wp_doing_ajax() ) {
			return;
		}

		$settings = Tactly_Settings::get();
		$mode     = Tactly_Rules::mode( $settings );

		if ( Tactly_Rules::HIDE === $mode ) {
			return;
		}

		$config = Tactly_Config::build( $settings, $mode );

		wp_enqueue_script(
			'tactly',
			TACTLY_URL . 'assets/js/tactly.js',
			array(),
			TACTLY_VERSION,
			array(
				'in_footer' => true,
				'strategy'  => 'defer',
			)
		);

		wp_add_inline_script(
			'tactly',
			'window.tactlyConfig=' . wp_json_encode( $config, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP ) . ';',
			'before'
		);
	}
}
