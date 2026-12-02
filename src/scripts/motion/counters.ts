import { gsap, type MotionConditions } from './gsap';

export function init(conditions: MotionConditions): (() => void) | void {
	const counters = gsap.utils.toArray<HTMLElement>('[data-counter]');
	if (counters.length === 0) return;

	if (conditions.reduceMotion) return;

	const tweens: gsap.core.Tween[] = [];

	counters.forEach((el) => {
		const target = Number(el.dataset.value ?? el.textContent ?? 0);
		const suffix = el.dataset.suffix ?? '';
		const obj = { val: 0 };

		const tween = gsap.to(obj, {
			val: target,
			duration: 1.5,
			ease: 'power2.out',
			scrollTrigger: {
				trigger: el,
				start: 'top 85%',
				once: true,
			},
			onUpdate: () => {
				el.textContent = `${Math.round(obj.val)}${suffix}`;
			},
		});
		tweens.push(tween);
	});

	return () => {
		tweens.forEach((t) => t.kill());
	};
}
