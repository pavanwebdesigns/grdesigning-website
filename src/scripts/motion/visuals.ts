import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { gsap, ScrollTrigger, type MotionConditions } from './gsap';

gsap.registerPlugin(DrawSVGPlugin);

/** One GSAP timeline per ServiceVisual; pause off-screen; loop ≥ 6s.
 *  Loops return to a meaningful base state via 0.4s crossfade — never empty. */

const CROSSFADE = 0.4;
const HOLD = 1.5;
const REPEAT_DELAY = 2;

function cursorOffsetIn(ui: HTMLElement, btn: HTMLElement, cursor: HTMLElement) {
	const uiRect = ui.getBoundingClientRect();
	const btnRect = btn.getBoundingClientRect();
	const cw = cursor.offsetWidth || 10;
	const ch = cursor.offsetHeight || 10;
	return {
		x: btnRect.left - uiRect.left + btnRect.width / 2 - cw / 2,
		y: btnRect.top - uiRect.top + btnRect.height / 2 - ch / 2,
	};
}

function buildUiUx(root: HTMLElement): gsap.core.Timeline {
	const ui = root.querySelector<HTMLElement>('[data-sv-ui]');
	const hero = root.querySelector<HTMLElement>('[data-sv-hero]');
	const tiles = gsap.utils.toArray<HTMLElement>(root.querySelectorAll('[data-sv-tile]'));
	const words = root.querySelector<HTMLElement>('[data-sv-words]');
	const btn = root.querySelector<HTMLElement>('[data-sv-btn]');
	const btnLabel = root.querySelector<HTMLElement>('[data-sv-btn-label]');
	const ripple = root.querySelector<HTMLElement>('[data-sv-ripple]');
	const cursor = root.querySelector<HTMLElement>('[data-sv-cursor]');
	const dots = gsap.utils.toArray<HTMLElement>(root.querySelectorAll('[data-sv-dot], [data-sv-bar]'));

	const line = 'var(--color-line)';
	const heroFill = 'color-mix(in srgb, var(--color-accent) 22%, var(--color-paper))';

	const setBase = () => {
		gsap.set([hero, ...tiles], { backgroundColor: line });
		gsap.set(dots, { backgroundColor: line });
		gsap.set(words, { autoAlpha: 0, y: 6 });
		gsap.set(btn, { autoAlpha: 0, scale: 1 });
		if (btnLabel) btnLabel.textContent = 'Continue';
		gsap.set(ripple, { scale: 0, autoAlpha: 0 });
		if (ui && cursor) {
			gsap.set(cursor, { autoAlpha: 0, left: 18, top: 22, x: 0, y: 0, scale: 1 });
		}
	};

	setBase();

	const tl = gsap.timeline({ paused: true, repeat: -1, repeatDelay: REPEAT_DELAY });

	tl.to(hero, { backgroundColor: heroFill, duration: 0.7, ease: 'power2.out' }, 0.15)
		.to(tiles, { backgroundColor: 'var(--color-surface)', duration: 0.5, stagger: 0.08, ease: 'power2.out' }, 0.45)
		.to(dots, { backgroundColor: 'var(--color-muted)', duration: 0.4, stagger: 0.05 }, 0.35)
		.to(words, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power3.out' }, 0.85)
		.to(btn, { autoAlpha: 1, duration: 0.35, ease: 'power3.out' }, 1.15);

	// Cursor travels to the Continue button, then clicks
	tl.call(
		() => {
			if (!ui || !btn || !cursor) return;
			const end = cursorOffsetIn(ui, btn, cursor);
			cursor.dataset.svEndX = String(end.x);
			cursor.dataset.svEndY = String(end.y);
			gsap.set(cursor, { autoAlpha: 1, left: 18, top: 22, x: 0, y: 0, scale: 1 });
		},
		undefined,
		1.55,
	);

	tl.to(
		cursor,
		{
			duration: 0.7,
			ease: 'power3.inOut',
			left: () => Number(cursor?.dataset.svEndX ?? 18),
			top: () => Number(cursor?.dataset.svEndY ?? 22),
		},
		1.55,
	);

	// Press: button scale 0.94 + ripple
	tl.to(btn, { scale: 0.94, duration: 0.1, ease: 'power2.in' }, 2.35)
		.set(ripple, { scale: 0, autoAlpha: 0.7 }, 2.35)
		.to(ripple, { scale: 2.2, autoAlpha: 0, duration: 0.45, ease: 'power2.out' }, 2.35)
		.to(cursor, { scale: 0.82, duration: 0.1, yoyo: true, repeat: 1 }, 2.35)
		.to(btn, { scale: 1, duration: 0.18, ease: 'power2.out' }, 2.48)
		.add(() => {
			if (btnLabel) btnLabel.textContent = '✓ Saved';
		}, 2.55)
		.to({}, { duration: HOLD }, 2.55);

	// Crossfade back to grey wireframe base
	tl.to(words, { autoAlpha: 0, y: 4, duration: CROSSFADE, ease: 'power2.inOut' }, 'return')
		.to(btn, { autoAlpha: 0, duration: CROSSFADE, ease: 'power2.inOut' }, 'return')
		.to(cursor, { autoAlpha: 0, duration: CROSSFADE, ease: 'power2.inOut' }, 'return')
		.to([hero, ...tiles], { backgroundColor: line, duration: CROSSFADE, ease: 'power2.inOut' }, 'return')
		.to(dots, { backgroundColor: line, duration: CROSSFADE, ease: 'power2.inOut' }, 'return')
		.add(() => {
			if (btnLabel) btnLabel.textContent = 'Continue';
			gsap.set(ripple, { scale: 0, autoAlpha: 0 });
			if (cursor) gsap.set(cursor, { left: 18, top: 22, scale: 1 });
		});

	return tl;
}

function buildWeb(root: HTMLElement): gsap.core.Timeline {
	const nav = root.querySelector<HTMLElement>('[data-sv-nav]');
	const hero = root.querySelector<HTMLElement>('[data-sv-hero-block]');
	const cards = gsap.utils.toArray<HTMLElement>(root.querySelectorAll('[data-sv-card]'));
	const scrollbar = root.querySelector<HTMLElement>('[data-sv-scrollbar]');
	const page = root.querySelector<HTMLElement>('[data-sv-page]');

	// Base: chrome always visible; page content hidden (empty browser)
	const setBase = () => {
		gsap.set(nav, { autoAlpha: 0, y: -12 });
		gsap.set(hero, { autoAlpha: 0, y: 12 });
		gsap.set(cards, { autoAlpha: 0, y: 20 });
		gsap.set(scrollbar, { y: 0 });
		gsap.set(page, { autoAlpha: 1 });
	};

	setBase();

	const tl = gsap.timeline({ paused: true, repeat: -1, repeatDelay: REPEAT_DELAY });

	tl.to(nav, { y: 0, autoAlpha: 1, duration: 0.5, ease: 'power3.out' }, 0.1)
		.to(hero, { y: 0, autoAlpha: 1, duration: 0.55, ease: 'power3.out' }, 0.35)
		.to(cards, { y: 0, autoAlpha: 1, duration: 0.5, stagger: 0.1, ease: 'power3.out' }, 0.7)
		.to(scrollbar, { y: 18, duration: 1.1, ease: 'power1.inOut' }, 1.3)
		.to(scrollbar, { y: 0, duration: 0.85, ease: 'power1.inOut' }, 2.5)
		.to({}, { duration: HOLD }, 3.4);

	// Crossfade back to empty chrome (nav + page content fade out; chrome stays)
	tl.to([nav, hero, ...cards], { autoAlpha: 0, duration: CROSSFADE, ease: 'power2.inOut' }, 'return')
		.to(nav, { y: -8, duration: CROSSFADE, ease: 'power2.inOut' }, 'return')
		.to([hero, ...cards], { y: 8, duration: CROSSFADE, ease: 'power2.inOut' }, 'return')
		.set(scrollbar, { y: 0 });

	return tl;
}

function buildApps(root: HTMLElement): gsap.core.Timeline {
	const kpiVals = gsap.utils.toArray<HTMLElement>(root.querySelectorAll('[data-sv-kpi-val]'));
	const bars = gsap.utils.toArray<HTMLElement>(root.querySelectorAll('[data-sv-bar]'));
	const card = root.querySelector<HTMLElement>('[data-sv-kanban-card]');
	const wonSlot = root.querySelector<HTMLElement>('[data-sv-won-slot]');
	const newCol = root.querySelector<HTMLElement>('[data-sv-col-new]');
	const toast = root.querySelector<HTMLElement>('[data-sv-toast]');

	const resetCard = () => {
		if (card && newCol && card.parentElement !== newCol) {
			newCol.appendChild(card);
		}
		gsap.set(card, { clearProps: 'transform', autoAlpha: 1, y: 0 });
	};

	const setBase = () => {
		kpiVals.forEach((el) => {
			el.textContent = '0';
		});
		gsap.set(bars, { scaleY: 0, transformOrigin: 'bottom center' });
		resetCard();
		gsap.set(toast, { autoAlpha: 0, y: 10 });
	};

	setBase();

	const tl = gsap.timeline({ paused: true, repeat: -1, repeatDelay: REPEAT_DELAY });

	kpiVals.forEach((el) => {
		const target = Number(el.dataset.svKpiTarget ?? 0);
		const obj = { v: 0 };
		tl.to(
			obj,
			{
				v: target,
				duration: 1.2,
				ease: 'power2.out',
				onUpdate: () => {
					el.textContent = String(Math.round(obj.v));
				},
			},
			0.15,
		);
	});

	tl.to(bars, { scaleY: 1, duration: 0.9, stagger: 0.08, ease: 'power2.out' }, 0.3);

	if (card && wonSlot) {
		tl.to(card, { autoAlpha: 0.55, duration: 0.2 }, 1.7)
			.add(() => {
				wonSlot.appendChild(card);
				gsap.set(card, { autoAlpha: 0, y: -8 });
			})
			.to(card, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power3.out' });
	}

	tl.to(toast, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power3.out' }, '-=0.1')
		.to(toast, { autoAlpha: 0, y: 6, duration: 0.35, ease: 'power2.in' }, `+=${HOLD * 0.7}`)
		.to({}, { duration: 0.4 });

	// Crossfade back to dashboard skeleton
	tl.to(bars, { scaleY: 0, duration: CROSSFADE, ease: 'power2.inOut' }, 'return')
		.to(toast, { autoAlpha: 0, duration: CROSSFADE }, 'return')
		.add(() => {
			kpiVals.forEach((el) => {
				el.textContent = '0';
			});
			resetCard();
		});

	return tl;
}

function buildBranding(root: HTMLElement): gsap.core.Timeline {
	const ring = root.querySelector<SVGElement>('[data-sv-logo-ring]');
	const bar = root.querySelector<SVGElement>('[data-sv-logo-bar]');
	const fill = root.querySelector<SVGElement>('[data-sv-logo-fill]');
	const swatches = gsap.utils.toArray<HTMLElement>(root.querySelectorAll('[data-sv-swatch]'));
	const specimen = root.querySelector<HTMLElement>('[data-sv-specimen]');
	const guides = gsap.utils.toArray<SVGElement>(root.querySelectorAll('[data-sv-guide]'));
	const grid = root.querySelector<SVGElement>('[data-sv-grid-svg]');

	const setBase = () => {
		gsap.set(grid, { autoAlpha: 1 });
		gsap.set(guides, { autoAlpha: 1 });
		if (ring) gsap.set(ring, { drawSVG: '0%', autoAlpha: 1 });
		if (bar) gsap.set(bar, { drawSVG: '0%', autoAlpha: 1 });
		if (fill) gsap.set(fill, { scale: 0, transformOrigin: '50% 50%', autoAlpha: 1 });
		gsap.set(swatches, { autoAlpha: 0, y: 6 });
		gsap.set(specimen, { autoAlpha: 0, y: 6 });
	};

	setBase();

	const tl = gsap.timeline({ paused: true, repeat: -1, repeatDelay: REPEAT_DELAY });

	// Draw G from construction grid: arc then bar
	if (ring) tl.to(ring, { drawSVG: '100%', duration: 1.05, ease: 'power2.inOut' }, 0.15);
	if (bar) tl.to(bar, { drawSVG: '100%', duration: 0.45, ease: 'power2.out' }, 0.95);
	if (fill) tl.to(fill, { scale: 1, duration: 0.55, ease: 'power2.out' }, 1.35);

	tl.to(swatches, { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.07, ease: 'power3.out' }, 1.85)
		.to(specimen, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power3.out' }, 2.15)
		.to({}, { duration: HOLD }, 2.55);

	// Crossfade back to construction grid (mark + extras fade; grid stays)
	tl.to([ring, bar, fill].filter(Boolean), { autoAlpha: 0, duration: CROSSFADE, ease: 'power2.inOut' }, 'return')
		.to(swatches, { autoAlpha: 0, y: 4, duration: CROSSFADE, ease: 'power2.inOut' }, 'return')
		.to(specimen, { autoAlpha: 0, y: 4, duration: CROSSFADE, ease: 'power2.inOut' }, 'return')
		.add(() => {
			if (ring) gsap.set(ring, { drawSVG: '0%', autoAlpha: 1 });
			if (bar) gsap.set(bar, { drawSVG: '0%', autoAlpha: 1 });
			if (fill) gsap.set(fill, { scale: 0, autoAlpha: 1 });
		});

	return tl;
}

const builders: Record<string, (root: HTMLElement) => gsap.core.Timeline> = {
	'ui-ux': buildUiUx,
	web: buildWeb,
	apps: buildApps,
	branding: buildBranding,
};

function showFinalFrame(root: HTMLElement, variant: string): void {
	if (variant === 'ui-ux') {
		const hero = root.querySelector<HTMLElement>('[data-sv-hero]');
		const tiles = root.querySelectorAll<HTMLElement>('[data-sv-tile]');
		const words = root.querySelector<HTMLElement>('[data-sv-words]');
		const btn = root.querySelector<HTMLElement>('[data-sv-btn]');
		const btnLabel = root.querySelector<HTMLElement>('[data-sv-btn-label]');
		const cursor = root.querySelector<HTMLElement>('[data-sv-cursor]');
		gsap.set(hero, {
			backgroundColor: 'color-mix(in srgb, var(--color-accent) 22%, var(--color-paper))',
		});
		gsap.set(tiles, { backgroundColor: 'var(--color-surface)' });
		gsap.set(words, { autoAlpha: 1, y: 0 });
		gsap.set(btn, { autoAlpha: 1, scale: 1 });
		if (btnLabel) btnLabel.textContent = '✓ Saved';
		gsap.set(cursor, { autoAlpha: 0 });
	}

	if (variant === 'web') {
		gsap.set(root.querySelector('[data-sv-nav]'), { autoAlpha: 1, y: 0 });
		gsap.set(root.querySelector('[data-sv-hero-block]'), { autoAlpha: 1, y: 0 });
		gsap.set(root.querySelectorAll('[data-sv-card]'), { autoAlpha: 1, y: 0 });
	}

	if (variant === 'apps') {
		root.querySelectorAll<HTMLElement>('[data-sv-kpi-val]').forEach((el) => {
			el.textContent = el.dataset.svKpiTarget ?? el.textContent;
		});
		gsap.set(root.querySelectorAll('[data-sv-bar]'), {
			scaleY: 1,
			transformOrigin: 'bottom center',
		});
		const card = root.querySelector<HTMLElement>('[data-sv-kanban-card]');
		const won = root.querySelector<HTMLElement>('[data-sv-won-slot]');
		if (card && won) won.appendChild(card);
		gsap.set(root.querySelector('[data-sv-toast]'), { autoAlpha: 1, y: 0 });
	}

	if (variant === 'branding') {
		const ring = root.querySelector('[data-sv-logo-ring]');
		const bar = root.querySelector('[data-sv-logo-bar]');
		const fill = root.querySelector('[data-sv-logo-fill]');
		if (ring) gsap.set(ring, { drawSVG: '100%', autoAlpha: 1 });
		if (bar) gsap.set(bar, { drawSVG: '100%', autoAlpha: 1 });
		if (fill) gsap.set(fill, { scale: 1, transformOrigin: '50% 50%', autoAlpha: 1 });
		gsap.set(root.querySelectorAll('[data-sv-swatch]'), { autoAlpha: 1, y: 0 });
		gsap.set(root.querySelector('[data-sv-specimen]'), { autoAlpha: 1, y: 0 });
	}
}

export function init(conditions: MotionConditions): (() => void) | void {
	const roots = gsap.utils.toArray<HTMLElement>('[data-service-visual]');
	if (roots.length === 0) return;

	if (conditions.reduceMotion) {
		roots.forEach((root) => {
			showFinalFrame(root, root.dataset.svVariant ?? '');
		});
		return;
	}

	const timelines: gsap.core.Timeline[] = [];
	const triggers: Array<ReturnType<typeof ScrollTrigger.create>> = [];

	roots.forEach((root) => {
		const variant = root.dataset.svVariant ?? '';
		const build = builders[variant];
		if (!build) return;

		const tl = build(root);
		timelines.push(tl);

		/** Home hybrid cards: build once when the card is ≥50% visible (Phase 13.3). */
		const card = root.closest<HTMLElement>('[data-service-card]');
		if (card) {
			tl.repeat(0);
			const trigger = ScrollTrigger.create({
				trigger: card,
				start: 'top 50%',
				once: true,
				onEnter: () => {
					tl.play(0);
				},
			});
			triggers.push(trigger);
			return;
		}

		const trigger = ScrollTrigger.create({
			trigger: root,
			start: 'top 85%',
			end: 'bottom 15%',
			onEnter: () => {
				tl.play();
			},
			onEnterBack: () => {
				tl.play();
			},
			onLeave: () => {
				tl.pause();
			},
			onLeaveBack: () => {
				tl.pause();
			},
		});
		triggers.push(trigger);
	});

	return () => {
		timelines.forEach((tl) => tl.kill());
		triggers.forEach((t) => t.kill());
	};
}
