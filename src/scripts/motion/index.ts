import { gsap, type MotionConditions } from './gsap';
import { destroyLenis, initLenis } from './lenis';
import * as reveals from './reveals';
import * as hero from './hero';

type ModuleInit = (conditions: MotionConditions) => (() => void) | void;

type LazyModule = {
	name: string;
	selector: string;
	load: () => Promise<{ init: ModuleInit }>;
};

/**
 * Lazy motion modules — dynamic import only when selector exists.
 * Hero + SplitText are static in the base chunk (Phase 8a.1 LCP): other modules
 * start only after the hero reveal has begun, or on requestIdleCallback — whichever first.
 */
const lazyModules: LazyModule[] = [
	{ name: 'header', selector: '[data-site-header]', load: () => import('./header') },
	{
		name: 'showcase',
		selector: '[data-project-showcase]',
		load: () => import('./showcase'),
	},
	{ name: 'hero-shapes', selector: '[data-hero-shapes]', load: () => import('./hero-shapes') },
	{
		name: 'hero-build',
		selector: '[data-hero-build-frame]',
		load: () => import('./hero-build'),
	},
	{
		name: 'velocity-marquee',
		selector: '[data-velocity-marquee]',
		load: () => import('./velocity-marquee'),
	},
	{ name: 'work-reveals', selector: '[data-project-clip]', load: () => import('./work-reveals') },
	{ name: 'work-filter', selector: '[data-work-filter]', load: () => import('./work-filter') },
	{ name: 'case-toc', selector: '[data-case-toc]', load: () => import('./case-toc') },
	{ name: 'bg-morph', selector: '[data-bg-morph]', load: () => import('./bg-morph') },
	{
		name: 'services-stack',
		selector: '[data-service-stack]',
		load: () => import('./services-stack'),
	},
	{ name: 'visuals', selector: '[data-service-visual]', load: () => import('./visuals') },
	{
		name: 'project-covers',
		selector: '[data-project-cover]',
		load: () => import('./project-covers'),
	},
	{
		name: 'about-timeline',
		selector: '[data-about-timeline]',
		load: () => import('./about-timeline'),
	},
	{ name: 'process', selector: '[data-process]', load: () => import('./process') },
	{
		name: 'process-icons',
		selector: '[data-process-icon]',
		load: () => import('./process-icons'),
	},
	{ name: 'counters', selector: '[data-counter]', load: () => import('./counters') },
	{ name: 'cursor', selector: '[data-project-card]', load: () => import('./cursor') },
	{
		name: 'magnetic',
		selector: '[data-magnetic="true"], .js-magnetic',
		load: () => import('./magnetic'),
	},
	{
		name: 'marks',
		selector: '[data-mark]:not([data-hero-mark])',
		load: () => import('./marks'),
	},
	{
		name: 'footer-wordmark',
		selector: '[data-footer-wordmark]',
		load: () => import('./footer-wordmark'),
	},
	{ name: 'faqs', selector: '[data-faq-accordion]', load: () => import('./faqs') },
	{
		name: 'tipped-shapes',
		selector: '[data-tipped-shapes]',
		load: () => import('./tipped-shapes'),
	},
];

let mm: gsap.MatchMedia | null = null;

function scheduleAfterHeroOrIdle(run: () => void): void {
	let started = false;
	const kick = () => {
		if (started) return;
		started = true;
		run();
	};

	// Hero reveal has already started (sync) — also race idle so we don't wait forever off-home.
	queueMicrotask(kick);

	const ric = (
		window as Window & {
			requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
		}
	).requestIdleCallback;
	if (typeof ric === 'function') {
		ric(kick, { timeout: 300 });
	} else {
		window.setTimeout(kick, 0);
	}
}

export function initMotion(): void {
	mm?.revert();
	mm = null;
	destroyLenis();

	mm = gsap.matchMedia();

	mm.add(
		{
			isDesktop: '(min-width: 1024px)',
			// Always-true on phones so the callback runs when desktop/fine/reduce are all false.
			isMobile: '(max-width: 1023px)',
			isFinePointer: '(pointer: fine)',
			reduceMotion: '(prefers-reduced-motion: reduce)',
		},
		(context) => {
			const conditions = context.conditions as MotionConditions;
			const cleanups: Array<() => void> = [];
			let cancelled = false;

			initLenis(conditions);

			if (document.querySelector('[data-reveal]')) {
				const cleanup = reveals.init(conditions);
				if (cleanup) cleanups.push(cleanup);
			}

			const hasHero = Boolean(document.querySelector('[data-hero-title]'));
			if (hasHero) {
				const cleanup = hero.init(conditions);
				if (cleanup) cleanups.push(cleanup);
			}

			const startLazy = () => {
				if (cancelled) return;
				lazyModules.forEach((mod) => {
					if (!document.querySelector(mod.selector)) return;
					void mod.load().then((loaded) => {
						if (cancelled) return;
						const cleanup = loaded.init(conditions);
						if (cleanup) cleanups.push(cleanup);
					});
				});
			};

			if (hasHero) {
				scheduleAfterHeroOrIdle(startLazy);
			} else {
				startLazy();
			}

			return () => {
				cancelled = true;
				cleanups.forEach((fn) => fn());
				destroyLenis();
			};
		},
	);
}
