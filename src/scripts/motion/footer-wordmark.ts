import { gsap, type MotionConditions } from './gsap';

export function init(conditions: MotionConditions): (() => void) | void {
	const wordmark = document.querySelector<HTMLElement>('[data-footer-wordmark]');
	if (!wordmark) return;

	wordmark.classList.add('is-visible');

	if (conditions.reduceMotion) return;

	const paths = wordmark.querySelectorAll('path');
	if (!paths.length) return;

	const tween = gsap.from(paths, {
		y: 24,
		opacity: 0,
		duration: 0.7,
		stagger: 0.05,
		ease: 'power3.out',
		scrollTrigger: {
			trigger: wordmark,
			start: 'top 95%',
			once: true,
		},
	});

	return () => {
		tween.scrollTrigger?.kill();
		tween.kill();
		gsap.set(paths, { clearProps: 'transform,opacity' });
	};
}
