import { gsap, ScrollTrigger, type MotionConditions } from './gsap';

/**
 * Phase 13.3 — light scroll reveals (once on enter).
 * Initial state set from JS only; `.js [data-reveal]` + 1.5s CSS fallback keeps content visible.
 */
export function init(conditions: MotionConditions): (() => void) | void {
	const els = gsap.utils.toArray<HTMLElement>('[data-reveal]');
	if (els.length === 0) return;

	if (conditions.reduceMotion) {
		els.forEach((el) => el.classList.add('is-visible'));
		return;
	}

	const triggers: ScrollTrigger[] = [];
	const tweens: gsap.core.Tween[] = [];
	const claimed = new Set<HTMLElement>();

	const playBatch = (items: HTMLElement[], trigger: Element) => {
		if (items.length === 0) return;
		items.forEach((el) => {
			claimed.add(el);
			el.classList.add('is-visible');
		});
		gsap.set(items, { autoAlpha: 0, y: 24 });
		const tween = gsap.to(items, {
			autoAlpha: 1,
			y: 0,
			duration: 0.5,
			ease: 'power3.out',
			stagger: 0.08,
			scrollTrigger: {
				trigger,
				start: 'top 85%',
				once: true,
			},
		});
		tweens.push(tween);
		if (tween.scrollTrigger) triggers.push(tween.scrollTrigger);
	};

	document.querySelectorAll<HTMLElement>('[data-reveal-group]').forEach((group) => {
		const items = gsap.utils.toArray<HTMLElement>(group.querySelectorAll('[data-reveal]'));
		playBatch(items, group);
	});

	document.querySelectorAll<HTMLElement>('[data-reveal-stagger]').forEach((group) => {
		const items = gsap.utils
			.toArray<HTMLElement>(group.querySelectorAll('[data-reveal]'))
			.filter((el) => !claimed.has(el));
		playBatch(items, group);
	});

	els
		.filter((el) => !claimed.has(el))
		.forEach((el) => {
			playBatch([el], el);
		});

	return () => {
		tweens.forEach((t) => t.kill());
		triggers.forEach((t) => t.kill());
		els.forEach((el) => {
			gsap.set(el, { clearProps: 'opacity,visibility,transform' });
		});
	};
}
