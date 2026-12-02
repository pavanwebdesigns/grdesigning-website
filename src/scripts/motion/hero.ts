import { gsap, SplitText, type MotionConditions } from './gsap';

export function init(conditions: MotionConditions): (() => void) | void {
	const title = document.querySelector<HTMLElement>('[data-hero-title]');
	if (!title) return;

	title.classList.add('is-visible');

	if (conditions.reduceMotion) {
		return;
	}

	const mark = document.querySelector<SVGPathElement>('[data-hero-mark] [data-mark-path]');
	let markDrawn = false;
	let markTween: gsap.core.Tween | null = null;

	const split = SplitText.create(title, {
		type: 'lines',
		mask: 'lines',
		linesClass: 'hero-line',
		autoSplit: true,
		onSplit(self) {
			return gsap.from(self.lines, {
				yPercent: 100,
				duration: 0.9,
				stagger: 0.08,
				ease: 'power4.out',
				onComplete: () => {
					if (markDrawn || !mark) return;
					markDrawn = true;
					mark.classList.add('is-visible');
					gsap.set(mark, { drawSVG: '0%' });
					markTween = gsap.to(mark, {
						drawSVG: '100%',
						duration: 0.8,
						ease: 'power2.out',
					});
				},
			});
		},
	});

	return () => {
		markTween?.kill();
		split.revert();
	};
}
