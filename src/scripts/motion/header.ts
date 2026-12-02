import { gsap, type MotionConditions } from './gsap';

const PILL_AFTER = 80;
const MORPH_DURATION = 0.4;

export function init(conditions: MotionConditions): (() => void) | void {
	const header = document.querySelector<HTMLElement>('[data-site-header]');
	const shell = document.querySelector<HTMLElement>('[data-header-shell]');
	const bar = document.querySelector<HTMLElement>('[data-header-bar]');
	if (!header || !shell || !bar) return;

	let lastY = window.scrollY;
	let hidden = false;
	let pill = false;
	let morphTween: gsap.core.Tween | gsap.core.Timeline | null = null;

	const reduce = conditions.reduceMotion;

	const applyPillStyles = (on: boolean) => {
		bar.dataset.pill = on ? 'true' : 'false';
		if (!on && header.dataset.transparent === 'true') {
			bar.style.backgroundColor = 'transparent';
		} else if (!on) {
			bar.style.backgroundColor = '';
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

	const setHidden = (shouldHide: boolean) => {
		if (shouldHide === hidden) return;
		hidden = shouldHide;
		if (reduce) {
			shell.style.transform = shouldHide ? 'translateY(-110%)' : 'translateY(0)';
			return;
		}
		gsap.to(shell, {
			y: shouldHide ? '-110%' : '0%',
			duration: 0.35,
			ease: 'power2.out',
			overwrite: 'auto',
		});
	};

	const onScroll = () => {
		if (document.documentElement.dataset.menuOpen === 'true') {
			setHidden(false);
			return;
		}

		const y = window.scrollY;
		setPill(y > PILL_AFTER);

		const goingDown = y > lastY && y > PILL_AFTER;
		const goingUp = y < lastY;

		if (goingDown) setHidden(true);
		else if (goingUp || y <= PILL_AFTER) setHidden(false);

		lastY = y;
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
		if (detail?.open) {
			setHidden(false);
			staggerItems();
		}
	};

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
