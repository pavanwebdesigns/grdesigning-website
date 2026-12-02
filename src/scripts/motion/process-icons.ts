import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { gsap, type MotionConditions } from './gsap';

gsap.registerPlugin(DrawSVGPlugin);

/** DrawSVG ProcessIcon strokes once when each icon enters view. */

export function init(conditions: MotionConditions): (() => void) | void {
	const icons = gsap.utils.toArray<HTMLElement>('[data-process-icon]');
	if (icons.length === 0) return;

	const strokes = icons.flatMap((icon) =>
		gsap.utils.toArray<SVGGeometryElement>(icon.querySelectorAll('[data-pi-stroke]')),
	);

	if (strokes.length === 0) return;

	if (conditions.reduceMotion) {
		gsap.set(strokes, { drawSVG: '100%' });
		return;
	}

	const tweens: gsap.core.Tween[] = [];

	icons.forEach((icon) => {
		const paths = gsap.utils.toArray<SVGGeometryElement>(icon.querySelectorAll('[data-pi-stroke]'));
		gsap.set(paths, { drawSVG: '0%' });
		tweens.push(
			gsap.to(paths, {
				drawSVG: '100%',
				duration: 0.85,
				stagger: 0.06,
				ease: 'power2.out',
				scrollTrigger: {
					trigger: icon,
					start: 'top 85%',
					once: true,
				},
			}),
		);
	});

	return () => {
		tweens.forEach((t) => t.kill());
	};
}
