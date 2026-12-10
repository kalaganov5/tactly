<?php
/**
 * Channel catalog: one record per service.
 *
 * To add a service, add a record to catalog() and, if needed, an icon to icons().
 * Third-party code can extend the catalog with the `tactly_channel_catalog` filter.
 *
 * @package Tactly
 */

defined( 'ABSPATH' ) || exit;

/**
 * Channel catalog and link builder.
 */
class Tactly_Channels {

	/**
	 * Instagram gradient, shared by two channels.
	 */
	const IG_GRADIENT = 'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)';

	/**
	 * Cached catalog.
	 *
	 * @var array|null
	 */
	private static $catalog = null;

	/**
	 * Service catalog.
	 *
	 * Keys of a record:
	 * - name     English name (translated per widget language through the plugin .mo files).
	 * - kind     chat (opens a conversation) or profile (opens a page).
	 * - url      Link template, {value} is replaced with the URL-encoded value.
	 * - prefix   What the admin sees before the input.
	 * - input    Input hint for the admin.
	 * - pattern  Validation regex (PCRE and JS compatible).
	 * - bg       Background (color or gradient).
	 * - ring     Pulse ring color.
	 * - icon     Icon key in icons().
	 * - legacy   Old per-channel event name of social-easy-widget.
	 *
	 * @return array<string,array>
	 */
	public static function catalog() {
		if ( null !== self::$catalog ) {
			return self::$catalog;
		}

		$catalog = array(
			'ig_dm'      => array(
				'name'    => 'Instagram Direct',
				'kind'    => 'chat',
				'url'     => 'https://ig.me/m/{value}',
				'prefix'  => 'ig.me/m/',
				'input'   => __( 'account name without @', 'tactly' ),
				'pattern' => '^[A-Za-z0-9._]{1,30}$',
				'bg'      => self::IG_GRADIENT,
				'ring'    => '#cc2366',
				'icon'    => 'instagram',
				'legacy'  => 'iec_click_instagram',
			),
			'fb_msg'     => array(
				'name'    => 'Facebook Messenger',
				'kind'    => 'chat',
				'url'     => 'https://m.me/{value}',
				'prefix'  => 'm.me/',
				'input'   => __( 'page name or ID', 'tactly' ),
				'pattern' => '^[A-Za-z0-9.\-]{1,80}$',
				'bg'      => 'linear-gradient(135deg, #1292ff 0%, #6d53ff 45%, #df47aa 80%, #ff6257 100%)',
				'ring'    => '#6d53ff',
				'icon'    => 'messenger',
				'legacy'  => 'iec_click_messenger',
			),
			'tg'         => array(
				'name'    => 'Telegram',
				'kind'    => 'chat',
				'url'     => 'https://t.me/{value}',
				'prefix'  => 't.me/',
				'input'   => __( 'user or bot without @', 'tactly' ),
				'pattern' => '^[A-Za-z0-9_]{5,32}$',
				'bg'      => 'linear-gradient(0deg, #1d93d2, #38b0e3)',
				'ring'    => '#1d93d2',
				'icon'    => 'telegram',
				'legacy'  => 'iec_click_telegram',
				'hint'    => __( 'A chat needs a personal account or a bot: a link to a channel opens the channel, not a chat.', 'tactly' ),
			),
			'wa'         => array(
				'name'    => 'WhatsApp',
				'kind'    => 'chat',
				'url'     => 'https://wa.me/{value}',
				'prefix'  => 'wa.me/',
				'input'   => __( 'number, digits only', 'tactly' ),
				'pattern' => '^[0-9]{7,15}$',
				'bg'      => 'linear-gradient(0deg, #10ab2b 32%, #60f578 100%)',
				'ring'    => '#10ab2b',
				'icon'    => 'whatsapp',
				'legacy'  => 'iec_click_whatsapp',
			),
			'vk_msg'     => array(
				'name'    => 'VK Messages',
				'kind'    => 'chat',
				'url'     => 'https://vk.me/{value}',
				'prefix'  => 'vk.me/',
				'input'   => __( 'community address', 'tactly' ),
				'pattern' => '^[A-Za-z0-9._]{2,64}$',
				'bg'      => '#0077FF',
				'ring'    => '#0077FF',
				'icon'    => 'vk',
				'legacy'  => 'iec_click_vk',
			),
			'viber'      => array(
				'name'    => 'Viber',
				'kind'    => 'chat',
				'url'     => 'viber://chat?number=%2B{value}',
				'prefix'  => '+',
				'input'   => __( 'number, digits only', 'tactly' ),
				'pattern' => '^[0-9]{7,15}$',
				'bg'      => '#7360F2',
				'ring'    => '#7360F2',
				'icon'    => 'viber',
			),
			'signal'     => array(
				'name'    => 'Signal',
				'kind'    => 'chat',
				'url'     => 'https://signal.me/#p/+{value}',
				'prefix'  => '+',
				'input'   => __( 'number, digits only', 'tactly' ),
				'pattern' => '^[0-9]{7,15}$',
				'bg'      => '#3A76F0',
				'ring'    => '#3A76F0',
				'icon'    => 'signal',
			),
			'line'       => array(
				'name'    => 'LINE',
				'kind'    => 'chat',
				'url'     => 'https://line.me/R/ti/p/@{value}',
				'prefix'  => 'line.me/R/ti/p/@',
				'input'   => __( 'official account ID without @', 'tactly' ),
				'pattern' => '^[A-Za-z0-9._-]{2,40}$',
				'bg'      => '#06C755',
				'ring'    => '#06C755',
				'icon'    => 'line',
			),
			'phone'      => array(
				'name'    => 'Phone',
				'kind'    => 'chat',
				'url'     => 'tel:{value}',
				'prefix'  => 'tel:',
				'input'   => __( 'number in international format', 'tactly' ),
				'pattern' => '^\+?[0-9]{7,15}$',
				'bg'      => '#2271b1',
				'ring'    => '#2271b1',
				'icon'    => 'phone',
				'legacy'  => 'iec_click_phone',
			),
			'sms'        => array(
				'name'    => 'SMS',
				'kind'    => 'chat',
				'url'     => 'sms:{value}',
				'prefix'  => 'sms:',
				'input'   => __( 'number in international format', 'tactly' ),
				'pattern' => '^\+?[0-9]{7,15}$',
				'bg'      => '#30A46C',
				'ring'    => '#30A46C',
				'icon'    => 'sms',
			),
			'email'      => array(
				'name'    => 'Email',
				'kind'    => 'chat',
				'url'     => 'mailto:{value}',
				'prefix'  => 'mailto:',
				'input'   => __( 'email address', 'tactly' ),
				'pattern' => '^[^@\s]+@[^@\s]+\.[^@\s]+$',
				'bg'      => '#50575e',
				'ring'    => '#50575e',
				'icon'    => 'email',
				'legacy'  => 'iec_click_email',
			),
			'ig_profile' => array(
				'name'    => 'Instagram',
				'kind'    => 'profile',
				'url'     => 'https://instagram.com/{value}',
				'prefix'  => 'instagram.com/',
				'input'   => __( 'account name', 'tactly' ),
				'pattern' => '^[A-Za-z0-9._]{1,30}$',
				'bg'      => self::IG_GRADIENT,
				'icon'    => 'instagram',
			),
			'fb_page'    => array(
				'name'    => 'Facebook',
				'kind'    => 'profile',
				'url'     => 'https://facebook.com/{value}',
				'prefix'  => 'facebook.com/',
				'input'   => __( 'page address', 'tactly' ),
				'pattern' => '^[A-Za-z0-9.\-]{1,80}$',
				'bg'      => '#1877F2',
				'icon'    => 'facebook',
			),
			'tg_channel' => array(
				'name'    => 'Telegram channel',
				'kind'    => 'profile',
				'url'     => 'https://t.me/{value}',
				'prefix'  => 't.me/',
				'input'   => __( 'channel name', 'tactly' ),
				'pattern' => '^[A-Za-z0-9_]{5,32}$',
				'bg'      => '#2AABEE',
				'icon'    => 'telegram',
			),
			'vk'         => array(
				'name'    => 'VK',
				'kind'    => 'profile',
				'url'     => 'https://vk.com/{value}',
				'prefix'  => 'vk.com/',
				'input'   => __( 'group address', 'tactly' ),
				'pattern' => '^[A-Za-z0-9._]{2,64}$',
				'bg'      => '#0077FF',
				'icon'    => 'vk',
			),
			'yt'         => array(
				'name'    => 'YouTube',
				'kind'    => 'profile',
				'url'     => 'https://youtube.com/@{value}',
				'prefix'  => 'youtube.com/@',
				'input'   => __( 'channel handle', 'tactly' ),
				'pattern' => '^[A-Za-z0-9._\-]{3,30}$',
				'bg'      => '#FF0000',
				'icon'    => 'youtube',
			),
			'tt'         => array(
				'name'    => 'TikTok',
				'kind'    => 'profile',
				'url'     => 'https://tiktok.com/@{value}',
				'prefix'  => 'tiktok.com/@',
				'input'   => __( 'account', 'tactly' ),
				'pattern' => '^[A-Za-z0-9._]{2,24}$',
				'bg'      => '#111111',
				'icon'    => 'tiktok',
			),
			'x'          => array(
				'name'    => 'X',
				'kind'    => 'profile',
				'url'     => 'https://x.com/{value}',
				'prefix'  => 'x.com/',
				'input'   => __( 'account name without @', 'tactly' ),
				'pattern' => '^[A-Za-z0-9_]{1,15}$',
				'bg'      => '#000000',
				'icon'    => 'x',
			),
			'linkedin'   => array(
				'name'    => 'LinkedIn',
				'kind'    => 'profile',
				'url'     => 'https://www.linkedin.com/{value}/',
				'prefix'  => 'linkedin.com/',
				'input'   => __( 'in/name or company/name', 'tactly' ),
				'pattern' => '^(in|company|school)/[A-Za-z0-9._%-]{2,100}$',
				'bg'      => '#0A66C2',
				'icon'    => 'linkedin',
			),
			'custom'     => array(
				'name'    => 'Link',
				'kind'    => 'profile',
				'url'     => '{value}',
				'prefix'  => '',
				'input'   => __( 'full address https://…', 'tactly' ),
				'pattern' => '^https://',
				'bg'      => '#8c8f94',
				'icon'    => 'link',
			),
		);

		/**
		 * Filters the channel catalog.
		 *
		 * @param array $catalog Catalog records keyed by channel type.
		 */
		self::$catalog = (array) apply_filters( 'tactly_channel_catalog', $catalog );

		return self::$catalog;
	}

