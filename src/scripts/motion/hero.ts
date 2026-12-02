import { gsap, SplitText, type MotionConditions } from './gsap';

export function init(conditions: MotionConditions): (() => void) | void {
	const title = document.querySelector<HTMLElement>('[data-hero-title]');
	if (!title) return;

	title.classList.add('is-visible');

	if (conditions.reduceMotion) {
		return;
	}

	const mark = document.querySelector<SVGPathElement>('[data-hero-mark] [data-mark-path]');
	let split: SplitText | null = null;
	let tween: gsap.core.Tween | null = null;
	let markTween: gsap.core.Tween | null = null;

	const run = () => {
		tween?.kill();
		markTween?.kill();
		split?.revert();

		split = SplitText.create(title, {
			type: 'lines',
			mask: 'lines',
			autoSplit: true,
			onSplit(self) {
				tween = gsap.from(self.lines, {
					yPercent: 100,
					duration: 0.9,
					stagger: 0.08,
					ease: 'power4.out',
					onComplete: () => {
						if (!mark) return;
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
	};

	run();

	return () => {
		tween?.kill();
		markTween?.kill();
		split?.revert();
	};
}
