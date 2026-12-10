<?php
define( 'WP_USE_THEMES', false );
require '/wordpress/wp-load.php';
header( 'Content-Type: text/plain; charset=utf-8' );
$s = Tactly_Settings::defaults();
$ch = array(
	array( 'wa', '15551234567' ), array( 'tg', 'examplestudio' ), array( 'ig_dm', 'example.studio' ), array( 'fb_msg', 'examplestudio' ), array( 'viber', '15551234567' ),
	array( 'ig_profile', 'example.studio' ), array( 'yt', 'examplestudio' ), array( 'linkedin', 'company/example-studio' ), array( 'x', 'examplestudio' ),
);
$s['channels'] = array();
foreach ( $ch as $i => $c ) {
	$s['channels'][] = array( 'id' => 'd' . $i, 'type' => $c[0], 'value' => $c[1], 'label' => '', 'icon' => '', 'enabled' => true );
}
$s['languages'] = array( 'en' => Tactly_I18n::blank_language( 'en' ), 'de' => Tactly_I18n::blank_language( 'de' ), 'es' => Tactly_I18n::blank_language( 'es' ) );
$s['primary_lang'] = 'en';
$s['lang_mode'] = 'visitor';
$s['delay'] = 0;
$s['collapse_after'] = 0;
$s['quiet_paths'] = '/course/*';
$s['metrika_id'] = '';
$clean = Tactly_Settings::sanitize( $s, false );
update_option( 'tactly_settings', $clean );
update_user_meta( 1, 'show_admin_bar_front', 'false' );
// Demo page as the front page.
$content = '<!-- wp:cover {"customGradient":"linear-gradient(135deg,rgb(244,239,232) 0%,rgb(232,240,238) 100%)","minHeight":520,"contentPosition":"center left","layout":{"type":"constrained"}} --><div class="wp-block-cover has-custom-content-position is-position-center-left" style="min-height:520px"><span aria-hidden="true" class="wp-block-cover__background has-background-dim-100 has-background-dim has-background-gradient" style="background:linear-gradient(135deg,rgb(244,239,232) 0%,rgb(232,240,238) 100%)"></span><div class="wp-block-cover__inner-container"><!-- wp:heading {"level":1,"style":{"color":{"text":"#1e2030"}}} --><h1 class="wp-block-heading has-text-color" style="color:#1e2030">Ceramics studio<br>in the old town</h1><!-- /wp:heading --><!-- wp:paragraph {"style":{"color":{"text":"#4a4f5c"}}} --><p class="has-text-color" style="color:#4a4f5c">Wheel throwing and hand building classes for beginners. Small groups, all materials included, your pieces fired in our kiln.</p><!-- /wp:paragraph --><!-- wp:buttons --><div class="wp-block-buttons"><!-- wp:button {"backgroundColor":"contrast"} --><div class="wp-block-button"><a class="wp-block-button__link has-contrast-background-color has-background wp-element-button">See the schedule</a></div><!-- /wp:button --></div><!-- /wp:buttons --></div></div><!-- /wp:cover --><!-- wp:columns {"style":{"spacing":{"padding":{"top":"48px"}}}} --><div class="wp-block-columns" style="padding-top:48px"><!-- wp:column --><div class="wp-block-column"><!-- wp:heading {"level":3} --><h3 class="wp-block-heading">Taster class</h3><!-- /wp:heading --><!-- wp:paragraph --><p>Two hours at the wheel, one bowl to take home.</p><!-- /wp:paragraph --></div><!-- /wp:column --><!-- wp:column --><div class="wp-block-column"><!-- wp:heading {"level":3} --><h3 class="wp-block-heading">Six-week course</h3><!-- /wp:heading --><!-- wp:paragraph --><p>From centering clay to glazing your own set.</p><!-- /wp:paragraph --></div><!-- /wp:column --><!-- wp:column --><div class="wp-block-column"><!-- wp:heading {"level":3} --><h3 class="wp-block-heading">Private sessions</h3><!-- /wp:heading --><!-- wp:paragraph --><p>For couples, friends and team events.</p><!-- /wp:paragraph --></div><!-- /wp:column --></div><!-- /wp:columns -->';
$page = get_page_by_path( 'studio' );
$id = $page ? $page->ID : 0;
$id = wp_insert_post( array( 'ID' => $id, 'post_type' => 'page', 'post_status' => 'publish', 'post_title' => 'Clay & Kiln', 'post_name' => 'studio', 'post_content' => $content ) );
update_option( 'show_on_front', 'page' );
update_option( 'page_on_front', $id );
update_option( 'blogname', 'Clay & Kiln' );
echo "page $id; channels " . count( $clean['channels'] ) . '; langs ' . implode( ',', array_keys( $clean['languages'] ) ) . '; delay ' . $clean['delay'] . '; collapse ' . $clean['collapse_after'] . "\n";
