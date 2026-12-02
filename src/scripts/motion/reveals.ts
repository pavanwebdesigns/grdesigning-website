import { gsap, SplitText, type MotionConditions } from './gsap';

export function init(conditions: MotionConditions): (() => void) | void {
	const headings = gsap.utils.toArray<HTMLElement>('[data-reveal]');
	if (headings.length === 0) return;

	headings.forEach((el) => el.classList.add('is-visible'));

	if (conditions.reduceMotion) return;

	const splits: SplitText[] = [];
	const tweens: gsap.core.Tween[] = [];

	headings.forEach((el) => {
		const split = SplitText.create(el, {
			type: 'lines',
			mask: 'lines',
			autoSplit: true,
			onSplit(self) {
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
