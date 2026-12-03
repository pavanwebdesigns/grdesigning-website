import type { MotionConditions } from './gsap';

/**
 * Phase 12 — scroll-triggered fade/line reveals removed (marketing restraint).
 * Content is visible immediately; `data-reveal` only marks readiness for CSS fallbacks.
 */
export function init(_conditions: MotionConditions): (() => void) | void {
	document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
		el.classList.add('is-visible');
	});
}
