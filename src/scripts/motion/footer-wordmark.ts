import { SplitText } from 'gsap/SplitText';
import { gsap, type MotionConditions } from './gsap';

gsap.registerPlugin(SplitText);

export function init(conditions: MotionConditions): (() => void) | void {
	const wordmark = document.querySelector<HTMLElement>('[data-footer-wordmark]');
	if (!wordmark) return;

	wordmark.classList.add('is-visible');

	if (conditions.reduceMotion) return;

	const split = SplitText.create(wordmark, {
		type: 'chars',
		mask: 'chars',
		charsClass: 'footer-char',
		autoSplit: true,
		onSplit(self) {
			return gsap.from(self.chars, {
				yPercent: 100,
				duration: 0.7,
				stagger: 0.02,
				ease: 'power3.out',
				scrollTrigger: {
					trigger: wordmark,
					start: 'top 90%',
					once: true,
				},
			});
		},
	});

	return () => {
		split.revert();
	};
}
