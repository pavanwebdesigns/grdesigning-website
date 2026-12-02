import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

gsap.registerPlugin(ScrollTrigger);

export type LenisInstance = Lenis;

let lenis: Lenis | null = null;
let tickerFn: ((time: number) => void) | null = null;

function isTouchDevice(): boolean {
	return window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
}

function isDesktop(): boolean {
	return window.matchMedia('(min-width: 1024px)').matches;
}

/**
 * Lenis smooth scroll — desktop + non-touch + no reduced-motion only.
 * Synced with GSAP ticker and ScrollTrigger; lagSmoothing disabled.
 */
export function initLenis(): Lenis | null {
	destroyLenis();

	const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	if (prefersReduced || isTouchDevice() || !isDesktop()) {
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
