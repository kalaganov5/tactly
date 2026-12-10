// Builds the WordPress.org directory assets into .wordpress-org/:
// icon-128x128.png, icon-256x256.png, banner-772x250.png, banner-1544x500.png, screenshot-N.png.
//
// Icon and banner are drawn here. Screenshots are taken from a running Playground
// (tools/playground/blueprint.json) after tools/wporg/demo-site.php has filled it with
// demo settings and a demo front page: copy that file into the site root and open it once.
//
// node tools/wporg/build-assets.mjs [--only=icon,banner,shots] [--base=http://127.0.0.1:9400]
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch } from './cdp.mjs';

const root = join( dirname( fileURLToPath( import.meta.url ) ), '..', '..' );
const out = join( root, '.wordpress-org' );
const arg = ( name, def ) => ( process.argv.find( ( a ) => a.startsWith( `--${ name }=` ) ) || '' ).split( '=' )[ 1 ] || def;
const only = arg( 'only', 'icon,banner,shots' ).split( ',' );
const base = arg( 'base', 'http://127.0.0.1:9400' ).replace( /\/$/, '' );

mkdirSync( out, { recursive: true } );

// Channel icons straight from the plugin, so the art matches the widget.
const php = readFileSync( join( root, 'includes', 'class-tactly-channels.php' ), 'utf8' );
const open = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false"';
const icons = {};
for ( const m of php.matchAll( /'(\w+)'\s*=>\s*\$open \. '(.+?)',\n/g ) ) {
	icons[ m[ 1 ] ] = open + m[ 2 ];
}

const font = '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif';
const page = ( body, css ) => 'data:text/html;base64,' + Buffer.from( `<!doctype html><html><head><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0;padding:0}html,body{overflow:hidden;font-family:${ font };-webkit-font-smoothing:antialiased}${ css }</style></head><body>${ body }</body></html>` ).toString( 'base64' );

const ICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="100%" height="100%">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1A97AB"/><stop offset="1" stop-color="#0B5260"/></linearGradient></defs>
<rect width="256" height="256" fill="url(#g)"/>
<circle cx="170" cy="128" r="64" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="6"/>
<rect x="28" y="100" width="150" height="56" rx="28" fill="#fff"/>
<rect x="54" y="114" width="64" height="10" rx="5" fill="#0F6476"/>
<rect x="54" y="132" width="44" height="10" rx="5" fill="#0F6476" fill-opacity=".5"/>
<circle cx="170" cy="128" r="46" fill="#0F6476" stroke="#fff" stroke-width="8"/>
<path transform="translate(146 104) scale(2)" d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

