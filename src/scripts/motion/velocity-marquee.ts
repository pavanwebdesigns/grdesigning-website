import { gsap, ScrollTrigger, type MotionConditions } from './gsap';

export function init(conditions: MotionConditions): (() => void) | void {
	const root = document.querySelector<HTMLElement>('[data-velocity-marquee]');
	const track = root?.querySelector<HTMLElement>('[data-velocity-track]');
	if (!root || !track) return;

	if (conditions.reduceMotion) {
		gsap.set(track, { clearProps: 'transform' });
		return;
	}

	const tween = gsap.to(track, {
		xPercent: -50,
		duration: 28,
		ease: 'none',
		repeat: -1,
	});

	const timeScaleTo = gsap.quickTo(tween, 'timeScale', { duration: 0.35, ease: 'power2.out' });
	const skewTo = gsap.quickTo(track, 'skewX', { duration: 0.35, ease: 'power2.out' });

	const st = ScrollTrigger.create({
		start: 0,
		end: 'max',
		onUpdate(self) {
			const velocity = self.getVelocity();
			const boost = gsap.utils.clamp(-2.5, 2.5, velocity / 900);
			timeScaleTo(1 + boost);
			skewTo(gsap.utils.clamp(-6, 6, velocity / 450));
		},
	});

	const settle = () => {
		timeScaleTo(1);
		skewTo(0);
	};

	let settleTimer = 0;
	const onScrollEnd = () => {
		window.clearTimeout(settleTimer);
		settleTimer = window.setTimeout(settle, 120);
	};
	window.addEventListener('scroll', onScrollEnd, { passive: true });

	return () => {
		window.clearTimeout(settleTimer);
		window.removeEventListener('scroll', onScrollEnd);
		st.kill();
		tween.kill();
		gsap.set(track, { clearProps: 'transform,skew' });
	};
}
