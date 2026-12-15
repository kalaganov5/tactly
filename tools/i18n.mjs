// Builds languages/tactly-ru_RU.po/.mo and tactly-de_DE.po/.mo from languages/tactly.pot.
// Run after `npm run pot` (or the xgettext command in README): node tools/i18n.mjs
// Needs msgfmt (GNU gettext) in PATH.
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join( dirname( fileURLToPath( import.meta.url ) ), '..' );
const potFile = join( root, 'languages', 'tactly.pot' );

const T = {
	'Tactly': [ 'Tactly', 'Tactly' ],
	'Settings': [ 'Настройки', 'Einstellungen' ],
	'Developer site': [ 'Сайт разработчика', 'Website des Entwicklers' ],
	'Plugin page': [ 'Страница плагина', 'Plugin-Seite' ],
	'Reset all Tactly settings to defaults?': [ 'Сбросить все настройки Tactly к стандартным?', 'Alle Tactly-Einstellungen auf Standard zurücksetzen?' ],
	'Remove the language “%s” and its texts?': [ 'Удалить язык «%s» и его тексты?', 'Die Sprache „%s“ und ihre Texte entfernen?' ],
	'primary': [ 'основной', 'Hauptsprache' ],
	'Copied': [ 'Скопировано', 'Kopiert' ],
	'White text on this color has a contrast of %s:1, below 4.5:1. Choose a darker color so the text stays readable.': [
		'Контраст белого текста на этом цвете %s:1, меньше 4,5:1. Выберите цвет темнее, чтобы текст читался.',
		'Weißer Text auf dieser Farbe hat einen Kontrast von %s:1, weniger als 4,5:1. Wählen Sie eine dunklere Farbe, damit der Text lesbar bleibt.',
	],
	'Fill in at least one channel: without channels the widget is not shown.': [ 'Заполните хотя бы один канал: без каналов виджет не показывается.', 'Füllen Sie mindestens einen Kanal aus: ohne Kanäle wird das Widget nicht angezeigt.' ],
	'Preview could not be updated.': [ 'Не удалось обновить предпросмотр.', 'Die Vorschau konnte nicht aktualisiert werden.' ],
	'Your website': [ 'Ваш сайт', 'Ihre Website' ],
	'Sorry, you are not allowed to do that.': [ 'У вас нет прав на это действие.', 'Sie sind dazu leider nicht berechtigt.' ],
	'The GTM file is missing.': [ 'Файл для GTM не найден.', 'Die GTM-Datei fehlt.' ],
	'Chat': [ 'Переписка', 'Chat' ],
	'Profile': [ 'Профиль', 'Profil' ],
	'Drag to reorder or use the arrow keys': [ 'Перетащите или нажимайте стрелки, чтобы поменять порядок', 'Ziehen oder Pfeiltasten nutzen, um die Reihenfolge zu ändern' ],
	'Move %s: arrow up or down': [ 'Переместить %s: стрелка вверх или вниз', '%s verschieben: Pfeil nach oben oder unten' ],
	'Name': [ 'Название', 'Name' ],
	'Button name (optional)': [ 'Название кнопки (необязательно)', 'Name der Schaltfläche (optional)' ],
	'Button name': [ 'Название кнопки', 'Name der Schaltfläche' ],
	'Icon': [ 'Иконка', 'Symbol' ],
	'Check the value: expected %s.': [ 'Проверьте значение: нужно %s.', 'Prüfen Sie den Wert: erwartet wird %s.' ],
	'Enabled': [ 'Включён', 'Aktiv' ],
	'Remove %s': [ 'Удалить %s', '%s entfernen' ],
	'Pill, line 1': [ 'Плашка, строка 1', 'Leiste, Zeile 1' ],
	'Pill, line 2': [ 'Плашка, строка 2', 'Leiste, Zeile 2' ],
	'Panel title': [ 'Заголовок панели', 'Titel des Panels' ],
	'Panel subtitle': [ 'Подзаголовок панели', 'Untertitel des Panels' ],
	'Caption under a chat button': [ 'Подпись под кнопкой канала', 'Text unter einer Chat-Schaltfläche' ],
	'Title above profiles': [ 'Заголовок над профилями', 'Titel über den Profilen' ],
	'Make primary': [ 'Сделать основным', 'Als Hauptsprache festlegen' ],
	'Remove language': [ 'Удалить язык', 'Sprache entfernen' ],
	'a contact button that does not get in the way': [ 'кнопка связи, которая не мешает', 'ein Kontaktknopf, der nicht stört' ],
	'Reset to defaults': [ 'Сбросить к стандартным', 'Auf Standard zurücksetzen' ],
	'Save Changes': [ 'Сохранить изменения', 'Änderungen speichern' ],
	'1. General': [ '1. Основное', '1. Allgemein' ],
	'Widget is on': [ 'Виджет включён', 'Widget ist aktiv' ],
	'Show to administrators only (test mode)': [ 'Показывать только администратору (тест)', 'Nur Administratoren zeigen (Testmodus)' ],
	'Visitors do not see the widget while you set it up.': [ 'Посетители не видят виджет, пока вы его настраиваете.', 'Besucher sehen das Widget nicht, während Sie es einrichten.' ],
	'2. Channels': [ '2. Каналы связи', '2. Kanäle' ],
	'A chat channel opens a conversation with you: it is a button in the panel and rotates in the circle. A profile opens a page, profile or channel: profiles are a row of icons at the bottom of the panel. Drag ⋮⋮ to reorder.': [
		'Переписка открывает чат с вами: такие каналы стоят кнопками в панели и меняются в кружке. Профиль ведёт на страницу, профиль или канал: такие ссылки стоят рядом значков внизу панели «Мы в соцсетях». Порядок меняется перетаскиванием за ⋮⋮.',
		'Ein Chat-Kanal öffnet ein Gespräch mit Ihnen: Er ist eine Schaltfläche im Panel und wechselt im Kreis. Ein Profil öffnet eine Seite, ein Profil oder einen Kanal: Profile stehen als Symbolreihe unten im Panel. Reihenfolge per Ziehen an ⋮⋮ ändern.',
	],
	'Add a channel': [ 'Добавить канал', 'Kanal hinzufügen' ],
	'+ Add a channel': [ '+ Добавить канал', '+ Kanal hinzufügen' ],
	'Profile, page, channel': [ 'Профиль, страница, канал', 'Profil, Seite, Kanal' ],
	'3. Languages and texts': [ '3. Языки и тексты', '3. Sprachen und Texte' ],
	'Which language to show': [ 'Какой язык показывать', 'Welche Sprache anzeigen' ],
	'Visitor language': [ 'По языку посетителя', 'Sprache des Besuchers' ],
	'from the browser settings': [ 'по настройкам браузера', 'aus den Browsereinstellungen' ],
	'Page language': [ 'Как у страницы', 'Sprache der Seite' ],
	'Polylang, WPML or <html lang>': [ 'Polylang, WPML или <html lang>', 'Polylang, WPML oder <html lang>' ],
	'All languages in turn': [ 'Все языки по очереди', 'Alle Sprachen abwechselnd' ],
	'the pill text changes smoothly': [ 'текст плашки плавно сменяется', 'der Text der Leiste wechselt sanft' ],
	'Always the primary language': [ 'Всегда основной язык', 'Immer die Hauptsprache' ],
	'Change language every': [ 'Смена языка раз в', 'Sprache wechseln alle' ],
	's, through all languages below': [ 'с, по кругу все языки из списка ниже', 's, reihum durch alle Sprachen unten' ],
	'Languages': [ 'Языки', 'Sprachen' ],
	'Add a language': [ 'Добавить язык', 'Sprache hinzufügen' ],
	'+ Add a language': [ '+ Добавить язык', '+ Sprache hinzufügen' ],
	'An empty field takes the text of the primary language. The primary language is shown when the visitor language is not in the list.': [
		'Пустое поле берёт текст основного языка. Основной язык показывается, если языка посетителя нет в списке.',
		'Ein leeres Feld übernimmt den Text der Hauptsprache. Die Hauptsprache wird angezeigt, wenn die Sprache des Besuchers nicht in der Liste ist.',
	],
	'4. Look and behaviour': [ '4. Вид и поведение', '4. Aussehen und Verhalten' ],
	'Widget color': [ 'Цвет виджета', 'Farbe des Widgets' ],
	'Font': [ 'Шрифт', 'Schrift' ],
	'Use the site font': [ 'Шрифт как у сайта', 'Schrift der Website verwenden' ],
	'Only the font family is taken from the site, sizes stay the same.': [ 'С сайта берётся только гарнитура, размеры остаются свои.', 'Von der Website wird nur die Schriftfamilie übernommen, die Größen bleiben gleich.' ],
	'Could not rename the update folder.': [ 'Не удалось переименовать папку обновления.', 'Der Update-Ordner konnte nicht umbenannt werden.' ],
	'Corner of the screen': [ 'Угол экрана', 'Bildschirmecke' ],
	'Bottom right': [ 'Справа внизу', 'Unten rechts' ],
	'Bottom left': [ 'Слева внизу', 'Unten links' ],
	'Offset bottom / side, desktop': [ 'Отступ снизу / сбоку, ПК', 'Abstand unten / seitlich, Desktop' ],
	'Offset bottom / side, phone': [ 'Отступ снизу / сбоку, телефон', 'Abstand unten / seitlich, Telefon' ],
	'Show after page load in': [ 'Задержка показа после загрузки', 'Anzeigen nach dem Laden in' ],
	's': [ 'с', 's' ],
	'Change icons every': [ 'Смена иконок раз в', 'Symbole wechseln alle' ],
	'Fold into the circle after': [ 'Свернуть в кружок через', 'In den Kreis einklappen nach' ],
	's, 0 = never': [ 'с, 0 = не сворачивать', 's, 0 = nie' ],
	'Pulse': [ 'Пульс', 'Puls' ],
	'Pulsing ring around the circle': [ 'Пульсирующее кольцо вокруг круга', 'Pulsierender Ring um den Kreis' ],
	'5. Hiding and where to show': [ '5. Скрытие и где показывать', '5. Ausblenden und wo anzeigen' ],
	'“Hide widget” link and the grip': [ 'Ссылка «Скрыть виджет» и ручка', 'Link „Widget ausblenden“ und Griff' ],
	'Visitors can move the widget to the edge or hide it for a while.': [ 'Посетитель может убрать виджет к краю или скрыть на время.', 'Besucher können das Widget an den Rand schieben oder für eine Weile ausblenden.' ],
	'Menu items': [ 'Пункты меню', 'Menüpunkte' ],
	'Move to the edge': [ 'Свернуть к краю', 'An den Rand' ],
	'Hide for 1 hour': [ 'Скрыть на 1 час', 'Für 1 Stunde ausblenden' ],
	'Hide until tomorrow': [ 'Скрыть до завтра', 'Bis morgen ausblenden' ],
	'Remember the edge tab': [ 'Помнить язычок', 'Randlasche merken' ],
	'until the browser session ends': [ 'до конца сессии браузера', 'bis zum Ende der Browsersitzung' ],
	'for': [ 'на', 'für' ],
	'days': [ 'дн.', 'Tage' ],
	'Do not show on pages': [ 'Не показывать на страницах', 'Nicht anzeigen auf Seiten' ],
	'Show only on pages': [ 'Показывать только на страницах', 'Nur anzeigen auf Seiten' ],
	'empty = everywhere': [ 'пусто = везде', 'leer = überall' ],
	'Quiet mode on pages': [ 'Тихий режим на страницах', 'Ruhemodus auf Seiten' ],
	'One mask per line, starting with /. * means any characters: /course/* matches /course/lesson-3 and /course/a/b. To hide the widget on a single page, tick the box in the editor of that page.': [
		'Одна маска в строке, начинается с /. * означает любые символы: /course/* подходит под /course/lesson-3 и /course/a/b. Скрыть виджет на отдельной странице можно галочкой в редакторе этой страницы.',
		'Eine Maske pro Zeile, beginnt mit /. * steht für beliebige Zeichen: /course/* passt auf /course/lesson-3 und /course/a/b. Auf einer einzelnen Seite blenden Sie das Widget per Häkchen im Editor dieser Seite aus.',
	],
	'Show on desktop': [ 'Показывать на ПК', 'Auf dem Desktop anzeigen' ],
	'Show on phones': [ 'Показывать на телефонах', 'Auf Telefonen anzeigen' ],
	'Phone = screen up to 767 px wide.': [ 'Телефон = экран шириной до 767 px.', 'Telefon = Bildschirm bis 767 px Breite.' ],
	'6. Analytics and Google Tag Manager': [ '6. Аналитика и Google Tag Manager', '6. Analytics und Google Tag Manager' ],
	'Where to send events': [ 'Куда отправлять события', 'Wohin Ereignisse senden' ],
	'dataLayer only (Google Tag Manager)': [ 'Только dataLayer (Google Tag Manager)', 'Nur dataLayer (Google Tag Manager)' ],
	'dataLayer and directly to Yandex Metrica': [ 'dataLayer и напрямую в Метрику', 'dataLayer und direkt an Yandex Metrica' ],
	'Yandex Metrica only (site without GTM)': [ 'Только в Метрику (сайт без GTM)', 'Nur Yandex Metrica (Website ohne GTM)' ],
	'If Metrica tags are already set up in GTM, do not turn on direct sending: goals will be counted twice.': [
		'Если теги Метрики уже настроены в GTM, не включайте прямую отправку: цели задвоятся.',
		'Wenn Metrica-Tags bereits in GTM eingerichtet sind, aktivieren Sie das direkte Senden nicht: Ziele werden doppelt gezählt.',
	],
	'Yandex Metrica counter number': [ 'Номер счётчика Яндекс Метрики', 'Nummer des Yandex-Metrica-Zählers' ],
	'needed only for direct sending; the Metrica counter itself must be on the site': [ 'нужен только для прямой отправки; сам счётчик Метрики должен стоять на сайте', 'nur für das direkte Senden nötig; der Metrica-Zähler selbst muss auf der Website sein' ],
	'Duplicate old iec_* events': [ 'Дублировать старые события iec_*', 'Alte iec_*-Ereignisse zusätzlich senden' ],
	'For GTM containers with triggers of the old widget: iec_show, iec_click, iec_error_setting.': [
		'Для контейнеров GTM с триггерами старого виджета: iec_show, iec_click, iec_error_setting.',
		'Für GTM-Container mit Triggern des alten Widgets: iec_show, iec_click, iec_error_setting.',
	],
	'Debug mode (events in the browser console)': [ 'Режим отладки (события в консоли браузера)', 'Debug-Modus (Ereignisse in der Browserkonsole)' ],
	'Also available on any page with ?tactly_debug=1.': [ 'Также на любой странице с параметром ?tactly_debug=1.', 'Auch auf jeder Seite mit ?tactly_debug=1.' ],
	'Events in dataLayer': [ 'События в dataLayer', 'Ereignisse im dataLayer' ],
	'Goals for Metrica and the GA4 key event': [ 'Цели для Метрики и ключевое событие GA4', 'Ziele für Metrica und das GA4-Schlüsselereignis' ],
	'Download the GTM import file': [ 'Скачать файл для импорта в GTM', 'GTM-Importdatei herunterladen' ],
	'Copy the goal list': [ 'Скопировать список целей', 'Zielliste kopieren' ],
	'Import: GTM → Admin → Import container → Merge. After import set the GA4 measurement ID and the Metrica counter number in the two constant variables.': [
		'Импорт: GTM → Администрирование → Импорт контейнера → «Объединить». После импорта укажите идентификатор потока GA4 и номер счётчика Метрики в двух переменных-константах.',
		'Import: GTM → Verwaltung → Container importieren → Zusammenführen. Danach die GA4-Mess-ID und die Metrica-Zählernummer in den zwei Konstanten-Variablen eintragen.',
	],
	'Preview': [ 'Предпросмотр', 'Vorschau' ],
	'Device': [ 'Устройство', 'Gerät' ],
	'Desktop': [ 'ПК', 'Desktop' ],
	'Phone': [ 'Телефон', 'Telefon' ],
	'Preview language': [ 'Язык предпросмотра', 'Sprache der Vorschau' ],
	'Widget preview': [ 'Предпросмотр виджета', 'Vorschau des Widgets' ],
	'Quiet mode': [ 'Тихий режим', 'Ruhemodus' ],
	'Also send events to Google Analytics 4 with gtag()': [ 'Также отправлять события в Google Analytics 4 через gtag()', 'Ereignisse zusätzlich mit gtag() an Google Analytics 4 senden' ],
	'For sites where GA4 is installed without GTM, for example with Site Kit. Chat clicks also send tactly_lead: mark it as a key event in GA4. Do not turn on if GA4 tags for Tactly are set up in GTM: events will be counted twice.': [
		'Для сайтов, где GA4 подключён без GTM, например через Site Kit. Клик по переписке также отправляет tactly_lead: отметьте его в GA4 как ключевое событие. Не включайте, если теги GA4 для Tactly настроены в GTM: события посчитаются дважды.',
		'Für Websites, auf denen GA4 ohne GTM eingebunden ist, zum Beispiel mit Site Kit. Klicks auf Chats senden zusätzlich tactly_lead: Markieren Sie es in GA4 als Schlüsselereignis. Nicht aktivieren, wenn GA4-Tags für Tactly in GTM eingerichtet sind: Ereignisse würden doppelt gezählt.',
	],
	'Email': [ 'Email', 'E-Mail' ],
	'SMS': [ 'SMS', 'SMS' ],
	'Suggested text:': [ 'Предлагаемый текст:', 'Textvorschlag:' ],
	'This site shows a contact widget (Tactly Contact Button) with links to our messengers and social profiles.': [
		'На сайте работает виджет связи (Tactly Contact Button) со ссылками на наши мессенджеры и страницы в соцсетях.',
		'Diese Website zeigt ein Kontakt-Widget (Tactly Contact Button) mit Links zu unseren Messengern und Social-Media-Profilen.',
	],
	'The widget does not use cookies and does not collect personal data. To remember whether you folded or hid the widget, it stores a small technical record in your browser (localStorage and sessionStorage); it is never sent to our server.': [
		'Виджет не использует cookie и не собирает персональные данные. Чтобы помнить, свернули ли вы виджет или скрыли его, он хранит небольшую техническую запись в вашем браузере (localStorage и sessionStorage); она никогда не отправляется на наш сервер.',
		'Das Widget verwendet keine Cookies und erhebt keine personenbezogenen Daten. Um sich zu merken, ob Sie das Widget eingeklappt oder ausgeblendet haben, speichert es einen kleinen technischen Eintrag in Ihrem Browser (localStorage und sessionStorage); er wird nie an unseren Server gesendet.',
	],
	'When you click a messenger or social network button, you leave this site and the chosen service (for example Telegram, WhatsApp or Facebook) processes your data under its own privacy policy.': [
		'Когда вы нажимаете кнопку мессенджера или соцсети, вы уходите с сайта, и выбранный сервис (например, Telegram, WhatsApp или Facebook) обрабатывает ваши данные по своей политике конфиденциальности.',
		'Wenn Sie auf die Schaltfläche eines Messengers oder sozialen Netzwerks klicken, verlassen Sie diese Website, und der gewählte Dienst (zum Beispiel Telegram, WhatsApp oder Facebook) verarbeitet Ihre Daten gemäß seiner eigenen Datenschutzerklärung.',
	],
	'If this site uses web analytics, the widget reports anonymous interaction events (for example which channel was clicked) to the analytics tools described elsewhere in this policy. Account names, phone numbers and email addresses are never sent.': [
		'Если на сайте используется веб-аналитика, виджет передаёт анонимные события взаимодействия (например, по какому каналу кликнули) в инструменты аналитики, описанные в других разделах этой политики. Имена аккаунтов, номера телефонов и адреса почты никогда не передаются.',
		'Wenn diese Website Webanalyse nutzt, meldet das Widget anonyme Interaktionsereignisse (zum Beispiel, welcher Kanal angeklickt wurde) an die an anderer Stelle dieser Erklärung beschriebenen Analysewerkzeuge. Kontonamen, Telefonnummern und E-Mail-Adressen werden nie übermittelt.',
	],
	'in/name or company/name': [ 'in/имя или company/название', 'in/name oder company/name' ],
	'official account ID without @': [ 'ID официального аккаунта без @', 'ID des offiziellen Kontos ohne @' ],
	'Changes right away as you edit; reaches the site after “Save Changes”.': [ 'Меняется сразу при правке полей, на сайт попадает после «Сохранить изменения».', 'Ändert sich sofort beim Bearbeiten; auf der Website nach „Änderungen speichern“.' ],
	'About the plugin': [ 'О плагине', 'Über das Plugin' ],
	'Contact, with tact': [ 'Связь без навязчивости', 'Kontakt mit Taktgefühl' ],
	'Developer: %s, WordPress webmaster for small businesses.': [ 'Разработчик: %s, WordPress-вебмастер для малого бизнеса.', 'Entwickler: %s, WordPress-Webmaster für kleine Unternehmen.' ],
	'Vladimir Kalaganov': [ 'Владимир Калаганов', 'Vladimir Kalaganov' ],
	'Message on Telegram': [ 'Написать в Telegram', 'In Telegram schreiben' ],
	'Need a change, another site or help with the setup? Write to me.': [ 'Нужна доработка, другой сайт или помощь с настройкой? Напишите, отвечу.', 'Brauchen Sie eine Anpassung, eine weitere Website oder Hilfe bei der Einrichtung? Schreiben Sie mir.' ],
	'Tactly %1$s · Development: %2$s': [ 'Tactly %1$s · Разработка: %2$s', 'Tactly %1$s · Entwicklung: %2$s' ],
	'account name without @': [ 'имя аккаунта без @', 'Kontoname ohne @' ],
	'page name or ID': [ 'имя или ID страницы', 'Seitenname oder ID' ],
	'user or bot without @': [ 'пользователь или бот без @', 'Benutzer oder Bot ohne @' ],
	'A chat needs a personal account or a bot: a link to a channel opens the channel, not a chat.': [
		'Для переписки нужен личный аккаунт или бот: ссылка на канал откроет канал, а не чат.',
		'Für einen Chat braucht es ein persönliches Konto oder einen Bot: Ein Link zu einem Kanal öffnet den Kanal, keinen Chat.',
	],
	'number, digits only': [ 'номер, только цифры', 'Nummer, nur Ziffern' ],
	'community address': [ 'адрес сообщества', 'Adresse der Community' ],
	'number in international format': [ 'номер в международном формате', 'Nummer im internationalen Format' ],
	'email address': [ 'адрес почты', 'E-Mail-Adresse' ],
	'account name': [ 'имя аккаунта', 'Kontoname' ],
	'page address': [ 'адрес страницы', 'Seitenadresse' ],
	'channel name': [ 'имя канала', 'Kanalname' ],
	'group address': [ 'адрес группы', 'Gruppenadresse' ],
	'channel handle': [ 'имя канала', 'Kanal-Handle' ],
	'account': [ 'аккаунт', 'Konto' ],
	'full address https://…': [ 'полный адрес https://…', 'vollständige Adresse https://…' ],
	'Hide the widget on this page': [ 'Скрыть виджет на этой странице', 'Widget auf dieser Seite ausblenden' ],
	'Settings were reset to defaults.': [ 'Настройки сброшены к стандартным.', 'Die Einstellungen wurden auf Standard zurückgesetzt.' ],
	'Direct sending to Yandex Metrica is on, but the counter number is empty: goals will not be sent.': [
		'Включена прямая отправка в Метрику, но номер счётчика не указан: цели не будут отправляться.',
		'Das direkte Senden an Yandex Metrica ist aktiv, aber die Zählernummer fehlt: Ziele werden nicht gesendet.',
	],
	'%1$s: “%2$s” does not look right, expected %3$s. The channel is saved, please check it.': [
		'%1$s: «%2$s» не похоже на верное значение, нужно %3$s. Канал сохранён, проверьте его.',
		'%1$s: „%2$s“ sieht nicht richtig aus, erwartet wird %3$s. Der Kanal ist gespeichert, bitte prüfen.',
	],
	'Hide widget': [ 'Скрыть виджет', 'Widget ausblenden' ],
	'Close': [ 'Закрыть', 'Schließen' ],
	'Open contact panel': [ 'Открыть панель связи', 'Kontaktpanel öffnen' ],
	'Open widget': [ 'Развернуть виджет', 'Widget öffnen' ],
	'Drag right to collapse': [ 'Потяните вправо, чтобы свернуть', 'Nach rechts ziehen zum Einklappen' ],
	'Drag left to collapse': [ 'Потяните влево, чтобы свернуть', 'Nach links ziehen zum Einklappen' ],
	'Contact us': [ 'Связаться с нами', 'Kontakt' ],
	'opens in a new tab': [ 'откроется в новой вкладке', 'öffnet in einem neuen Tab' ],
	'VK Messages': [ 'VK сообщения', 'VK Nachrichten' ],
	'Telegram channel': [ 'Telegram канал', 'Telegram-Kanal' ],
	'Link': [ 'Ссылка', 'Link' ],
	'A tactful contact button: visitors open a chat with you in Instagram Direct, Messenger, Telegram, WhatsApp and more in one click, and the widget stays out of their way.': [
		'Деликатная кнопка связи: посетитель в один клик открывает переписку с вами в Instagram Direct, Messenger, Telegram, WhatsApp и других мессенджерах, а виджет не мешает ему.',
		'Ein taktvoller Kontaktknopf: Besucher öffnen mit einem Klick einen Chat mit Ihnen in Instagram Direct, Messenger, Telegram, WhatsApp und mehr, und das Widget stört nicht.',
	],
};

