<?php
/**
 * Plugin Name:       Tactly Contact Button
 * Plugin URI:        https://kalaganov5.com/tactly/
 * Description:       A tactful contact button: visitors open a chat with you in Instagram Direct, Messenger, Telegram, WhatsApp and more in one click, and the widget stays out of their way.
 * Version:           1.4.2
 * Requires at least: 6.0
 * Requires PHP:      7.4
 * Author:            Vladimir Kalaganov
 * Author URI:        https://kalaganov5.com/
 * License:           MIT
 * License URI:       https://opensource.org/licenses/MIT
 * Text Domain:       tactly
 * Domain Path:       /languages
 * Update URI:        https://github.com/kalaganov5/tactly
 *
 * @package Tactly
 */

defined( 'ABSPATH' ) || exit;

define( 'TACTLY_VERSION', '1.4.2' );
define( 'TACTLY_FILE', __FILE__ );
define( 'TACTLY_DIR', plugin_dir_path( __FILE__ ) );
define( 'TACTLY_URL', plugin_dir_url( __FILE__ ) );
define( 'TACTLY_OPTION', 'tactly_settings' );
define( 'TACTLY_META_HIDE', '_tactly_hide' );
define( 'TACTLY_PAGE', 'https://kalaganov5.com/tactly/' );

require_once TACTLY_DIR . 'includes/class-tactly-channels.php';
require_once TACTLY_DIR . 'includes/class-tactly-i18n.php';
require_once TACTLY_DIR . 'includes/class-tactly-settings.php';
require_once TACTLY_DIR . 'includes/class-tactly-rules.php';
require_once TACTLY_DIR . 'includes/class-tactly-config.php';
require_once TACTLY_DIR . 'includes/class-tactly-frontend.php';
require_once TACTLY_DIR . 'includes/class-tactly-meta.php';
require_once TACTLY_DIR . 'includes/class-tactly-updater.php';

if ( is_admin() ) {
	require_once TACTLY_DIR . 'includes/class-tactly-admin.php';
}

/**
 * Activation: store defaults once, never overwrite existing settings.
 */
function tactly_activate() {
	if ( false === get_option( TACTLY_OPTION, false ) ) {
		add_option( TACTLY_OPTION, Tactly_Settings::defaults() );
	}
}
register_activation_hook( __FILE__, 'tactly_activate' );

/**
 * Boot the plugin.
 */
function tactly_boot() {
	// Bundled translations for sites that install the plugin from GitHub.
	load_plugin_textdomain( 'tactly', false, dirname( plugin_basename( TACTLY_FILE ) ) . '/languages' ); // phpcs:ignore PluginCheck.CodeAnalysis.DiscouragedFunctions.load_plugin_textdomainFound

	Tactly_Frontend::init();
	Tactly_Meta::init();
	Tactly_Updater::init();

	// Cached service strings are rebuilt after settings or language packs change.
	add_action( 'upgrader_process_complete', array( 'Tactly_I18n', 'flush_cache' ) );
	add_action( 'add_option_' . TACTLY_OPTION, array( 'Tactly_I18n', 'flush_cache' ) );
	add_action( 'update_option_' . TACTLY_OPTION, array( 'Tactly_I18n', 'flush_cache' ) );

	if ( is_admin() ) {
		Tactly_Admin::init();
	}
}
add_action( 'plugins_loaded', 'tactly_boot' );
