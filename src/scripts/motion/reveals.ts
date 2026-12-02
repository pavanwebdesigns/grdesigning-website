import { SplitText } from 'gsap/SplitText';
import { gsap, type MotionConditions } from './gsap';

/** Line-mask / fade reveals. SplitText is already in the base chunk (hero, Phase 8a.1). */

gsap.registerPlugin(SplitText);

export function init(conditions: MotionConditions): (() => void) | void {
	const headings = gsap.utils.toArray<HTMLElement>('[data-reveal]');
	if (headings.length === 0) return;

	headings.forEach((el) => el.classList.add('is-visible'));

	if (conditions.reduceMotion) return;

	const tweens: gsap.core.Tween[] = [];
	const splits: Array<{ revert: () => void }> = [];

	const runFade = (el: HTMLElement) => {
		tweens.push(
			gsap.from(el, {
				y: 24,
				autoAlpha: 0,
				duration: 0.7,
				ease: 'power3.out',
				scrollTrigger: {
					trigger: el,
					start: 'top 85%',
					once: true,
				},
			}),
		);
	};

	headings.forEach((el) => {
		const mode = el.getAttribute('data-reveal');

		/* Fade when requested, or when focusable children would land inside SplitText aria-hidden masks */
		const hasFocusable = Boolean(
			el.querySelector('a, button, input, select, textarea, [tabindex]:not([tabindex="-1"])'),
		);
		if (mode === 'fade' || hasFocusable) {
			runFade(el);
			return;
		}

		const split = SplitText.create(el, {
			type: 'lines',
			mask: 'lines',
			linesClass: 'reveal-line',
			autoSplit: true,
			onSplit(self: { lines: HTMLElement[] }) {
				const tween = gsap.from(self.lines, {
					yPercent: 100,
					duration: 0.6,
					stagger: 0.08,
					ease: 'power4.out',
					scrollTrigger: {
						trigger: el,
						start: 'top 85%',
						once: true,
					},
				});
				tweens.push(tween);
			},
		});
		splits.push(split);
	});

	return () => {
		tweens.forEach((t) => t.kill());
		splits.forEach((s) => s.revert());
	};
}