// No Meta brands in banners (WordPress.org rule), so the fan shows other services.
const fanItems = [
	[ 'Telegram', 'telegram', 'linear-gradient(203deg,#37aee2 0%,#1e96c8 100%)' ],
	[ 'Viber', 'viber', '#7360F2' ],
	[ 'LINE', 'line', '#06C755' ],
];
const BANNER = `
<div class="glow"></div><div class="glow2"></div>
<div class="txt">
	<div class="name">Tactly</div>
	<div class="tag">A contact button with tact</div>
	<div class="sub">Visitors open a chat with you in one click.<br>The button steps aside when they ask it to.</div>
	<div class="chips"><span>13 languages</span><span>GTM &amp; GA4</span><span>No cookies</span></div>
</div>
<div class="wd">
	<div class="fan">${ fanItems.map( ( [ n, i, bg ] ) => `<div class="fi"><span class="fl">${ n }</span><span class="fc" style="background:${ bg }">${ icons[ i ] }</span></div>` ).join( '' ) }</div>
	<div class="row">
		<div class="pill"><span class="grip"></span><span class="l1">Any questions?</span><span class="l2">Our support team is here!</span></div>
		<div class="cb"><span class="ring"></span><span class="circle" style="background:#3A76F0">${ icons.signal }</span></div>
	</div>
</div>`;
const BANNER_CSS = `
body{width:772px;height:250px;position:relative;background:linear-gradient(115deg,#F6F9F9 0%,#EAF3F4 55%,#D6EBEE 100%)}
.glow{position:absolute;right:-80px;top:-120px;width:420px;height:420px;border-radius:50%;background:radial-gradient(circle,rgba(26,151,171,.20) 0%,rgba(26,151,171,0) 70%)}
.glow2{position:absolute;left:-120px;bottom:-200px;width:380px;height:380px;border-radius:50%;background:radial-gradient(circle,rgba(15,100,118,.08) 0%,rgba(15,100,118,0) 70%)}
.txt{position:absolute;left:44px;top:34px}
.name{font-size:44px;font-weight:800;letter-spacing:-1.2px;color:#0E3942;line-height:1}
.tag{margin-top:8px;font-size:19px;font-weight:600;color:#0F6476}
.sub{margin-top:10px;font-size:13.5px;line-height:1.45;color:#4A5B61}
.chips{margin-top:14px;display:flex;gap:6px}
.chips span{font-size:11px;font-weight:600;color:#0F6476;background:rgba(255,255,255,.8);border:1px solid rgba(15,100,118,.18);border-radius:20px;padding:3px 9px}
.wd{position:absolute;right:34px;bottom:22px;display:flex;flex-direction:column;align-items:flex-end}
.fan{display:flex;flex-direction:column;align-items:flex-end;gap:8px;margin-right:8px;margin-bottom:12px}
.fi{display:flex;align-items:center;gap:10px}
.fl{background:#fff;color:#1E2030;font-size:12.5px;font-weight:500;padding:6px 10px;border-radius:10px;box-shadow:0 4px 14px rgba(20,22,40,.14)}
.fc{width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(20,22,40,.2)}
.fc svg{width:24px;height:24px}
.row{display:flex;align-items:center}
.pill{position:relative;height:60px;margin-right:-30px;padding:0 44px 0 30px;border-radius:30px 0 0 30px;background:#0F6476;color:#fff;display:flex;flex-direction:column;justify-content:center;gap:2px;box-shadow:0 6px 18px rgba(20,22,40,.18)}
.grip{position:absolute;left:11px;top:18px;width:5px;height:24px;border-radius:3px;background:#fff;opacity:.4}
.l1,.l2{font-size:14px;line-height:1.3;white-space:nowrap}.l2{font-weight:500}
.cb{position:relative;width:60px;height:60px}
.ring{position:absolute;inset:-9px;border-radius:50%;border:3px solid #0F6476;opacity:.22}
.circle{position:absolute;inset:0;border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 16px rgba(20,22,40,.25)}
.circle svg{width:30px;height:30px}`;

