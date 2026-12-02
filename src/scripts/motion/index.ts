import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { destroyLenis, initLenis } from './lenis';

gsap.registerPlugin(ScrollTrigger);

let mm: gsap.MatchMedia | null = null;

/**
 * Motion bootstrap. Initial states are set from JS only —
 * content stays visible with JS disabled (no CSS opacity:0).
 */
export function initMotion(): void {
	destroyMotion();
	initLenis();

	mm = gsap.matchMedia();

	mm.add(
		{
			reduceMotion: '(prefers-reduced-motion: reduce)',
			motionOk: '(prefers-reduced-motion: no-preference)',
		},
		(context) => {
			const { reduceMotion } = context.conditions as {
				reduceMotion: boolean;
				motionOk: boolean;
			};

			const reveals = gsap.utils.toArray<HTMLElement>('[data-reveal]');

			if (reduceMotion) {
				gsap.set(reveals, { clearProps: 'all', opacity: 1, y: 0 });
				return;
			}

			// Demo reveal: fade + rise 24px, once — applied to page H1s
			reveals.forEach((el) => {
				gsap.set(el, { opacity: 0, y: 24 });
				gsap.to(el, {
					opacity: 1,
					y: 0,
					duration: 0.6,
					ease: 'power2.out',
					scrollTrigger: {
						trigger: el,
						start: 'top 85%',
						once: true,
					},
				});
			});

			return () => {
				ScrollTrigger.getAll().forEach((t) => t.kill());
			};
		},
	);

	ScrollTrigger.refresh();
}

export function destroyMotion(): void {
	mm?.revert();
	mm = null;
	ScrollTrigger.getAll().forEach((t) => t.kill());
	destroyLenis();
}
