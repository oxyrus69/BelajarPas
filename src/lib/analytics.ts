const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'] as const;
const CLICK_KEYS = ['fbclid', 'gclid', 'ttclid', 'msclkid'] as const;

const ATTR_KEY = 'belajarpas.attribution.v1';
const ATTR_TTL = 90 * 24 * 60 * 60 * 1000;

export type Attribution = Partial<Record<(typeof UTM_KEYS)[number] | (typeof CLICK_KEYS)[number], string>>;

export function captureAttribution(): Attribution {
	if (typeof window === 'undefined') return {};

	let saved: { data: Attribution; at: number } | null = null;
	try {
		saved = JSON.parse(localStorage.getItem(ATTR_KEY) ?? 'null');
	} catch {
		saved = null;
	}

	const fresh = saved && Date.now() - saved.at < ATTR_TTL ? saved.data : null;
	if (fresh && Object.keys(fresh).length > 0) return fresh;

	const params = new URLSearchParams(window.location.search);
	const data: Attribution = {};
	for (const key of UTM_KEYS) {
		const value = params.get(key);
		if (value) data[key] = value.slice(0, 120);
	}
	for (const key of CLICK_KEYS) {
		const value = params.get(key);
		if (value) data[key] = value.slice(0, 200);
	}

	if (Object.keys(data).length > 0) {
		try {
			localStorage.setItem(ATTR_KEY, JSON.stringify({ data, at: Date.now() }));
		} catch {
			/* storage penuh atau mode privat: abaikan */
		}
		return data;
	}

	return fresh ?? {};
}

export function getAttribution(): Attribution {
	if (typeof window === 'undefined') return {};
	try {
		const saved = JSON.parse(localStorage.getItem(ATTR_KEY) ?? 'null') as {
			data: Attribution;
			at: number;
		} | null;
		if (saved && Date.now() - saved.at < ATTR_TTL) return saved.data;
	} catch {
		/* abaikan */
	}
	return {};
}

let ready = false;

export function initPixel(pixelId: string) {
	if (typeof window === 'undefined' || ready) return;
	ready = true;

	if (!pixelId) {
		// Tanpa Pixel ID: sediakan stub aman agar semua event tetap tercatat di console.
		const stub = (...args: unknown[]) => {
			console.info('[Meta Pixel]', ...args);
		};
		window.fbq = stub;
		console.info('[Meta Pixel] VITE_META_PIXEL_ID belum diisi — event hanya dicatat di console.');
		return;
	}

	if (typeof window.fbq !== 'function') {
		const fbq = function (...args: unknown[]) {
			// @ts-expect-error antrian standar Meta Pixel
			fbq.callMethod ? fbq.callMethod(...args) : fbq.queue.push(args);
		} as unknown as Window['fbq'] & { queue: unknown[]; push: unknown; loaded: boolean; version: string };
		fbq.queue = [];
		fbq.push = fbq;
		fbq.loaded = true;
		fbq.version = '2.0';
		window.fbq = fbq;
		(window as unknown as { _fbq: unknown })._fbq = fbq;

		const script = document.createElement('script');
		script.async = true;
		script.src = 'https://connect.facebook.net/en_US/fbevents.js';
		document.head.appendChild(script);
	}

	window.fbq?.('init', pixelId);
}

function onlyDefined(params: Record<string, unknown> | undefined) {
	if (!params) return {};
	return Object.fromEntries(
		Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== '')
	);
}

let lastViewContent = 0;

/* Kirim ViewContent sekali per kunjungan kuis, baik dibuka dari CTA maupun langsung. */
export function trackViewContent(params?: Record<string, unknown>) {
	if (typeof window === 'undefined') return;
	const now = Date.now();
	if (now - lastViewContent < 4000) return;
	lastViewContent = now;
	track('ViewContent', params);
}

export function track(eventName: string, params?: Record<string, unknown>, custom = false) {
	if (typeof window === 'undefined') return;
	const payload = onlyDefined(params);
	if (typeof window.fbq === 'function') {
		window.fbq(custom ? 'trackCustom' : 'track', eventName, payload);
	} else {
		console.info('[Meta Pixel]', eventName, payload);
	}
}
