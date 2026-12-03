import { gsap, type MotionConditions } from './gsap';
import { destroyLenis, initLenis } from './lenis';
import * as reveals from './reveals';
import * as hero from './hero';

type ModuleInit = (conditions: MotionConditions) => (() => void) | void;

type LazyModule = {
	name: string;
	selector: string;
	load: () => Promise<{ init: ModuleInit }>;
	/** Skip on coarse/touch pointers (Phase 5a). */
	finePointerOnly?: boolean;
	/** Load soon after hero; otherwise wait for requestIdleCallback (Phase 5a). */
	priority?: 'high' | 'idle';
};

/**
 * Lazy motion modules — dynamic import only when selector exists.
 * Hero + SplitText are static in the base chunk (Phase 8a.1 LCP).
 * High-priority modules follow hero; the rest wait for idle (Phase 5a).
 */
const lazyModules: LazyModule[] = [
	{ name: 'header', selector: '[data-site-header]', load: () => import('./header'), priority: 'high' },
	{
		name: 'showcase',
		selector: '[data-project-showcase]',
		load: () => import('./showcase'),
		priority: 'idle',
	},
	{
		name: 'hero-shapes',
		selector: '[data-hero-shapes]',
		load: () => import('./hero-shapes'),
		priority: 'high',
	},
	{
		name: 'hero-build',
		selector: '[data-hero-build-frame]',
		load: () => import('./hero-build'),
		priority: 'high',
	},
	{
		name: 'velocity-marquee',
		selector: '[data-velocity-marquee]',
		load: () => import('./velocity-marquee'),
		priority: 'idle',
	},
	{ name: 'work-reveals', selector: '[data-project-clip]', load: () => import('./work-reveals'), priority: 'idle' },
	{ name: 'work-filter', selector: '[data-work-filter]', load: () => import('./work-filter'), priority: 'idle' },
	{ name: 'case-toc', selector: '[data-case-toc]', load: () => import('./case-toc'), priority: 'idle' },
	{ name: 'bg-morph', selector: '[data-bg-morph]', load: () => import('./bg-morph'), priority: 'idle' },
	{
		name: 'services-stack',
		selector: '[data-services-scroll]',
		load: () => import('./services-stack'),
		priority: 'idle',
	},
	{ name: 'visuals', selector: '[data-service-visual]', load: () => import('./visuals'), priority: 'idle' },
	{
		name: 'work-parallax',
		selector: '.home-work-card',
		load: () => import('./work-parallax'),
		priority: 'idle',
	},
	{
		name: 'project-covers',
		selector: '[data-project-cover]',
		load: () => import('./project-covers'),
		priority: 'idle',
	},
	{
		name: 'about-timeline',
		selector: '[data-about-timeline]',
		load: () => import('./about-timeline'),
		priority: 'idle',
	},
	{ name: 'process', selector: '[data-process]', load: () => import('./process'), priority: 'idle' },
	{
		name: 'process-icons',
		selector: '[data-process-icon]',
		load: () => import('./process-icons'),
		priority: 'idle',
	},
	{ name: 'counters', selector: '[data-counter]', load: () => import('./counters'), priority: 'idle' },
	{
		name: 'cursor',
		selector: '[data-project-card]',
		load: () => import('./cursor'),
		priority: 'idle',
		finePointerOnly: true,
	},
	{
		name: 'magnetic',
		selector: '[data-magnetic="true"], .js-magnetic',
		load: () => import('./magnetic'),
		priority: 'idle',
		finePointerOnly: true,
	},
	{
		name: 'marks',
		selector: '[data-mark]:not([data-hero-mark])',
		load: () => import('./marks'),
		priority: 'idle',
	},
	{
		name: 'footer-wordmark',
		selector: '[data-footer-wordmark]',
		load: () => import('./footer-wordmark'),
		priority: 'idle',
	},
	{ name: 'faqs', selector: '[data-faq-accordion]', load: () => import('./faqs'), priority: 'idle' },
	{
		name: 'tipped-shapes',
		selector: '[data-tipped-shapes]',
		load: () => import('./tipped-shapes'),
		priority: 'idle',
	},
];

let mm: gsap.MatchMedia | null = null;

function runIdle(cb: () => void, timeout = 2500): void {
	const ric = (
		window as Window & {
			requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
		}
	).requestIdleCallback;
	if (typeof ric === 'function') {
		ric(cb, { timeout });
	} else {
		window.setTimeout(cb, 1);
	}
}

function loadModules(
	mods: LazyModule[],
	conditions: MotionConditions,
	cleanups: Array<() => void>,
	cancelled: () => boolean,
): void {
	mods.forEach((mod) => {
		if (mod.finePointerOnly && !conditions.isFinePointer) return;
		if (!document.querySelector(mod.selector)) return;
		void mod.load().then((loaded) => {
			if (cancelled()) return;
			const cleanup = loaded.init(conditions);
			if (cleanup) cleanups.push(cleanup);
		});
	});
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
			const isCancelled = () => cancelled;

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

			const high = lazyModules.filter((m) => m.priority === 'high');
			const idle = lazyModules.filter((m) => m.priority !== 'high');

			const startHigh = () => loadModules(high, conditions, cleanups, isCancelled);
			const startIdle = () => loadModules(idle, conditions, cleanups, isCancelled);

			if (hasHero) {
				// Hero already started — high-priority chunks next tick; rest on idle.
				queueMicrotask(startHigh);
				runIdle(startIdle, 2500);
			} else {
				startHigh();
				runIdle(startIdle, 1500);
			}

			return () => {
				cancelled = true;
				cleanups.forEach((fn) => fn());
				destroyLenis();
			};
		},
	);
}
