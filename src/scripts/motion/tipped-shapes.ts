import { gsap, type MotionConditions } from './gsap';

/** Gentle wobble on tipped 404 clay shapes. Static when reduced motion. */
export function init(conditions: MotionConditions): (() => void) | void {
	const root = document.querySelector<HTMLElement>('[data-tipped-shapes]');
	if (!root) return;

	const shapes = gsap.utils.toArray<HTMLElement>('[data-tipped-shape]', root);
	if (shapes.length === 0) return;

	const tips = shapes.map((el) => Number(el.dataset.tip || 0));

	gsap.set(shapes, {
		rotation: (i) => tips[i] ?? 0,
		transformOrigin: '50% 100%',
	});

	if (conditions.reduceMotion) return;

	const tweens = shapes.map((shape, i) => {
		const tip = tips[i] ?? 0;
		const dir = i % 2 === 0 ? 1 : -1;
		return gsap.to(shape, {
			rotation: tip + 3.5 * dir,
			y: 5 * dir,
			duration: 2.6 + i * 0.4,
			ease: 'sine.inOut',
			yoyo: true,
			repeat: -1,
		});
	});

	return () => {
		tweens.forEach((t) => t.kill());
		gsap.set(shapes, {
			rotation: (i) => tips[i] ?? 0,
			y: 0,
			clearProps: 'y',
		});
	};
}
