import { gsap, ScrollTrigger, type MotionConditions } from './gsap';
import { Flip } from 'gsap/Flip';

gsap.registerPlugin(Flip);

/** M12 — Work index filters (type + service + industry) with GSAP Flip + URL sync.
 *  Featured + archive cards. Unknown ?industry= → show all. Without JS everything stays visible. */

function setVisible(el: HTMLElement, show: boolean) {
	el.classList.toggle('is-filtered-out', !show);
	el.setAttribute('aria-hidden', show ? 'false' : 'true');
	if (show) {
		el.removeAttribute('hidden');
		el.style.display = '';
	} else {
		el.style.display = 'none';
		el.setAttribute('hidden', '');
	}
}

export function init(conditions: MotionConditions): (() => void) | void {
	const root = document.querySelector<HTMLElement>('[data-work-filter]');
	if (!root) return;

	const allChip = root.querySelector<HTMLButtonElement>('[data-filter-kind="all"]');
	const typeChips = gsap.utils.toArray<HTMLButtonElement>(
		root.querySelectorAll('[data-filter-kind="type"]'),
	);
	const serviceChips = gsap.utils.toArray<HTMLButtonElement>(
		root.querySelectorAll('[data-filter-kind="service"]'),
	);
	const industryChips = gsap.utils.toArray<HTMLButtonElement>(
		root.querySelectorAll('[data-filter-kind="industry"]'),
	);
	const chips = [allChip, ...typeChips, ...serviceChips, ...industryChips].filter(
		(c): c is HTMLButtonElement => Boolean(c),
	);
	const featuredCards = gsap.utils.toArray<HTMLElement>(
		document.querySelectorAll('[data-work-grid] [data-work-item][data-work-tier="featured"]'),
	);
	const conceptCards = gsap.utils.toArray<HTMLElement>(
		document.querySelectorAll('[data-work-concepts] [data-work-item]'),
	);
	const archiveCards = gsap.utils.toArray<HTMLElement>(
		document.querySelectorAll('[data-work-item][data-work-tier="archive"]'),
	);
	const cards = [...featuredCards, ...conceptCards, ...archiveCards];
	const empty = document.querySelector<HTMLElement>('[data-work-empty-filter]');
	const featuredEmpty = document.querySelector<HTMLElement>('[data-work-featured-empty]');
	const featuredGrid = document.querySelector<HTMLElement>('[data-work-grid]');
	const conceptsSection = document.querySelector<HTMLElement>('[data-work-concepts]');
	const archiveSection = document.querySelector<HTMLElement>('[data-work-archive]');
	if (chips.length === 0 || cards.length === 0) return;

	let activeType = 'all';
	let activeService = 'all';
	let activeIndustry = 'all';

	const matchesCard = (card: HTMLElement) => {
		const typeOk = activeType === 'all' || card.dataset.workType === activeType;
		if (!typeOk) return false;
		if (activeService !== 'all') {
			const services = (card.dataset.workServices ?? '').split(',').filter(Boolean);
			if (!services.includes(activeService)) return false;
		}
		if (activeIndustry !== 'all' && card.dataset.workIndustry !== activeIndustry) {
			return false;
		}
		return true;
	};

	const setChipState = () => {
		const bothAll = activeType === 'all' && activeService === 'all' && activeIndustry === 'all';
		if (allChip) {
			allChip.dataset.active = bothAll ? 'true' : 'false';
			allChip.setAttribute('aria-pressed', bothAll ? 'true' : 'false');
		}
		typeChips.forEach((chip) => {
			const active = chip.dataset.filterChip === activeType;
			chip.dataset.active = active ? 'true' : 'false';
			chip.setAttribute('aria-checked', active ? 'true' : 'false');
		});
		serviceChips.forEach((chip) => {
			const active = chip.dataset.filterChip === activeService;
			chip.dataset.active = active ? 'true' : 'false';
			chip.setAttribute('aria-checked', active ? 'true' : 'false');
		});
		industryChips.forEach((chip) => {
			const active = chip.dataset.filterChip === activeIndustry;
			chip.dataset.active = active ? 'true' : 'false';
			chip.setAttribute('aria-checked', active ? 'true' : 'false');
		});
	};

	const updateSpan = () => {
		const visible = featuredCards.filter((card) => !card.hasAttribute('hidden'));
		featuredCards.forEach((card) => card.classList.remove('is-span-full'));
		visible[0]?.classList.add('is-span-full');
	};

	const clearFlipStyles = () => {
		featuredCards.forEach((card) => {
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
		if (activeIndustry === 'all') url.searchParams.delete('industry');
		else url.searchParams.set('industry', activeIndustry);
		history.replaceState({}, '', url);
	};

	const applyFilter = (animate: boolean) => {
		setChipState();

		const featuredMatches = featuredCards.filter(matchesCard);
		const conceptMatches = conceptCards.filter(matchesCard);
		const archiveMatches = archiveCards.filter(matchesCard);
		const anyMatch =
			featuredMatches.length + conceptMatches.length + archiveMatches.length > 0;

		const run = () => {
			featuredCards.forEach((card) => setVisible(card, featuredMatches.includes(card)));
			conceptCards.forEach((card) => setVisible(card, conceptMatches.includes(card)));
			archiveCards.forEach((card) => setVisible(card, archiveMatches.includes(card)));
			updateSpan();

			const featuredOnlyEmpty =
				featuredMatches.length === 0 &&
				archiveMatches.length > 0 &&
				conceptMatches.length === 0;
			const filtersIdle =
				activeType === 'all' && activeService === 'all' && activeIndustry === 'all';

			if (featuredEmpty) {
				featuredEmpty.hidden = !featuredOnlyEmpty;
				featuredEmpty.classList.toggle('hidden', !featuredOnlyEmpty);
			}
			if (featuredGrid) {
				const showFeatured = featuredMatches.length > 0;
				featuredGrid.hidden = !showFeatured && featuredOnlyEmpty;
				featuredGrid.classList.toggle('hidden', !showFeatured && featuredOnlyEmpty);
			}
			if (conceptsSection) {
				const showConcepts = filtersIdle || conceptMatches.length > 0;
				conceptsSection.hidden = !showConcepts;
				conceptsSection.classList.toggle('hidden', !showConcepts);
			}
			if (archiveSection) {
				const showArchive = filtersIdle || archiveMatches.length > 0;
				archiveSection.hidden = !showArchive;
				archiveSection.classList.toggle('hidden', !showArchive);
			}
			if (empty) {
				const none = !anyMatch;
				empty.hidden = !none;
				empty.classList.toggle('hidden', !none);
			}
		};

		if (!animate || conditions.reduceMotion) {
			run();
			clearFlipStyles();
			return;
		}

		const state = Flip.getState([...featuredCards, ...conceptCards]);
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
	/** Phase 15.4 — old slugs (agencies, fintech, …) resolve to the new group. */
	const industryAliases: Record<string, string> = {
		agencies: 'business',
		corporate: 'business',
		training: 'business',
		trade: 'business',
		fintech: 'products',
		tools: 'products',
		games: 'products',
	};
	const rawIndustry = params.get('industry') || 'all';
	const industryParam = industryAliases[rawIndustry] ?? rawIndustry;
	activeType = typeChips.some((c) => c.dataset.filterChip === typeParam) ? typeParam : 'all';
	activeService = serviceChips.some((c) => c.dataset.filterChip === serviceParam)
		? serviceParam
		: 'all';
	// Unknown industry slug → show all, no active chip
	activeIndustry = industryChips.some((c) => c.dataset.filterChip === industryParam)
		? industryParam
		: 'all';
	applyFilter(false);

	const onClick = (event: Event) => {
		const chip = event.currentTarget as HTMLButtonElement;
		const kind = chip.dataset.filterKind;
		const value = chip.dataset.filterChip ?? 'all';
		if (kind === 'all') {
			activeType = 'all';
			activeService = 'all';
			activeIndustry = 'all';
		} else if (kind === 'type') {
			activeType = value;
		} else if (kind === 'service') {
			activeService = value;
		} else if (kind === 'industry') {
			activeIndustry = activeIndustry === value ? 'all' : value;
		}
		applyFilter(true);
		syncUrl();
	};

	const onKey = (event: KeyboardEvent) => {
		if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
		event.preventDefault();
		const current = chips.findIndex((c) => c === document.activeElement);
		const idx = current < 0 ? 0 : current;
		const next =
			event.key === 'ArrowRight'
				? chips[(idx + 1) % chips.length]
				: chips[(idx - 1 + chips.length) % chips.length];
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