const LOCALES = [
	{ locale: 'ru_RU', idx: 0, team: 'Russian', plural: 'nplurals=3; plural=(n%10==1 && n%100!=11 ? 0 : n%10>=2 && n%10<=4 && (n%100<10 || n%100>=20) ? 1 : 2);' },
	{ locale: 'de_DE', idx: 1, team: 'German', plural: 'nplurals=2; plural=(n != 1);' },
];

// Minimal POT parser: returns [{ comments: [], msgid }].
function parsePot( text ) {
	const entries = [];
	const blocks = text.replace( /\r/g, '' ).split( /\n\n+/ );
	for ( const block of blocks ) {
		const lines = block.split( '\n' );
		const comments = lines.filter( ( l ) => l.startsWith( '#' ) );
		let msgid = null;
		let mode = null;
		for ( const l of lines ) {
			if ( l.startsWith( 'msgid ' ) ) {
				mode = 'id';
				msgid = JSON.parse( l.slice( 6 ) );
			} else if ( l.startsWith( 'msgstr' ) ) {
				mode = null;
			} else if ( l.startsWith( '"' ) && mode === 'id' ) {
				msgid += JSON.parse( l );
			}
		}
		if ( msgid !== null ) {
			entries.push( { comments, msgid } );
		}
	}
	return entries;
}

