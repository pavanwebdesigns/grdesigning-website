import { gsap, ScrollTrigger, type MotionConditions } from './gsap';

/**
 * Phase 15 — vertical story timeline: progress line scrubbed on scroll;
 * dots activate as items enter. Full visibility when prefers-reduced-motion.
 */

function bindVertical(root: HTMLElement, reduceMotion: boolean): (() => void) | void {
	const progress = root.querySelector<HTMLElement>('[data-at-progress]');
	const items = gsap.utils.toArray<HTMLElement>(root.querySelectorAll('[data-at-item]'));
	const dots = gsap.utils.toArray<HTMLElement>(root.querySelectorAll('[data-at-dot]'));

	if (reduceMotion) {
		if (progress) gsap.set(progress, { scaleY: 1 });
		gsap.set(dots, { scale: 1, opacity: 1 });
		return;
	}

	if (progress) gsap.set(progress, { scaleY: 0, transformOrigin: 'top center' });
	gsap.set(dots, { scale: 0.6, opacity: 0.45 });

	const triggers: ScrollTrigger[] = [];
	const tweens: gsap.core.Tween[] = [];

	if (progress) {
		const tween = gsap.to(progress, {
			scaleY: 1,
			ease: 'none',
			scrollTrigger: {
				trigger: root,
				start: 'top 75%',
				end: 'bottom 55%',
				scrub: true,
			},
		});
		tweens.push(tween);
		if (tween.scrollTrigger) triggers.push(tween.scrollTrigger);
	}

	items.forEach((item, i) => {
		const dot = dots[i];
		if (!dot) return;
		const st = ScrollTrigger.create({
			trigger: item,
			start: 'top 78%',
			once: true,
			onEnter: () => {
				gsap.to(dot, {
					scale: 1,
					opacity: 1,
					duration: 0.35,
					ease: 'back.out(1.6)',
					overwrite: 'auto',
				});
			},
		});
		triggers.push(st);
	});

	return () => {
		tweens.forEach((t) => t.kill());
		triggers.forEach((t) => t.kill());
		if (progress) gsap.set(progress, { clearProps: 'transform' });
		gsap.set(dots, { clearProps: 'transform,opacity' });
	};
}

export function init(conditions: MotionConditions): (() => void) | void {
	const roots = gsap.utils.toArray<HTMLElement>('[data-about-timeline]');
	if (roots.length === 0) return;

	const cleanups = roots
		.map((root) => {
			if (!root.querySelector('[data-at-item]')) return;
			return bindVertical(root, conditions.reduceMotion);
		})
		.filter((fn): fn is () => void => Boolean(fn));

	return () => cleanups.forEach((fn) => fn());
}
