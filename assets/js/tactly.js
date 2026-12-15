/*!
 * Tactly 1.4.2: a tactful contact button.
 * (c) Vladimir Kalaganov, https://kalaganov5.com/ · MIT License
 *
 * One file, no dependencies. Custom element <tactly-widget> with Shadow DOM.
 * Config: window.tactlyConfig (printed by the plugin before this script).
 * API: window.Tactly.hide() .show() .collapse() .open() .close() .setLang(code)
 */
( function () {
	'use strict';

	if ( window.Tactly && window.Tactly.version ) {
		return;
	}

	var TAG = 'tactly-widget';
	var KEY_STATE = 'tactly_state';
	var KEY_TAB = 'tactly_tab';
	var MOBILE_MQ = '(max-width: 767px)';
	var LEAVE_DELAY = 450; // ms the hover lasts after the cursor leaves the widget
	var LEGACY = { tactly_view: 'iec_show', tactly_click: 'iec_click', tactly_error: 'iec_error_setting' };

	/* ------------------------------------------------------------------ */
	/* Styles (inside Shadow DOM only)                                     */
	/* ------------------------------------------------------------------ */

	var CSS = [
		':host{all:initial}',
		'*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}',
		'.t{--tactly-c:#0F6476;--tactly-ring:#0F6476;--tactly-b:40px;--tactly-r:24px;--tactly-text:#1E2030;--tactly-muted:#5F6475;--tactly-line:#ECEDF2;--tactly-focus:#1E2030;',
		'font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif;font-size:14px;font-weight:400;font-style:normal;line-height:1.3;color:var(--tactly-text);',
		'letter-spacing:normal;word-spacing:normal;text-transform:none;text-align:left;text-indent:0;text-decoration:none;text-shadow:none;direction:ltr;white-space:normal;visibility:visible;cursor:auto;',
		'-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;-webkit-tap-highlight-color:transparent;display:none}',
		'.t.is-shown{display:block}',
		'button,a{font:inherit;color:inherit;background:none;border:0;cursor:pointer;text-decoration:none;text-align:inherit;-webkit-appearance:none;appearance:none;outline:none;box-shadow:none;min-width:0;min-height:0;width:auto;height:auto;letter-spacing:normal;text-transform:none;line-height:inherit;border-radius:0}',
		'svg{display:block;flex:none;overflow:visible;fill-rule:nonzero;max-width:none}',
		// Right-to-left languages: every text node has dir=auto, so align it to its own start.
		'[dir=auto]{text-align:start}',
		'.is-rtl .rn,.is-rtl .rs,.is-rtl .sl,.is-rtl .fl{text-align:right}',
		'button:focus-visible,a:focus-visible{outline:3px solid var(--tactly-focus);outline-offset:2px}',
		'.vh{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap}',

		/* wrapper: pill + circle */
		'.w{position:fixed;right:var(--tactly-r);bottom:var(--tactly-b);display:flex;align-items:center;z-index:2;pointer-events:none;transition:opacity .3s ease,transform .35s cubic-bezier(.2,.8,.2,1),visibility 0s linear 0s}',
		'.is-drag .w{transition:none}',
		'.pb,.cb{pointer-events:auto}',
		'.is-gone .pb,.is-gone .cb{pointer-events:none}',
		'.is-gone .w{opacity:0;transform:translateX(160px)!important;pointer-events:none;visibility:hidden;transition:opacity .3s ease,transform .35s cubic-bezier(.2,.8,.2,1),visibility 0s linear .35s}',

		/* pill */
		'.pb{position:relative;margin-right:-30px;transition:opacity .35s ease,transform .35s ease,visibility 0s linear 0s}',
		'.t:not(.is-pill) .pb{opacity:0;transform:translateX(24px);pointer-events:none;visibility:hidden;transition:opacity .35s ease,transform .35s ease,visibility 0s linear .35s}',
		'.pill{display:grid;align-items:center;height:60px;padding:0 44px 0 30px;border-radius:30px 0 0 30px;background:var(--tactly-c);color:#fff;box-shadow:0 6px 18px rgba(20,22,40,.18);text-align:left}',
		'.st{display:grid;align-items:center}',
		'.ver{grid-area:1/1;display:flex;flex-direction:column;gap:2px;max-width:240px;transition:opacity .6s ease,transform .6s ease}',
		'.ver.up{opacity:0;transform:translateY(-6px)}',
		'.ver.down{opacity:0;transform:translateY(6px)}',
		'.l1,.l2{display:block;font-size:14px;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#fff}',
		'.l2{font-weight:500}',

		/* grip */
		'.grip{position:absolute;left:4px;top:10px;width:20px;height:40px;display:flex;align-items:center;justify-content:center;cursor:grab;touch-action:none;-webkit-user-select:none;user-select:none}',
		'.grip:active{cursor:grabbing}',
		'.grip span{display:block;width:5px;height:24px;border-radius:3px;background:#fff;opacity:.4;transition:opacity .25s ease}',
		'.is-hover .grip span,.is-drag .grip span,.grip:focus-visible span{opacity:.85}',

		/* hide link */
		'.hl{position:absolute;top:60px;left:18px;padding:6px 6px;display:flex;align-items:center;gap:5px;white-space:nowrap;font-size:12px;line-height:1.3;color:var(--tactly-muted);opacity:0;pointer-events:none;transition:opacity .2s ease}',
		'.hl span{text-decoration:underline;text-decoration-style:dotted;text-underline-offset:3px}',
		'.hl:hover span{color:var(--tactly-text)}',
		// The link stays while its menu is open: hiding it under the cursor would fire mouseleave and close the menu.
		'.is-hover:not(.is-drag) .hl,.is-menu .hl,.no-hover .hl,.hl:focus-visible{opacity:1;pointer-events:auto}',
		// An invisible strip under the pill and circle keeps the hover while the cursor travels down to the link.
		'.is-hover:not(.is-drag) .w::after,.is-menu .w::after{content:"";position:absolute;left:0;right:0;top:100%;height:34px;z-index:-1;pointer-events:auto}',

		/* hide menu */
		'.mw{position:absolute;bottom:60px;left:0;padding-bottom:10px;display:none}',
		'.is-menu .mw{display:block}',
		'.menu{width:210px;background:#fff;border-radius:12px;box-shadow:0 10px 30px rgba(20,22,40,.18);padding:6px;display:flex;flex-direction:column}',
		'.mi{display:block;width:100%;text-align:left;font-size:14px;line-height:1.3;color:var(--tactly-text);padding:10px;border-radius:8px}',
		'.mi:hover,.mi:focus-visible{background:#F1F2F5}',

		/* circle */
		'.cb{position:relative;width:60px;height:60px;z-index:2;flex:none}',
		'.cs{position:absolute;inset:0;transform-origin:100% 100%;transition:transform .3s ease,opacity .3s ease}',
		'.is-calm .cs{transform:scale(.74);opacity:.55}',
		'.ring{position:absolute;inset:0;border-radius:50%;border:3px solid var(--tactly-ring);opacity:0;pointer-events:none}',
		'.is-ring .ring{animation:tactly-ring 1.8s ease-out infinite}',
		'@keyframes tactly-ring{0%{transform:scale(1);opacity:.55}100%{transform:scale(1.55);opacity:0}}',
		'.circle{position:absolute;inset:0;display:block;border-radius:50%;overflow:hidden;background:#444857;box-shadow:0 6px 16px rgba(20,22,40,.25)}',
		'.ly{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .45s ease}',
		'.ly i{display:flex;font-style:normal;transform:scale(.6) rotate(-25deg);transition:transform .45s ease}',
		'.ly svg{width:30px;height:30px}',
		'.ly.on{opacity:1}',
		'.ly.on i{transform:none}',
		'.ly.x i{transform:rotate(-90deg)}',
		'.ly.x svg{width:24px;height:24px}',

		/* fan */
		'.fan{position:absolute;right:-8px;bottom:60px;padding-bottom:14px;display:flex;flex-direction:column;align-items:flex-end;gap:10px;pointer-events:none}',
		'.is-fan .fan{pointer-events:auto}',
		'.fi{display:flex;align-items:center;gap:10px;margin-right:6px;opacity:0;transform:translateY(12px);transition:opacity .22s ease,transform .22s ease}',
		'.is-fan .fi{opacity:1;transform:none}',
		'.fl{background:#fff;color:var(--tactly-text);font-size:13px;font-weight:500;line-height:1.3;padding:7px 11px;border-radius:10px;box-shadow:0 4px 14px rgba(20,22,40,.14);white-space:nowrap}',
		'.fc{width:48px;height:48px;border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(20,22,40,.2);transition:transform .15s}',
		'.fi:hover .fc{transform:scale(1.08)}',

		/* edge tab */
		'.tab{position:fixed;right:0;bottom:calc(var(--tactly-b) - 4px);width:34px;height:76px;border-radius:14px 0 0 14px;background:var(--tactly-c);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;box-shadow:0 4px 14px rgba(20,22,40,.2);transform:translateX(110%);visibility:hidden;transition:transform .35s cubic-bezier(.2,.8,.2,1),width .15s ease,visibility 0s linear .35s;z-index:1}',
		'.is-tab .tab{transform:none;visibility:visible;transition:transform .35s cubic-bezier(.2,.8,.2,1),width .15s ease,visibility 0s linear 0s}',
		'.tab:hover{width:40px}',
		'.tab svg{width:18px;height:18px}',
		'.dots{display:flex;flex-direction:column;gap:3px}',
		'.dots b{display:block;width:5px;height:5px;border-radius:50%}',

		/* panel (desktop) */
		'.ov{display:none}',
		'.panel{position:fixed;right:var(--tactly-r);bottom:calc(var(--tactly-b) + 60px);width:330px;max-width:calc(100vw - 24px);max-height:calc(100vh - var(--tactly-b) - 80px);overflow:auto;background:#fff;border-radius:18px;box-shadow:0 18px 50px rgba(20,22,40,.18),0 2px 6px rgba(20,22,40,.08);z-index:3;opacity:0;transform:translateY(8px);visibility:hidden;pointer-events:none;transition:opacity .2s ease,transform .25s ease,visibility 0s linear .25s;overscroll-behavior:contain}',
		'.is-open .panel{opacity:1;transform:none;visibility:visible;pointer-events:auto;transition:opacity .2s ease,transform .25s ease,visibility 0s linear 0s}',
		'.grab{display:none}',
		'.ph{position:relative;background:var(--tactly-c);color:#fff;padding:18px 52px 18px 20px}',
		'.pt{font-size:18px;font-weight:700;line-height:1.25;color:inherit}',
		'.ps{font-size:13px;line-height:1.4;opacity:.85;margin-top:4px;color:inherit}',
		'.px{position:absolute;top:10px;right:10px;width:36px;height:36px;border-radius:50%;background:rgba(255,255,255,.12);display:flex;align-items:center;justify-content:center}',
		'.px:hover{background:rgba(255,255,255,.22)}',
		'.px svg{width:16px;height:16px}',
		'.rows{padding:12px;display:flex;flex-direction:column;gap:8px}',
		'.rows:empty{display:none}',
		'.row{display:flex;align-items:center;gap:14px;padding:10px 12px;border:1px solid var(--tactly-line);border-radius:14px;color:var(--tactly-text);transition:background .15s}',
		'.row:hover{background:#F4F5F8}',
		'.ri{width:44px;height:44px;flex:none;border-radius:50%;display:flex;align-items:center;justify-content:center}',
		'.rt{display:flex;flex-direction:column;gap:2px;flex:1;min-width:0}',
		'.rn{font-size:15px;font-weight:700;line-height:1.3;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
		'.rs{font-size:12.5px;line-height:1.3;color:var(--tactly-muted)}',
		'.ra{width:18px;height:18px}',
		'.soc{padding:4px 20px 18px;display:flex;flex-direction:column;gap:10px}',
		'.rows:empty+.soc{padding-top:16px}',
		'.sl{font-size:12.5px;line-height:1.3;color:var(--tactly-muted)}',
		// A text left empty in the settings takes no space.
		'.l1:empty,.l2:empty,.pt:empty,.ps:empty,.rs:empty,.sl:empty{display:none}',
		'.sr{display:flex;flex-wrap:wrap;gap:10px}',
		'.si{width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;transition:transform .15s}',
		'.si:hover{transform:scale(1.08)}',
		'.si svg{width:19px;height:19px}',

		/* mobile */
		'.is-m .pb{margin-right:-28px}',
		'.is-m .pill{height:56px;padding:0 38px 0 28px;border-radius:28px 0 0 28px}',
		'.is-m .ver{max-width:200px}',
		'.is-m .l1,.is-m .l2{font-size:13.5px;line-height:1.25}',
		'.is-m .grip{left:-14px;top:4px;width:44px;height:48px}',
		'.is-m .grip span{height:22px;opacity:.6}',
		'.is-m .hl{top:56px;left:14px;height:36px;padding:0 6px;font-size:12.5px}',
		'.is-m .mw{bottom:66px}',
		'.is-m .menu{width:220px;border-radius:14px;box-shadow:0 10px 30px rgba(20,22,40,.2)}',
		'.is-m .mi{font-size:15px;min-height:44px;padding:0 12px;border-radius:9px;display:flex;align-items:center}',
		'.is-m .cb{width:56px;height:56px}',
		'.is-m .ly svg{width:28px;height:28px}',
		'.is-m .ly.x svg{width:22px;height:22px}',
		'.is-m .tab{width:32px;height:72px}',
		'.is-m .ov{display:block;position:fixed;inset:0;background:rgba(20,22,40,.45);opacity:0;visibility:hidden;transition:opacity .3s ease,visibility 0s linear .3s;z-index:3;cursor:default}',
		'.is-m.is-open .ov{opacity:1;visibility:visible;transition:opacity .3s ease,visibility 0s linear 0s}',
		'.is-m .panel{left:0;right:0;bottom:0;width:auto;max-width:none;max-height:85vh;border-radius:22px 22px 0 0;padding:10px 16px 24px;padding-bottom:max(24px,env(safe-area-inset-bottom));box-shadow:0 -8px 30px rgba(20,22,40,.15);opacity:1;transform:translateY(100%);transition:transform .35s cubic-bezier(.2,.8,.2,1),visibility 0s linear .35s;z-index:4}',
		'.is-m.is-open .panel{transform:none;transition:transform .35s cubic-bezier(.2,.8,.2,1),visibility 0s linear 0s}',
		'.is-m .grab{display:block;width:40px;height:4px;border-radius:2px;background:#D5D8E0;margin:0 auto 14px}',
		'.is-m .ph{background:none;color:var(--tactly-text);padding:0 56px 0 4px}',
		'.is-m .pt{font-size:20px}',
		'.is-m .ps{font-size:14px;color:var(--tactly-muted);opacity:1}',
		'.is-m .px{top:-4px;right:0;width:44px;height:44px;background:#F1F2F5}',
		'.is-m .px svg path{stroke:var(--tactly-c)}',
		'.is-m .px svg{width:18px;height:18px}',
		'.is-m .rows{padding:14px 0 0;gap:10px}',
		'.is-m .row{min-height:64px;padding:10px 14px;border-radius:16px}',
		'.is-m .ri{width:46px;height:46px}',
		'.is-m .rn{font-size:16px}',
		'.is-m .rs{font-size:13px}',
		'.is-m .soc{padding:16px 4px 0}',
		'.is-m .sr{gap:12px}',
		'.is-m .si{width:44px;height:44px}',

		/* left corner: the same widget, mirrored */
		'.is-left .w{right:auto;left:var(--tactly-r);flex-direction:row-reverse}',
		'.is-left.is-gone .w{transform:translateX(-160px)!important}',
		'.is-left .pb{margin-right:0;margin-left:-30px}',
		'.is-left:not(.is-pill) .pb{transform:translateX(-24px)}',
		'.is-left .pill{padding:0 30px 0 44px;border-radius:0 30px 30px 0}',
		'.is-left .grip{left:auto;right:4px}',
		'.is-left .hl{left:auto;right:18px}',
		'.is-left .mw{left:auto;right:0}',
		'.is-left .cs{transform-origin:0 100%}',
		'.is-left .fan{right:auto;left:-8px;align-items:flex-start}',
		'.is-left .fi{flex-direction:row-reverse;margin-right:0;margin-left:6px}',
		'.is-left .tab{right:auto;left:0;border-radius:0 14px 14px 0;transform:translateX(-110%)}',
		'.is-left.is-tab .tab{transform:none}',
		'.is-left .panel{right:auto;left:var(--tactly-r)}',
		'.is-left.is-m .panel{left:0;right:0}',
		'.is-left.is-m .pb{margin-right:0;margin-left:-28px}',
		'.is-left.is-m .pill{padding:0 28px 0 38px;border-radius:0 28px 28px 0}',
		'.is-left.is-m .grip{left:auto;right:-14px}',
		'.is-left.is-m .hl{left:auto;right:14px}',

		'@media (prefers-reduced-motion:reduce){.t *,.t *::before,.t *::after{transition-duration:0s!important;transition-delay:0s!important;animation:none!important}}',
	].join( '' );

	var SVG_X = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18"/></svg>';
	var SVG_CHEVRON = '<svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6 9l6 6 6-6"/></svg>';
	var SVG_ARROW = '<svg class="ra" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#8A8FA0" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M9 6l6 6-6 6"/></svg>';
	var DOT_COLORS = [ '#f09433', '#8a63ff', '#38b0e3' ];

	/* ------------------------------------------------------------------ */
	/* Helpers                                                             */
	/* ------------------------------------------------------------------ */

	function h( tag, cls, attrs ) {
		var el = document.createElement( tag );
		if ( cls ) {
			el.className = cls;
		}
		if ( attrs ) {
			Object.keys( attrs ).forEach( function ( k ) {
				if ( attrs[ k ] !== null && attrs[ k ] !== undefined ) {
					el.setAttribute( k, attrs[ k ] );
				}
			} );
		}
		return el;
	}

	function svg( markup ) {
		var wrap = document.createElement( 'span' );
		wrap.innerHTML = markup || ''; // Static icon markup from the plugin, never user text.
		return wrap.firstElementChild || document.createTextNode( '' );
	}

	function setBg( el, value ) {
		el.style.setProperty( 'background', value );
	}

	function storage( kind ) {
		try {
			var s = window[ kind ];
			s.setItem( '__tactly', '1' );
			s.removeItem( '__tactly' );
			return s;
		} catch ( e ) {
			return null;
		}
	}

	function readState( ls ) {
		if ( ! ls ) {
			return {};
		}
		try {
			return JSON.parse( ls.getItem( KEY_STATE ) || '{}' ) || {};
		} catch ( e ) {
			return {};
		}
	}

	function writeState( ls, patch ) {
		if ( ! ls ) {
			return;
		}
		try {
			var st = readState( ls );
			Object.keys( patch ).forEach( function ( k ) {
				if ( patch[ k ] === null ) {
					delete st[ k ];
				} else {
					st[ k ] = patch[ k ];
				}
			} );
			if ( Object.keys( st ).length ) {
				ls.setItem( KEY_STATE, JSON.stringify( st ) );
			} else {
				ls.removeItem( KEY_STATE );
			}
		} catch ( e ) {}
	}

	function nextMidnight() {
		var d = new Date();
		d.setHours( 24, 0, 0, 0 );
		return d.getTime();
	}

	// Languages written right to left.
	var RTL = /^(ar|he|fa|ur|yi|ps|sd|ug|dv|ckb)$/;

	function isLinkTarget( href ) {
		return /^https?:/i.test( href );
	}

	function breaksFixed( el ) {
		if ( ! el ) {
			return false;
		}
		var cs = window.getComputedStyle( el );
		return ( cs.transform && cs.transform !== 'none' ) ||
			( cs.filter && cs.filter !== 'none' ) ||
			( cs.perspective && cs.perspective !== 'none' ) ||
			( cs.backdropFilter && cs.backdropFilter !== 'none' ) ||
			/paint|layout|strict|content/.test( cs.contain || '' ) ||
			/transform|filter|perspective/.test( cs.willChange || '' );
	}

	/* Timer that pauses while the tab is hidden. */
	function Timer( fn, ms, repeat ) {
		this.fn = fn;
		this.ms = ms;
		this.repeat = repeat;
		this.id = null;
		this.left = ms;
		this.started = 0;
	}
	Timer.prototype.start = function () {
		this.stop();
		this.left = this.ms;
		this.resume();
	};
	Timer.prototype.resume = function () {
		var self = this;
		if ( this.id !== null || this.left === null ) {
			return;
		}
		this.started = Date.now();
		if ( this.repeat ) {
			this.id = window.setInterval( function () {
				self.fn();
			}, this.ms );
		} else {
			this.id = window.setTimeout( function () {
				self.id = null;
				self.left = null;
				self.fn();
			}, this.left );
		}
	};
	Timer.prototype.pause = function () {
		if ( this.id === null ) {
			return;
		}
		if ( this.repeat ) {
			window.clearInterval( this.id );
		} else {
			window.clearTimeout( this.id );
			this.left = Math.max( 0, this.left - ( Date.now() - this.started ) );
		}
		this.id = null;
	};
	Timer.prototype.stop = function () {
		this.pause();
		this.left = null;
	};

	/* ------------------------------------------------------------------ */
	/* Custom element                                                      */
	/* ------------------------------------------------------------------ */

	var HostClass = null;
	if ( window.customElements && window.HTMLElement ) {
		HostClass = window.customElements.get( TAG );
		if ( ! HostClass ) {
			HostClass = class extends HTMLElement {};
			window.customElements.define( TAG, HostClass );
		}
	}

	/* ------------------------------------------------------------------ */
	/* Widget                                                              */
	/* ------------------------------------------------------------------ */

	function Widget( cfg ) {
		this.cfg = cfg;
		this.preview = !! cfg.preview;
		this.ls = this.preview ? null : storage( 'localStorage' );
		this.ss = this.preview ? null : storage( 'sessionStorage' );
		this.debug = !! ( cfg.analytics && cfg.analytics.debug ) || /[?&]tactly_debug=1\b/.test( window.location.search );

		this.chats = ( cfg.channels || [] ).filter( function ( c ) {
			return c.kind === 'chat';
		} );
		this.profiles = ( cfg.channels || [] ).filter( function ( c ) {
			return c.kind === 'profile';
		} );
		this.langs = ( cfg.langs || [] ).filter( function ( l ) {
			return l && l.code && l.t;
		} );
		this.codes = this.langs.map( function ( l ) {
			return l.code;
		} );
		this.direct = this.chats.length === 1 && this.profiles.length === 0;
		this.quiet = cfg.mode === 'quiet';

		this.s = {
			shown: false,
			open: false,
			menu: false,
			hover: false,
			fan: false,
			collapsed: false,
			tab: false,
			hidden: false,
			apiHidden: false,
			drag: 0,
			dragging: false,
			idx: 0,
			lang: this.pickLang(),
		};
		this.langLocked = false;
		this.viewSent = false;
		this.fanSent = false;
		this.listeners = [];
		this.timers = {};
	}

	Widget.prototype.on = function ( target, type, fn, opts ) {
		target.addEventListener( type, fn, opts || false );
		this.listeners.push( [ target, type, fn, opts || false ] );
	};

	Widget.prototype.lang = function ( code ) {
		var c = code || this.s.lang;
		for ( var i = 0; i < this.langs.length; i++ ) {
			if ( this.langs[ i ].code === c ) {
				return this.langs[ i ];
			}
		}
		return this.langs[ 0 ];
	};

	Widget.prototype.pickLang = function () {
		var cfg = this.cfg;
		var codes = this.codes;
		var primary = codes.indexOf( cfg.primary ) > -1 ? cfg.primary : codes[ 0 ];
		var short = function ( v ) {
			return String( v || '' ).slice( 0, 2 ).toLowerCase();
		};

		if ( cfg.langMode === 'visitor' ) {
			var list = navigator.languages && navigator.languages.length ? navigator.languages : [ navigator.language ];
			for ( var i = 0; i < list.length; i++ ) {
				if ( codes.indexOf( short( list[ i ] ) ) > -1 ) {
					return short( list[ i ] );
				}
			}
		} else if ( cfg.langMode === 'page' ) {
			var page = short( cfg.pageLang || document.documentElement.getAttribute( 'lang' ) );
			if ( codes.indexOf( page ) > -1 ) {
				return page;
			}
		}
		return primary;
	};

	Widget.prototype.isMobile = function () {
		return !! ( this.mqMobile && this.mqMobile.matches );
	};

	/* ---------------------------- analytics --------------------------- */

	Widget.prototype.track = function ( event, params ) {
		var a = this.cfg.analytics || {};
		var data = {};
		Object.keys( params || {} ).forEach( function ( k ) {
			if ( k.charAt( 0 ) !== '_' ) {
				data[ k ] = params[ k ];
			}
		} );
		data.lang = this.s.lang;
		data.mode = this.quiet ? 'quiet' : 'normal';
		data.device = this.isMobile() ? 'mobile' : 'desktop';
		data.version = this.cfg.v;

		if ( this.debug ) {
			// eslint-disable-next-line no-console
			console.info( '[Tactly]', event, data );
		}
		if ( this.preview ) {
			return;
		}

		if ( a.target !== 'metrika' ) {
			var dl = ( window.dataLayer = window.dataLayer || [] );
			dl.push( { tactly: null } );
			dl.push( { event: event, tactly: data } );
			if ( a.legacy && LEGACY[ event ] ) {
				dl.push( { event: LEGACY[ event ] } );
				if ( event === 'tactly_click' && params && params._legacy ) {
					dl.push( { event: params._legacy } );
				}
			}
		}
		if ( a.gtag ) {
			if ( typeof window.gtag === 'function' ) {
				var ga = {};
				Object.keys( data ).forEach( function ( k ) {
					ga[ k === 'version' ? 'tactly_version' : k ] = data[ k ];
				} );
				window.gtag( 'event', event, ga );
				if ( event === 'tactly_click' && data.channel_type === 'chat' ) {
					window.gtag( 'event', 'tactly_lead', { channel: data.channel, place: data.place, lang: data.lang, device: data.device } );
				}
			} else if ( this.debug ) {
				// eslint-disable-next-line no-console
				console.warn( '[Tactly] gtag() is not on the page, GA4 event not sent:', event );
			}
		}
		if ( a.target !== 'datalayer' && a.metrika ) {
			var goals = [];
			if ( event === 'tactly_click' && data.channel_type === 'chat' ) {
				goals.push( [ 'tactly_lead', { channel: data.channel } ], [ 'tactly_lead_' + data.channel ] );
			} else if ( event === 'tactly_panel_open' ) {
				goals.push( [ 'tactly_panel_open' ] );
			}
			goals.forEach( function ( g ) {
				if ( typeof window.ym === 'function' ) {
					window.ym( Number( a.metrika ), 'reachGoal', g[ 0 ], g[ 1 ] );
				} else if ( this.debug ) {
					// eslint-disable-next-line no-console
					console.warn( '[Tactly] ym() is not on the page, goal not sent:', g[ 0 ] );
				}
			}, this );
		}
	};

	/* ------------------------------ build ----------------------------- */

	Widget.prototype.mount = function () {
		var self = this;
		var cfg = this.cfg;

		if ( ! this.langs.length ) {
			return false;
		}
		if ( ! this.chats.length && ! this.profiles.length ) {
			this.track( 'tactly_error', { reason: 'no_channels' } );
			return false;
		}

		var host = HostClass ? new HostClass() : document.createElement( TAG );
		this.host = host;
		var important = {
			position: 'fixed',
			top: 'auto',
			left: 'auto',
			right: '0',
			bottom: '0',
			width: '0',
			height: '0',
			'min-width': '0',
			'min-height': '0',
			'max-width': 'none',
			'max-height': 'none',
			margin: '0',
			padding: '0',
			border: '0',
			display: 'block',
			opacity: '1',
			visibility: 'visible',
			transform: 'none',
			filter: 'none',
			'clip-path': 'none',
			contain: 'none',
			overflow: 'visible',
			float: 'none',
			'z-index': '2147483000',
		};
		Object.keys( important ).forEach( function ( k ) {
			host.style.setProperty( k, important[ k ], 'important' );
		} );

		var root = host.attachShadow ? host.attachShadow( { mode: 'open' } ) : host;
		try {
			var sheet = new CSSStyleSheet();
			sheet.replaceSync( CSS );
			root.adoptedStyleSheets = [ sheet ];
		} catch ( e ) {
			var style = document.createElement( 'style' );
			style.textContent = CSS;
			root.appendChild( style );
		}

		var t = h( 'div', 't' );
		this.t = t;
		t.style.setProperty( '--tactly-c', cfg.color || '#0F6476' );
		if ( cfg.siteFont && document.body ) {
			var ff = window.getComputedStyle( document.body ).fontFamily;
			if ( ff ) {
				t.style.setProperty( 'font-family', ff );
			}
		}
		root.appendChild( t );

		this.buildWidget();
		this.buildTab();
		this.buildPanel();

		this.mqMobile = window.matchMedia ? window.matchMedia( MOBILE_MQ ) : null;
		this.mqHover = window.matchMedia ? window.matchMedia( '(hover: hover)' ) : null;

		// Restore remembered state.
		var st = readState( this.ls );
		var now = Date.now();
		if ( st.hideUntil && st.hideUntil > now ) {
			this.s.hidden = true;
		} else if ( st.hideUntil ) {
			writeState( this.ls, { hideUntil: null } );
		}
		if ( ( this.ss && this.ss.getItem( KEY_TAB ) === '1' ) || ( st.tabUntil && st.tabUntil > now ) ) {
			this.s.tab = true;
		} else if ( st.tabUntil ) {
			writeState( this.ls, { tabUntil: null } );
		}

		var parent = breaksFixed( document.body ) ? document.documentElement : document.body || document.documentElement;
		parent.appendChild( host );

		this.timers.icon = new Timer( function () {
			self.nextIcon();
		}, Math.max( 1, Number( cfg.iconInterval ) || 2.5 ) * 1000, true );
		this.timers.lang = new Timer( function () {
			self.nextLang();
		}, Math.max( 5, Number( cfg.langInterval ) || 10 ) * 1000, true );
		this.timers.collapse = new Timer( function () {
			self.s.collapsed = true;
			self.sync();
		}, Math.max( 0, Number( cfg.collapseAfter ) || 0 ) * 1000, false );

		this.bindGlobal();
		this.renderLang();
		this.sync();

		var delay = Math.max( 0, Number( cfg.delay ) || 0 ) * 1000;
		if ( delay ) {
			this.timers.delay = new Timer( function () {
				self.show();
			}, delay, false );
			this.timers.delay.start();
		} else {
			this.show();
		}
		return true;
	};

	Widget.prototype.icon = function ( key ) {
		return svg( ( this.cfg.icons || {} )[ key ] || ( this.cfg.icons || {} ).chat );
	};

	Widget.prototype.channelName = function ( c ) {
		return ( c.names && ( c.names[ this.s.lang ] || c.names[ this.cfg.primary ] ) ) || c.key;
	};

	Widget.prototype.linkAttrs = function ( el, c ) {
		el.setAttribute( 'href', c.href );
		if ( isLinkTarget( c.href ) ) {
			el.setAttribute( 'target', '_blank' );
			el.setAttribute( 'rel', 'noopener' );
		}
	};

	Widget.prototype.bindClick = function ( el, c, place ) {
		var self = this;
		this.on( el, 'click', function () {
			self.track( 'tactly_click', { channel: c.key, channel_type: c.kind, place: place, _legacy: c.legacy } );
		} );
	};

	Widget.prototype.buildWidget = function () {
		var self = this;
		var t = this.t;
		var w = h( 'div', 'w' );
		this.w = w;

		/* pill */
		var pb = h( 'div', 'pb' );
		var single = this.direct ? this.chats[ 0 ] : null;
		var pill = h( single ? 'a' : 'button', 'pill', single ? null : { type: 'button' } );
		if ( single ) {
			this.linkAttrs( pill, single );
			this.bindClick( pill, single, 'single' );
		} else {
			this.on( pill, 'click', function () {
				self.openPanel( 'pill', pill );
			} );
		}
		this.stack = h( 'span', 'st' );
		pill.appendChild( this.stack );
		pb.appendChild( pill );
		this.pill = pill;

		var hc = this.cfg.hide || {};
		this.menuItems = [];
		if ( hc.controls ) {
			var grip = h( 'button', 'grip', { type: 'button' } );
			grip.appendChild( h( 'span', '', { 'aria-hidden': 'true' } ) );
			pb.appendChild( grip );
			this.grip = grip;
			this.bindGrip( grip );

			[ [ 'tab', 'menu_tab' ], [ 'h1', 'menu_1h' ], [ 'd1', 'menu_1d' ] ].forEach( function ( item ) {
				if ( hc[ item[ 0 ] ] ) {
					self.menuItems.push( item );
				}
			} );

			if ( this.menuItems.length ) {
				var hl = h( 'button', 'hl', { type: 'button', 'aria-haspopup': 'menu', 'aria-expanded': 'false' } );
				this.hlText = h( 'span', '', { dir: 'auto' } );
				hl.appendChild( this.hlText );
				hl.appendChild( svg( SVG_CHEVRON ) );
				pb.appendChild( hl );
				this.hl = hl;
				this.on( hl, 'click', function ( e ) {
					self.toggleMenu( e.detail === 0 );
				} );

				var mw = h( 'div', 'mw' );
				var menu = h( 'div', 'menu', { role: 'menu' } );
				this.menuButtons = this.menuItems.map( function ( item ) {
					var b = h( 'button', 'mi', { type: 'button', role: 'menuitem', tabindex: '-1', dir: 'auto' } );
					self.on( b, 'click', function ( e ) {
						if ( item[ 0 ] === 'tab' ) {
							self.toTab( 'menu', e.detail === 0 );
						} else {
							self.hideFor( item[ 0 ] === 'h1' ? '1h' : '1d' );
						}
					} );
					menu.appendChild( b );
					return b;
				} );
				this.on( menu, 'keydown', function ( e ) {
					self.menuKeys( e );
				} );
				mw.appendChild( menu );
				pb.appendChild( mw );
			}
		}
		w.appendChild( pb );

		/* circle */
		var cb = h( 'div', 'cb' );
		var fanList = this.chats.length > 1 ? this.chats : [];
		if ( fanList.length ) {
			var fan = h( 'div', 'fan', { 'aria-hidden': 'true' } );
			this.fanLabels = [];
			fanList.forEach( function ( c, i ) {
				var a = h( 'a', 'fi', { tabindex: '-1' } );
				self.linkAttrs( a, c );
				a.style.setProperty( 'transition-delay', ( ( fanList.length - 1 - i ) * 0.05 ) + 's' );
				var label = h( 'span', 'fl', { dir: 'auto' } );
				var ic = h( 'span', 'fc' );
				setBg( ic, c.bg );
				ic.appendChild( self.icon( c.icon ) );
				a.appendChild( label );
				a.appendChild( ic );
				self.fanLabels.push( [ label, c ] );
				self.bindClick( a, c, 'fan' );
				fan.appendChild( a );
			} );
			cb.appendChild( fan );
			this.on( cb, 'mouseenter', function () {
				self.setFan( true );
			} );
			this.on( cb, 'mouseleave', function () {
				self.setFan( false );
			} );
		}

		var cs = h( 'div', 'cs' );
		cs.appendChild( h( 'span', 'ring', { 'aria-hidden': 'true' } ) );
		var circle = h( single ? 'a' : 'button', 'circle', single ? null : { type: 'button', 'aria-expanded': 'false' } );
		if ( single ) {
			this.linkAttrs( circle, single );
			this.bindClick( circle, single, 'single' );
		} else {
			this.on( circle, 'click', function () {
				if ( self.s.open ) {
					self.closePanel();
				} else {
					self.openPanel( 'circle', circle );
				}
			} );
		}

		this.layers = [];
		var layerSrc = this.chats.length ? this.chats : [ { icon: 'chat', bg: this.cfg.color, ring: this.cfg.color } ];
		layerSrc.forEach( function ( c, i ) {
			var ly = h( 'span', 'ly' + ( i === 0 ? ' on' : '' ), { 'aria-hidden': 'true' } );
			setBg( ly, c.bg );
			var inner = h( 'i' );
			inner.appendChild( self.icon( c.icon ) );
			ly.appendChild( inner );
			circle.appendChild( ly );
			self.layers.push( ly );
		} );
		this.layerSrc = layerSrc;
		if ( ! single ) {
			var x = h( 'span', 'ly x', { 'aria-hidden': 'true' } );
			setBg( x, this.cfg.color );
			var xi = h( 'i' );
			xi.appendChild( svg( SVG_X ) );
			x.appendChild( xi );
			circle.appendChild( x );
			this.xLayer = x;
		}
		cs.appendChild( circle );
		cb.appendChild( cs );
		this.circle = circle;
		w.appendChild( cb );

		this.on( w, 'mouseenter', function () {
			clearTimeout( self.leaveTimer );
			if ( self.canHover() ) {
				self.s.hover = true;
				self.sync();
			}
		} );
		// A short grace period: a cursor that slips off the widget for a moment does not lose the hide link.
		this.on( w, 'mouseleave', function () {
			if ( self.s.dragging ) {
				return;
			}
			clearTimeout( self.leaveTimer );
			self.leaveTimer = setTimeout( function () {
				self.s.hover = false;
				self.s.menu = false;
				self.sync();
			}, LEAVE_DELAY );
		} );

		t.appendChild( w );
	};

	Widget.prototype.buildTab = function () {
		var self = this;
		var tab = h( 'button', 'tab', { type: 'button' } );
		tab.appendChild( svg( '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>' ) );
		var dots = h( 'span', 'dots', { 'aria-hidden': 'true' } );
		var rings = this.chats.map( function ( c ) {
			return c.ring;
		} );
		for ( var i = 0; i < 3; i++ ) {
			var b = h( 'b' );
			b.style.setProperty( 'background', rings[ i ] || DOT_COLORS[ i ] );
			dots.appendChild( b );
		}
		tab.appendChild( dots );
		this.on( tab, 'click', function ( e ) {
			self.restore( e.detail === 0 );
		} );
		this.tab = tab;
		this.t.appendChild( tab );
	};

	Widget.prototype.buildPanel = function () {
		var self = this;
		if ( this.direct ) {
			return;
		}
		var ov = h( 'button', 'ov', { type: 'button', tabindex: '-1' } );
		this.on( ov, 'click', function () {
			self.closePanel();
		} );
		this.ov = ov;

		var panel = h( 'div', 'panel', { role: 'dialog' } );
		panel.appendChild( h( 'div', 'grab', { 'aria-hidden': 'true' } ) );
		var ph = h( 'div', 'ph' );
		this.pt = h( 'div', 'pt', { dir: 'auto' } );
		this.ps = h( 'div', 'ps', { dir: 'auto' } );
		var px = h( 'button', 'px', { type: 'button' } );
		px.appendChild( svg( SVG_X ) );
		this.on( px, 'click', function () {
			self.closePanel();
		} );
		this.px = px;
		ph.appendChild( this.pt );
		ph.appendChild( this.ps );
		ph.appendChild( px );
		panel.appendChild( ph );

		var rows = h( 'div', 'rows' );
		this.rows = this.chats.map( function ( c ) {
			var a = h( 'a', 'row' );
			self.linkAttrs( a, c );
			var ic = h( 'span', 'ri' );
			setBg( ic, c.bg );
			ic.appendChild( self.icon( c.icon ) );
			var tx = h( 'span', 'rt' );
			var rn = h( 'span', 'rn', { dir: 'auto' } );
			var rs = h( 'span', 'rs', { dir: 'auto' } );
			tx.appendChild( rn );
			tx.appendChild( rs );
			a.appendChild( ic );
			a.appendChild( tx );
			a.appendChild( svg( SVG_ARROW ) );
			self.bindClick( a, c, 'panel' );
			rows.appendChild( a );
			return { a: a, rn: rn, rs: rs, c: c };
		} );
		panel.appendChild( rows );

		if ( this.profiles.length ) {
			var soc = h( 'div', 'soc' );
			this.sl = h( 'div', 'sl', { dir: 'auto' } );
			var sr = h( 'div', 'sr' );
			this.socials = this.profiles.map( function ( c ) {
				var a = h( 'a', 'si' );
				self.linkAttrs( a, c );
				setBg( a, c.bg );
				a.appendChild( self.icon( c.icon ) );
				self.bindClick( a, c, 'social' );
				sr.appendChild( a );
				return { a: a, c: c };
			} );
			soc.appendChild( this.sl );
			soc.appendChild( sr );
			panel.appendChild( soc );
		}

		this.on( panel, 'keydown', function ( e ) {
			self.trapFocus( e );
		} );
		this.panel = panel;
		this.t.appendChild( ov );
		this.t.appendChild( panel );
	};

	/* ---------------------------- texts ------------------------------ */

	Widget.prototype.renderPill = function () {
		var self = this;
		var stacked = this.cfg.langMode === 'rotate' && ! this.langLocked ? this.langs : [ this.lang() ];
		this.stack.textContent = '';
		this.versions = stacked.map( function ( l ) {
			var ver = h( 'span', 'ver', { 'data-lang': l.code, lang: l.code } );
			var l1 = h( 'span', 'l1', { dir: 'auto' } );
			var l2 = h( 'span', 'l2', { dir: 'auto' } );
			l1.textContent = l.t.line1;
			l2.textContent = l.t.line2;
			ver.appendChild( l1 );
			ver.appendChild( l2 );
			self.stack.appendChild( ver );
			return ver;
		} );
	};

	Widget.prototype.renderLang = function () {
		var self = this;
		var L = this.lang();
		var ui = L.ui || {};
		var t = L.t;

		if ( ! this.versions || ( this.versions.length === 1 && this.versions[ 0 ].getAttribute( 'data-lang' ) !== L.code ) || ( this.langLocked && this.versions.length > 1 ) ) {
			this.renderPill();
		}
		var cur = -1;
		this.versions.forEach( function ( v, i ) {
			if ( v.getAttribute( 'data-lang' ) === L.code ) {
				cur = i;
			}
		} );
		this.versions.forEach( function ( v, i ) {
			v.classList.toggle( 'up', i < cur );
			v.classList.toggle( 'down', i > cur );
			v.setAttribute( 'aria-hidden', i === cur ? 'false' : 'true' );
		} );

		this.t.setAttribute( 'lang', L.code );
		this.t.classList.toggle( 'is-rtl', RTL.test( L.code ) );

		if ( this.direct ) {
			var c = this.chats[ 0 ];
			var label = this.channelName( c ) + ( isLinkTarget( c.href ) ? ' (' + ( ui.new_tab || '' ) + ')' : '' );
			this.circle.setAttribute( 'aria-label', label );
		} else {
			this.circle.setAttribute( 'aria-label', this.s.open ? ui.close : ui.open );
		}
		if ( this.grip ) {
			var gripLabel = this.isLeft() && ui.grip_left ? ui.grip_left : ui.grip;
			this.grip.setAttribute( 'aria-label', gripLabel );
			this.grip.setAttribute( 'title', gripLabel );
		}
		if ( this.hl ) {
			this.hlText.textContent = ui.hide_link;
			this.menuButtons.forEach( function ( b, i ) {
				b.textContent = ui[ self.menuItems[ i ][ 1 ] ];
			} );
		}
		this.tab.setAttribute( 'aria-label', ui.expand );
		this.tab.setAttribute( 'title', ui.expand );

		( this.fanLabels || [] ).forEach( function ( p ) {
			p[ 0 ].textContent = self.channelName( p[ 1 ] );
		} );

		if ( this.panel ) {
			this.panel.setAttribute( 'aria-label', t.title || ui.contact || '' );
			this.pt.textContent = t.title;
			this.ps.textContent = t.subtitle;
			this.px.setAttribute( 'aria-label', ui.close );
			this.ov.setAttribute( 'aria-label', ui.close );
			this.rows.forEach( function ( r ) {
				r.rn.textContent = self.channelName( r.c );
				r.rs.textContent = t.chat;
			} );
			if ( this.sl ) {
				this.sl.textContent = t.social;
				this.socials.forEach( function ( s ) {
					var n = self.channelName( s.c );
					s.a.setAttribute( 'aria-label', n );
					s.a.setAttribute( 'title', n );
				} );
			}
		}
	};

	/* ---------------------------- state ------------------------------ */

	Widget.prototype.canHover = function () {
		return ! this.isMobile() && !! ( this.mqHover && this.mqHover.matches );
	};

	Widget.prototype.gone = function () {
		return this.s.tab || this.s.hidden || this.s.apiHidden;
	};

	Widget.prototype.deviceAllowed = function () {
		var show = this.cfg.show || {};
		return this.isMobile() ? show.mobile !== false : show.desktop !== false;
	};

	// Both pill lines left empty: only the circle is shown.
	Widget.prototype.hasPillText = function () {
		var t = ( this.lang() || {} ).t || {};
		return !! ( t.line1 || t.line2 );
	};

	// The widget sits in the bottom left corner instead of the bottom right one.
	Widget.prototype.isLeft = function () {
		return this.cfg.side === 'left';
	};

	Widget.prototype.sync = function () {
		var s = this.s;
		var t = this.t;
		var mobile = this.isMobile();
		var gone = this.gone();
		var pos = this.cfg.pos || {};
		var calm = this.quiet && ! s.hover && ! s.open;
		var pillOn = ! s.open && ! gone && this.hasPillText() && ( s.menu || s.hover || ( ! s.collapsed && ! this.quiet ) );

		t.style.setProperty( '--tactly-b', ( mobile ? pos.mb : pos.db ) + 'px' );
		t.style.setProperty( '--tactly-r', ( mobile ? pos.mr : pos.dr ) + 'px' );

		var cls = {
			'is-shown': s.shown && ! s.hidden && ! s.apiHidden && this.deviceAllowed(),
			'is-m': mobile,
			'no-hover': ! this.canHover(),
			'is-open': s.open,
			'is-pill': pillOn,
			'is-fan': s.fan && ! s.open && ! gone,
			'is-menu': s.menu && ! gone,
			'is-tab': s.tab && ! s.hidden && ! s.apiHidden,
			'is-gone': gone,
			'is-calm': calm,
			'is-ring': !! this.cfg.pulse && ! s.open && ! s.fan && ! calm && ! gone,
			'is-hover': s.hover,
			'is-drag': s.dragging,
			'is-left': this.isLeft(),
		};
		Object.keys( cls ).forEach( function ( k ) {
			t.classList.toggle( k, !! cls[ k ] );
		} );

		this.w.style.setProperty( 'transform', s.dragging || s.drag ? 'translateX(' + ( this.isLeft() ? -s.drag : s.drag ) + 'px)' : 'none' );

		this.layers.forEach( function ( ly, i ) {
			ly.classList.toggle( 'on', ! s.open && i === s.idx );
		} );
		if ( this.xLayer ) {
			this.xLayer.classList.toggle( 'on', s.open );
		}
		var cur = this.layerSrc[ s.idx ] || this.layerSrc[ 0 ];
		t.style.setProperty( '--tactly-ring', cur.ring || this.cfg.color );

		if ( ! this.direct ) {
			this.circle.setAttribute( 'aria-expanded', s.open ? 'true' : 'false' );
			var ui = this.lang().ui || {};
			this.circle.setAttribute( 'aria-label', s.open ? ui.close : ui.open );
		}
		if ( this.hl ) {
			this.hl.setAttribute( 'aria-expanded', s.menu ? 'true' : 'false' );
		}
		if ( this.panel ) {
			this.panel.setAttribute( 'aria-modal', mobile ? 'true' : 'false' );
			this.panel.setAttribute( 'aria-hidden', s.open ? 'false' : 'true' );
		}

		// Timers run only when they make sense.
		var active = cls[ 'is-shown' ] && ! gone && ! document.hidden;
		this.runTimer( 'icon', active && this.layers.length > 1 );
		this.runTimer( 'lang', active && this.cfg.langMode === 'rotate' && ! this.langLocked && this.langs.length > 1 );
	};

	Widget.prototype.runTimer = function ( name, on ) {
		var timer = this.timers[ name ];
		if ( ! timer ) {
			return;
		}
		if ( on && timer.id === null ) {
			timer.left = timer.ms;
			timer.resume();
		} else if ( ! on && timer.id !== null ) {
			timer.stop();
		}
	};

	Widget.prototype.show = function () {
		var s = this.s;
		s.shown = true;
		this.sync();
		if ( ! this.gone() && this.deviceAllowed() ) {
			this.startCollapse();
			if ( ! this.viewSent ) {
				this.viewSent = true;
				this.track( 'tactly_view' );
			}
		}
	};

	Widget.prototype.startCollapse = function () {
		if ( ( Number( this.cfg.collapseAfter ) || 0 ) > 0 ) {
			this.timers.collapse.start();
		}
	};

	Widget.prototype.nextIcon = function () {
		if ( this.s.fan || this.s.open || this.layers.length < 2 ) {
			return;
		}
		this.s.idx = ( this.s.idx + 1 ) % this.layers.length;
		this.sync();
	};

	Widget.prototype.nextLang = function () {
		if ( this.s.hover || this.s.open || this.s.menu || this.langLocked ) {
			return;
		}
		var i = this.codes.indexOf( this.s.lang );
		this.s.lang = this.codes[ ( i + 1 ) % this.codes.length ];
		this.renderLang();
	};

	Widget.prototype.setFan = function ( on ) {
		if ( on && ( ! this.canHover() || this.s.open || this.s.dragging ) ) {
			return;
		}
		if ( this.s.fan === on ) {
			return;
		}
		this.s.fan = on;
		this.sync();
		if ( on && ! this.fanSent ) {
			this.fanSent = true;
			this.track( 'tactly_fan_open' );
		}
	};

	Widget.prototype.openPanel = function ( from, opener ) {
		if ( this.direct || this.s.open || ! this.panel ) {
			return;
		}
		this.opener = opener || this.circle;
		this.s.open = true;
		this.s.menu = false;
		this.s.fan = false;
		this.renderLang();
		this.sync();
		this.track( 'tactly_panel_open', { from: from === 'pill' ? 'pill' : 'circle' } );

		var first = ( this.rows[ 0 ] && this.rows[ 0 ].a ) || ( this.socials && this.socials[ 0 ] && this.socials[ 0 ].a ) || this.px;
		var panel = this.panel;
		window.setTimeout( function () {
			if ( panel.isConnected ) {
				try {
					first.focus( { preventScroll: true } );
				} catch ( e ) {}
			}
		}, 60 );
	};

	Widget.prototype.closePanel = function () {
		if ( ! this.s.open ) {
			return;
		}
		this.s.open = false;
		this.s.hover = false;
		this.sync();
		var back = this.opener && this.opener.isConnected && this.t.classList.contains( 'is-pill' ) ? this.opener : this.circle;
		try {
			back.focus( { preventScroll: true } );
		} catch ( e ) {}
	};

	Widget.prototype.toggleMenu = function ( byKeyboard ) {
		this.s.menu = ! this.s.menu;
		this.sync();
		if ( this.s.menu && this.menuButtons.length ) {
			var first = this.menuButtons[ 0 ];
			if ( byKeyboard || ! this.canHover() ) {
				first.focus( { preventScroll: true } );
			}
		}
	};

	Widget.prototype.closeMenu = function ( focusLink ) {
		if ( ! this.s.menu ) {
			return;
		}
		this.s.menu = false;
		this.sync();
		if ( focusLink && this.hl ) {
			this.hl.focus( { preventScroll: true } );
		}
	};

	Widget.prototype.menuKeys = function ( e ) {
		var list = this.menuButtons;
		var i = list.indexOf( e.target );
		if ( e.key === 'ArrowDown' || e.key === 'ArrowUp' ) {
			e.preventDefault();
			var n = ( i + ( e.key === 'ArrowDown' ? 1 : -1 ) + list.length ) % list.length;
			list[ n ].focus();
		} else if ( e.key === 'Home' || e.key === 'End' ) {
			e.preventDefault();
			list[ e.key === 'Home' ? 0 : list.length - 1 ].focus();
		} else if ( e.key === 'Tab' ) {
			this.closeMenu( false );
		}
	};

	Widget.prototype.trapFocus = function ( e ) {
		if ( e.key !== 'Tab' || ! this.isMobile() || ! this.s.open ) {
			return;
		}
		var items = Array.prototype.slice.call( this.panel.querySelectorAll( 'a[href],button' ) );
		if ( ! items.length ) {
			return;
		}
		var active = this.host.shadowRoot ? this.host.shadowRoot.activeElement : document.activeElement;
		var first = items[ 0 ];
		var last = items[ items.length - 1 ];
		if ( e.shiftKey && active === first ) {
			e.preventDefault();
			last.focus();
		} else if ( ! e.shiftKey && active === last ) {
			e.preventDefault();
			first.focus();
		}
	};

	Widget.prototype.toTab = function ( how, byKeyboard ) {
		var s = this.s;
		var hadFocus = byKeyboard && this.host.shadowRoot && this.host.shadowRoot.activeElement;
		s.tab = true;
		s.open = false;
		s.menu = false;
		s.hover = false;
		s.fan = false;
		s.drag = 0;
		this.timers.collapse.stop();
		var hc = this.cfg.hide || {};
		if ( hc.remember === 'days' ) {
			writeState( this.ls, { tabUntil: Date.now() + Math.max( 1, Number( hc.days ) || 1 ) * 864e5 } );
		} else if ( this.ss ) {
			try {
				this.ss.setItem( KEY_TAB, '1' );
			} catch ( e ) {}
		}
		this.sync();
		this.track( 'tactly_collapse', { how: how } );
		if ( hadFocus ) {
			var tab = this.tab;
			window.setTimeout( function () {
				tab.focus( { preventScroll: true } );
			}, 30 );
		}
	};

	Widget.prototype.restore = function ( byKeyboard ) {
		var s = this.s;
		var wasTab = s.tab;
		s.tab = false;
		s.collapsed = false;
		s.drag = 0;
		writeState( this.ls, { tabUntil: null } );
		if ( this.ss ) {
			try {
				this.ss.removeItem( KEY_TAB );
			} catch ( e ) {}
		}
		this.sync();
		this.startCollapse();
		if ( wasTab ) {
			this.track( 'tactly_restore' );
		}
		if ( wasTab && byKeyboard ) {
			var target = this.t.classList.contains( 'is-pill' ) ? this.pill : this.circle;
			window.setTimeout( function () {
				try {
					target.focus( { preventScroll: true } );
				} catch ( e ) {}
			}, 30 );
		}
		if ( ! this.viewSent ) {
			this.show();
		}
	};

	Widget.prototype.hideFor = function ( period ) {
		var until = period === '1h' ? Date.now() + 36e5 : nextMidnight();
		writeState( this.ls, { hideUntil: until } );
		this.s.hidden = true;
		this.s.open = false;
		this.s.menu = false;
		this.s.hover = false;
		this.s.fan = false;
		this.timers.collapse.stop();
		this.sync();
		this.track( 'tactly_hide', { period: period } );
	};

	/* ----------------------------- grip ------------------------------ */

	Widget.prototype.bindGrip = function ( grip ) {
		var self = this;
		var startX = 0;
		var moved = false;
		var pid = null;

		this.on( grip, 'pointerdown', function ( e ) {
			if ( e.button !== undefined && e.button > 0 ) {
				return;
			}
			e.preventDefault();
			pid = e.pointerId;
			startX = e.clientX;
			moved = false;
			try {
				grip.setPointerCapture( e.pointerId );
			} catch ( err ) {}
			self.s.dragging = true;
			self.s.drag = 0;
			self.s.menu = false;
			self.s.fan = false;
			self.sync();
		} );
		this.on( grip, 'pointermove', function ( e ) {
			if ( ! self.s.dragging || e.pointerId !== pid ) {
				return;
			}
			// Dragging towards the screen edge folds the widget into the tab.
			var dx = Math.max( 0, self.isLeft() ? startX - e.clientX : e.clientX - startX );
			if ( dx > 4 ) {
				moved = true;
			}
			self.s.drag = dx;
			self.sync();
		} );
		var end = function ( e ) {
			if ( ! self.s.dragging || e.pointerId !== pid ) {
				return;
			}
			var threshold = self.isMobile() ? 60 : 70;
			var far = self.s.drag > threshold;
			self.s.dragging = false;
			if ( e.type === 'pointercancel' && ! far ) {
				self.s.drag = 0;
				self.sync();
				return;
			}
			if ( far || ! moved ) {
				self.toTab( moved ? 'grip_drag' : 'grip_click' );
			} else {
				self.s.drag = 0;
				self.sync();
			}
		};
		this.on( grip, 'pointerup', end );
		this.on( grip, 'pointercancel', end );
		this.on( grip, 'click', function ( e ) {
			// Pointer clicks are handled on pointerup; keyboard clicks have detail 0.
			if ( e.detail === 0 ) {
				self.toTab( 'grip_click', true );
			}
		} );
	};

	/* --------------------------- global events ------------------------ */

	Widget.prototype.bindGlobal = function () {
		var self = this;
		var onMq = function () {
			self.s.fan = false;
			self.s.hover = false;
			self.sync();
			if ( self.s.shown && ! self.viewSent ) {
				self.show();
			}
		};
		[ this.mqMobile, this.mqHover ].forEach( function ( mq ) {
			if ( ! mq ) {
				return;
			}
			if ( mq.addEventListener ) {
				self.on( mq, 'change', onMq );
			} else if ( mq.addListener ) {
				mq.addListener( onMq );
				self.listeners.push( [ mq, 'legacy', onMq ] );
			}
		} );

		this.on( document, 'keydown', function ( e ) {
			if ( e.key !== 'Escape' && e.key !== 'Esc' ) {
				return;
			}
			if ( self.s.menu ) {
				self.closeMenu( true );
			} else if ( self.s.open ) {
				self.closePanel();
			}
		} );

		this.on( document, 'pointerdown', function ( e ) {
			if ( ! self.s.open && ! self.s.menu ) {
				return;
			}
			var path = e.composedPath ? e.composedPath() : [];
			if ( path.indexOf( self.host ) > -1 ) {
				return;
			}
			if ( self.s.menu ) {
				self.closeMenu( false );
			}
			if ( self.s.open && ! self.isMobile() ) {
				self.s.open = false;
				self.sync();
			}
		}, true );

		this.on( document, 'visibilitychange', function () {
			var c = self.timers.collapse;
			if ( document.hidden ) {
				c.pause();
				if ( self.timers.delay ) {
					self.timers.delay.pause();
				}
			} else {
				c.resume();
				if ( self.timers.delay ) {
					self.timers.delay.resume();
				}
				// "Until tomorrow" may have passed while the tab was open.
				if ( self.s.hidden ) {
					var st = readState( self.ls );
					if ( ! st.hideUntil || st.hideUntil <= Date.now() ) {
						writeState( self.ls, { hideUntil: null } );
						self.s.hidden = false;
						self.s.collapsed = false;
						self.show();
					}
				}
			}
			self.sync();
		} );
	};

	Widget.prototype.destroy = function () {
		var self = this;
		clearTimeout( this.leaveTimer );
		Object.keys( this.timers ).forEach( function ( k ) {
			self.timers[ k ].stop();
		} );
		this.listeners.forEach( function ( l ) {
			if ( l[ 1 ] === 'legacy' ) {
				l[ 0 ].removeListener( l[ 2 ] );
			} else {
				l[ 0 ].removeEventListener( l[ 1 ], l[ 2 ], l[ 3 ] );
			}
		} );
		this.listeners = [];
		if ( this.host && this.host.parentNode ) {
			this.host.parentNode.removeChild( this.host );
		}
	};

	/* ------------------------------------------------------------------ */
	/* Boot and public API                                                 */
	/* ------------------------------------------------------------------ */

	var instance = null;

	function boot( cfg ) {
		if ( instance ) {
			instance.destroy();
			instance = null;
		}
		if ( ! cfg || ! document.body ) {
			return null;
		}
		var w = new Widget( cfg );
		if ( w.mount() ) {
			instance = w;
		}
		return instance;
	}

	var api = {
		version: '1.4.2',
		hide: function () {
			if ( instance ) {
				instance.s.apiHidden = true;
				instance.s.open = false;
				instance.s.menu = false;
				instance.sync();
			}
		},
		show: function () {
			if ( ! instance ) {
				return;
			}
			var s = instance.s;
			s.apiHidden = false;
			s.hidden = false;
			writeState( instance.ls, { hideUntil: null } );
			if ( s.tab ) {
				instance.restore();
			}
			s.collapsed = false;
			instance.show();
		},
		collapse: function () {
			if ( instance && ! instance.s.tab ) {
				instance.toTab( 'api' );
			}
		},
		open: function () {
			if ( instance && ! instance.gone() ) {
				instance.openPanel( 'circle', instance.circle );
			}
		},
		close: function () {
			if ( instance ) {
				instance.closePanel();
			}
		},
		setLang: function ( code ) {
			if ( ! instance ) {
				return false;
			}
			code = String( code || '' ).toLowerCase();
			if ( instance.codes.indexOf( code ) < 0 ) {
				return false;
			}
			instance.langLocked = true;
			instance.s.lang = code;
			instance.renderLang();
			instance.sync();
			instance.track( 'tactly_lang' );
			return true;
		},
		/* Internal: used by the admin preview to re-render with new settings. */
		_reload: function ( cfg ) {
			return !! boot( cfg );
		},
	};
	window.Tactly = api;

	function start() {
		if ( window.tactlyConfig ) {
			boot( window.tactlyConfig );
			try {
				document.dispatchEvent( new CustomEvent( 'tactly:ready', { detail: api } ) );
			} catch ( e ) {}
			return true;
		}
		return false;
	}

	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', function () {
			if ( ! start() ) {
				window.addEventListener( 'load', start );
			}
		} );
	} else if ( ! start() ) {
		// Config may be printed later by script optimizers: try again on load.
		window.addEventListener( 'load', start );
	}
} )();