	/**
	 * One catalog record.
	 *
	 * @param string $type Channel type.
	 * @return array|null
	 */
	public static function get( $type ) {
		$catalog = self::catalog();
		return isset( $catalog[ $type ] ) ? $catalog[ $type ] : null;
	}

	/**
	 * Icons a custom link may use.
	 *
	 * @return string[]
	 */
	public static function custom_icons() {
		return array( 'link', 'globe', 'chat', 'instagram', 'facebook', 'telegram', 'whatsapp', 'viber', 'signal', 'line', 'vk', 'youtube', 'tiktok', 'x', 'linkedin', 'phone', 'sms', 'email' );
	}

	/**
	 * Inline SVG icons, white, 24×24 viewBox. Markup is static and trusted.
	 *
	 * @return array<string,string>
	 */
	public static function icons() {
		$open = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false"';

		return array(
			'instagram' => $open . ' fill="none" stroke="#fff" stroke-width="2"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1.1" fill="#fff" stroke="none"/></svg>',
			'messenger' => $open . ' fill="none"><path d="M12 2.8c-5.2 0-9.2 3.8-9.2 8.7 0 2.7 1.3 5.1 3.3 6.7v3.3l3.1-1.7c.9.25 1.8.38 2.8.38 5.2 0 9.2-3.8 9.2-8.7S17.2 2.8 12 2.8z" fill="#fff"/><path d="M6.8 14.4l3.4-3.7 2.4 2.1 4.6-2.3-3.4 3.7-2.4-2.1z" fill="#7B52F5"/></svg>',
			'telegram'  => $open . ' fill="none"><path d="M20.7 4.3L3.2 11.1c-1 .4-.95 1.7.05 2l4.3 1.35 1.7 5.2c.25.75 1.2.95 1.7.4l2.45-2.5 4.4 3.25c.65.5 1.6.15 1.8-.65l2.9-14.4c.2-1-.8-1.8-1.8-1.45zM9.4 14.2l7.9-6.9-6.3 8.1-.35 2.9z" fill="#fff"/></svg>',
			'whatsapp'  => $open . ' fill="#fff"><path d="M.05 24l1.69-6.17A11.9 11.9 0 0 1 12.05 0c3.18 0 6.16 1.24 8.41 3.48a11.82 11.82 0 0 1 3.48 8.42c0 6.55-5.34 11.89-11.89 11.89-1.99 0-3.96-.5-5.69-1.45L.05 24zm6.6-3.81c1.68.99 3.28 1.59 5.39 1.59 5.45 0 9.89-4.43 9.89-9.88A9.88 9.88 0 0 0 12.05 2c-5.45 0-9.89 4.44-9.89 9.89 0 2.22.65 3.89 1.75 5.63l-1 3.65 3.74-.98zm11.39-5.47c-.08-.12-.28-.19-.57-.34-.3-.15-1.76-.87-2.03-.97-.28-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.18.2-.35.23-.65.08-.3-.15-1.25-.46-2.39-1.48-.88-.78-1.48-1.76-1.65-2.06-.17-.29-.02-.45.13-.6.13-.13.3-.35.44-.52.16-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.48-.51-.67-.51l-.57-.01c-.19 0-.52.07-.79.37-.27.3-1.04 1.01-1.04 2.48 0 1.46 1.07 2.87 1.22 3.07.14.2 2.09 3.2 5.07 4.49.71.3 1.26.49 1.7.62.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2-1.41.25-.7.25-1.29.18-1.42z"/></svg>',
			'vk'        => $open . ' fill="#fff"><path d="M13.1 18.6c-6.85 0-10.76-4.7-10.92-12.5h3.43c.11 5.73 2.64 8.16 4.65 8.66V6.1h3.23v4.94c1.98-.21 4.06-2.46 4.76-4.94h3.23c-.54 3.05-2.79 5.3-4.39 6.23 1.6.75 4.17 2.72 5.14 6.27h-3.55c-.76-2.38-2.67-4.22-5.19-4.47v4.47h-.39z"/></svg>',
			'facebook'  => $open . ' fill="#fff"><path d="M15.7 13.7l.5-3.4h-3.2V8.1c0-.93.45-1.84 1.9-1.84h1.5V3.4s-1.35-.23-2.65-.23c-2.7 0-4.47 1.64-4.47 4.6v2.53H6.3v3.4h2.98V22h3.72v-8.3h2.7z"/></svg>',
			'youtube'   => $open . ' fill="#fff"><path d="M21.6 7.2a2.5 2.5 0 0 0-1.77-1.77C18.27 5 12 5 12 5s-6.27 0-7.83.43A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.77 1.77C5.73 19 12 19 12 19s6.27 0 7.83-.43a2.5 2.5 0 0 0 1.77-1.77A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8zM10 15V9l5.2 3L10 15z"/></svg>',
			'tiktok'    => $open . ' fill="#fff"><path d="M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.1v12.4a2.6 2.6 0 1 1-2.6-2.6c.27 0 .53.04.78.12V9.75a5.7 5.7 0 1 0 4.92 5.65V9.1a7.4 7.4 0 0 0 4.3 1.38V7.4a4.3 4.3 0 0 1-3.2-1.6z"/></svg>',
			'phone'     => $open . ' fill="#fff"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.58.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1A17 17 0 0 1 3 4c0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.46.57 3.58.11.35.03.74-.25 1.02L6.6 10.8z"/></svg>',
			'email'     => $open . ' fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6.5l8.5 6.5 8.5-6.5"/></svg>',
			'link'      => $open . ' fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/></svg>',
			'globe'     => $open . ' fill="none" stroke="#fff" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3z"/></svg>',
			'chat'      => $open . ' fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>',
			'viber'     => $open . ' fill="none"><path d="M12 2.6c-4.9 0-8.5 2.7-8.5 7.6 0 2.9 1.1 4.9 3 6.1v3.6l3-2.2c.8.15 1.6.2 2.5.2 4.9 0 8.5-2.7 8.5-7.7S16.9 2.6 12 2.6z" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/><path transform="translate(7.3 5.6) scale(.42)" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.58.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1A17 17 0 0 1 3 4c0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.46.57 3.58.11.35.03.74-.25 1.02L6.6 10.8z" fill="#fff"/></svg>',
			'signal'    => $open . ' fill="none"><circle cx="12" cy="12" r="9.6" stroke="#fff" stroke-width="1.6" stroke-dasharray="3.3 1.7"/><path d="M12 5.4a6.6 6.6 0 0 0-5.7 9.9l-.8 3.2 3.2-.8A6.6 6.6 0 1 0 12 5.4z" fill="#fff"/></svg>',
			'line'      => $open . ' fill="none"><path d="M12 3.4c-5.2 0-9.4 3.4-9.4 7.6 0 3.8 3.3 6.9 7.8 7.5.3.07.7.2.8.45.1.23.06.58.03.8l-.13.8c-.04.24-.19.93.82.5 1-.42 5.5-3.24 7.5-5.55 1.4-1.5 2-3 2-4.5 0-4.2-4.2-7.6-9.4-7.6z" fill="#fff"/><path d="M6.6 9v4h2.1M10.1 9v4M12.1 13V9l2.7 4V9M17.6 9h-2v4h2M15.6 11h1.7" stroke="#06C755" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round"/></svg>',
			'sms'       => $open . ' fill="none"><path d="M4 5h16a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 20 17h-9l-4.5 3.5V17H4a1.5 1.5 0 0 1-1.5-1.5v-9A1.5 1.5 0 0 1 4 5z" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/><circle cx="8" cy="11" r="1.25" fill="#fff"/><circle cx="12" cy="11" r="1.25" fill="#fff"/><circle cx="16" cy="11" r="1.25" fill="#fff"/></svg>',
			'x'         => $open . ' fill="#fff"><path transform="translate(3.2 3.2) scale(.733)" d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z"/></svg>',
			'linkedin'  => $open . ' fill="#fff"><path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zm1.78 13.02H3.56V9h3.56v11.45z"/></svg>',
		);
	}

