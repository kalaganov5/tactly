=== Tactly Contact Button ===
Contributors: kalaganov5
Tags: contact button, whatsapp, telegram, messenger, instagram
Requires at least: 6.0
Tested up to: 7.2
Requires PHP: 7.4
Stable tag: 1.4.2
License: MIT
License URI: https://opensource.org/licenses/MIT

Contact, with tact. Visitors open a chat with you in their messenger in one click, and the button never gets in their way.

== Description ==

Plugin page: [kalaganov5.com/tactly](https://kalaganov5.com/tactly/)

Tactly adds a floating “Any questions?” widget to the bottom right or bottom left corner of your site. One click opens a panel with your channels, and every chat button opens a conversation with you straight away, not a profile page.

The widget is polite:

* after 30 seconds the text folds into a small circle, hovering brings it back;
* the “Hide widget” link moves it to the screen edge, hides it for an hour or until tomorrow;
* the grip on the pill can be dragged towards the screen edge to tuck the widget away;
* on pages you choose (for example `/course/*`) it stays quiet: small and translucent.

Features:

* Chat channels: Instagram Direct, Facebook Messenger, Telegram, WhatsApp, Viber, Signal, LINE, VK messages, phone, SMS, email. Profile links: Instagram, Facebook, Telegram channel, VK, YouTube, TikTok, X, LinkedIn, any custom link. Add a service twice, reorder by drag and drop, switch off without deleting.
* Any number of languages, English and Russian out of the box. The language is picked by the visitor browser, by the page (Polylang, WPML or `<html lang>`), rotated with a smooth fade, or fixed. Ready texts and widget strings in English, Russian, German, Spanish, French, Italian, Portuguese, Polish, Ukrainian, Turkish, Dutch, Japanese and Chinese; right-to-left languages are supported.
* Display rules: hide on pages, show only on pages, quiet mode on pages (URL masks with `*`), desktop / phone switches, a per-page checkbox in the editor, and the `tactly_show` filter.
* Analytics: events in `dataLayer` for Google Tag Manager, optional direct sending to Google Analytics 4 (gtag) and Yandex Metrica, a GTM container file to import, debug mode.
* Isolated: Shadow DOM, `:host { all: initial }`, px units only, no global CSS. Themes and page builders do not change how the widget looks.
* Light: one deferred script, no jQuery, no external requests, about 13 KB gzipped.
* Live preview on the settings page, for desktop and phone, in every language.

No personal data and no cookies: the browser stores only whether the widget was folded or hidden.

= Privacy and external services =

The widget makes no requests to external servers and loads no third-party scripts. Channel buttons are plain links to the services you add (for example t.me or wa.me); they open only when a visitor clicks them. Analytics events are pushed to the `dataLayer` already on your page. Google Analytics 4 events and Yandex Metrica goals are sent only if you turn them on, and only through the GA4 tag or Metrica counter your site already runs.

Updates: twice a day, when WordPress checks for updates, the plugin asks GitHub (github.com and raw.githubusercontent.com) for its latest release. The request carries no site address or personal data. Turn it off with `add_filter( 'tactly_github_updates', '__return_false' );`.

= Source code =

The full source, issue tracker and development tools are on GitHub: https://github.com/kalaganov5/tactly

== Installation ==

1. Upload the `tactly` folder to `/wp-content/plugins/` or install the zip in Plugins → Add New → Upload.
2. Activate the plugin.
3. Open Settings → Tactly, fill in your channels and save.

New versions appear in Dashboard → Updates and in the Plugins list, like for any other plugin. Auto-updates are turned on once by default; turn them off with “Disable auto-updates” next to Tactly in the Plugins list, and they stay off.

== Frequently Asked Questions ==

= The Telegram button opens my channel, not a chat =

A chat needs a personal account or a bot username. A channel link always opens the channel. Add your channel as the “Telegram channel” profile instead.

= How do updates work without WordPress.org? =

The plugin checks its GitHub releases and offers the update in the usual place, with “View details”, “Update now” and the auto-update toggle. Auto-updates are on by default. Version 1.3.0 is the first with this check: an older version has to be replaced with the new zip once.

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

== Screenshots ==

1. The pill: two short lines and a circle that cycles through your messengers. It folds into a small circle after a while.
2. Hover the circle and your chat channels fan out: one click opens a conversation, not a profile.
3. The contact panel: every chat button opens the conversation straight away, profiles sit in a row below.
4. “Hide widget” moves it to the screen edge, hides it for an hour or until tomorrow. The grip can be dragged towards the edge.
5. On phones the panel is a bottom sheet with large buttons.
6. Settings → Tactly: channels from a catalog, drag to reorder, a live preview for desktop and phone.
7. Any number of languages: by visitor browser, by page (Polylang, WPML), rotated or fixed. Ready texts in 13 languages.
8. Where to show it: URL masks for hiding and quiet mode, desktop and phone, and a checkbox on each page.
9. Analytics: dataLayer events for Google Tag Manager, direct GA4 or Yandex Metrica, and a ready GTM container to import.

== Settings ==

* General: widget on, administrators only (test mode).
* Channels: list from the catalog, value (name or number, the plugin builds the link), optional button name, on/off, order.
* Languages and texts: language mode, rotation interval (5–15 s), per language: pill lines (up to 30 characters), panel title and subtitle, caption under chat buttons, title above profiles. Texts are shown exactly as saved: a field left empty stays empty (an empty field of another language takes the primary language text). Leave both pill lines empty to show only the circle.
* Look and behaviour: color (with a contrast warning), site font, bottom right or bottom left corner, offsets for desktop and phone, show delay, icon interval (1–6 s), fold after (0 = never), pulse.
* Hiding and where to show: “Hide widget” link and grip, menu items, how long the edge tab is remembered, URL masks, desktop / phone.
* Analytics: dataLayer / dataLayer and Metrica / Metrica only, counter number, Google Analytics 4 via gtag, debug mode, GTM import file.

== Hooks ==

* `tactly_show` (bool $show, WP_Post|null $post): show the widget on the current page.
* `tactly_config` (array $config, array $settings, string $mode): front-end config.
* `tactly_channel_catalog` (array $catalog): add or change services.
* `tactly_language_catalog` (array $catalog): languages offered in the admin.
* `tactly_default_languages` (array $codes): widget languages of a fresh install, primary first (default: English and Russian).
* `tactly_ui_strings` (array $strings, string $code): service strings of a language.
* `tactly_post_types` (array $types): post types with the “Hide the widget” checkbox.

== Changelog ==

= 1.4.2 =
* Links to the plugin page kalaganov5.com/tactly in the Plugins list, the About block and the update details.

= 1.4.1 =
* The "Hide widget" link is easier to reach with the mouse: it no longer disappears when the cursor slips off the widget on the way, and its click area is larger.

= 1.4.0 =
* Auto-updates are turned on once by default. Turning them off in the Plugins list is respected.
* Texts stay as you saved them: an empty field is no longer replaced with a ready text. Both pill lines empty show only the circle.

= 1.3.0 =
* New: updates from GitHub releases in Dashboard → Updates, with release details, one-click update and WordPress auto-updates. The installed folder name is kept.

= 1.2.0 =
* New: the widget can sit in the bottom left corner. Settings → Tactly → Look and behaviour → Corner of the screen. Everything is mirrored: the pill, the channel fan, the panel, the grip and the edge tab.

= 1.1.2 =
* Security hardening: inline admin and editor data is encoded so a translated string can never close the script tag.
* Removed a redundant core file include.

= 1.1.1 =
* Fix: the “Hide widget” menu no longer closes right after it opens with a mouse.
* Directory icon, banner and screenshots.

= 1.1.0 =
* Google Analytics 4 without GTM: optional direct sending with gtag(), plus tactly_lead for chat clicks.
* New channels: Viber, Signal, LINE, SMS, X and LinkedIn.
* Widget strings and ready texts in Spanish, French, Italian, Portuguese, Polish, Ukrainian, Turkish, Dutch, Japanese and Chinese.
* Right-to-left languages (Arabic, Hebrew, Persian, Urdu) are aligned to the right.
* New installs start with English and Russian; `tactly_default_languages` filter.
* Suggested text for the site privacy policy (Settings → Privacy).
* GTM container: tags and triggers named in English.
* The old iec_* events switch is shown only on sites that already use it.

= 1.0.2 =
* Plugin renamed to “Tactly Contact Button” for the WordPress.org directory; tested up to WordPress 7.2.
* New installs start with the site language (Russian, German or English) and no quiet-mode mask.
* Readme: privacy and external services, link to the source code.

= 1.0.1 =
* Performance: translated service strings are cached, so the widget config is built without parsing .mo files on every page view.

= 1.0.0 =
* First release.
