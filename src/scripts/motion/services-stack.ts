import { gsap, type MotionConditions } from './gsap';

export function init(conditions: MotionConditions): (() => void) | void {
	const stack = document.querySelector<HTMLElement>('[data-service-stack]');
	if (!stack) return;

	const cards = gsap.utils.toArray<HTMLElement>(stack.querySelectorAll('[data-service-card]'));
	if (cards.length === 0) return;

	if (conditions.reduceMotion || !conditions.isDesktop) {
		return;
	}

	const triggers: gsap.core.Tween[] = [];

	cards.forEach((card, index) => {
		if (index === cards.length - 1) return;

		const tween = gsap.to(card, {
			scale: 0.95,
			ease: 'none',
			scrollTrigger: {
				trigger: cards[index + 1],
				start: 'top bottom',
				end: 'top top',
				scrub: true,
			},
		});
		triggers.push(tween);
	});

	const pin = gsap.to(stack, {
		scrollTrigger: {
			trigger: stack,
			start: 'top top+=80',
			end: () => `+=${(cards.length - 1) * window.innerHeight * 0.75}`,
			pin: true,
			pinSpacing: true,
			scrub: true,
			anticipatePin: 1,
		},
	});
	triggers.push(pin);

	return () => {
		triggers.forEach((t) => t.kill());
		gsap.set(cards, { clearProps: 'transform' });
	};
}
