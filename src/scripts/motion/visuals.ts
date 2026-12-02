import { gsap, ScrollTrigger, type MotionConditions } from './gsap';

/** One GSAP timeline per ServiceVisual; pause off-screen; loop ≥ 6s. */

function buildUiUx(root: HTMLElement): gsap.core.Timeline {
	const hero = root.querySelector<HTMLElement>('[data-sv-hero]');
	const tiles = root.querySelectorAll<HTMLElement>('[data-sv-tile]');
	const words = root.querySelector<HTMLElement>('[data-sv-words]');
	const btn = root.querySelector<HTMLElement>('[data-sv-btn]');
	const cursor = root.querySelector<HTMLElement>('[data-sv-cursor]');
	const dots = root.querySelectorAll<HTMLElement>('[data-sv-dot], [data-sv-bar]');

	const tl = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 2.5 });

	tl.add(() => {
		gsap.set([hero, ...tiles], { backgroundColor: 'var(--color-line)' });
		gsap.set(dots, { backgroundColor: 'var(--color-line)' });
		gsap.set(words, { autoAlpha: 0, y: 6 });
		gsap.set(btn, { autoAlpha: 0, scale: 0.85, filter: 'none' });
		gsap.set(cursor, { autoAlpha: 0, x: -12, y: -8, scale: 1 });
	});

	tl.to(
		hero,
		{
			backgroundColor: 'color-mix(in srgb, var(--color-accent) 22%, var(--color-paper))',
			duration: 0.7,
			ease: 'power2.out',
		},
		0.2,
	)
		.to(tiles, { backgroundColor: 'var(--color-surface)', duration: 0.5, stagger: 0.08, ease: 'power2.out' }, 0.5)
		.to(dots, { backgroundColor: 'var(--color-muted)', duration: 0.4, stagger: 0.05 }, 0.4)
		.to(words, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power3.out' }, 0.9)
		.to(btn, { autoAlpha: 1, scale: 1, duration: 0.4, ease: 'back.out(1.6)' }, 1.2)
		.to(cursor, { autoAlpha: 1, x: 0, y: 0, duration: 0.5, ease: 'power3.out' }, 1.6)
		.to(cursor, { scale: 0.85, duration: 0.12, yoyo: true, repeat: 1 }, 2.2)
		.to(btn, { filter: 'brightness(0.92)', duration: 0.12, yoyo: true, repeat: 1 }, 2.2)
		.to({}, { duration: 1.6 });

	return tl;
}

function buildWeb(root: HTMLElement): gsap.core.Timeline {
	const nav = root.querySelector<HTMLElement>('[data-sv-nav]');
	const hero = root.querySelector<HTMLElement>('[data-sv-hero-block]');
	const cards = root.querySelectorAll<HTMLElement>('[data-sv-card]');
	const scrollbar = root.querySelector<HTMLElement>('[data-sv-scrollbar]');

	const tl = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 2.5 });

	tl.add(() => {
		gsap.set(nav, { y: -20, autoAlpha: 0 });
		gsap.set(hero, { y: 16, autoAlpha: 0 });
		gsap.set(cards, { y: 28, autoAlpha: 0 });
		gsap.set(scrollbar, { y: 0 });
	});

	tl.to(nav, { y: 0, autoAlpha: 1, duration: 0.5, ease: 'power3.out' }, 0.15)
		.to(hero, { y: 0, autoAlpha: 1, duration: 0.55, ease: 'power3.out' }, 0.4)
		.to(cards, { y: 0, autoAlpha: 1, duration: 0.5, stagger: 0.1, ease: 'power3.out' }, 0.75)
		.to(scrollbar, { y: 18, duration: 1.2, ease: 'power1.inOut' }, 1.4)
		.to(scrollbar, { y: 0, duration: 0.9, ease: 'power1.inOut' }, 2.7)
		.to({}, { duration: 0.8 });

	return tl;
}

