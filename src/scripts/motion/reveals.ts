import { gsap, type MotionConditions } from './gsap';

/** Line-mask / fade reveals. SplitText loads async so it stays out of the base chunk. */

export function init(conditions: MotionConditions): (() => void) | void {
	const headings = gsap.utils.toArray<HTMLElement>('[data-reveal]');
	if (headings.length === 0) return;

	headings.forEach((el) => el.classList.add('is-visible'));

	if (conditions.reduceMotion) return;

	let cancelled = false;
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

	void import('gsap/SplitText').then(({ SplitText }) => {
		if (cancelled) return;
		gsap.registerPlugin(SplitText);

		headings.forEach((el) => {
			const mode = el.getAttribute('data-reveal');

			/* Final CTA ellipse must not sit inside overflow:clip line masks */
			if (mode === 'fade') {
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
	});

	return () => {
		cancelled = true;
		tweens.forEach((t) => t.kill());
		splits.forEach((s) => s.revert());
	};
}
