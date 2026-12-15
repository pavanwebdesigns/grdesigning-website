import { site } from '../data/site';
import { track } from './analytics';

type FieldName = 'name' | 'company' | 'email' | 'phone' | 'collaborationType' | 'message' | 'website';

const REQUIRED: FieldName[] = ['name', 'company', 'email', 'phone', 'collaborationType', 'message'];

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

function looksLikePhone(value: string) {
	return value.replace(/\D/g, '').length >= 10;
}

function validateField(form: HTMLFormElement, name: FieldName): string | null {
	const value = fieldValue(form, name);
	if (name === 'website') return null;
	if (!value) {
		if (name === 'name') return 'Please enter your name';
		if (name === 'company') return 'Please enter a company or portfolio URL';
		if (name === 'email') return 'Please enter your email';
		if (name === 'phone') return 'Please enter your phone number';
		if (name === 'collaborationType') return 'Please select a collaboration type';
		if (name === 'message') return 'Please enter a message';
		return null;
	}
	if (name === 'email' && !looksLikeEmail(value)) return 'Enter a valid email address';
	if (name === 'phone' && !looksLikePhone(value)) return 'Enter a valid phone number';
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

function collaborationMessage(data: {
	name: string;
	company: string;
	email: string;
	phone: string;
	collaborationType: string;
	message: string;
}) {
	const typeLabel =
		(
			document.querySelector(
				`[data-collaboration-form] select[name="collaborationType"] option[value="${CSS.escape(data.collaborationType)}"]`,
			) as HTMLOptionElement | null
		)?.textContent?.trim() || data.collaborationType;

	return [
		'[Collaboration] Hi GR Designing — collaboration enquiry from the contact page.',
		'',
		`Name: ${data.name}`,
		`Company / Portfolio: ${data.company}`,
		`Email: ${data.email}`,
		`Phone: ${data.phone}`,
		`Type: ${typeLabel}`,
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
	const subject = encodeURIComponent('[Collaboration] GR Designing');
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

export function initCollaborationForm(): void {
	const form = document.querySelector<HTMLFormElement>('[data-collaboration-form]');
	if (!form) return;

	const endpoint = form.dataset.endpoint || '';
	const whatsappBase = form.dataset.whatsapp || site.whatsappHref;
	const email = form.dataset.email || site.email;
	const submitBtn = form.querySelector<HTMLButtonElement>('button[type="submit"]');
	const status = form.querySelector<HTMLElement>('[data-form-status]');
	const emailAlt = form.querySelector<HTMLElement>('[data-form-email-alt]');
	const defaultLabel = submitBtn?.dataset.labelDefault || 'Send message';
	const whatsappLabel = submitBtn?.dataset.labelWhatsapp || 'Send via WhatsApp';

	const startedInput = form.querySelector<HTMLInputElement>('[data-form-started]');
	if (startedInput) startedInput.value = String(Date.now());

	if (!endpoint && submitBtn) setButtonLabel(submitBtn, whatsappLabel);
	if (emailAlt) emailAlt.hidden = Boolean(endpoint);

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
			company: fieldValue(form, 'company'),
			email: fieldValue(form, 'email'),
			phone: fieldValue(form, 'phone'),
			collaborationType: fieldValue(form, 'collaborationType'),
			message: fieldValue(form, 'message'),
		};
		const message = collaborationMessage(data);

		if (!endpoint) {
			track('generate_lead', { method: 'whatsapp', form: 'collaboration' });
			window.open(whatsappUrl(message, whatsappBase), '_blank', 'noopener,noreferrer');
			if (status) showWhatsAppStatus(status, email, message);
			return;
		}

		if (submitBtn) {
			submitBtn.disabled = true;
			setButtonLabel(submitBtn, 'Sending…');
		}

		try {
			const res = await fetch(endpoint, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
				body: JSON.stringify({
					...data,
					type: 'collaboration',
					subject: `[Collaboration] ${data.name}`,
					formStarted: startedInput?.value || String(Date.now()),
					pageUrl: window.location.href,
				}),
			});
			if (!res.ok) throw new Error('Request failed');
			track('generate_lead', { method: 'endpoint', form: 'collaboration' });
			form.hidden = true;
			const success = document.querySelector<HTMLElement>('[data-collaboration-success]');
			if (success) {
				success.hidden = false;
				const nameEl = success.querySelector('[data-success-name]');
				if (nameEl) nameEl.textContent = data.name;
			}
		} catch {
			track('generate_lead', { method: 'whatsapp', form: 'collaboration' });
			window.open(whatsappUrl(message, whatsappBase), '_blank', 'noopener,noreferrer');
			if (status) showWhatsAppStatus(status, email, message);
			if (submitBtn) {
				submitBtn.disabled = false;
				setButtonLabel(submitBtn, defaultLabel);
			}
		}
	});
}

initCollaborationForm();
