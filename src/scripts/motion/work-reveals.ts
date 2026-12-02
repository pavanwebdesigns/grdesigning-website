import { gsap, type MotionConditions } from './gsap';

/** M16 clip-path + scale reveal and scrub parallax for project cards and gallery. */

function bindReveal(
	trigger: HTMLElement,
	clip: HTMLElement,
	wrap: HTMLElement,
	media: HTMLElement,
	reduceMotion: boolean,
	tweens: gsap.core.Animation[],
) {
	if (reduceMotion) {
		gsap.set(clip, { clearProps: 'clipPath' });
		gsap.set(wrap, { clearProps: 'transform' });
		gsap.set(media, { clearProps: 'transform' });
		return;
	}

	gsap.set(clip, { clipPath: 'inset(100% 0% 0% 0%)' });
	gsap.set(media, { scale: 1.25 });

	tweens.push(
		gsap.to(clip, {
			clipPath: 'inset(0% 0% 0% 0%)',
			duration: 1.2,
			ease: 'power3.out',
			scrollTrigger: {
				trigger,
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
				trigger,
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
					trigger,
					start: 'top bottom',
					end: 'bottom top',
					scrub: true,
				},
			},
		),
	);
}

export function init(conditions: MotionConditions): (() => void) | void {
	const roots = gsap.utils.toArray<HTMLElement>('[data-project-card], [data-gallery-reveal]');
	if (roots.length === 0) return;

	const tweens: gsap.core.Animation[] = [];

	roots.forEach((root) => {
		const clip = root.querySelector<HTMLElement>('[data-project-clip]');
		const wrap = root.querySelector<HTMLElement>('[data-project-image-wrap]');
		const media = root.querySelector<HTMLElement>('[data-project-media]');
		if (!clip || !wrap || !media) return;
		bindReveal(root, clip, wrap, media, conditions.reduceMotion, tweens);
	});

	return () => {
		tweens.forEach((t) => t.kill());
		roots.forEach((root) => {
			const clip = root.querySelector<HTMLElement>('[data-project-clip]');
			const wrap = root.querySelector<HTMLElement>('[data-project-image-wrap]');
			const media = root.querySelector<HTMLElement>('[data-project-media]');
			if (clip) gsap.set(clip, { clearProps: 'clipPath' });
			if (wrap) gsap.set(wrap, { clearProps: 'transform' });
			if (media) gsap.set(media, { clearProps: 'transform' });
		});
	};
}
