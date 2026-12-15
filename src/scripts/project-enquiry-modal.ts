import { site } from '../data/site';
import { track } from './analytics';

const SESSION_KEY = 'gr-project-prompt-seen';
const SUBMITTED_KEY = 'gr-project-enquiry-submitted';

type FieldName = 'name' | 'phone' | 'email' | 'service' | 'industry' | 'message' | 'website';

const REQUIRED: FieldName[] = ['name', 'phone', 'email', 'service', 'industry', 'message'];

const SERVICE_LABELS: Record<string, string> = {
	'ui-ux': 'UI/UX',
	web: 'Website',
	apps: 'Apps, Portals & CRM',
	branding: 'Branding & Advertising',
	'not-sure': 'Not sure',
};

function qs(form: HTMLFormElement, name: string) {
	return form.elements.namedItem(name) as
		| HTMLInputElement
		| HTMLTextAreaElement
		| HTMLSelectElement
		| null;
}

function fieldValue(form: HTMLFormElement, name: FieldName): string {
	return (qs(form, name)?.value ?? '').trim();
}

function setError(form: HTMLFormElement, name: FieldName, message: string | null) {
	const error = form.querySelector<HTMLElement>(`[data-error-for="${name}"]`);
	const input = qs(form, name);
	if (error) {
		error.hidden = !message;
		error.textContent = message ?? '';
	}
	if (input) {
		if (message) input.setAttribute('aria-invalid', 'true');
		else input.removeAttribute('aria-invalid');
	}
}

