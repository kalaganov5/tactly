// Minimal Chrome DevTools Protocol client for headless screenshots (Node 22+, no dependencies).
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CANDIDATES = [
	process.env.CHROME_PATH,
	'C:/Program Files/Google/Chrome/Application/chrome.exe',
	'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
	'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
	'/usr/bin/google-chrome',
	'/usr/bin/chromium',
].filter( Boolean );

const sleep = ( ms ) => new Promise( ( r ) => setTimeout( r, ms ) );

export async function launch( { port = 9333, lang = 'en-US' } = {} ) {
	const bin = CANDIDATES.find( ( p ) => existsSync( p ) );
	if ( ! bin ) {
		throw new Error( 'Chrome not found, set CHROME_PATH' );
	}
	const profile = mkdtempSync( join( tmpdir(), 'tactly-shots-' ) );
	const proc = spawn( bin, [
		'--headless=new', `--remote-debugging-port=${ port }`, `--user-data-dir=${ profile }`,
		'--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--force-color-profile=srgb',
		`--lang=${ lang }`, '--window-size=1440,900', 'about:blank',
	], { stdio: 'ignore' } );

	let target;
	for ( let i = 0; i < 50 && ! target; i++ ) {
		await sleep( 200 );
		try {
			const list = await ( await fetch( `http://127.0.0.1:${ port }/json/list` ) ).json();
			target = list.find( ( t ) => t.type === 'page' );
		} catch ( e ) {}
	}
	if ( ! target ) {
		proc.kill();
		throw new Error( 'Chrome did not start' );
	}

	const ws = new WebSocket( target.webSocketDebuggerUrl );
	await new Promise( ( r, j ) => {
		ws.onopen = r;
		ws.onerror = j;
	} );
	let id = 0;
	const pending = new Map();
	const listeners = [];
	ws.onmessage = ( m ) => {
		const msg = JSON.parse( m.data );
		if ( msg.id && pending.has( msg.id ) ) {
			const { resolve, reject } = pending.get( msg.id );
			pending.delete( msg.id );
			msg.error ? reject( new Error( msg.error.message ) ) : resolve( msg.result );
		} else if ( msg.method ) {
			listeners.forEach( ( l ) => l( msg ) );
		}
	};
	const send = ( method, params = {} ) => new Promise( ( resolve, reject ) => {
		const n = ++id;
		pending.set( n, { resolve, reject } );
		ws.send( JSON.stringify( { id: n, method, params } ) );
	} );

	await send( 'Page.enable' );
	await send( 'Runtime.enable' );

	const page = {
		send,
		async viewport( width, height, scale = 1, mobile = false ) {
			await send( 'Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile } );
			await send( 'Emulation.setTouchEmulationEnabled', { enabled: mobile } );
		},
		async goto( url, wait = 1500 ) {
			const loaded = new Promise( ( r ) => {
				const l = ( msg ) => {
					if ( msg.method === 'Page.loadEventFired' ) {
						listeners.splice( listeners.indexOf( l ), 1 );
						r();
					}
				};
				listeners.push( l );
			} );
			await send( 'Page.navigate', { url } );
			await Promise.race( [ loaded, sleep( 30000 ) ] );
			await sleep( wait );
		},
		async eval( expression ) {
			const res = await send( 'Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true } );
			if ( res.exceptionDetails ) {
				throw new Error( res.exceptionDetails.exception?.description || res.exceptionDetails.text );
			}
			return res.result.value;
		},
		async mouse( x, y, type = 'mouseMoved' ) {
			await send( 'Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', buttons: type === 'mousePressed' ? 1 : 0, clickCount: type === 'mouseMoved' ? 0 : 1, pointerType: 'mouse' } );
		},
		async shot( clip ) {
			const params = { format: 'png', captureBeyondViewport: false };
			if ( clip ) {
				params.clip = { ...clip, scale: 1 };
			}
			const { data } = await send( 'Page.captureScreenshot', params );
			return Buffer.from( data, 'base64' );
		},
		sleep,
		async close() {
			try {
				await send( 'Browser.close' );
			} catch ( e ) {}
			ws.close();
			await sleep( 500 );
			proc.kill();
			try {
				rmSync( profile, { recursive: true, force: true } );
			} catch ( e ) {}
		},
	};
	return page;
}
