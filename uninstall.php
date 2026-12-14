<?php
/**
 * Uninstall: remove the plugin options and the per-post meta.
 *
 * @package Tactly
 */

defined( 'WP_UNINSTALL_PLUGIN' ) || exit;

/**
 * Clean one site.
 */
function tactly_uninstall_site() {
	delete_option( 'tactly_settings' );
	delete_option( 'tactly_l10n' );
	delete_site_transient( 'tactly_release' );
	delete_site_option( 'tactly_auto_update_default' );
	delete_post_meta_by_key( '_tactly_hide' );
}

if ( is_multisite() ) {
	$tactly_sites = get_sites(
		array(
			'fields' => 'ids',
			'number' => 0,
		)
	);
	foreach ( $tactly_sites as $tactly_site_id ) {
		switch_to_blog( (int) $tactly_site_id );
		tactly_uninstall_site();
		restore_current_blog();
	}
} else {
	tactly_uninstall_site();
}
