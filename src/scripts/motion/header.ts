import { gsap, type MotionConditions } from './gsap';

/** Phase 14c — glass pill after 24px; nav never hides on scroll-down. */
const PILL_AFTER = 24;
const MORPH_DURATION = 0.4;

export function init(conditions: MotionConditions): (() => void) | void {
	const header = document.querySelector<HTMLElement>('[data-site-header]');
	const shell = document.querySelector<HTMLElement>('[data-header-shell]');
	const bar = document.querySelector<HTMLElement>('[data-header-bar]');
	if (!header || !shell || !bar) return;

	let pill = false;
	let morphTween: gsap.core.Tween | gsap.core.Timeline | null = null;

	const reduce = conditions.reduceMotion;

	const applyPillStyles = (on: boolean) => {
		bar.dataset.pill = on ? 'true' : 'false';
		// Clear inline bg so CSS glass can win (was stuck on transparent after top-of-page).
		bar.style.backgroundColor = '';
		if (!on && header.dataset.transparent === 'true') {
			bar.style.backgroundColor = 'transparent';
		}
	};

	const setPill = (on: boolean) => {
		if (on === pill) return;
		pill = on;
		morphTween?.kill();

		if (reduce) {
			shell.style.paddingTop = on ? 'var(--header-pill-inset)' : '0px';
			bar.style.maxWidth = on ? 'var(--header-pill-max)' : '100%';
			bar.style.borderRadius = on ? 'var(--radius-pill)' : '0px';
			applyPillStyles(on);
			return;
		}

		if (on) {
			applyPillStyles(true);
			morphTween = gsap
				.timeline({ defaults: { duration: MORPH_DURATION, ease: 'power2.out' } })
				.to(shell, { paddingTop: 12 }, 0)
				.to(
					bar,
					{
						maxWidth: 1100,
						borderRadius: 999,
					},
					0,
				);
		} else {
			morphTween = gsap
				.timeline({
					defaults: { duration: MORPH_DURATION, ease: 'power2.out' },
					onComplete: () => applyPillStyles(false),
				})
				.to(shell, { paddingTop: 0 }, 0)
				.to(
					bar,
					{
						maxWidth: '100%',
						borderRadius: 0,
					},
					0,
				);
		}
	};

	const onScroll = () => {
		setPill(window.scrollY > PILL_AFTER);
	};

	const staggerItems = () => {
		const items = document.querySelectorAll<HTMLElement>('[data-menu-stagger]');
		if (!items.length) return;
		if (reduce) {
			gsap.set(items, { clearProps: 'opacity,transform' });
			return;
		}
		gsap.fromTo(
			items,
			{ opacity: 0, y: 12 },
			{
				opacity: 1,
				y: 0,
				duration: 0.35,
				stagger: 0.04,
				ease: 'power2.out',
				overwrite: 'auto',
			},
		);
	};

	const onMenuEvent = (event: Event) => {
		const detail = (event as CustomEvent<{ open: boolean }>).detail;
		if (detail?.open) staggerItems();
	};

	// Ensure shell never stays translated away from a prior hide-on-scroll session.
	gsap.set(shell, { clearProps: 'y,transform' });
	shell.style.transform = '';

	window.addEventListener('scroll', onScroll, { passive: true });
	document.addEventListener('gr:mobile-menu', onMenuEvent);
	onScroll();

	return () => {
		window.removeEventListener('scroll', onScroll);
		document.removeEventListener('gr:mobile-menu', onMenuEvent);
		morphTween?.kill();
		gsap.killTweensOf([shell, bar]);
	};
}
