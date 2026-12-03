import { gsap, ScrollTrigger, type MotionConditions } from './gsap';

/**
 * Phase 13.3 — selected-work screenshots: subtle scrubbed parallax (−24px).
 */
export function init(conditions: MotionConditions): (() => void) | void {
	const cards = gsap.utils.toArray<HTMLElement>('.home-work-card');
	if (cards.length === 0) return;

	if (conditions.reduceMotion) return;

	const triggers: ScrollTrigger[] = [];
	const tweens: gsap.core.Tween[] = [];

	cards.forEach((card) => {
		const media = card.querySelector<HTMLElement>(
			'[data-showcase-frame-clip] img, [data-showcase-frame-clip] picture',
		);
		if (!media) return;

		gsap.set(media, { y: 0, forceRendering: 'optimizeSpeed' });
		const tween = gsap.fromTo(
			media,
			{ y: 0 },
			{
				y: -24,
				ease: 'none',
				scrollTrigger: {
					trigger: card,
					start: 'top bottom',
					end: 'bottom top',
					scrub: true,
				},
			},
		);
		tweens.push(tween);
		if (tween.scrollTrigger) triggers.push(tween.scrollTrigger);
	});

	return () => {
		tweens.forEach((t) => t.kill());
		triggers.forEach((t) => t.kill());
		cards.forEach((card) => {
			const media = card.querySelector<HTMLElement>(
				'[data-showcase-frame-clip] img, [data-showcase-frame-clip] picture',
			);
			if (media) gsap.set(media, { clearProps: 'transform' });
		});
	};
}