const quote = ( s ) => JSON.stringify( s ).replace( /\\u([0-9a-f]{4})/gi, ( m, h ) => String.fromCharCode( parseInt( h, 16 ) ) );

const entries = parsePot( readFileSync( potFile, 'utf8' ) );
const missing = new Set();

for ( const loc of LOCALES ) {
	let out = `# Tactly ${ loc.team } translation.\n# This file is distributed under the MIT License.\nmsgid ""\nmsgstr ""\n` +
		`"Project-Id-Version: Tactly 1.4.2\\n"\n"Language: ${ loc.locale }\\n"\n"MIME-Version: 1.0\\n"\n` +
		`"Content-Type: text/plain; charset=UTF-8\\n"\n"Content-Transfer-Encoding: 8bit\\n"\n"Plural-Forms: ${ loc.plural }\\n"\n"X-Domain: tactly\\n"\n\n`;
	for ( const e of entries ) {
		if ( e.msgid === '' ) {
			continue;
		}
		const tr = T[ e.msgid ];
		if ( ! tr ) {
			missing.add( e.msgid );
		}
		out += e.comments.filter( ( c ) => c.startsWith( '#.' ) || c.startsWith( '#:' ) ).join( '\n' );
		out += `\nmsgid ${ quote( e.msgid ) }\nmsgstr ${ quote( tr ? tr[ loc.idx ] : '' ) }\n\n`;
	}
	const po = join( root, 'languages', `tactly-${ loc.locale }.po` );
	const mo = join( root, 'languages', `tactly-${ loc.locale }.mo` );
	writeFileSync( po, out.replace( /\n{3,}/g, '\n\n' ) );
	execFileSync( 'msgfmt', [ '--check', '-o', mo, po ], { stdio: 'inherit' } );
	console.log( 'Built', mo );
}

if ( missing.size ) {
	console.warn( 'Missing translations:\n' + [ ...missing ].join( '\n' ) );
	process.exitCode = 1;
}
