import { gsap, ScrollTrigger, type MotionConditions } from './gsap';

/**
 * Phase 13.3 — services dark band: scrubbed card rise (no pin).
 * Mini visuals are handled by visuals.ts (play once at ≥50% visible).
 */
export function init(conditions: MotionConditions): (() => void) | void {
	const section = document.querySelector<HTMLElement>('[data-services-scroll]');
	if (!section) return;

	const cards = gsap.utils.toArray<HTMLElement>(section.querySelectorAll('[data-service-card]'));
	if (cards.length === 0) return;

	if (conditions.reduceMotion) {
		gsap.set(cards, { clearProps: 'transform' });
		return;
	}

	gsap.set(cards, { y: 60, scale: 0.96, transformOrigin: 'center bottom' });

	const tl = gsap.timeline({
		scrollTrigger: {
			trigger: section,
			start: 'top 80%',
			end: 'center 45%',
			scrub: true,
			invalidateOnRefresh: true,
		},
	});

	cards.forEach((card, i) => {
		tl.to(
			card,
			{
				y: 0,
				scale: 1,
				duration: 1,
				ease: 'none',
			},
			i * 0.22,
		);
	});

	return () => {
		tl.scrollTrigger?.kill();
		tl.kill();
		gsap.set(cards, { clearProps: 'transform' });
		ScrollTrigger.refresh();
	};
}
