<?php
/**
 * Per-post checkbox "Hide the widget on this page": block editor panel
 * and a classic editor meta box.
 *
 * @package Tactly
 */

defined( 'ABSPATH' ) || exit;

/**
 * Post meta.
 */
class Tactly_Meta {

	/**
	 * Register hooks.
	 */
	public static function init() {
		add_action( 'init', array( __CLASS__, 'register' ) );
		add_action( 'enqueue_block_editor_assets', array( __CLASS__, 'editor_assets' ) );
		add_action( 'add_meta_boxes', array( __CLASS__, 'meta_box' ) );
		add_action( 'save_post', array( __CLASS__, 'save' ), 10, 2 );
	}

	/**
	 * Post types that get the checkbox.
	 *
	 * @return string[]
	 */
	public static function post_types() {
		$types = get_post_types( array( 'public' => true ), 'names' );
		unset( $types['attachment'] );

		/**
		 * Filters post types that get the "Hide the widget" checkbox.
		 *
		 * @param string[] $types Post type names.
		 */
		return (array) apply_filters( 'tactly_post_types', array_values( $types ) );
	}

	/**
	 * Register the meta for REST (block editor).
	 */
	public static function register() {
		foreach ( self::post_types() as $type ) {
			register_post_meta(
				$type,
				TACTLY_META_HIDE,
				array(
					'type'              => 'boolean',
					'single'            => true,
					'default'           => false,
					'show_in_rest'      => true,
					'sanitize_callback' => 'rest_sanitize_boolean',
					'auth_callback'     => function ( $allowed, $meta_key, $post_id ) {
						return current_user_can( 'edit_post', $post_id );
					},
				)
			);
		}
	}

	/**
	 * Block editor sidebar panel.
	 */
	public static function editor_assets() {
		$screen = function_exists( 'get_current_screen' ) ? get_current_screen() : null;
		if ( $screen && ! in_array( $screen->post_type, self::post_types(), true ) ) {
			return;
		}

		wp_enqueue_script(
			'tactly-editor',
			TACTLY_URL . 'assets/js/editor.js',
			array( 'wp-plugins', 'wp-element', 'wp-components', 'wp-data', 'wp-edit-post' ),
			TACTLY_VERSION,
			true
		);
		wp_add_inline_script(
			'tactly-editor',
			'window.tactlyEditor=' . wp_json_encode(
				array(
					'meta'  => TACTLY_META_HIDE,
					'title' => __( 'Tactly', 'tactly' ),
					'label' => __( 'Hide the widget on this page', 'tactly' ),
				),
				JSON_HEX_TAG | JSON_HEX_AMP
			) . ';',
			'before'
		);
	}

	/**
	 * Classic editor meta box (hidden in the block editor).
	 */
	public static function meta_box() {
		foreach ( self::post_types() as $type ) {
			add_meta_box(
				'tactly-hide',
				__( 'Tactly', 'tactly' ),
				array( __CLASS__, 'render_meta_box' ),
				$type,
				'side',
				'low',
				array( '__back_compat_meta_box' => true )
			);
		}
	}

	/**
	 * Render the classic meta box.
	 *
	 * @param WP_Post $post Post.
	 */
	public static function render_meta_box( $post ) {
		wp_nonce_field( 'tactly_meta', 'tactly_meta_nonce' );
		printf(
			'<label><input type="checkbox" name="tactly_hide" value="1" %1$s /> %2$s</label>',
			checked( (bool) get_post_meta( $post->ID, TACTLY_META_HIDE, true ), true, false ),
			esc_html__( 'Hide the widget on this page', 'tactly' )
		);
	}

	/**
	 * Save the classic meta box.
	 *
	 * @param int     $post_id Post ID.
	 * @param WP_Post $post    Post.
	 */
	public static function save( $post_id, $post ) {
		if ( ! isset( $_POST['tactly_meta_nonce'] ) || ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['tactly_meta_nonce'] ) ), 'tactly_meta' ) ) {
			return;
		}
		if ( ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) || wp_is_post_revision( $post_id ) ) {
			return;
		}
		if ( ! current_user_can( 'edit_post', $post_id ) || ! in_array( $post->post_type, self::post_types(), true ) ) {
			return;
		}

		if ( ! empty( $_POST['tactly_hide'] ) ) {
			update_post_meta( $post_id, TACTLY_META_HIDE, true );
		} else {
			delete_post_meta( $post_id, TACTLY_META_HIDE );
		}
	}
}