	/**
	 * Normalize a raw value typed by the admin for a channel type.
	 *
	 * Accepts pasted links (https://t.me/name), strips @ and spaces.
	 *
	 * @param string $type  Channel type.
	 * @param string $value Raw value.
	 * @return string
	 */
	public static function normalize_value( $type, $value ) {
		$value = trim( wp_strip_all_tags( (string) $value ) );
		if ( '' === $value ) {
			return '';
		}

		if ( 'custom' === $type ) {
			return esc_url_raw( $value, array( 'https', 'http' ) );
		}

		if ( 'email' === $type ) {
			return sanitize_email( preg_replace( '/^mailto:/i', '', $value ) );
		}

		if ( 'phone' === $type ) {
			$value = preg_replace( '/^tel:/i', '', $value );
			$plus  = 0 === strpos( ltrim( $value ), '+' ) ? '+' : '';
			return $plus . preg_replace( '/\D+/', '', $value );
		}

		if ( 'sms' === $type ) {
			$value = preg_replace( '/^sms:/i', '', $value );
			$plus  = 0 === strpos( ltrim( $value ), '+' ) ? '+' : '';
			return $plus . preg_replace( '/\D+/', '', $value );
		}

		if ( 'wa' === $type ) {
			$value = preg_replace( '#^https?://(wa\.me|api\.whatsapp\.com)/#i', '', $value );
			return preg_replace( '/\D+/', '', $value );
		}

		if ( 'viber' === $type || 'signal' === $type ) {
			$value = preg_replace( '#^.*(number=|\#p/)#i', '', rawurldecode( $value ) );
			return preg_replace( '/\D+/', '', $value );
		}

		if ( 'linkedin' === $type ) {
			$path  = preg_replace( '#^(https?:)?//[^/]+#i', '', $value );
			$path  = preg_replace( '#^(www\.)?linkedin\.com#i', '', $path );
			$parts = array_values( array_filter( explode( '/', strtok( $path, '?#' ) ), 'strlen' ) );
			if ( count( $parts ) >= 2 && in_array( strtolower( $parts[0] ), array( 'in', 'company', 'school' ), true ) ) {
				return strtolower( $parts[0] ) . '/' . sanitize_text_field( $parts[1] );
			}
			return $parts ? 'in/' . sanitize_text_field( end( $parts ) ) : '';
		}

		// A pasted link: keep the last path segment.
		if ( preg_match( '#^(https?:)?//#i', $value ) || preg_match( '#^[a-z0-9.-]+\.[a-z]{2,}/#i', $value ) ) {
			$path  = (string) wp_parse_url( ( 0 === strpos( $value, 'http' ) ? '' : 'https://' ) . ltrim( $value, '/' ), PHP_URL_PATH );
			$parts = array_values( array_filter( explode( '/', $path ), 'strlen' ) );
			$value = $parts ? end( $parts ) : '';
		}

		$value = ltrim( $value, '@' );
		return preg_replace( '/\s+/', '', sanitize_text_field( $value ) );
	}