function looksLikeEmail(value: string) {
	return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

/** Accept +91XXXXXXXXXX / 91XXXXXXXXXX / 0XXXXXXXXXX / 10-digit mobile; normalise later. */
function validateIndianPhone(value: string): string | null {
	const digits = value.replace(/\D/g, '');
	if (digits.length === 12 && digits.startsWith('91')) return null;
	if (digits.length === 11 && digits.startsWith('0')) return null;
	if (digits.length === 10 && /^[6-9]/.test(digits)) return null;
	return 'Enter a valid Indian mobile number with +91';
}

function normalisePhone(value: string): string {
	const digits = value.replace(/\D/g, '');
	if (digits.length === 12 && digits.startsWith('91')) return `+${digits}`;
	if (digits.length === 11 && digits.startsWith('0')) return `+91${digits.slice(1)}`;
	if (digits.length === 10) return `+91${digits}`;
	return value.trim();
}

function validateField(form: HTMLFormElement, name: FieldName): string | null {
	const value = fieldValue(form, name);
	if (name === 'website') return null;
	if (!value) {
		if (name === 'name') return 'Please enter your name';
		if (name === 'phone') return 'Please enter your phone number';
		if (name === 'email') return 'Please enter your email';
		if (name === 'service') return 'Please choose a service';
		if (name === 'industry') return 'Please choose an industry';
		if (name === 'message') return 'Tell us a little about the project';
		return null;
	}
	if (name === 'email' && !looksLikeEmail(value)) return "That email doesn't look right";
	if (name === 'phone') return validateIndianPhone(value);
	return null;
}

function validateForm(form: HTMLFormElement): FieldName | null {
	let firstInvalid: FieldName | null = null;
	REQUIRED.forEach((name) => {
		const message = validateField(form, name);
		setError(form, name, message);
		if (message && !firstInvalid) firstInvalid = name;
	});
	return firstInvalid;
}

function optionLabel(form: HTMLFormElement, name: 'service' | 'industry', fallback: Record<string, string>) {
	const value = fieldValue(form, name);
	const opt = form.querySelector<HTMLOptionElement>(
		`select[name="${name}"] option[value="${CSS.escape(value)}"]`,
	);
	return opt?.textContent?.trim() || fallback[value] || value;
}

function enquiryMessage(form: HTMLFormElement, data: Record<string, string>) {
	return [
		"Hi GR Designing, I'd like to discuss a project.",
		'',
		`Name: ${data.name}`,
		`Phone: ${data.phone}`,
		`Email: ${data.email}`,
		`Service: ${optionLabel(form, 'service', SERVICE_LABELS)}`,
		`Industry: ${optionLabel(form, 'industry', {})}`,
		'',
		data.message,
	].join('\n');
}

function whatsappUrl(message: string, baseHref: string) {
	const base = new URL(baseHref);
	const number = base.pathname.replace(/^\//, '') || '919885998556';
	return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

function mailtoUrl(email: string, message: string) {
	const subject = encodeURIComponent('Project enquiry — GR Designing');
	const body = encodeURIComponent(message);
	return `mailto:${email}?subject=${subject}&body=${body}`;
}

function setButtonLabel(button: HTMLButtonElement, label: string) {
	const texts = button.querySelectorAll('.btn-roll__text');
	if (texts.length > 0) {
		texts.forEach((el) => {
			el.textContent = label;
		});
		return;
	}
	button.textContent = label;
}

function showWhatsAppStatus(status: HTMLElement, email: string, message: string) {
	status.hidden = false;
	status.dataset.state = 'whatsapp';
	status.replaceChildren();
	status.append(
		document.createTextNode(
			"WhatsApp opened with your details — press Send there. Didn't open? ",
		),
	);
	const link = document.createElement('a');
	link.href = mailtoUrl(email, message);
	link.className = 'text-accent underline';
	link.textContent = `Email us at ${email}`;
	status.append(link);
}

function sessionGet(key: string): string | null {
	try {
		return sessionStorage.getItem(key);
	} catch {
		return null;
	}
}

function sessionSet(key: string, value: string): void {
	try {
		sessionStorage.setItem(key, value);
	} catch {
		/* private mode / blocked storage */
	}
}

function getFocusable(root: HTMLElement): HTMLElement[] {
	return [
		...root.querySelectorAll<HTMLElement>(
			'a[href], button:not([disabled]), textarea, input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
		),
	].filter((el) => !el.hasAttribute('hidden') && el.offsetParent !== null);
}

let lastFocus: HTMLElement | null = null;
let previouslyFocused: HTMLElement | null = null;

export function openProjectEnquiry(opts?: { service?: string; industry?: string }): void {
	const root = document.querySelector<HTMLElement>('[data-project-enquiry-modal]');
	const dialog = document.querySelector<HTMLElement>('[data-project-enquiry-dialog]');
	const form = document.querySelector<HTMLFormElement>('[data-project-enquiry-form]');
	if (!root || !dialog) return;

	previouslyFocused = document.activeElement as HTMLElement | null;
	root.hidden = false;
	document.body.dataset.projectEnquiryOpen = 'true';

	const formWrap = root.querySelector<HTMLElement>('[data-project-enquiry-form-wrap]');
	const success = root.querySelector<HTMLElement>('[data-project-enquiry-success]');
	if (formWrap) formWrap.hidden = false;
	if (success) success.hidden = true;
	if (form) form.hidden = false;

	if (form && opts?.service) {
		const sel = form.querySelector<HTMLSelectElement>('select[name="service"]');
		if (sel && [...sel.options].some((o) => o.value === opts.service)) sel.value = opts.service;
	}
	if (form && opts?.industry) {
		const sel = form.querySelector<HTMLSelectElement>('select[name="industry"]');
		if (sel && [...sel.options].some((o) => o.value === opts.industry)) sel.value = opts.industry;
	}

	const started = form?.querySelector<HTMLInputElement>('[data-form-started]');
	if (started) started.value = String(Date.now());

	const focusables = getFocusable(dialog);
	const first = focusables.find((el) => el.tagName === 'INPUT') ?? focusables[0];
	first?.focus();
	lastFocus = first ?? null;

	hidePrompt();
}

export function closeProjectEnquiry(): void {
	const root = document.querySelector<HTMLElement>('[data-project-enquiry-modal]');
	if (!root || root.hidden) return;
	root.hidden = true;
	delete document.body.dataset.projectEnquiryOpen;
	previouslyFocused?.focus?.();
	previouslyFocused = null;
}

function hidePrompt(): void {
	const prompt = document.querySelector<HTMLElement>('[data-project-enquiry-prompt]');
	if (prompt) {
		prompt.hidden = true;
		prompt.dataset.visible = 'false';
	}
	sessionSet(SESSION_KEY, '1');
}

function showPrompt(): void {
	if (sessionGet(SESSION_KEY) || sessionGet(SUBMITTED_KEY)) return;
	if (document.body.dataset.projectEnquiryOpen === 'true') return;
	const path = window.location.pathname;
	if (path.startsWith('/start-a-project') || path.startsWith('/contact')) return;

	const prompt = document.querySelector<HTMLElement>('[data-project-enquiry-prompt]');
	if (!prompt || prompt.dataset.ready !== 'true') return;
	prompt.hidden = false;
	prompt.dataset.visible = 'true';
	sessionSet(SESSION_KEY, '1');
}

function isStartProjectLink(anchor: HTMLAnchorElement): boolean {
	try {
		const url = new URL(anchor.href, window.location.origin);
		if (!url.pathname.startsWith('/start-a-project')) return false;
		if (anchor.hasAttribute('data-project-enquiry-fullpage')) return false;
		if (anchor.closest('[data-project-enquiry-modal]')) return false;
		return true;
	} catch {
		return false;
	}
}

function initForm(): void {
	const form = document.querySelector<HTMLFormElement>('[data-project-enquiry-form]');
	const root = document.querySelector<HTMLElement>('[data-project-enquiry-modal]');
	if (!form || !root || form.dataset.ready === 'true') return;
	form.dataset.ready = 'true';

	const endpoint = form.dataset.endpoint || '';
	const whatsappBase = form.dataset.whatsapp || site.whatsappHref;
	const email = form.dataset.email || site.email;
	const submitBtn = form.querySelector<HTMLButtonElement>('button[type="submit"]');
	const status = form.querySelector<HTMLElement>('[data-form-status]');
	const defaultLabel = submitBtn?.dataset.labelDefault || 'Send';
	const whatsappLabel = submitBtn?.dataset.labelWhatsapp || 'Send via WhatsApp';
	if (!endpoint && submitBtn) setButtonLabel(submitBtn, whatsappLabel);

	REQUIRED.forEach((name) => {
		const input = qs(form, name);
		input?.addEventListener('blur', () => setError(form, name, validateField(form, name)));
		input?.addEventListener('input', () => {
			if (input.getAttribute('aria-invalid') === 'true') {
				setError(form, name, validateField(form, name));
			}
		});
		input?.addEventListener('change', () => {
			if (input.getAttribute('aria-invalid') === 'true') {
				setError(form, name, validateField(form, name));
			}
		});
	});

	form.addEventListener('submit', async (event) => {
		event.preventDefault();
		if (fieldValue(form, 'website')) return;

		const firstInvalid = validateForm(form);
		if (firstInvalid) {
			qs(form, firstInvalid)?.focus();
			return;
		}

		const data = {
			name: fieldValue(form, 'name'),
			phone: normalisePhone(fieldValue(form, 'phone')),
			email: fieldValue(form, 'email'),
			service: fieldValue(form, 'service'),
			industry: fieldValue(form, 'industry'),
			message: fieldValue(form, 'message'),
		};
		const message = enquiryMessage(form, data);

		if (!endpoint) {
			track('generate_lead', { method: 'whatsapp', form: 'project-modal' });
			window.open(whatsappUrl(message, whatsappBase), '_blank', 'noopener,noreferrer');
			if (status) showWhatsAppStatus(status, email, message);
			sessionSet(SUBMITTED_KEY, '1');
			hidePrompt();
			return;
		}

		if (submitBtn) {
			submitBtn.disabled = true;
			setButtonLabel(submitBtn, 'Sending…');
		}

		try {
			const startedInput = form.querySelector<HTMLInputElement>('[data-form-started]');
			const res = await fetch(endpoint, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
				body: JSON.stringify({
					...data,
					type: 'project-enquiry',
					formStarted: startedInput?.value || String(Date.now()),
					pageUrl: window.location.href,
					serviceLabel: optionLabel(form, 'service', SERVICE_LABELS),
					industryLabel: optionLabel(form, 'industry', {}),
				}),
			});
			if (!res.ok) throw new Error('Request failed');
			track('generate_lead', { method: 'endpoint', form: 'project-modal' });
			form.hidden = true;
			const formWrap = root.querySelector<HTMLElement>('[data-project-enquiry-form-wrap]');
			const success = root.querySelector<HTMLElement>('[data-project-enquiry-success]');
			if (formWrap) formWrap.hidden = true;
			if (success) {
				success.hidden = false;
				const nameEl = success.querySelector('[data-success-name]');
				if (nameEl) nameEl.textContent = data.name;
				success.querySelector<HTMLElement>('button')?.focus();
			}
			sessionSet(SUBMITTED_KEY, '1');
			hidePrompt();
		} catch {
			track('generate_lead', { method: 'whatsapp', form: 'project-modal' });
			window.open(whatsappUrl(message, whatsappBase), '_blank', 'noopener,noreferrer');
			if (status) showWhatsAppStatus(status, email, message);
			sessionSet(SUBMITTED_KEY, '1');
			hidePrompt();
			if (submitBtn) {
				submitBtn.disabled = false;
				setButtonLabel(submitBtn, defaultLabel);
			}
		}
	});
}

function initModalChrome(): void {
	const root = document.querySelector<HTMLElement>('[data-project-enquiry-modal]');
	const dialog = document.querySelector<HTMLElement>('[data-project-enquiry-dialog]');
	if (!root || !dialog || root.dataset.ready === 'true') return;
	root.dataset.ready = 'true';

	root.querySelectorAll('[data-project-enquiry-close]').forEach((el) => {
		el.addEventListener('click', () => closeProjectEnquiry());
	});
	root.querySelector('[data-project-enquiry-backdrop]')?.addEventListener('click', () => {
		closeProjectEnquiry();
	});

	document.addEventListener('keydown', (event) => {
		if (root.hidden) return;
		if (event.key === 'Escape') {
			event.preventDefault();
			closeProjectEnquiry();
			return;
		}
		if (event.key !== 'Tab') return;
		const focusables = getFocusable(dialog);
		if (focusables.length === 0) return;
		const first = focusables[0]!;
		const last = focusables[focusables.length - 1]!;
		if (event.shiftKey && document.activeElement === first) {
			event.preventDefault();
			last.focus();
		} else if (!event.shiftKey && document.activeElement === last) {
			event.preventDefault();
			first.focus();
		}
	});
}

function initCtaIntercept(): void {
	if (document.documentElement.dataset.projectEnquiryIntercept === 'true') return;
	document.documentElement.dataset.projectEnquiryIntercept = 'true';

	document.addEventListener(
		'click',
		(event) => {
			const target = event.target as HTMLElement | null;
			const anchor = target?.closest?.('a') as HTMLAnchorElement | null;
			if (!anchor || !isStartProjectLink(anchor)) return;
			/* On the full page itself, let navigation / in-page form work. */
			if (window.location.pathname.startsWith('/start-a-project')) return;

			event.preventDefault();
			let service = '';
			let industry = '';
			try {
				const url = new URL(anchor.href, window.location.origin);
				service = url.searchParams.get('service') || '';
				industry = url.searchParams.get('industry') || '';
			} catch {
				/* ignore */
			}
			openProjectEnquiry({ service: service || undefined, industry: industry || undefined });
		},
		true,
	);
}

function initPrompt(): void {
	const prompt = document.querySelector<HTMLElement>('[data-project-enquiry-prompt]');
	if (!prompt || prompt.dataset.ready === 'true') return;
	prompt.dataset.ready = 'true';
	prompt.hidden = true;

	if (sessionGet(SESSION_KEY) || sessionGet(SUBMITTED_KEY)) return;

	const path = window.location.pathname;
	if (path.startsWith('/start-a-project') || path.startsWith('/contact')) return;

	let shown = false;
	const maybeShow = () => {
		if (shown) return;
		shown = true;
		showPrompt();
	};

	window.setTimeout(maybeShow, 25_000);

	const onScroll = () => {
		const doc = document.documentElement;
		const max = doc.scrollHeight - window.innerHeight;
		if (max <= 0) return;
		if (window.scrollY / max >= 0.5) {
			maybeShow();
			window.removeEventListener('scroll', onScroll);
		}
	};
	window.addEventListener('scroll', onScroll, { passive: true });
	onScroll();

	prompt.querySelector('[data-project-enquiry-prompt-open]')?.addEventListener('click', () => {
		openProjectEnquiry();
	});
	prompt.querySelector('[data-project-enquiry-prompt-close]')?.addEventListener('click', () => {
		hidePrompt();
	});
}

export function initProjectEnquiry(): void {
	initModalChrome();
	initForm();
	initCtaIntercept();
	initPrompt();
}

initProjectEnquiry();
