import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { gsap, type MotionConditions } from './gsap';

gsap.registerPlugin(DrawSVGPlugin);

export function init(conditions: MotionConditions): (() => void) | void {
	const marks = gsap.utils.toArray<HTMLElement>('[data-mark]:not([data-hero-mark]):not([data-process-line])');
	if (marks.length === 0) return;

	const paths = marks
		.map((mark) => mark.querySelector<SVGPathElement>('[data-mark-path]'))
		.filter((p): p is SVGPathElement => Boolean(p));

	if (paths.length === 0) return;

	paths.forEach((path) => path.classList.add('is-visible'));

	if (conditions.reduceMotion) {
		gsap.set(paths, { drawSVG: '100%' });
		return;
	}

	const tweens: gsap.core.Tween[] = [];

	paths.forEach((path) => {
		gsap.set(path, { drawSVG: '0%' });
		const tween = gsap.to(path, {
			drawSVG: '100%',
			duration: 0.8,
			ease: 'power2.out',
			scrollTrigger: {
				trigger: path.closest('[data-mark]') ?? path,
				start: 'top 80%',
				once: true,
			},
		});
		tweens.push(tween);
	});

	return () => {
		tweens.forEach((t) => t.kill());
	};
}
