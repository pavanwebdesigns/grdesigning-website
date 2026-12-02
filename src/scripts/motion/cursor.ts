import { gsap, type MotionConditions } from './gsap';

export function init(conditions: MotionConditions): (() => void) | void {
	if (conditions.reduceMotion || !conditions.isDesktop || !conditions.isFinePointer) return;

	const cards = gsap.utils.toArray<HTMLElement>('[data-project-card]');
	if (cards.length === 0) return;

	const cleanups: Array<() => void> = [];

	cards.forEach((card) => {
		const pill = card.querySelector<HTMLElement>('[data-cursor-pill]');
		const image = card.querySelector<HTMLElement>('[data-project-image]');
		if (!pill) return;

		gsap.set(pill, { xPercent: -50, yPercent: -50, opacity: 0, scale: 0.9 });
		const xTo = gsap.quickTo(pill, 'x', { duration: 0.35, ease: 'power3.out' });
		const yTo = gsap.quickTo(pill, 'y', { duration: 0.35, ease: 'power3.out' });

		const onEnter = () => {
			gsap.to(pill, { opacity: 1, scale: 1, duration: 0.2, ease: 'power2.out' });
			if (image) gsap.to(image, { scale: 1.04, duration: 0.5, ease: 'power2.out' });
		};

		const onLeave = () => {
			gsap.to(pill, { opacity: 0, scale: 0.9, duration: 0.2, ease: 'power2.out' });
			if (image) gsap.to(image, { scale: 1, duration: 0.5, ease: 'power2.out' });
		};

		const onMove = (event: PointerEvent) => {
			const rect = card.getBoundingClientRect();
			xTo(event.clientX - rect.left);
			yTo(event.clientY - rect.top);
		};

		card.addEventListener('pointerenter', onEnter);
		card.addEventListener('pointerleave', onLeave);
		card.addEventListener('pointermove', onMove);

		cleanups.push(() => {
			card.removeEventListener('pointerenter', onEnter);
			card.removeEventListener('pointerleave', onLeave);
			card.removeEventListener('pointermove', onMove);
			gsap.set(pill, { clearProps: 'all' });
			if (image) gsap.set(image, { clearProps: 'transform' });
		});
	});

	return () => cleanups.forEach((fn) => fn());
}
