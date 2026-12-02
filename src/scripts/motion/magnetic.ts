import { gsap, type MotionConditions } from './gsap';

const MAX_PULL = 8;

export function init(conditions: MotionConditions): (() => void) | void {
	if (conditions.reduceMotion || !conditions.isDesktop || !conditions.isFinePointer) return;

	const buttons = gsap.utils.toArray<HTMLElement>('[data-magnetic="true"], .js-magnetic');
	if (buttons.length === 0) return;

	const cleanups: Array<() => void> = [];

	buttons.forEach((btn) => {
		const xTo = gsap.quickTo(btn, 'x', { duration: 0.2, ease: 'power2.out' });
		const yTo = gsap.quickTo(btn, 'y', { duration: 0.2, ease: 'power2.out' });

		const onMove = (event: PointerEvent) => {
			const rect = btn.getBoundingClientRect();
			const relX = event.clientX - rect.left - rect.width / 2;
			const relY = event.clientY - rect.top - rect.height / 2;
			const dist = Math.hypot(relX, relY) || 1;
			const pull = Math.min(MAX_PULL, dist);
			xTo((relX / dist) * pull);
			yTo((relY / dist) * pull);
		};

		const onLeave = () => {
			xTo(0);
			yTo(0);
		};

		btn.addEventListener('pointermove', onMove);
		btn.addEventListener('pointerleave', onLeave);
		cleanups.push(() => {
			btn.removeEventListener('pointermove', onMove);
			btn.removeEventListener('pointerleave', onLeave);
			gsap.set(btn, { x: 0, y: 0 });
		});
	});

	return () => cleanups.forEach((fn) => fn());
}
