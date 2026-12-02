import { SplitText } from 'gsap/SplitText';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { gsap, type MotionConditions } from './gsap';

gsap.registerPlugin(SplitText, DrawSVGPlugin);

export const HERO_COMPLETE = 'gr:hero-complete';

function emitHeroComplete() {
	window.dispatchEvent(new CustomEvent(HERO_COMPLETE));
}

export function init(conditions: MotionConditions): (() => void) | void {
	const title = document.querySelector<HTMLElement>('[data-hero-title]');
	if (!title) return;

	title.classList.add('is-visible');

	if (conditions.reduceMotion) {
		emitHeroComplete();
		return;
	}

	const mark = document.querySelector<SVGPathElement>('[data-hero-mark] [data-mark-path]');
	let markDrawn = false;
	let markTween: gsap.core.Tween | null = null;
	let completed = false;

	const finish = () => {
		if (completed) return;
		completed = true;
		emitHeroComplete();
	};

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
					if (!markDrawn && mark) {
						markDrawn = true;
						mark.classList.add('is-visible');
						gsap.set(mark, { drawSVG: '0%' });
						markTween = gsap.to(mark, {
							drawSVG: '100%',
							duration: 0.8,
							ease: 'power2.out',
						});
					}
					finish();
				},
			});
		},
	});

	return () => {
		markTween?.kill();
		split.revert();
	};
}
