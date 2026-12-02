import { gsap, ScrollTrigger, type MotionConditions } from './gsap';
import { Flip } from 'gsap/Flip';

gsap.registerPlugin(Flip);

/** M12 — Work index filters (type + service) with GSAP Flip + URL sync.
 *  Flip only card wrappers — never cover internals (scale: false, nested: false). */

export function init(conditions: MotionConditions): (() => void) | void {
	const root = document.querySelector<HTMLElement>('[data-work-filter]');
	if (!root) return;

	const typeChips = gsap.utils.toArray<HTMLButtonElement>(
		root.querySelectorAll('[data-filter-kind="type"]'),
	);
	const serviceChips = gsap.utils.toArray<HTMLButtonElement>(
		root.querySelectorAll('[data-filter-kind="service"]'),
	);
	const cards = gsap.utils.toArray<HTMLElement>(document.querySelectorAll('[data-work-item]'));
	const empty = document.querySelector<HTMLElement>('[data-work-empty-filter]');
	if ((typeChips.length === 0 && serviceChips.length === 0) || cards.length === 0) return;

	let activeType = 'all';
	let activeService = 'all';

	const setChipState = (chips: HTMLButtonElement[], value: string) => {
		chips.forEach((chip) => {
			const active = chip.dataset.filterChip === value;
			chip.setAttribute('aria-checked', active ? 'true' : 'false');
			chip.dataset.active = active ? 'true' : 'false';
		});
	};

	const updateSpan = () => {
		const visible = cards.filter((card) => !card.hasAttribute('hidden'));
		cards.forEach((card) => card.classList.remove('is-span-full'));
		visible[0]?.classList.add('is-span-full');
	};

	const clearFlipStyles = () => {
		cards.forEach((card) => {
			gsap.set(card, {
				clearProps:
					'transform,width,height,maxWidth,position,top,left,right,bottom,margin,padding,boxSizing,gridArea,zIndex',
			});
		});
		ScrollTrigger.refresh();
	};

	const syncUrl = () => {
		const url = new URL(window.location.href);
		if (activeType === 'all') url.searchParams.delete('type');
		else url.searchParams.set('type', activeType);
		if (activeService === 'all') url.searchParams.delete('filter');
		else url.searchParams.set('filter', activeService);
		history.replaceState({}, '', url);
	};

	const applyFilter = (animate: boolean) => {
		setChipState(typeChips, activeType);
		setChipState(serviceChips, activeService);

		const matches = cards.filter((card) => {
			const typeOk = activeType === 'all' || card.dataset.workType === activeType;
			if (!typeOk) return false;
			if (activeService === 'all') return true;
			const services = (card.dataset.workServices ?? '').split(',').filter(Boolean);
			return services.includes(activeService);
		});

		const run = () => {
			cards.forEach((card) => {
				const show = matches.includes(card);
				card.classList.toggle('is-filtered-out', !show);
				card.setAttribute('aria-hidden', show ? 'false' : 'true');
				if (show) {
					card.removeAttribute('hidden');
					card.style.display = '';
				} else {
					card.style.display = 'none';
					card.setAttribute('hidden', '');
				}
			});
			updateSpan();
			if (empty) {
				const none = matches.length === 0;
				empty.hidden = !none;
				empty.classList.toggle('hidden', !none);
			}
		};

		if (!animate || conditions.reduceMotion) {
			run();
			clearFlipStyles();
			return;
		}

		const state = Flip.getState(cards);
		run();
		Flip.from(state, {
			duration: 0.6,
			ease: 'power2.inOut',
			absolute: true,
			scale: false,
			nested: false,
			onEnter: (elements) =>
				gsap.fromTo(elements, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.45 }),
			onLeave: (elements) => gsap.to(elements, { autoAlpha: 0, duration: 0.25 }),
			onComplete: clearFlipStyles,
		});
	};

	const params = new URLSearchParams(window.location.search);
	const typeParam = params.get('type') || 'all';
	const serviceParam = params.get('filter') || 'all';
	activeType = typeChips.some((c) => c.dataset.filterChip === typeParam) ? typeParam : 'all';
	activeService = serviceChips.some((c) => c.dataset.filterChip === serviceParam)
		? serviceParam
		: 'all';
	applyFilter(false);

	const bindGroup = (chips: HTMLButtonElement[], kind: 'type' | 'service') => {
		const onClick = (event: Event) => {
			const chip = event.currentTarget as HTMLButtonElement;
			const value = chip.dataset.filterChip ?? 'all';
			if (kind === 'type') activeType = value;
			else activeService = value;
			applyFilter(true);
			syncUrl();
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
	};

	const cleanups = [bindGroup(typeChips, 'type'), bindGroup(serviceChips, 'service')];

	return () => {
		cleanups.forEach((fn) => fn());
	};
}
