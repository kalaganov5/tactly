<?php
/**
 * Bundled translations of the widget service strings and channel names.
 *
 * Used when neither a language pack nor a bundled .mo file translates a
 * string, so the widget speaks the visitor's language out of the box.
 * Russian and German live in the bundled .mo files.
 *
 * @package Tactly
 */

defined( 'ABSPATH' ) || exit;

$tactly_msgids = array(
	'Hide widget',
	'Move to the edge',
	'Hide for 1 hour',
	'Hide until tomorrow',
	'Close',
	'Open contact panel',
	'Open widget',
	'Drag right to collapse',
	'Drag left to collapse',
	'Contact us',
	'opens in a new tab',
	'VK Messages',
	'Phone',
	'Email',
	'Telegram channel',
	'Link',
	'SMS',
);

$tactly_translations = array(
	'es' => array( 'Ocultar widget', 'Mover al borde', 'Ocultar durante 1 hora', 'Ocultar hasta mañana', 'Cerrar', 'Abrir panel de contacto', 'Abrir widget', 'Arrastra a la derecha para contraer', 'Arrastra a la izquierda para contraer', 'Contáctanos', 'se abre en una pestaña nueva', 'Mensajes de VK', 'Teléfono', 'Correo electrónico', 'Canal de Telegram', 'Enlace', 'SMS' ),
	'fr' => array( 'Masquer le widget', 'Déplacer vers le bord', 'Masquer pendant 1 heure', 'Masquer jusqu’à demain', 'Fermer', 'Ouvrir le panneau de contact', 'Ouvrir le widget', 'Glisser vers la droite pour réduire', 'Glisser vers la gauche pour réduire', 'Contactez-nous', 's’ouvre dans un nouvel onglet', 'Messages VK', 'Téléphone', 'E-mail', 'Chaîne Telegram', 'Lien', 'SMS' ),
	'it' => array( 'Nascondi widget', 'Sposta sul bordo', 'Nascondi per 1 ora', 'Nascondi fino a domani', 'Chiudi', 'Apri il pannello contatti', 'Apri il widget', 'Trascina a destra per ridurre', 'Trascina a sinistra per ridurre', 'Contattaci', 'si apre in una nuova scheda', 'Messaggi VK', 'Telefono', 'Email', 'Canale Telegram', 'Link', 'SMS' ),
	'pt' => array( 'Ocultar widget', 'Mover para a borda', 'Ocultar por 1 hora', 'Ocultar até amanhã', 'Fechar', 'Abrir painel de contato', 'Abrir widget', 'Arraste para a direita para recolher', 'Arraste para a esquerda para recolher', 'Fale conosco', 'abre em uma nova aba', 'Mensagens do VK', 'Telefone', 'E-mail', 'Canal do Telegram', 'Link', 'SMS' ),
	'pl' => array( 'Ukryj widżet', 'Przesuń do krawędzi', 'Ukryj na 1 godzinę', 'Ukryj do jutra', 'Zamknij', 'Otwórz panel kontaktowy', 'Otwórz widżet', 'Przeciągnij w prawo, aby zwinąć', 'Przeciągnij w lewo, aby zwinąć', 'Skontaktuj się z nami', 'otwiera się w nowej karcie', 'Wiadomości VK', 'Telefon', 'E-mail', 'Kanał Telegram', 'Link', 'SMS' ),
	'uk' => array( 'Сховати віджет', 'Перемістити до краю', 'Сховати на 1 годину', 'Сховати до завтра', 'Закрити', 'Відкрити панель контактів', 'Відкрити віджет', 'Потягніть праворуч, щоб згорнути', 'Потягніть ліворуч, щоб згорнути', 'Зв’яжіться з нами', 'відкривається в новій вкладці', 'Повідомлення VK', 'Телефон', 'Ел. пошта', 'Telegram-канал', 'Посилання', 'SMS' ),
	'tr' => array( 'Widget’ı gizle', 'Kenara taşı', '1 saat gizle', 'Yarına kadar gizle', 'Kapat', 'İletişim panelini aç', 'Widget’ı aç', 'Daraltmak için sağa sürükleyin', 'Daraltmak için sola sürükleyin', 'Bize ulaşın', 'yeni sekmede açılır', 'VK Mesajları', 'Telefon', 'E-posta', 'Telegram kanalı', 'Bağlantı', 'SMS' ),
	'nl' => array( 'Widget verbergen', 'Naar de rand verplaatsen', '1 uur verbergen', 'Verbergen tot morgen', 'Sluiten', 'Contactpaneel openen', 'Widget openen', 'Sleep naar rechts om in te klappen', 'Sleep naar links om in te klappen', 'Neem contact op', 'opent in een nieuw tabblad', 'VK-berichten', 'Telefoon', 'E-mail', 'Telegram-kanaal', 'Link', 'Sms' ),
	'ja' => array( 'ウィジェットを隠す', '画面の端に移動', '1時間非表示', '明日まで非表示', '閉じる', 'お問い合わせパネルを開く', 'ウィジェットを開く', '右にドラッグして最小化', '左にドラッグして最小化', 'お問い合わせ', '新しいタブで開きます', 'VKメッセージ', '電話', 'メール', 'Telegramチャンネル', 'リンク', 'SMS' ),
	'zh' => array( '隐藏小部件', '移到边缘', '隐藏 1 小时', '隐藏到明天', '关闭', '打开联系面板', '打开小部件', '向右拖动以收起', '向左拖动以收起', '联系我们', '在新标签页中打开', 'VK 消息', '电话', '电子邮件', 'Telegram 频道', '链接', '短信' ),
);

return array_map(
	static function ( $strings ) use ( $tactly_msgids ) {
		return array_combine( $tactly_msgids, $strings );
	},
	$tactly_translations
);
