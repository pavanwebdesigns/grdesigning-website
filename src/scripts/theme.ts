const STORAGE_KEY = 'gr-theme';

export type Theme = 'light' | 'dark';

export function getStoredTheme(): Theme | null {
	try {
		const v = localStorage.getItem(STORAGE_KEY);
		if (v === 'dark' || v === 'light') return v;
	} catch {
		/* private mode */
	}
	return null;
}

export function applyTheme(theme: Theme): void {
	const root = document.documentElement;
	if (theme === 'dark') root.setAttribute('data-theme', 'dark');
	else root.removeAttribute('data-theme');

	document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]').forEach((btn) => {
		const pressed = theme === 'dark';
		btn.setAttribute('aria-pressed', pressed ? 'true' : 'false');
		btn.setAttribute('aria-label', pressed ? 'Switch to light mode' : 'Switch to dark mode');
		const label = btn.querySelector<HTMLElement>('[data-theme-toggle-label]');
		if (label) label.textContent = pressed ? 'Light mode' : 'Dark mode';
	});
}

export function setTheme(theme: Theme): void {
	applyTheme(theme);
	try {
		localStorage.setItem(STORAGE_KEY, theme);
	} catch {
		/* ignore */
	}
}

export function toggleTheme(): Theme {
	const next: Theme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
	setTheme(next);
	return next;
}

export function initThemeToggle(): void {
	applyTheme(getStoredTheme() ?? 'light');

	document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]').forEach((btn) => {
		if (btn.dataset.themeReady === 'true') return;
		btn.dataset.themeReady = 'true';
		btn.addEventListener('click', () => toggleTheme());
	});
}

initThemeToggle();
document.addEventListener('astro:page-load', initThemeToggle);
