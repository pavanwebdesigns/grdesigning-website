import { gsap, type MotionConditions } from './gsap';

function finalLabel(el: HTMLElement): string {
	const target = Number(el.dataset.value ?? 0);
	const suffix = el.dataset.suffix ?? '';
	return `${target}${suffix}`;
}

export function init(conditions: MotionConditions): (() => void) | void {
	const counters = gsap.utils.toArray<HTMLElement>('[data-counter]');
	if (counters.length === 0) return;

	if (conditions.reduceMotion) {
		counters.forEach((el) => {
			el.textContent = finalLabel(el);
		});
		return;
	}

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
			onComplete: () => {
				el.textContent = finalLabel(el);
			},
		});
		tweens.push(tween);
	});

	return () => {
		tweens.forEach((t) => t.kill());
		counters.forEach((el) => {
			el.textContent = finalLabel(el);
		});
	};
}
