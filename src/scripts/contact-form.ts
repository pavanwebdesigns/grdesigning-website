import { track } from './analytics';

type FieldName =
	| 'name'
	| 'email'
	| 'phone'
	| 'company'
	| 'industry'
	| 'service'
	| 'budget'
	| 'timeline'
	| 'message'
	| 'website';

const REQUIRED: FieldName[] = ['name', 'email', 'phone', 'industry', 'service', 'budget', 'message'];

const SERVICE_LABELS: Record<string, string> = {
	'ui-ux': 'UI/UX',
	web: 'Website',
	apps: 'Apps, Portals & CRM',
	branding: 'Branding & Advertising',
	'not-sure': 'Not sure',
};

const BUDGET_LABELS: Record<string, string> = {
	'under-50k': 'Under ₹50k',
	'50k-1.5l': '₹50k–1.5L',
	'1.5l-5l': '₹1.5L–5L',
	'5l-plus': '₹5L+',
};

const TIMELINE_LABELS: Record<string, string> = {
	asap: 'ASAP',
	'1-3-months': '1–3 months',
	flexible: 'Flexible',
};

function qs(form: HTMLFormElement, name: string) {
	return form.elements.namedItem(name) as
		| HTMLInputElement
		| HTMLTextAreaElement
		| RadioNodeList
		| null;
}

function radioValue(form: HTMLFormElement, name: string): string {
	const el = qs(form, name);
	if (!el) return '';
	if (el instanceof RadioNodeList) {
		const checked = [...el].find((n) => (n as HTMLInputElement).checked) as
			| HTMLInputElement
			| undefined;
		return checked?.value ?? '';
	}
	return (el as HTMLInputElement).value;
}

function fieldValue(form: HTMLFormElement, name: FieldName): string {
	if (name === 'service' || name === 'budget' || name === 'timeline') {
		return radioValue(form, name).trim();
	}
	const el = qs(form, name) as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | null;
	return el?.value?.trim() ?? '';
}

function selectLabel(form: HTMLFormElement, name: 'industry'): string {
	const value = fieldValue(form, name);
	if (!value) return '';
	const opt = form.querySelector<HTMLOptionElement>(
		`select[name="${name}"] option[value="${CSS.escape(value)}"]`,
	);
	return opt?.textContent?.trim() || value;
}

/** Accept +91 / 91 / 0-prefixed / 10-digit Indian mobiles. */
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

function radioLabel(form: HTMLFormElement, name: FieldName, fallbackMap: Record<string, string>) {
	const value = fieldValue(form, name);
	if (!value) return '';
	const checked = form.querySelector<HTMLInputElement>(
		`input[name="${name}"][value="${CSS.escape(value)}"]`,
	);
	const face = checked?.parentElement?.querySelector('.pill-option__face');
	const fromDom = face?.textContent?.trim();
	return fromDom || fallbackMap[value] || value;
}

function setError(form: HTMLFormElement, name: FieldName, message: string | null) {
	const error = form.querySelector<HTMLElement>(`[data-error-for="${name}"]`);

	if (error) {
		error.textContent = message ?? '';
		error.hidden = !message;
	}

	const inputs =
		name === 'service' || name === 'budget' || name === 'timeline'
			? [...form.querySelectorAll<HTMLInputElement>(`input[name="${name}"]`)]
			: [qs(form, name) as HTMLElement | null];

	inputs.forEach((input) => {
		if (!input) return;
		if (message) input.setAttribute('aria-invalid', 'true');
		else input.removeAttribute('aria-invalid');
	});
}

