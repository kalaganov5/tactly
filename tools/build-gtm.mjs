// Builds assets/gtm/gtm-container-tactly.json: a GTM container export with
// Tactly variables, triggers and tags. Run: node tools/build-gtm.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join( dirname( fileURLToPath( import.meta.url ) ), '..' );
const ids = { account: '0', container: '0' };
const base = { accountId: ids.account, containerId: ids.container };
let next = 1;
const id = () => String( next++ );

const T = ( key, value ) => ( { type: 'TEMPLATE', key, value } );
const B = ( key, value ) => ( { type: 'BOOLEAN', key, value: value ? 'true' : 'false' } );

// Variables.
const dlvKeys = [ 'channel', 'channel_type', 'place', 'lang', 'mode', 'device', 'how', 'period', 'from' ];
const variable = dlvKeys.map( ( key ) => ( {
	...base,
	variableId: id(),
	name: `DLV Tactly ${ key }`,
	type: 'v',
	parameter: [ { type: 'INTEGER', key: 'dataLayerVersion', value: '2' }, B( 'setDefaultValue', false ), T( 'name', `tactly.${ key }` ) ],
	fingerprint: '0',
	formatValue: {},
} ) );
variable.push(
	{ ...base, variableId: id(), name: 'Tactly GA4 ID', type: 'c', parameter: [ T( 'value', 'G-XXXXXXXXXX' ) ], fingerprint: '0', formatValue: {} },
	{ ...base, variableId: id(), name: 'Tactly Metrika ID', type: 'c', parameter: [ T( 'value', '00000000' ) ], fingerprint: '0', formatValue: {} }
);

// Triggers.
const eq = ( arg0, arg1, type = 'EQUALS' ) => ( { type, parameter: [ T( 'arg0', arg0 ), T( 'arg1', arg1 ) ] } );
const trChat = { ...base, triggerId: id(), name: 'Tactly: chat click', type: 'CUSTOM_EVENT', customEventFilter: [ eq( '{{_event}}', 'tactly_click' ) ], filter: [ eq( '{{DLV Tactly channel_type}}', 'chat' ) ], fingerprint: '0' };
const trProfile = { ...base, triggerId: id(), name: 'Tactly: profile click', type: 'CUSTOM_EVENT', customEventFilter: [ eq( '{{_event}}', 'tactly_click' ) ], filter: [ eq( '{{DLV Tactly channel_type}}', 'profile' ) ], fingerprint: '0' };
const trAll = { ...base, triggerId: id(), name: 'Tactly: all events', type: 'CUSTOM_EVENT', customEventFilter: [ eq( '{{_event}}', '^tactly_', 'MATCH_REGEX' ) ], fingerprint: '0' };
const trPanel = { ...base, triggerId: id(), name: 'Tactly: panel open', type: 'CUSTOM_EVENT', customEventFilter: [ eq( '{{_event}}', 'tactly_panel_open' ) ], fingerprint: '0' };
const trigger = [ trChat, trProfile, trAll, trPanel ];

// Tags.
const params = ( keys ) => ( {
	type: 'LIST',
	key: 'eventSettingsTable',
	list: keys.map( ( k ) => ( { type: 'MAP', map: [ T( 'parameter', k ), T( 'parameterValue', `{{DLV Tactly ${ k }}}` ) ] } ) ),
} );
const tagCommon = { tagFiringOption: 'ONCE_PER_EVENT', monitoringMetadata: { type: 'MAP' }, consentSettings: { consentStatus: 'NOT_SET' }, fingerprint: '0' };
const ga4 = ( name, eventName, keys, triggerId ) => ( {
	...base,
	tagId: id(),
	name,
	type: 'gaawe',
	parameter: [ B( 'sendEcommerceData', false ), T( 'eventName', eventName ), params( keys ), T( 'measurementIdOverride', '{{Tactly GA4 ID}}' ) ],
	firingTriggerId: [ triggerId ],
	...tagCommon,
} );
const html = ( name, code, triggerId ) => ( {
	...base,
	tagId: id(),
	name,
	type: 'html',
	parameter: [ T( 'html', `<script>\n${ code }\n</script>` ), B( 'supportDocumentWrite', false ) ],
	firingTriggerId: [ triggerId ],
	...tagCommon,
} );

const tag = [
	ga4( 'Tactly: lead', 'tactly_lead', [ 'channel', 'place', 'lang', 'device' ], trChat.triggerId ),
	ga4( 'Tactly: all events', '{{Event}}', [ 'channel', 'channel_type', 'place', 'lang', 'mode', 'device', 'how', 'period', 'from' ], trAll.triggerId ),
	html(
		'Tactly: lead (Yandex Metrica)',
		[
			'(function () {',
			'  if (typeof ym !== "function") return;',
			'  var id = Number({{Tactly Metrika ID}});',
			'  var ch = {{DLV Tactly channel}};',
			'  ym(id, "reachGoal", "tactly_lead", { channel: ch });',
			'  ym(id, "reachGoal", "tactly_lead_" + ch);',
			'})();',
		].join( '\n' ),
		trChat.triggerId
	),
	html(
		'Tactly: panel open (Yandex Metrica)',
		[ '(function () {', '  if (typeof ym !== "function") return;', '  ym(Number({{Tactly Metrika ID}}), "reachGoal", "tactly_panel_open");', '})();' ].join( '\n' ),
		trPanel.triggerId
	),
];

const container = {
	exportFormatVersion: 2,
	exportTime: '2026-12-10 00:00:00',
	containerVersion: {
		path: 'accounts/0/containers/0/versions/0',
		...base,
		containerVersionId: '0',
		container: {
			path: 'accounts/0/containers/0',
			...base,
			name: 'Tactly',
			publicId: 'GTM-TACTLY',
			usageContext: [ 'WEB' ],
			fingerprint: '0',
			tagManagerUrl: '',
		},
		tag,
		trigger,
		variable,
		builtInVariable: [ { ...base, type: 'EVENT', name: 'Event' } ],
		fingerprint: '0',
		tagManagerUrl: '',
	},
};

const out = join( root, 'assets', 'gtm', 'gtm-container-tactly.json' );
mkdirSync( dirname( out ), { recursive: true } );
writeFileSync( out, JSON.stringify( container, null, 2 ) + '\n' );
console.log( 'Written', out );
