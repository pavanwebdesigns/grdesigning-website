import { isStaging } from '../lib/site-env';

type TrackParams = Record<string, string | number | boolean | undefined>;

const GA_ID = (import.meta.env.PUBLIC_GA4_ID as string | undefined)?.trim() ?? '';
const ENABLED = Boolean(GA_ID) && !isStaging;

declare global {
	interface Window {
		dataLayer: IArguments[];
		gtag?: (...args: unknown[]) => void;
	}
}

function ensureGtagStub(): void {
	window.dataLayer = window.dataLayer || [];
	if (typeof window.gtag === 'function') return;
	window.gtag = function gtagStub() {
		// GA expects Arguments-like pushes, not a plain array.
		// eslint-disable-next-line prefer-rest-params
		window.dataLayer.push(arguments);
	};
}

/** Fire a GA4 event (no-op when GA disabled / staging). */
export function track(name: string, params: TrackParams = {}): void {
	if (!ENABLED) return;
	ensureGtagStub();
	window.gtag?.('event', name, params);
}

function loadGtag(): void {
	if (!ENABLED) return;
	ensureGtagStub();
	window.gtag?.('js', new Date());
	window.gtag?.('config', GA_ID, { send_page_view: true });

	if (document.querySelector(`script[data-ga4="${GA_ID}"]`)) return;

	const script = document.createElement('script');
	script.async = true;
	script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
	script.dataset.ga4 = GA_ID;
	document.head.appendChild(script);
}

function scheduleLoad(): void {
	const start = () => {
		const ric = (
			window as Window & {
				requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
			}
		).requestIdleCallback;
		if (typeof ric === 'function') {
			ric(() => loadGtag(), { timeout: 4000 });
		} else {
			window.setTimeout(loadGtag, 1);
		}
	};

	if (document.readyState === 'complete') {
		start();
	} else {
		window.addEventListener('load', start, { once: true });
	}
}

function bindClicks(): void {
	document.addEventListener(
		'click',
		(event) => {
			const target = event.target;
			if (!(target instanceof Element)) return;
			const anchor = target.closest('a');
			if (!anchor) return;
			const href = anchor.getAttribute('href') ?? '';
			if (/wa\.me|whatsapp\.com|whatsapp:/i.test(href) || anchor.hasAttribute('data-whatsapp-fab')) {
				track('click_whatsapp', {
					source: anchor.hasAttribute('data-whatsapp-fab') ? 'floating' : 'link',
				});
				return;
			}
			if (href.startsWith('tel:')) {
				track('click_call');
				return;
			}
			if (href.startsWith('mailto:')) {
				track('click_email');
			}
		},
		{ capture: true },
	);
}

function bindCaseStudyView(): void {
	const slug = document.body.dataset.caseStudy;
	if (slug) track('view_case_study', { slug });
}

function bindServiceSelect(): void {
	document.querySelectorAll<HTMLInputElement>('input[name="service"][type="radio"]').forEach((input) => {
		input.addEventListener('change', () => {
			if (input.checked) track('select_service', { service: input.value });
		});
	});
}

let started = false;

export function initAnalytics(): void {
	if (!ENABLED || started) return;
	started = true;
	ensureGtagStub();
	scheduleLoad();
	bindClicks();
	bindCaseStudyView();
	bindServiceSelect();
}

initAnalytics();