function validateEmail(value: string) {
	return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function validateField(form: HTMLFormElement, name: FieldName): string | null {
	const value = fieldValue(form, name);
	if (name === 'website') return null;

	if (!value) {
		switch (name) {
			case 'name':
				return 'Please enter your name';
			case 'email':
				return 'Please enter your email';
			case 'phone':
				return 'Please enter a phone or WhatsApp number';
			case 'industry':
				return 'Please choose an industry';
			case 'service':
				return 'Please choose a service';
			case 'budget':
				return 'Please choose a budget range';
			case 'message':
				return 'Tell us a little about the project';
			default:
				return null;
		}
	}

	if (name === 'email' && !validateEmail(value)) {
		return "That email doesn't look right";
	}
	if (name === 'phone') {
		return validateIndianPhone(value);
	}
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

function focusField(form: HTMLFormElement, name: FieldName) {
	if (name === 'service' || name === 'budget' || name === 'timeline') {
		form.querySelector<HTMLInputElement>(`input[name="${name}"]`)?.focus();
		return;
	}
	(qs(form, name) as HTMLElement | null)?.focus();
}

function payload(form: HTMLFormElement) {
	return {
		name: fieldValue(form, 'name'),
		email: fieldValue(form, 'email'),
		phone: normalisePhone(fieldValue(form, 'phone')),
		company: fieldValue(form, 'company'),
		industry: fieldValue(form, 'industry'),
		service: fieldValue(form, 'service'),
		budget: fieldValue(form, 'budget'),
		timeline: fieldValue(form, 'timeline'),
		message: fieldValue(form, 'message'),
		website: fieldValue(form, 'website'),
	};
}

/** Prefill body: Name, Company, Email, Phone/WhatsApp, Industry, Service, Budget, Timeline, Message */
function enquiryMessage(form: HTMLFormElement, data: ReturnType<typeof payload>) {
	const service = radioLabel(form, 'service', SERVICE_LABELS);
	const budget = radioLabel(form, 'budget', BUDGET_LABELS);
	const timeline = radioLabel(form, 'timeline', TIMELINE_LABELS);
	const industry = selectLabel(form, 'industry');

	const lines = [
		"Hi GR Designing, I'd like to discuss a project.",
		'',
		`Name: ${data.name}`,
		data.company ? `Company: ${data.company}` : null,
		`Email: ${data.email}`,
		`Phone/WhatsApp: ${data.phone}`,
		industry ? `Industry: ${industry}` : null,
		`Service: ${service}`,
		`Budget: ${budget}`,
		timeline ? `Timeline: ${timeline}` : null,
		'',
		data.message,
	].filter((line): line is string => line !== null);

	return lines.join('\n');
}

/** Spaces → %20, newlines → %0A (not URLSearchParams +). */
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

export function initContactForm(): void {
	const form = document.querySelector<HTMLFormElement>('[data-contact-form]');
	if (!form) return;

	const endpoint = form.dataset.endpoint || '';
	const whatsappBase = form.dataset.whatsapp || '';
	const email = form.dataset.email || 'info@grdesigning.com';
	const submitBtn = form.querySelector<HTMLButtonElement>('button[type="submit"]');
	const status = form.querySelector<HTMLElement>('[data-form-status]');
	const emailAlt = form.querySelector<HTMLElement>('[data-form-email-alt]');
	const defaultLabel = submitBtn?.dataset.labelDefault || 'Send message';
	const whatsappLabel = submitBtn?.dataset.labelWhatsapp || 'Send via WhatsApp';
	const startedInput = form.querySelector<HTMLInputElement>('[data-form-started]');
	if (startedInput) startedInput.value = String(Date.now());

	if (!endpoint && submitBtn) {
		setButtonLabel(submitBtn, whatsappLabel);
		if (emailAlt) emailAlt.hidden = false;
	}

	const params = new URLSearchParams(window.location.search);
	const preService = params.get('service');
	if (preService) {
		const match = form.querySelector<HTMLInputElement>(
			`input[name="service"][value="${CSS.escape(preService)}"]`,
		);
		if (match) match.checked = true;
	}
	const preIndustry = params.get('industry');
	if (preIndustry) {
		const industrySelect = form.querySelector<HTMLSelectElement>('select[name="industry"]');
		if (industrySelect && [...industrySelect.options].some((o) => o.value === preIndustry)) {
			industrySelect.value = preIndustry;
		}
	}

	REQUIRED.forEach((name) => {
		const nodes =
			name === 'service' || name === 'budget' || name === 'timeline'
				? [...form.querySelectorAll(`input[name="${name}"]`)]
				: [qs(form, name)].filter(Boolean);

		nodes.forEach((node) => {
			node?.addEventListener('blur', () => {
				setError(form, name, validateField(form, name));
			});
			node?.addEventListener('change', () => {
				setError(form, name, validateField(form, name));
			});
		});
	});

	form.addEventListener('submit', async (event) => {
		event.preventDefault();
		if (status) {
			status.hidden = true;
			status.replaceChildren();
			status.dataset.state = '';
		}

		if (fieldValue(form, 'website')) return;

		const firstInvalid = validateForm(form);
		if (firstInvalid) {
			focusField(form, firstInvalid);
			return;
		}

		const data = payload(form);
		const message = enquiryMessage(form, data);

		if (!endpoint) {
			track('generate_lead', { method: 'whatsapp', service: data.service });
			window.open(whatsappUrl(message, whatsappBase), '_blank', 'noopener,noreferrer');
			if (status) showWhatsAppStatus(status, email, message);
			return;
		}

		if (submitBtn) {
			submitBtn.disabled = true;
			submitBtn.dataset.loading = 'true';
			setButtonLabel(submitBtn, 'Sending…');
		}

		try {
			const res = await fetch(endpoint, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
				body: JSON.stringify({
					...data,
					type: 'project-enquiry',
					formStarted: startedInput?.value || String(Date.now()),
					pageUrl: window.location.href,
					serviceLabel: radioLabel(form, 'service', SERVICE_LABELS),
					industryLabel: selectLabel(form, 'industry'),
					budgetLabel: radioLabel(form, 'budget', BUDGET_LABELS),
					timelineLabel: radioLabel(form, 'timeline', TIMELINE_LABELS),
				}),
			});

			if (!res.ok) throw new Error(`HTTP ${res.status}`);

			track('generate_lead', { method: 'endpoint', service: data.service });
			form.hidden = true;
			const success = document.querySelector<HTMLElement>('[data-form-success]');
			if (success) {
				success.hidden = false;
				const nameEl = success.querySelector('[data-success-name]');
				if (nameEl) nameEl.textContent = data.name;
			}
		} catch {
			track('generate_lead', { method: 'whatsapp', service: data.service });
			window.open(whatsappUrl(message, whatsappBase), '_blank', 'noopener,noreferrer');
			if (status) showWhatsAppStatus(status, email, message);
			if (submitBtn) {
				submitBtn.disabled = false;
				submitBtn.dataset.loading = 'false';
				setButtonLabel(submitBtn, defaultLabel);
			}
		}
	});
}

initContactForm();
