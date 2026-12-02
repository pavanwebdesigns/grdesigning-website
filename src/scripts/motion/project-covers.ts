import { gsap, type MotionConditions } from './gsap';

/** Subtle hover drift on generative ProjectCover clay shapes (pointer:fine). */

export function init(conditions: MotionConditions): (() => void) | void {
	if (conditions.reduceMotion || !conditions.isFinePointer) return;

	const covers = gsap.utils.toArray<HTMLElement>('[data-project-cover]');
	if (covers.length === 0) return;

	const cleanups: Array<() => void> = [];

	covers.forEach((cover) => {
		const card = cover.closest<HTMLElement>('[data-project-card]') ?? cover;
		const shapes = gsap.utils.toArray<HTMLElement>(cover.querySelectorAll('[data-pc-shape]'));
		const initials = cover.querySelector<HTMLElement>('[data-pc-initials]');
		if (shapes.length === 0) return;

		const onEnter = () => {
			shapes.forEach((shape, i) => {
				const dir = i % 2 === 0 ? 1 : -1;
				gsap.to(shape, {
					x: dir * (6 + i * 2),
					y: -dir * (4 + i),
					rotation: dir * 2,
					duration: 0.7,
					ease: 'power2.out',
					overwrite: 'auto',
				});
			});
			if (initials) {
				gsap.to(initials, { scale: 1.04, duration: 0.7, ease: 'power2.out', overwrite: 'auto' });
			}
		};

		const onLeave = () => {
			gsap.to(shapes, {
				x: 0,
				y: 0,
				rotation: 0,
				duration: 0.6,
				ease: 'power3.out',
				overwrite: 'auto',
				stagger: 0.03,
			});
			if (initials) {
				gsap.to(initials, { scale: 1, duration: 0.6, ease: 'power3.out', overwrite: 'auto' });
			}
		};

		card.addEventListener('pointerenter', onEnter);
		card.addEventListener('pointerleave', onLeave);
		cleanups.push(() => {
			card.removeEventListener('pointerenter', onEnter);
			card.removeEventListener('pointerleave', onLeave);
			gsap.killTweensOf([...shapes, initials].filter(Boolean));
		});
	});

	return () => {
		cleanups.forEach((fn) => fn());
	};
}
