=== Tactly Contact Button ===
Contributors: kalaganov5
Tags: contact button, whatsapp, telegram, messenger, instagram
Requires at least: 6.0
Tested up to: 7.2
Requires PHP: 7.4
Stable tag: 1.0.2
License: MIT
License URI: https://opensource.org/licenses/MIT

Contact, with tact. Visitors open a chat with you in their messenger in one click, and the button never gets in their way.

== Description ==

Tactly adds a floating “Any questions?” widget to the bottom right corner of your site. One click opens a panel with your channels, and every chat button opens a conversation with you straight away, not a profile page.

The widget is polite:

* after 30 seconds the text folds into a small circle, hovering brings it back;
* the “Hide widget” link moves it to the screen edge, hides it for an hour or until tomorrow;
* the grip on the pill can be dragged to the right to tuck the widget away;
* on pages you choose (for example `/course/*`) it stays quiet: small and translucent.

Features:

* Chat channels: Instagram Direct, Facebook Messenger, Telegram, WhatsApp, VK messages, phone, email. Profile links: Instagram, Facebook, Telegram channel, VK, YouTube, TikTok, any custom link. Add a service twice, reorder by drag and drop, switch off without deleting.
* Any number of languages. The language is picked by the visitor browser, by the page (Polylang, WPML or `<html lang>`), rotated with a smooth fade, or fixed.
* Display rules: hide on pages, show only on pages, quiet mode on pages (URL masks with `*`), desktop / phone switches, a per-page checkbox in the editor, and the `tactly_show` filter.
* Analytics: events in `dataLayer` for Google Tag Manager, optional direct goals in Yandex Metrica, a GTM container file to import, debug mode.
* Isolated: Shadow DOM, `:host { all: initial }`, px units only, no global CSS. Themes and page builders do not change how the widget looks.
* Light: one deferred script, no jQuery, no external requests, about 13 KB gzipped.
* Live preview on the settings page, for desktop and phone, in every language.

No personal data and no cookies: the browser stores only whether the widget was folded or hidden.

= Privacy and external services =

The plugin makes no requests to external servers and loads no third-party scripts. Channel buttons are plain links to the services you add (for example t.me or wa.me); they open only when a visitor clicks them. Analytics events are pushed to the `dataLayer` already on your page; Yandex Metrica goals are sent only if you turn them on and your site already runs a Metrica counter.

= Source code =

The full source, issue tracker and development tools are on GitHub: https://github.com/kalaganov5/tactly

== Installation ==

1. Upload the `tactly` folder to `/wp-content/plugins/` or install the zip in Plugins → Add New → Upload.
2. Activate the plugin.
3. Open Settings → Tactly, fill in your channels and save.

== Frequently Asked Questions ==

= The Telegram button opens my channel, not a chat =

A chat needs a personal account or a bot username. A channel link always opens the channel. Add your channel as the “Telegram channel” profile instead.

= How do I hide the widget on one page? =

Tick “Hide the widget on this page” in the editor sidebar, or add the page path to “Do not show on pages”.

= Does it work with caching plugins? =

Yes. Display rules depend on the URL only, so cached pages stay correct. After saving the settings, clear the page cache.

= How do I control the widget from my own code? =

Use the JavaScript API:

`Tactly.hide()` hides the widget until reload, without remembering.
`Tactly.show()` shows it, even if the visitor hid it.
`Tactly.collapse()` moves it to the edge tab.
`Tactly.open()` / `Tactly.close()` open or close the channel panel.
`Tactly.setLang('de')` switches the language and stops rotation.

The `tactly:ready` event fires on `document` when the widget is mounted. Example: `Tactly.collapse()` when a lesson video starts.

= Which events are sent? =

`tactly_click` (channel, channel_type, place), `tactly_panel_open` (from), `tactly_view`, `tactly_fan_open`, `tactly_collapse` (how), `tactly_hide` (period), `tactly_restore`, `tactly_lang`, `tactly_error` (reason). Every event also carries lang, mode, device and version in the nested `tactly` object. Account names, phone numbers and emails are never sent.

== Settings ==

* General: widget on, administrators only (test mode).
* Channels: list from the catalog, value (name or number, the plugin builds the link), optional button name, on/off, order.
* Languages and texts: language mode, rotation interval (5–15 s), per language: pill lines (up to 30 characters), panel title and subtitle, caption under chat buttons, title above profiles.
* Look and behaviour: color (with a contrast warning), site font, offsets for desktop and phone, show delay, icon interval (1–6 s), fold after (0 = never), pulse.
* Hiding and where to show: “Hide widget” link and grip, menu items, how long the edge tab is remembered, URL masks, desktop / phone.
* Analytics: dataLayer / dataLayer and Metrica / Metrica only, counter number, old `iec_*` events, debug mode, GTM import file.

== Hooks ==

* `tactly_show` (bool $show, WP_Post|null $post): show the widget on the current page.
* `tactly_config` (array $config, array $settings, string $mode): front-end config.
* `tactly_channel_catalog` (array $catalog): add or change services.
* `tactly_language_catalog` (array $catalog): languages offered in the admin.
* `tactly_ui_strings` (array $strings, string $code): service strings of a language.
* `tactly_post_types` (array $types): post types with the “Hide the widget” checkbox.

== Changelog ==

= 1.0.2 =
* Plugin renamed to “Tactly Contact Button” for the WordPress.org directory; tested up to WordPress 7.2.
* New installs start with the site language (Russian, German or English) and no quiet-mode mask.
* Readme: privacy and external services, link to the source code.

= 1.0.1 =
* Performance: translated service strings are cached, so the widget config is built without parsing .mo files on every page view.

= 1.0.0 =
* First release.
