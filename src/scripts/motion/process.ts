import { gsap, ScrollTrigger, type MotionConditions } from './gsap';

/**
 * Phase 13.3 — process connector line + numeral fill, scrubbed 1:1 (no pin).
 * Desktop: horizontal scaleX. Mobile: vertical scaleY.
 */
export function init(conditions: MotionConditions): (() => void) | void {
	const root = document.querySelector<HTMLElement>('[data-process]');
	if (!root) return;

	const section = root.closest('section') ?? root;
	const line = root.querySelector<HTMLElement>('[data-process-line]');
	const nums = gsap.utils.toArray<HTMLElement>(root.querySelectorAll('[data-process-num]'));

	if (!line || nums.length === 0) return;

	const fillNumeral = (el: HTMLElement) => {
		gsap.set(el, {
			color: 'var(--color-accent)',
			webkitTextFillColor: 'var(--color-accent)',
			webkitTextStrokeColor: 'transparent',
		});
	};

	if (conditions.reduceMotion) {
		gsap.set(line, { scaleX: 1, scaleY: 1, transformOrigin: 'left top' });
		nums.forEach(fillNumeral);
		return;
	}

	const isDesktop = conditions.isDesktop;
	const prop = isDesktop ? 'scaleX' : 'scaleY';
	const origin = isDesktop ? 'left center' : 'center top';

	gsap.set(line, { [prop]: 0, transformOrigin: origin });
	nums.forEach((el) => {
		gsap.set(el, {
			color: 'transparent',
			webkitTextFillColor: 'transparent',
			webkitTextStrokeColor: 'var(--color-ink)',
			webkitTextStrokeWidth: '1px',
		});
	});

	const tl = gsap.timeline({
		scrollTrigger: {
			trigger: section,
			start: 'top 70%',
			end: 'bottom 55%',
			scrub: true,
			invalidateOnRefresh: true,
		},
	});

	tl.to(line, { [prop]: 1, ease: 'none', duration: 1 }, 0);

	nums.forEach((el, i) => {
		const at = nums.length === 1 ? 0 : i / (nums.length - 1);
		tl.to(
			el,
			{
				color: 'var(--color-accent)',
				webkitTextFillColor: 'var(--color-accent)',
				webkitTextStrokeColor: 'transparent',
				duration: 0.08,
				ease: 'none',
			},
			at,
		);
	});

	return () => {
		tl.scrollTrigger?.kill();
		tl.kill();
		gsap.set(line, { clearProps: 'transform' });
		nums.forEach((el) => gsap.set(el, { clearProps: 'color,webkitTextFillColor,webkitTextStrokeColor' }));
		ScrollTrigger.refresh();
	};
}
