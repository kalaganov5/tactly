/**
 * Tactly: "Hide the widget on this page" panel in the block editor sidebar.
 */
( function ( wp, cfg ) {
	if ( ! wp || ! cfg || ! wp.plugins || ! wp.data ) {
		return;
	}

	var el = wp.element.createElement;
	var Panel = ( wp.editor && wp.editor.PluginDocumentSettingPanel ) || ( wp.editPost && wp.editPost.PluginDocumentSettingPanel );
	var CheckboxControl = wp.components.CheckboxControl;

	if ( ! Panel || ! CheckboxControl ) {
		return;
	}

	function TactlyPanel() {
		var meta = wp.data.useSelect( function ( select ) {
			return select( 'core/editor' ).getEditedPostAttribute( 'meta' ) || {};
		}, [] );
		var editPost = wp.data.useDispatch( 'core/editor' ).editPost;

		if ( ! Object.prototype.hasOwnProperty.call( meta, cfg.meta ) ) {
			return null;
		}

		return el(
			Panel,
			{ name: 'tactly-hide', title: cfg.title },
			el( CheckboxControl, {
				label: cfg.label,
				checked: !! meta[ cfg.meta ],
				onChange: function ( value ) {
					var patch = {};
					patch[ cfg.meta ] = value;
					editPost( { meta: patch } );
				},
				__nextHasNoMarginBottom: true,
			} )
		);
	}

	wp.plugins.registerPlugin( 'tactly-hide', { render: TactlyPanel, icon: null } );
} )( window.wp, window.tactlyEditor );
