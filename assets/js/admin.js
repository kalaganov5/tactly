/**
 * Tactly settings page: channels, languages, live preview.
 * Vanilla JS, no dependencies.
 */
( function () {
	'use strict';

	var A = window.tactlyAdmin;
	var form = document.getElementById( 'tactly-form' );
	if ( ! A || ! form ) {
		return;
	}
	var L = A.l10n || {};
	var OPT = A.option;

	function $( sel, ctx ) {
		return ( ctx || document ).querySelector( sel );
	}
	function $$( sel, ctx ) {
		return Array.prototype.slice.call( ( ctx || document ).querySelectorAll( sel ) );
	}
	function fmt( str, val ) {
		return String( str || '' ).replace( '%s', val );
	}
	function fromTemplate( id, replace ) {
		var tpl = document.getElementById( id );
		if ( ! tpl ) {
			return null;
		}
		var html = tpl.innerHTML;
		Object.keys( replace ).forEach( function ( k ) {
			html = html.split( k ).join( replace[ k ] );
		} );
		var box = document.createElement( 'div' );
		box.innerHTML = html.trim();
		return box.firstElementChild;
	}
	function escAttr( s ) {
		return String( s ).replace( /&/g, '&amp;' ).replace( /"/g, '&quot;' ).replace( /</g, '&lt;' ).replace( />/g, '&gt;' );
	}

	/* ------------------------------------------------------------------ */
	/* Channels                                                            */
	/* ------------------------------------------------------------------ */

	var list = document.getElementById( 'tactly-chs' );

	function normalize( type, value ) {
		value = String( value || '' ).trim();
		if ( type === 'custom' || type === 'email' ) {
			return value.replace( /^mailto:/i, '' );
		}
		if ( type === 'phone' || type === 'sms' ) {
			var plus = /^\s*(tel:|sms:)?\+/i.test( value ) ? '+' : '';
			return plus + value.replace( /\D+/g, '' );
		}
		if ( type === 'wa' ) {
			return value.replace( /^https?:\/\/(wa\.me|api\.whatsapp\.com)\//i, '' ).replace( /\D+/g, '' );
		}
		if ( type === 'viber' || type === 'signal' ) {
			try {
				value = decodeURIComponent( value );
			} catch ( e ) {}
			return value.replace( /^.*(number=|#p\/)/i, '' ).replace( /\D+/g, '' );
		}
		if ( type === 'linkedin' ) {
			var segs = value.replace( /^(https?:)?\/\/[^/]+/i, '' ).replace( /^(www\.)?linkedin\.com/i, '' ).split( /[?#]/ )[ 0 ].split( '/' ).filter( Boolean );
			if ( segs.length >= 2 && /^(in|company|school)$/i.test( segs[ 0 ] ) ) {
				return segs[ 0 ].toLowerCase() + '/' + segs[ 1 ];
			}
			return segs.length ? 'in/' + segs[ segs.length - 1 ] : '';
		}
		if ( /^(https?:)?\/\//i.test( value ) || /^[a-z0-9.-]+\.[a-z]{2,}\//i.test( value ) ) {
			var parts = value.replace( /^(https?:)?\/\//i, '' ).split( /[?#]/ )[ 0 ].split( '/' ).filter( Boolean );
			value = parts.length > 1 ? parts[ parts.length - 1 ] : '';
		}
		return value.replace( /^@+/, '' ).replace( /\s+/g, '' );
	}

	function validate( row ) {
		var input = $( '.tactly-ch__input', row );
		var err = $( '.tactly-ch__error', row );
		if ( ! input || ! err ) {
			return;
		}
		var value = normalize( row.getAttribute( 'data-type' ), input.value );
		var bad = false;
		if ( value !== '' ) {
			try {
				bad = ! new RegExp( input.getAttribute( 'data-pattern' ), 'u' ).test( value );
			} catch ( e ) {
				bad = false;
			}
		}
		input.classList.toggle( 'is-invalid', bad );
		input.setAttribute( 'aria-invalid', bad ? 'true' : 'false' );
		err.hidden = ! bad;
	}

	function bindRow( row ) {
		var input = $( '.tactly-ch__input', row );
		if ( input ) {
			input.addEventListener( 'input', function () {
				validate( row );
			} );
			input.addEventListener( 'blur', function () {
				var v = normalize( row.getAttribute( 'data-type' ), input.value );
				if ( v !== input.value && row.getAttribute( 'data-type' ) !== 'custom' ) {
					input.value = v;
					validate( row );
					schedulePreview();
				}
			} );
		}
		var on = $( '.tactly-ch__on', row );
		if ( on ) {
			on.addEventListener( 'change', function () {
				row.classList.toggle( 'is-off', ! on.checked );
			} );
		}
		var rm = $( '.tactly-ch__remove', row );
		if ( rm ) {
			rm.addEventListener( 'click', function () {
				var next = row.nextElementSibling || row.previousElementSibling;
				row.parentNode.removeChild( row );
				schedulePreview();
				var focus = next ? $( '.tactly-ch__input', next ) : document.getElementById( 'tactly-add-channel' );
				if ( focus ) {
					focus.focus();
				}
			} );
		}
		var handle = $( '.tactly-ch__drag', row );
		if ( handle ) {
			handle.addEventListener( 'keydown', function ( e ) {
				if ( e.key === 'ArrowUp' && row.previousElementSibling ) {
					e.preventDefault();
					list.insertBefore( row, row.previousElementSibling );
					handle.focus();
					schedulePreview();
				} else if ( e.key === 'ArrowDown' && row.nextElementSibling ) {
					e.preventDefault();
					list.insertBefore( row.nextElementSibling, row );
					handle.focus();
					schedulePreview();
				}
			} );
			handle.addEventListener( 'dragstart', function ( e ) {
				dragRow = row;
				row.classList.add( 'is-dragging' );
				try {
					e.dataTransfer.effectAllowed = 'move';
					e.dataTransfer.setData( 'text/plain', row.getAttribute( 'data-id' ) );
					e.dataTransfer.setDragImage( row, 20, 20 );
				} catch ( err ) {}
			} );
			handle.addEventListener( 'dragend', function () {
				row.classList.remove( 'is-dragging' );
				dragRow = null;
				schedulePreview();
			} );
		}
		validate( row );
	}

	var dragRow = null;
	if ( list ) {
		$$( '.tactly-ch', list ).forEach( bindRow );

		list.addEventListener( 'dragover', function ( e ) {
			if ( ! dragRow ) {
				return;
			}
			e.preventDefault();
			var rows = $$( '.tactly-ch:not(.is-dragging)', list );
			var before = null;
			for ( var i = 0; i < rows.length; i++ ) {
				var box = rows[ i ].getBoundingClientRect();
				if ( e.clientY < box.top + box.height / 2 ) {
					before = rows[ i ];
					break;
				}
			}
			if ( before ) {
				if ( dragRow.nextElementSibling !== before ) {
					list.insertBefore( dragRow, before );
				}
			} else if ( list.lastElementChild !== dragRow ) {
				list.appendChild( dragRow );
			}
		} );
		list.addEventListener( 'drop', function ( e ) {
			e.preventDefault();
		} );
	}

	var addChannel = document.getElementById( 'tactly-add-channel' );
	if ( addChannel ) {
		addChannel.addEventListener( 'change', function () {
			var type = addChannel.value;
			addChannel.value = '';
			if ( ! type ) {
				return;
			}
			var id = 'c' + Date.now().toString( 36 ) + Math.floor( Math.random() * 1e3 ).toString( 36 );
			var row = fromTemplate( 'tactly-ch-tpl-' + type, { __ID__: id } );
			if ( ! row ) {
				return;
			}
			list.appendChild( row );
			bindRow( row );
			var input = $( '.tactly-ch__input', row );
			if ( input ) {
				input.focus();
			}
			schedulePreview();
		} );
	}

	/* ------------------------------------------------------------------ */
	/* Languages                                                           */
	/* ------------------------------------------------------------------ */

	var tabs = document.getElementById( 'tactly-tabs' );
	var langsBox = document.getElementById( 'tactly-langs' );
	var primaryInput = document.getElementById( 'tactly-primary' );
	var addLang = document.getElementById( 'tactly-add-lang' );

	function tabFor( code ) {
		return $( '.tactly-tab[data-code="' + code + '"]', tabs );
	}
	function panelFor( code ) {
		return $( '.tactly-lang[data-code="' + code + '"]', langsBox );
	}
	function activate( code ) {
		$$( '.tactly-tab', tabs ).forEach( function ( t ) {
			var on = t.getAttribute( 'data-code' ) === code;
			t.classList.toggle( 'is-active', on );
			t.setAttribute( 'aria-selected', on ? 'true' : 'false' );
			t.tabIndex = on ? 0 : -1;
		} );
		$$( '.tactly-lang', langsBox ).forEach( function ( p ) {
			p.hidden = p.getAttribute( 'data-code' ) !== code;
		} );
	}
	function setPrimary( code ) {
		primaryInput.value = code;
		$$( '.tactly-tab', tabs ).forEach( function ( t ) {
			$( '.tactly-tab__primary', t ).hidden = t.getAttribute( 'data-code' ) !== code;
		} );
		$$( '.tactly-lang', langsBox ).forEach( function ( p ) {
			var isPrimary = p.getAttribute( 'data-code' ) === code;
			$( '.tactly-lang__primary', p ).disabled = isPrimary;
		} );
		updateRemoveButtons();
		schedulePreview();
	}
	function updateRemoveButtons() {
		var count = $$( '.tactly-lang', langsBox ).length;
		$$( '.tactly-lang__remove', langsBox ).forEach( function ( b ) {
			b.disabled = count < 2;
		} );
	}
	function bindLangPanel( panel ) {
		var code = panel.getAttribute( 'data-code' );
		$( '.tactly-lang__primary', panel ).addEventListener( 'click', function () {
			setPrimary( code );
		} );
		$( '.tactly-lang__remove', panel ).addEventListener( 'click', function () {
			var name = $( '.tactly-lang__name', panel ).value;
			if ( ! window.confirm( fmt( L.confirmLang, name ) ) ) {
				return;
			}
			var tab = tabFor( code );
			tab.parentNode.removeChild( tab );
			panel.parentNode.removeChild( panel );
			var opt = $( 'option[value="' + code + '"]', addLang );
			if ( opt ) {
				opt.disabled = false;
			}
			var first = $( '.tactly-tab', tabs );
			if ( primaryInput.value === code && first ) {
				setPrimary( first.getAttribute( 'data-code' ) );
			}
			if ( first ) {
				activate( first.getAttribute( 'data-code' ) );
				first.focus();
			}
			updateRemoveButtons();
			schedulePreview();
		} );
		$$( '.tactly-text', panel ).forEach( bindCounter );
	}
	function bindTab( tab ) {
		tab.addEventListener( 'click', function () {
			activate( tab.getAttribute( 'data-code' ) );
		} );
		tab.addEventListener( 'keydown', function ( e ) {
			if ( e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' ) {
				return;
			}
			var all = $$( '.tactly-tab', tabs );
			var i = all.indexOf( tab ) + ( e.key === 'ArrowRight' ? 1 : -1 );
			var next = all[ ( i + all.length ) % all.length ];
			activate( next.getAttribute( 'data-code' ) );
			next.focus();
		} );
	}
	function bindCounter( input ) {
		var counter = input.parentNode.querySelector( '.tactly-count' );
		if ( ! counter ) {
			return;
		}
		var max = Number( input.getAttribute( 'maxlength' ) ) || 30;
		var update = function () {
			var n = Array.from( input.value ).length;
			counter.textContent = n + '/' + max;
			counter.classList.toggle( 'is-near', n >= max - 3 );
		};
		input.addEventListener( 'input', update );
		update();
	}

	if ( tabs && langsBox ) {
		$$( '.tactly-tab', tabs ).forEach( bindTab );
		$$( '.tactly-lang', langsBox ).forEach( bindLangPanel );
		activate( primaryInput.value );
		setPrimary( primaryInput.value );

		addLang.addEventListener( 'change', function () {
			var code = addLang.value;
			addLang.value = '';
			if ( ! code || panelFor( code ) ) {
				return;
			}
			var name = ( A.langs && A.langs[ code ] ) || code.toUpperCase();
			var panel = fromTemplate( 'tactly-lang-tpl', { __CODE__: code, __NAME__: escAttr( name ) } );
			var texts = ( A.texts && A.texts[ code ] ) || {};
			$$( '.tactly-text', panel ).forEach( function ( input ) {
				input.value = texts[ input.getAttribute( 'data-field' ) ] || '';
			} );
			langsBox.appendChild( panel );

			var tab = document.createElement( 'button' );
			tab.type = 'button';
			tab.className = 'tactly-tab';
			tab.setAttribute( 'role', 'tab' );
			tab.setAttribute( 'data-code', code );
			tab.setAttribute( 'aria-controls', 'tactly-lang-' + code );
			var c = document.createElement( 'code' );
			c.textContent = code;
			var em = document.createElement( 'em' );
			em.className = 'tactly-tab__primary';
			em.textContent = L.primary;
			em.hidden = true;
			tab.appendChild( c );
			tab.appendChild( document.createTextNode( ' ' + name + ' ' ) );
			tab.appendChild( em );
			tabs.insertBefore( tab, $( '.tactly-add-lang', tabs ) );

			var opt = $( 'option[value="' + code + '"]', addLang );
			if ( opt ) {
				opt.disabled = true;
			}
			bindTab( tab );
			bindLangPanel( panel );
			activate( code );
			setPrimary( primaryInput.value );
			var first = $( '.tactly-text', panel );
			if ( first ) {
				first.focus();
			}
		} );
	}

	/* ------------------------------------------------------------------ */
	/* Conditional fields, color, reset, copy                              */
	/* ------------------------------------------------------------------ */

	function fieldValue( key ) {
		var els = form.elements[ OPT + '[' + key + ']' ];
		if ( ! els ) {
			return '';
		}
		if ( els.length !== undefined && ! els.tagName ) {
			for ( var i = 0; i < els.length; i++ ) {
				if ( els[ i ].checked ) {
					return els[ i ].value;
				}
			}
			return '';
		}
		if ( els.type === 'checkbox' ) {
			return els.checked ? '1' : '';
		}
		return els.value;
	}
	function updateConditions() {
		$$( '[data-show-if]', form ).forEach( function ( el ) {
			var rule = el.getAttribute( 'data-show-if' ).split( '=' );
			var value = fieldValue( rule[ 0 ] );
			el.hidden = rule.length > 1 ? value !== rule[ 1 ] : ! value;
		} );
	}

	var colorText = document.getElementById( 'tactly-color' );
	var colorPicker = document.getElementById( 'tactly-color-picker' );
	var contrastBox = document.getElementById( 'tactly-contrast' );

	function luminance( hex ) {
		var m = /^#?([0-9a-f]{6})$/i.exec( hex );
		if ( ! m ) {
			return null;
		}
		var n = parseInt( m[ 1 ], 16 );
		return [ ( n >> 16 ) & 255, ( n >> 8 ) & 255, n & 255 ].map( function ( v ) {
			v /= 255;
			return v <= 0.03928 ? v / 12.92 : Math.pow( ( v + 0.055 ) / 1.055, 2.4 );
		} ).reduce( function ( sum, v, i ) {
			return sum + v * [ 0.2126, 0.7152, 0.0722 ][ i ];
		}, 0 );
	}
	function checkContrast() {
		var lum = luminance( colorText.value );
		if ( lum === null ) {
			contrastBox.hidden = true;
			return;
		}
		var ratio = 1.05 / ( lum + 0.05 );
		contrastBox.hidden = ratio >= 4.5;
		contrastBox.textContent = fmt( L.contrast, ratio.toFixed( 1 ) );
	}
	if ( colorText && colorPicker ) {
		colorPicker.addEventListener( 'input', function () {
			colorText.value = colorPicker.value.toUpperCase();
			checkContrast();
			schedulePreview();
		} );
		colorText.addEventListener( 'input', function () {
			var v = colorText.value.trim();
			if ( /^#[0-9a-f]{6}$/i.test( v ) ) {
				colorPicker.value = v;
			}
			checkContrast();
		} );
		checkContrast();
	}

	var reset = document.getElementById( 'tactly-reset' );
	if ( reset ) {
		reset.addEventListener( 'click', function ( e ) {
			if ( ! window.confirm( L.confirmReset ) ) {
				e.preventDefault();
			}
		} );
	}

	var copy = document.getElementById( 'tactly-copy-goals' );
	if ( copy ) {
		copy.addEventListener( 'click', function () {
			var src = document.getElementById( copy.getAttribute( 'data-target' ) );
			var text = src ? src.textContent : '';
			var done = function () {
				var old = copy.textContent;
				copy.textContent = L.copied;
				window.setTimeout( function () {
					copy.textContent = old;
				}, 1500 );
			};
			if ( navigator.clipboard && navigator.clipboard.writeText ) {
				navigator.clipboard.writeText( text ).then( done );
			} else {
				var ta = document.createElement( 'textarea' );
				ta.value = text;
				document.body.appendChild( ta );
				ta.select();
				try {
					document.execCommand( 'copy' );
					done();
				} catch ( e ) {}
				document.body.removeChild( ta );
			}
		} );
	}

	/* ------------------------------------------------------------------ */
	/* Live preview                                                        */
	/* ------------------------------------------------------------------ */

	var frame = document.getElementById( 'tactly-frame' );
	var frameWrap = document.getElementById( 'tactly-frame-wrap' );
	var langBar = document.getElementById( 'tactly-preview-langs' );
	var quietBox = document.getElementById( 'tactly-preview-quiet' );
	var device = 'desktop';
	var frameReady = false;
	var pending = null;
	var timer = null;
	var seq = 0;
	var currentLang = '';
	var SIZES = { desktop: [ 900, 600 ], mobile: [ 375, 667 ] };

	function sizeFrame() {
		if ( ! frame || ! frameWrap ) {
			return;
		}
		var size = SIZES[ device ];
		var avail = frameWrap.clientWidth || 360;
		var scale = Math.min( 1, avail / size[ 0 ], device === 'mobile' ? 560 / size[ 1 ] : 1 );
		frame.style.width = size[ 0 ] + 'px';
		frame.style.height = size[ 1 ] + 'px';
		frame.style.transform = 'scale(' + scale + ')';
		frame.style.marginLeft = Math.max( 0, ( avail - size[ 0 ] * scale ) / 2 ) + 'px';
		frameWrap.style.height = Math.round( size[ 1 ] * scale ) + 'px';
	}

	function buildFrame() {
		var htmlLang = document.documentElement.getAttribute( 'lang' ) || 'en';
		var doc = '<!doctype html><html lang="' + escAttr( htmlLang ) + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
			'<style>body{margin:0;font:15px/1.5 -apple-system,"Segoe UI",Roboto,Arial,sans-serif;background:#F6F7F9;color:#1E2030}' +
			'.bar{height:56px;background:#fff;border-bottom:1px solid #E6E8EE;display:flex;align-items:center;padding:0 28px}' +
			'.logo{width:110px;height:20px;border-radius:6px;background:#D9DCE4}.c{padding:32px 28px;max-width:560px}' +
			'h1{margin:0 0 16px;font-size:30px;line-height:1.2}.b{height:12px;border-radius:6px;background:#E3E6EC;margin:12px 0}' +
			'.cards{display:flex;gap:14px;margin-top:22px}.cards i{flex:1;height:110px;border-radius:14px;background:#E9EBF0}</style></head>' +
			'<body><div class="bar"><div class="logo"></div></div><div class="c"><h1>' + escAttr( L.previewSample || '' ) + '</h1>' +
			'<div class="b" style="width:92%"></div><div class="b" style="width:80%"></div><div class="b" style="width:66%"></div>' +
			'<div class="cards"><i></i><i></i><i></i></div></div>' +
			'<script src="' + escAttr( A.script ) + '"><\/script></body></html>';
		frame.addEventListener( 'load', function () {
			frameReady = true;
			if ( pending ) {
				apply( pending );
			}
		} );
		frame.srcdoc = doc;
	}

	function renderLangButtons( cfg ) {
		if ( ! langBar ) {
			return;
		}
		langBar.textContent = '';
		if ( ! cfg.langs || cfg.langs.length < 2 ) {
			return;
		}
		cfg.langs.forEach( function ( l ) {
			var b = document.createElement( 'button' );
			b.type = 'button';
			b.textContent = l.code;
			b.setAttribute( 'aria-pressed', l.code === currentLang ? 'true' : 'false' );
			b.classList.toggle( 'is-active', l.code === currentLang );
			b.addEventListener( 'click', function () {
				currentLang = l.code;
				var T = frame.contentWindow && frame.contentWindow.Tactly;
				if ( T ) {
					T.setLang( l.code );
				}
				renderLangButtons( cfg );
			} );
			langBar.appendChild( b );
		} );
	}

	function apply( cfg ) {
		pending = cfg;
		if ( ! frameReady ) {
			return;
		}
		var T = frame.contentWindow && frame.contentWindow.Tactly;
		if ( ! T || ! T._reload ) {
			return;
		}
		T._reload( cfg );
		var codes = ( cfg.langs || [] ).map( function ( l ) {
			return l.code;
		} );
		if ( currentLang && codes.indexOf( currentLang ) > -1 ) {
			T.setLang( currentLang );
		} else {
			currentLang = '';
		}
		renderLangButtons( cfg );
	}

	function refresh() {
		var data = new FormData( form );
		var body = new URLSearchParams();
		data.forEach( function ( value, key ) {
			if ( key.indexOf( OPT + '[' ) === 0 && key !== OPT + '[_reset]' ) {
				body.append( key, value );
			}
		} );
		body.append( 'action', 'tactly_preview' );
		body.append( '_ajax_nonce', A.nonce );
		if ( quietBox && quietBox.checked ) {
			body.append( 'quiet', '1' );
		}
		var my = ++seq;
		fetch( A.ajax, { method: 'POST', credentials: 'same-origin', body: body } )
			.then( function ( r ) {
				return r.json();
			} )
			.then( function ( json ) {
				if ( my !== seq ) {
					return;
				}
				if ( json && json.success ) {
					frameWrap.classList.remove( 'is-error' );
					apply( json.data );
				} else {
					frameWrap.classList.add( 'is-error' );
				}
			} )
			.catch( function () {
				frameWrap.classList.add( 'is-error' );
			} );
	}

	function schedulePreview() {
		window.clearTimeout( timer );
		timer = window.setTimeout( refresh, 350 );
	}

	if ( frame ) {
		sizeFrame();
		buildFrame();
		refresh();
		window.addEventListener( 'resize', sizeFrame );
		$$( '.tactly-seg button' ).forEach( function ( b ) {
			b.addEventListener( 'click', function () {
				device = b.getAttribute( 'data-device' );
				$$( '.tactly-seg button' ).forEach( function ( x ) {
					var on = x === b;
					x.classList.toggle( 'is-active', on );
					x.setAttribute( 'aria-pressed', on ? 'true' : 'false' );
				} );
				sizeFrame();
			} );
		} );
		if ( quietBox ) {
			quietBox.addEventListener( 'change', schedulePreview );
		}
	}

	form.addEventListener( 'input', function () {
		updateConditions();
		schedulePreview();
	} );
	form.addEventListener( 'change', function () {
		updateConditions();
		schedulePreview();
	} );
	updateConditions();
} )();
