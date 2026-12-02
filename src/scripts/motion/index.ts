import { gsap, type MotionConditions } from './gsap';
import { destroyLenis, initLenis } from './lenis';
import * as hero from './hero';
import * as heroShapes from './hero-shapes';
import * as velocityMarquee from './velocity-marquee';
import * as workReveals from './work-reveals';
import * as bgMorph from './bg-morph';
import * as reveals from './reveals';
import * as servicesStack from './services-stack';
import * as process from './process';
import * as processIcons from './process-icons';
import * as counters from './counters';
import * as cursor from './cursor';
import * as magnetic from './magnetic';
import * as marks from './marks';
import * as footerWordmark from './footer-wordmark';
import * as visuals from './visuals';
import * as projectCovers from './project-covers';
import * as aboutTimeline from './about-timeline';
import * as workFilter from './work-filter';
import * as caseToc from './case-toc';

type ModuleInit = (conditions: MotionConditions) => (() => void) | void;

/** Modules registered per Step 0; each runs only when its selector exists. */
const modules: Array<{ name: string; selector: string; init: ModuleInit }> = [
	{ name: 'hero', selector: '[data-hero-title]', init: hero.init },
	{ name: 'hero-shapes', selector: '[data-hero-shapes]', init: heroShapes.init },
	{ name: 'velocity-marquee', selector: '[data-velocity-marquee]', init: velocityMarquee.init },
	{ name: 'work-reveals', selector: '[data-project-clip]', init: workReveals.init },
	{ name: 'work-filter', selector: '[data-work-filter]', init: workFilter.init },
	{ name: 'case-toc', selector: '[data-case-toc]', init: caseToc.init },
	{ name: 'bg-morph', selector: '[data-bg-morph]', init: bgMorph.init },
	{ name: 'reveals', selector: '[data-reveal]', init: reveals.init },
	{ name: 'services-stack', selector: '[data-service-stack]', init: servicesStack.init },
	{ name: 'visuals', selector: '[data-service-visual]', init: visuals.init },
	{ name: 'project-covers', selector: '[data-project-cover]', init: projectCovers.init },
	{ name: 'about-timeline', selector: '[data-about-timeline]', init: aboutTimeline.init },
	{ name: 'process', selector: '[data-process]', init: process.init },
	{ name: 'process-icons', selector: '[data-process-icon]', init: processIcons.init },
	{ name: 'counters', selector: '[data-counter]', init: counters.init },
	{ name: 'cursor', selector: '[data-project-card]', init: cursor.init },
	{ name: 'magnetic', selector: '[data-magnetic="true"], .js-magnetic', init: magnetic.init },
	{ name: 'marks', selector: '[data-mark]:not([data-hero-mark])', init: marks.init },
	{ name: 'footer-wordmark', selector: '[data-footer-wordmark]', init: footerWordmark.init },
];

let mm: gsap.MatchMedia | null = null;

export function initMotion(): void {
	mm?.revert();
	mm = null;
	destroyLenis();

	mm = gsap.matchMedia();

	mm.add(
		{
			isDesktop: '(min-width: 1024px)',
			isFinePointer: '(pointer: fine)',
			reduceMotion: '(prefers-reduced-motion: reduce)',
		},
		(context) => {
			const conditions = context.conditions as MotionConditions;
			const cleanups: Array<() => void> = [];

			initLenis(conditions);

			modules.forEach((mod) => {
				if (!document.querySelector(mod.selector)) return;
				const cleanup = mod.init(conditions);
				if (cleanup) cleanups.push(cleanup);
			});

			return () => {
				cleanups.forEach((fn) => fn());
				destroyLenis();
			};
		},
	);
}
