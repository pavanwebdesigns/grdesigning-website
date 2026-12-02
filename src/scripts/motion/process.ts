import { gsap, type MotionConditions } from './gsap';

export function init(conditions: MotionConditions): (() => void) | void {
	const section = document.querySelector<HTMLElement>('[data-process]');
	const path = section?.querySelector<SVGPathElement>('[data-process-line] [data-mark-path]');
	if (!section || !path) return;

	path.classList.add('is-visible');

	if (conditions.reduceMotion || !conditions.isDesktop) {
		gsap.set(path, { drawSVG: '100%' });
		return;
	}

	gsap.set(path, { drawSVG: '0%' });
	const tween = gsap.to(path, {
		drawSVG: '100%',
		ease: 'none',
		scrollTrigger: {
			trigger: section,
			start: 'top 70%',
			end: 'bottom 40%',
			scrub: true,
		},
	});

	return () => {
		tween.kill();
	};
}