	/**
	 * Whether a normalized value matches the catalog pattern.
	 *
	 * @param string $type  Channel type.
	 * @param string $value Normalized value.
	 * @return bool
	 */
	public static function is_valid( $type, $value ) {
		$record = self::get( $type );
		if ( ! $record || '' === $value ) {
			return false;
		}
		return (bool) preg_match( '/' . str_replace( '/', '\/', $record['pattern'] ) . '/u', $value );
	}

	/**
	 * Build the link for a channel. The value is URL-encoded
	 * (rawurlencode, the PHP twin of encodeURIComponent).
	 *
	 * @param string $type  Channel type.
	 * @param string $value Normalized value.
	 * @return string Empty string when no link can be built.
	 */
	public static function build_url( $type, $value ) {
		$record = self::get( $type );
		if ( ! $record || '' === $value ) {
			return '';
		}

		switch ( $type ) {
			case 'custom':
				return esc_url_raw( $value, array( 'https', 'http' ) );
			case 'phone':
				return 'tel:' . preg_replace( '/[^0-9+]/', '', $value );
			case 'sms':
				return 'sms:' . preg_replace( '/[^0-9+]/', '', $value );
			case 'linkedin':
				$parts = explode( '/', $value, 2 );
				return 2 === count( $parts ) ? esc_url_raw( 'https://www.linkedin.com/' . $parts[0] . '/' . rawurlencode( $parts[1] ) . '/' ) : '';
			case 'email':
				$email = sanitize_email( $value );
				return $email ? 'mailto:' . $email : '';
		}

		$url = str_replace( '{value}', rawurlencode( $value ), $record['url'] );
		return esc_url_raw( $url, array( 'https', 'http', 'tel', 'mailto', 'viber' ) );
	}
}