function buildApps(root: HTMLElement): gsap.core.Timeline {
	const kpiVals = root.querySelectorAll<HTMLElement>('[data-sv-kpi-val]');
	const bars = root.querySelectorAll<HTMLElement>('[data-sv-bar]');
	const card = root.querySelector<HTMLElement>('[data-sv-kanban-card]');
	const wonSlot = root.querySelector<HTMLElement>('[data-sv-won-slot]');
	const newCol = root.querySelector<HTMLElement>('[data-sv-col-new]');
	const toast = root.querySelector<HTMLElement>('[data-sv-toast]');

	const tl = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 2.5 });

	tl.add(() => {
		kpiVals.forEach((el) => {
			el.textContent = '0';
		});
		gsap.set(bars, { scaleY: 0, transformOrigin: 'bottom center' });
		if (card && newCol && card.parentElement !== newCol) {
			newCol.appendChild(card);
		}
		gsap.set(card, { clearProps: 'transform', autoAlpha: 1, y: 0 });
		gsap.set(toast, { autoAlpha: 0, y: 10 });
	});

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
			0.2,
		);
	});

	tl.to(bars, { scaleY: 1, duration: 0.9, stagger: 0.08, ease: 'power2.out' }, 0.35);

	if (card && wonSlot) {
		tl.to(card, { autoAlpha: 0.55, duration: 0.2 }, 1.8)
			.add(() => {
				wonSlot.appendChild(card);
				gsap.set(card, { autoAlpha: 0, y: -8 });
			})
			.to(card, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power3.out' });
	}

	tl.to(toast, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power3.out' }, '-=0.1')
		.to(toast, { autoAlpha: 0, y: 6, duration: 0.35, ease: 'power2.in' }, '+=1.1')
		.to({}, { duration: 0.6 });

	return tl;
}

function buildBranding(root: HTMLElement): gsap.core.Timeline {
	const ring = root.querySelector<SVGElement>('[data-sv-logo-ring]');
	const mark = root.querySelector<SVGElement>('[data-sv-logo-mark]');
	const dot = root.querySelector<SVGElement>('[data-sv-logo-dot]');
	const swatches = root.querySelectorAll<HTMLElement>('[data-sv-swatch]');
	const specimen = root.querySelector<HTMLElement>('[data-sv-specimen]');

	const tl = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 2.5 });

	tl.add(() => {
		if (ring) gsap.set(ring, { drawSVG: '0%' });
		if (mark) gsap.set(mark, { drawSVG: '0%', fill: 'transparent' });
		if (dot) gsap.set(dot, { scale: 0, transformOrigin: '50% 50%' });
		gsap.set(swatches, { autoAlpha: 0, y: 8 });
		gsap.set(specimen, { autoAlpha: 0, y: 8 });
	});

	if (ring) tl.to(ring, { drawSVG: '100%', duration: 1, ease: 'power2.inOut' }, 0.15);
	if (mark) tl.to(mark, { drawSVG: '100%', duration: 0.8, ease: 'power2.inOut' }, 0.6);
	if (dot) tl.to(dot, { scale: 1, duration: 0.35, ease: 'back.out(1.8)' }, 1.3);
	if (mark) tl.to(mark, { fill: 'var(--color-accent)', duration: 0.5, ease: 'power2.out' }, 1.5);

	tl.to(swatches, { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.08, ease: 'power3.out' }, 1.9)
		.to(specimen, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power3.out' }, 2.3)
		.to({}, { duration: 1.4 });

	return tl;
}

const builders: Record<string, (root: HTMLElement) => gsap.core.Timeline> = {
	'ui-ux': buildUiUx,
	web: buildWeb,
	apps: buildApps,
	branding: buildBranding,
};

function showFinalFrame(root: HTMLElement, variant: string): void {
	if (variant === 'branding') {
		const ring = root.querySelector('[data-sv-logo-ring]');
		const mark = root.querySelector('[data-sv-logo-mark]');
		if (ring) gsap.set(ring, { drawSVG: '100%' });
		if (mark) gsap.set(mark, { drawSVG: '100%', fill: 'var(--color-accent)' });
	}
	if (variant === 'apps') {
		gsap.set(root.querySelector('[data-sv-toast]'), { autoAlpha: 1, y: 0 });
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
