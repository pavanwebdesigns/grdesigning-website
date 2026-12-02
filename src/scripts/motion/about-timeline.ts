import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { gsap, type MotionConditions } from './gsap';

gsap.registerPlugin(DrawSVGPlugin);

/** About teaser timeline: base + ticks draw in once on view. */

export function init(conditions: MotionConditions): (() => void) | void {
	const root = document.querySelector<HTMLElement>('[data-about-timeline]');
	if (!root) return;

	const base = root.querySelector<SVGElement>('[data-at-base]');
	const progress = root.querySelector<SVGElement>('[data-at-progress]');
	const ticks = gsap.utils.toArray<SVGElement>(root.querySelectorAll('[data-at-tick-stroke]'));
	const years = gsap.utils.toArray<SVGElement>(root.querySelectorAll('[data-at-year]'));
	const labels = gsap.utils.toArray<SVGElement>(
		root.querySelectorAll('[data-at-label-start], [data-at-label-end], [data-at-place]'),
	);

	if (conditions.reduceMotion) {
		if (base) gsap.set(base, { drawSVG: '100%' });
		if (progress) gsap.set(progress, { drawSVG: '100%' });
		gsap.set(ticks, { drawSVG: '100%', autoAlpha: 1 });
		gsap.set(years, { autoAlpha: 1 });
		gsap.set(labels, { autoAlpha: 1 });
		return;
	}

	if (base) gsap.set(base, { drawSVG: '0%' });
	if (progress) gsap.set(progress, { drawSVG: '0%' });
	gsap.set(ticks, { drawSVG: '0%' });
	gsap.set(years, { autoAlpha: 0, y: 4 });
	gsap.set(labels, { autoAlpha: 0, y: 6 });

	const tl = gsap.timeline({
		paused: true,
		scrollTrigger: {
			trigger: root,
			start: 'top 80%',
			once: true,
			onEnter: () => tl.play(),
		},
	});

	if (base) tl.to(base, { drawSVG: '100%', duration: 0.9, ease: 'power2.inOut' }, 0);
	if (progress) tl.to(progress, { drawSVG: '100%', duration: 1.2, ease: 'power2.inOut' }, 0.15);

	tl.to(
		ticks,
		{
			drawSVG: '100%',
			duration: 0.35,
			stagger: 0.05,
			ease: 'power2.out',
		},
		0.35,
	)
		.to(years, { autoAlpha: 1, y: 0, duration: 0.35, stagger: 0.04, ease: 'power2.out' }, 0.7)
		.to(labels, { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.06, ease: 'power3.out' }, 0.55);

	return () => {
		tl.scrollTrigger?.kill();
		tl.kill();
	};
}
