import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { gsap, ScrollTrigger, type MotionConditions } from './gsap';

export type LenisInstance = Lenis;

let lenis: Lenis | null = null;
let tickerFn: ((time: number) => void) | null = null;

function isTouchDevice(): boolean {
	return window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
}

/**
 * Lenis smooth scroll — desktop + non-touch + no reduced-motion only.
 * Synced with GSAP ticker and ScrollTrigger; lagSmoothing disabled.
 */
export function initLenis(conditions?: MotionConditions): Lenis | null {
	destroyLenis();

	const reduce =
		conditions?.reduceMotion ?? window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	const desktop =
		conditions?.isDesktop ?? window.matchMedia('(min-width: 1024px)').matches;

	if (reduce || isTouchDevice() || !desktop) {
		return null;
	}

	lenis = new Lenis({ lerp: 0.1 });
	lenis.on('scroll', ScrollTrigger.update);

	tickerFn = (time: number) => {
		lenis?.raf(time * 1000);
	};
	gsap.ticker.add(tickerFn);
	gsap.ticker.lagSmoothing(0);

	return lenis;
}

export function destroyLenis(): void {
	if (tickerFn) {
		gsap.ticker.remove(tickerFn);
		tickerFn = null;
	}
	if (lenis) {
		lenis.destroy();
		lenis = null;
	}
}

export function getLenis(): Lenis | null {
	return lenis;
}