// Screenshots: [file, caption, width, height, scale, mobile, path, action]. Captions go to readme.txt.
const HIDE_THEME = `(() => { const s = document.createElement('style'); s.textContent = '.wp-block-post-title,.wp-block-search{visibility:hidden!important}#adminmenu a[href*="plugin-check"]{display:none!important}'; document.head.appendChild(s); })()`;
const shadow = ( sel ) => `document.querySelector('tactly-widget').shadowRoot.querySelector('${ sel }')`;
const scrollTo = ( p, id ) => p.eval( `window.scrollTo( 0, document.getElementById( '${ id }' ).getBoundingClientRect().top + window.scrollY - 52 )` );
const center = async ( p, sel ) => p.eval( `(() => { const r = ${ shadow( sel ) }.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()` );
const SHOTS = [
	[ 'The pill: two short lines and a circle that cycles through your messengers. It folds into a small circle after a while.', 1280, 800, 1.5, false, '/', async () => {} ],
	[ 'Hover the circle and your chat channels fan out: one click opens a conversation, not a profile.', 1280, 800, 1.5, false, '/', async ( p ) => {
		const c = await center( p, '.circle' );
		await p.mouse( c.x - 200, c.y );
		await p.mouse( c.x, c.y );
		await p.sleep( 700 );
	} ],
	[ 'The contact panel: every chat button opens the conversation straight away, profiles sit in a row below.', 1280, 800, 1.5, false, '/', async ( p ) => {
		await p.eval( 'Tactly.open()' );
		await p.sleep( 700 );
	} ],
	[ '“Hide widget” moves it to the screen edge, hides it for an hour or until tomorrow. The grip can be dragged to the right.', 1280, 800, 1.5, false, '/', async ( p ) => {
		const c = await center( p, '.pill' );
		await p.mouse( c.x, c.y );
		await p.sleep( 400 );
		const h = await center( p, '.hl' );
		await p.mouse( h.x, h.y );
		await p.mouse( h.x, h.y, 'mousePressed' );
		await p.mouse( h.x, h.y, 'mouseReleased' );
		await p.sleep( 500 );
	} ],
	[ 'On phones the panel is a bottom sheet with large buttons.', 390, 844, 2, true, '/', async ( p ) => {
		await p.eval( 'Tactly.open()' );
		await p.sleep( 800 );
	} ],
	[ 'Settings → Tactly: channels from a catalog, drag to reorder, a live preview for desktop and phone.', 1440, 1000, 1.25, false, '/wp-admin/options-general.php?page=tactly', async ( p ) => {
		await scrollTo( p, 'tactly-channels' );
		await p.sleep( 1500 );
	} ],
	[ 'Any number of languages: by visitor browser, by page (Polylang, WPML), rotated or fixed. Ready texts in 13 languages.', 1440, 1000, 1.25, false, '/wp-admin/options-general.php?page=tactly', async ( p ) => {
		await scrollTo( p, 'tactly-languages' );
		await p.sleep( 1500 );
	} ],
	[ 'Where to show it: URL masks for hiding and quiet mode, desktop and phone, and a checkbox on each page.', 1440, 1000, 1.25, false, '/wp-admin/options-general.php?page=tactly', async ( p ) => {
		await scrollTo( p, 'tactly-where' );
		await p.sleep( 1500 );
	} ],
	[ 'Analytics: dataLayer events for Google Tag Manager, direct GA4 or Yandex Metrica, and a ready GTM container to import.', 1440, 1000, 1.25, false, '/wp-admin/options-general.php?page=tactly', async ( p ) => {
		await scrollTo( p, 'tactly-analytics' );
		await p.sleep( 1500 );
	} ],
];

const p = await launch();
try {
	if ( only.includes( 'icon' ) ) {
		for ( const size of [ 128, 256 ] ) {
			await p.viewport( size, size, 1 );
			await p.goto( page( ICON, `body{width:${ size }px;height:${ size }px}svg{display:block}` ), 300 );
			writeFileSync( join( out, `icon-${ size }x${ size }.png` ), await p.shot() );
		}
		writeFileSync( join( out, 'icon.svg' ), ICON.replace( ' width="100%" height="100%"', '' ) + '\n' );
		console.log( 'icon done' );
	}
	if ( only.includes( 'banner' ) ) {
		for ( const scale of [ 1, 2 ] ) {
			await p.viewport( 772, 250, scale );
			await p.goto( page( BANNER, BANNER_CSS ), 400 );
			writeFileSync( join( out, `banner-${ 772 * scale }x${ 250 * scale }.png` ), await p.shot() );
		}
		console.log( 'banner done' );
	}
	if ( only.includes( 'shots' ) ) {
		const captions = [];
		for ( const [ i, [ caption, w, h, scale, mobile, path, action ] ] of SHOTS.entries() ) {
			await p.viewport( w, h, scale, mobile );
			await p.goto( base + path, 2500 );
			await p.eval( HIDE_THEME );
			await action( p );
			writeFileSync( join( out, `screenshot-${ i + 1 }.png` ), await p.shot() );
			captions.push( `${ i + 1 }. ${ caption }` );
			console.log( `screenshot-${ i + 1 }` );
		}
		console.log( '\nreadme.txt:\n\n== Screenshots ==\n\n' + captions.join( '\n' ) );
	}
} finally {
	await p.close();
}
