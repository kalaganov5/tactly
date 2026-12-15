# Tactly

**Contact, with tact.** A WordPress plugin that adds a polite contact button: visitors open a chat with you in Instagram Direct, Messenger, Telegram, WhatsApp and more in one click, and the widget never gets in their way.

*Связь без навязчивости · Kontakt mit Taktgefühl*

Plugin page: **[kalaganov5.com/tactly](https://kalaganov5.com/tactly/)** · Download: [latest release](https://github.com/kalaganov5/tactly/releases/latest)

- A pill with text and a circle where channel icons rotate. A click opens a panel; every chat button opens a conversation straight away, not a profile.
- Profiles (Instagram, Facebook, YouTube, TikTok, X, LinkedIn, Telegram channel, VK, custom links) sit as a row of icons under “Follow us”.
- Out of the way: folds into a circle after 30 s, quiet mode on pages you choose, a “Hide widget” menu (to the edge, for 1 hour, until tomorrow), a grip you drag towards the edge, an edge tab.
- Bottom right or bottom left corner, with its own offsets for desktop and phone.
- Any number of languages: by visitor browser, by page (Polylang / WPML / `<html lang>`), rotated with a fade, or fixed.
- Analytics: `dataLayer` events for Google Tag Manager, optional direct sending to Google Analytics 4 (`gtag()`) and Yandex Metrica, a GTM container to import.
- Isolated from theme styles (Shadow DOM, `:host { all: initial }`, px only), one deferred script, no dependencies, no external requests from the widget, ~13 KB gzipped.
- Updates from GitHub releases in **Dashboard → Updates**, with one-click update and WordPress auto-updates.
- Settings → Tactly with live preview for desktop and phone.

Requirements: WordPress 6.0+, PHP 7.4+.

## Install

Download `tactly.zip` from [Releases](../../releases) and upload it in **Plugins → Add New → Upload Plugin**, or clone this repository into `wp-content/plugins/tactly`. Then open **Settings → Tactly**, fill in your channels and save.

Updates: the plugin header has `Update URI: https://github.com/kalaganov5/tactly`, so WordPress takes updates from this repository's releases, never from WordPress.org. Twice a day the plugin reads the latest release tag through the `github.com/…/releases/latest` redirect (no API rate limit) and its `readme.txt`, and offers `tactly.zip` from that release. Auto-updates are turned on once by default (the plugin is added to the core `auto_update_plugins` list the first time an admin page loads); **Disable auto-updates** in the Plugins list turns them off for good. Skip the default with `add_filter( 'tactly_auto_update_default', '__return_false' );`. Each release must have `tactly.zip` attached and a tag like `v1.3.0` that matches the plugin version.

## Channels

| Channel | Type | You enter | Link |
| --- | --- | --- | --- |
| Instagram Direct | chat | account name | `https://ig.me/m/NAME` |
| Facebook Messenger | chat | page name or ID | `https://m.me/PAGE` |
| Telegram | chat | user or bot | `https://t.me/NAME` |
| WhatsApp | chat | number, digits | `https://wa.me/NUMBER` |
| VK messages | chat | community | `https://vk.me/NAME` |
| Viber | chat | number, digits | `viber://chat?number=%2BNUMBER` (opens the Viber app) |
| Signal | chat | number, digits | `https://signal.me/#p/+NUMBER` |
| LINE | chat | official account ID | `https://line.me/R/ti/p/@ID` |
| Phone | chat | number | `tel:+NUMBER` |
| SMS | chat | number | `sms:+NUMBER` |
| Email | chat | address | `mailto:ADDRESS` |
| Instagram, Facebook, Telegram channel, VK, YouTube, TikTok, X | profile | name | profile URL |
| LinkedIn | profile | `in/name` or `company/name` | `https://www.linkedin.com/in/name/` |
| Custom link | profile | https URL, name, icon | as entered |

Pasted links like `https://t.me/name` or `@name` are cleaned up automatically. New services: the `tactly_channel_catalog` filter.

## Display rules

Decided in PHP, so hidden pages do not load the script at all:

1. Widget off, or “administrators only” and the visitor is not an admin → hidden.
2. Per-page checkbox “Hide the widget on this page” → hidden.
3. Path matches “Do not show on pages” → hidden.
4. “Show only on pages” is filled and the path does not match → hidden.
5. `tactly_show` filter.
6. Path matches “Quiet mode on pages” → quiet mode.

Masks are matched against the URL path: `*` means any characters, `/course/*` matches `/course/lesson-3` and `/course/a/b`. Desktop / phone is decided in the browser: up to 767 px wide is a phone.

## JavaScript API

```js
Tactly.hide();          // hide until reload, not remembered
Tactly.show();          // show, even if the visitor hid it
Tactly.collapse();      // move to the edge tab
Tactly.open();          // open the channel panel
Tactly.close();
Tactly.setLang('de');   // switch language, stop rotation

document.addEventListener('tactly:ready', () => {
  document.querySelector('video')?.addEventListener('play', () => Tactly.collapse());
});
```

## Analytics

One visitor action = one `push`. Parameters live in the nested `tactly` object, which is reset before every event:

```js
window.dataLayer.push({ tactly: null });
window.dataLayer.push({
  event: 'tactly_click',
  tactly: { channel: 'tg', channel_type: 'chat', place: 'panel', lang: 'de', mode: 'normal', device: 'mobile', version: '1.4.2' }
});
```

| Event | When | Own parameters |
| --- | --- | --- |
| `tactly_click` | click on a channel | `channel`, `channel_type` (chat / profile), `place` (panel / fan / single / social) |
| `tactly_panel_open` | panel opened | `from` (pill / circle) |
| `tactly_view` | widget shown, once per page | |
| `tactly_fan_open` | fan opened on hover, once per page | |
| `tactly_collapse` | moved to the edge | `how` (menu / grip_click / grip_drag / api) |
| `tactly_hide` | hidden for a while | `period` (1h / 1d) |
| `tactly_restore` | restored from the edge tab | |
| `tactly_lang` | `Tactly.setLang()` called | |
| `tactly_error` | misconfiguration, e.g. no channels | `reason` |

No personal data: account names, phone numbers and emails never reach `dataLayer`.

**GTM.** Settings → Tactly → “Download the GTM import file” gives a container ([`assets/gtm/gtm-container-tactly.json`](assets/gtm/gtm-container-tactly.json)) with Data Layer variables, triggers “Tactly: chat click / profile click / all events / panel open”, a GA4 tag `tactly_lead`, a GA4 tag for all events and two Metrica tags. Import with **Merge**, then set the GA4 measurement ID and the Metrica counter in the two constant variables (the downloaded file already has your saved counter number). Mark `tactly_lead` as a key event in GA4.

**Metrica goals** (JavaScript event): `tactly_lead`, `tactly_lead_<channel>` (`tactly_lead_tg`, `tactly_lead_wa`…), `tactly_panel_open`. Direct sending without GTM uses the same names. Do not enable direct sending if GTM already has Metrica tags: goals will be counted twice.

**GA4 without GTM.** “Also send events to Google Analytics 4 with gtag()” sends every event with `gtag('event', …)` (the `version` parameter becomes `tactly_version`) and an extra `tactly_lead` for chat clicks. Use it when GA4 is installed without GTM, for example with Site Kit; do not combine it with GA4 tags for Tactly in GTM.

**Legacy.** Sites that already had “Duplicate old iec_* events” turned on keep the switch: it also pushes `iec_show`, `iec_click`, `iec_error_setting` for containers built for an older widget. It is hidden on new installs.

**Debug.** Add `?tactly_debug=1` to any URL or turn on debug mode: every event is logged with `console.info`.

## Hooks

| Filter | Arguments |
| --- | --- |
| `tactly_show` | `bool $show, WP_Post\|null $post` |
| `tactly_config` | `array $config, array $settings, string $mode` |
| `tactly_channel_catalog` | `array $catalog` |
| `tactly_language_catalog` | `array $catalog` |
| `tactly_default_languages` | `array $codes` |
| `tactly_ui_strings` | `array $strings, string $code` |
| `tactly_post_types` | `array $types` |
| `tactly_github_updates` | `bool $enabled` — return `false` to stop update checks on GitHub |
| `tactly_auto_update_default` | `bool $enabled` — return `false` to keep auto-updates off on new installs |

## Translations

Admin strings and the widget service strings (hide menu, Close, screen reader labels) are in `languages/`: Russian and German are bundled, English is the source; language packs from translate.wordpress.org take priority. The widget reads service strings in the *widget* language, which can differ from the site locale. Service strings and starting texts are also bundled for Spanish, French, Italian, Portuguese, Polish, Ukrainian, Turkish, Dutch, Japanese and Chinese (`includes/data-widget-strings.php`), so the widget speaks these languages even where no language pack is installed. Other languages fall back to English. Right-to-left languages (Arabic, Hebrew, Persian, Urdu) are aligned to the right automatically.

New installs start with English and Russian (Russian first on Russian sites); change this with the `tactly_default_languages` filter.

## Development

```
tactly.php                 bootstrap
includes/                  PHP classes: channels, i18n, settings, rules, config, frontend, admin, meta
assets/js/tactly.js        the widget (custom element <tactly-widget>, Shadow DOM)
assets/js/admin.js         settings page: channels, languages, live preview
assets/js/editor.js        block editor checkbox
assets/gtm/                GTM container
languages/                 .pot, ru_RU, de_DE
tools/                     generators (GTM file, translations), Playground blueprint
```

No build step. Useful commands:

```sh
node tools/build-gtm.mjs     # regenerate the GTM container
node tools/i18n.mjs          # rebuild .po/.mo from languages/tactly.pot (needs msgfmt)
composer install && composer lint   # PHPCS with WordPress Coding Standards
git archive --format=zip --prefix=tactly/ -o tactly.zip HEAD   # installable zip without dev files
```

Try it in WordPress Playground:

```sh
npx @wp-playground/cli server --mount-dir "$(pwd)" /wordpress/wp-content/plugins/tactly --blueprint=tools/playground/blueprint.json --login
```

## Uninstall

Deleting the plugin removes the `tactly_settings` and `tactly_l10n` options and the `_tactly_hide` post meta (on every site of a multisite network).

## License

[MIT](LICENSE) © Vladimir Kalaganov, [kalaganov5.com](https://kalaganov5.com/). Need a change or help with the setup? [Write on Telegram](https://t.me/kalaganov5).
