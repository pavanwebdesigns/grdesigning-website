import { gsap, type MotionConditions } from './gsap';

export function init(conditions: MotionConditions): (() => void) | void {
	const cards = gsap.utils.toArray<HTMLElement>('[data-project-card]');
	if (cards.length === 0) return;

	if (conditions.reduceMotion) {
		cards.forEach((card) => {
			const clip = card.querySelector<HTMLElement>('[data-project-clip]');
			const wrap = card.querySelector<HTMLElement>('[data-project-image-wrap]');
			const media = card.querySelector<HTMLElement>('[data-project-media]');
			if (clip) gsap.set(clip, { clearProps: 'clipPath' });
			if (wrap) gsap.set(wrap, { clearProps: 'transform' });
			if (media) gsap.set(media, { clearProps: 'transform' });
		});
		return;
	}

	const tweens: gsap.core.Animation[] = [];

	cards.forEach((card) => {
		const clip = card.querySelector<HTMLElement>('[data-project-clip]');
		const wrap = card.querySelector<HTMLElement>('[data-project-image-wrap]');
		const media = card.querySelector<HTMLElement>('[data-project-media]');
		if (!clip || !wrap || !media) return;

		gsap.set(clip, { clipPath: 'inset(100% 0% 0% 0%)' });
		gsap.set(media, { scale: 1.25 });

		tweens.push(
			gsap.to(clip, {
				clipPath: 'inset(0% 0% 0% 0%)',
				duration: 1.2,
				ease: 'power3.out',
				scrollTrigger: {
					trigger: card,
					start: 'top 80%',
					once: true,
				},
			}),
		);

		tweens.push(
			gsap.to(media, {
				scale: 1,
				duration: 1.2,
				ease: 'power3.out',
				scrollTrigger: {
					trigger: card,
					start: 'top 80%',
					once: true,
				},
			}),
		);

		tweens.push(
			gsap.fromTo(
				wrap,
				{ yPercent: -8 },
				{
					yPercent: 8,
					ease: 'none',
					scrollTrigger: {
						trigger: card,
						start: 'top bottom',
						end: 'bottom top',
						scrub: true,
					},
				},
			),
		);
	});

	return () => {
		tweens.forEach((t) => t.kill());
		cards.forEach((card) => {
			const clip = card.querySelector<HTMLElement>('[data-project-clip]');
			const wrap = card.querySelector<HTMLElement>('[data-project-image-wrap]');
			const media = card.querySelector<HTMLElement>('[data-project-media]');
			if (clip) gsap.set(clip, { clearProps: 'clipPath' });
			if (wrap) gsap.set(wrap, { clearProps: 'transform' });
			if (media) gsap.set(media, { clearProps: 'transform' });
		});
	};
}
