import { gsap, type MotionConditions } from './gsap';

/**
 * Sticky stacking via CSS; GSAP only scrubs the previous card
 * (scale + dim) as the next one covers it. No ScrollTrigger pin.
 */
export function init(conditions: MotionConditions): (() => void) | void {
	const stack = document.querySelector<HTMLElement>('[data-service-stack]');
	if (!stack) return;

	const cards = gsap.utils.toArray<HTMLElement>(stack.querySelectorAll('[data-service-card]'));
	if (cards.length === 0) return;

	if (conditions.reduceMotion || !conditions.isDesktop) {
		gsap.set(cards, { clearProps: 'transform,filter' });
		return;
	}

	const tweens: gsap.core.Tween[] = [];

	cards.forEach((card, index) => {
		if (index === cards.length - 1) return;

		const tween = gsap.to(card, {
			scale: 0.95,
			filter: 'brightness(0.85)',
			ease: 'none',
			scrollTrigger: {
				trigger: cards[index + 1],
				start: 'top bottom',
				end: 'top top+=96',
				scrub: true,
			},
		});
		tweens.push(tween);
	});

	return () => {
		tweens.forEach((t) => t.kill());
		gsap.set(cards, { clearProps: 'transform,filter' });
	};
}
