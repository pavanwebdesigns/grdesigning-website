import { gsap, Flip, type MotionConditions } from './gsap';

/** M12 — Work index filter chips with GSAP Flip (0.6s) + ?filter= URL sync. */

export function init(conditions: MotionConditions): (() => void) | void {
	const root = document.querySelector<HTMLElement>('[data-work-filter]');
	if (!root) return;

	const chips = gsap.utils.toArray<HTMLButtonElement>(root.querySelectorAll('[data-filter-chip]'));
	const items = gsap.utils.toArray<HTMLElement>(document.querySelectorAll('[data-work-item]'));
	const empty = document.querySelector<HTMLElement>('[data-work-empty-filter]');
	if (chips.length === 0 || items.length === 0) return;

	const setChipState = (value: string) => {
		chips.forEach((chip) => {
			const active = chip.dataset.filterChip === value;
			chip.setAttribute('aria-checked', active ? 'true' : 'false');
			chip.dataset.active = active ? 'true' : 'false';
		});
	};

	const applyFilter = (value: string, animate: boolean) => {
		setChipState(value);

		const matches = items.filter((item) => {
			if (value === 'all') return true;
			const services = (item.dataset.workServices ?? '').split(',').filter(Boolean);
			return services.includes(value);
		});

		const run = () => {
			items.forEach((item) => {
				const show = matches.includes(item);
				item.classList.toggle('is-filtered-out', !show);
				item.setAttribute('aria-hidden', show ? 'false' : 'true');
				if (show) {
					item.removeAttribute('hidden');
					item.style.display = '';
				} else {
					item.style.display = 'none';
					item.setAttribute('hidden', '');
				}
			});
			if (empty) {
				const none = matches.length === 0;
				empty.hidden = !none;
				empty.classList.toggle('hidden', !none);
			}
		};

		if (!animate || conditions.reduceMotion) {
			run();
			return;
		}

		const state = Flip.getState(items);
		run();
		Flip.from(state, {
			duration: 0.6,
			ease: 'power2.inOut',
			absolute: true,
			nested: true,
			onEnter: (elements) =>
				gsap.fromTo(elements, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.45 }),
			onLeave: (elements) => gsap.to(elements, { autoAlpha: 0, duration: 0.25 }),
		});
	};

	const params = new URLSearchParams(window.location.search);
	const initial = params.get('filter') || 'all';
	const valid = chips.some((c) => c.dataset.filterChip === initial) ? initial : 'all';
	applyFilter(valid, false);

	const onClick = (event: Event) => {
		const chip = (event.currentTarget as HTMLButtonElement);
		const value = chip.dataset.filterChip ?? 'all';
		applyFilter(value, true);
		const url = new URL(window.location.href);
		if (value === 'all') url.searchParams.delete('filter');
		else url.searchParams.set('filter', value);
		history.replaceState({}, '', url);
	};

	const onKey = (event: KeyboardEvent) => {
		if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
		event.preventDefault();
		const visible = chips.filter((c) => c.offsetParent !== null);
		const current = visible.findIndex((c) => c.getAttribute('aria-checked') === 'true');
		if (current < 0) return;
		const next =
			event.key === 'ArrowRight'
				? visible[(current + 1) % visible.length]
				: visible[(current - 1 + visible.length) % visible.length];
		next?.focus();
		next?.click();
	};

	chips.forEach((chip) => {
		chip.addEventListener('click', onClick);
		chip.addEventListener('keydown', onKey);
	});

	return () => {
		chips.forEach((chip) => {
			chip.removeEventListener('click', onClick);
			chip.removeEventListener('keydown', onKey);
		});
	};
}
