type FieldName =
	| 'name'
	| 'email'
	| 'phone'
	| 'company'
	| 'service'
	| 'budget'
	| 'timeline'
	| 'message'
	| 'website';

const REQUIRED: FieldName[] = ['name', 'email', 'phone', 'service', 'budget', 'message'];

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
	const el = qs(form, name) as HTMLInputElement | HTMLTextAreaElement | null;
	return el?.value?.trim() ?? '';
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
	if (REQUIRED.includes(name) && !value) return 'This field is required.';
	if (name === 'email' && value && !validateEmail(value)) return 'Enter a valid email address.';
	if (name === 'phone' && value && value.replace(/\D/g, '').length < 8) {
		return 'Enter a valid phone or WhatsApp number.';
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
		phone: fieldValue(form, 'phone'),
		company: fieldValue(form, 'company'),
		service: fieldValue(form, 'service'),
		budget: fieldValue(form, 'budget'),
		timeline: fieldValue(form, 'timeline'),
		message: fieldValue(form, 'message'),
		website: fieldValue(form, 'website'),
	};
}

function whatsappUrl(data: ReturnType<typeof payload>, baseHref: string) {
	const lines = [
		"Hi GR Designing, I'd like to discuss a project.",
		'',
		`Name: ${data.name}`,
		`Email: ${data.email}`,
		`Phone/WhatsApp: ${data.phone}`,
		data.company ? `Company: ${data.company}` : null,
		`Service: ${data.service}`,
		`Budget: ${data.budget}`,
		data.timeline ? `Timeline: ${data.timeline}` : null,
		'',
		data.message,
	].filter(Boolean);

	const url = new URL(baseHref);
	url.searchParams.set('text', lines.join('\n'));
	return url.toString();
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

export function initContactForm(): void {
	const form = document.querySelector<HTMLFormElement>('[data-contact-form]');
	if (!form) return;

	const endpoint = form.dataset.endpoint || '';
	const whatsappBase = form.dataset.whatsapp || '';
	const submitBtn = form.querySelector<HTMLButtonElement>('button[type="submit"]');
	const status = form.querySelector<HTMLElement>('[data-form-status]');
	const emailAlt = form.querySelector<HTMLElement>('[data-form-email-alt]');
	const defaultLabel = submitBtn?.dataset.labelDefault || 'Send message';
	const whatsappLabel = submitBtn?.dataset.labelWhatsapp || 'Send via WhatsApp';

	if (!endpoint && submitBtn) {
		setButtonLabel(submitBtn, whatsappLabel);
		if (emailAlt) emailAlt.hidden = false;
	}

	const params = new URLSearchParams(window.location.search);
	const pre = params.get('service');
	if (pre) {
		const match = form.querySelector<HTMLInputElement>(
			`input[name="service"][value="${CSS.escape(pre)}"]`,
		);
		if (match) match.checked = true;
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
			status.textContent = '';
			status.dataset.state = '';
		}

		if (fieldValue(form, 'website')) return;

		const firstInvalid = validateForm(form);
		if (firstInvalid) {
			focusField(form, firstInvalid);
			return;
		}

		const data = payload(form);

		if (!endpoint) {
			window.open(whatsappUrl(data, whatsappBase), '_blank', 'noopener,noreferrer');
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
				body: JSON.stringify(data),
			});

			if (!res.ok) throw new Error(`HTTP ${res.status}`);

			form.hidden = true;
			const success = document.querySelector<HTMLElement>('[data-form-success]');
			if (success) {
				success.hidden = false;
				const nameEl = success.querySelector('[data-success-name]');
				if (nameEl) nameEl.textContent = data.name;
			}
		} catch {
			if (status) {
				status.hidden = false;
				status.dataset.state = 'error';
				status.textContent = 'Something went wrong. Please try again, or email us.';
			}
			if (submitBtn) {
				submitBtn.disabled = false;
				submitBtn.dataset.loading = 'false';
				setButtonLabel(submitBtn, defaultLabel);
			}
		}
	});
}

initContactForm();
