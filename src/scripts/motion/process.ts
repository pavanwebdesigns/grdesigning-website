import { gsap, type MotionConditions } from './gsap';

export function init(conditions: MotionConditions): (() => void) | void {
	const section = document.querySelector<HTMLElement>('[data-process]');
	if (!section) return;

	const pin = section.querySelector<HTMLElement>('[data-process-pin]');
	const track = section.querySelector<HTMLElement>('[data-process-track]');
	const progress = section.querySelector<HTMLElement>('[data-process-progress]');

	if (conditions.reduceMotion || !conditions.isDesktop) {
		if (progress) gsap.set(progress, { scaleX: 1, transformOrigin: 'left center' });
		if (track) gsap.set(track, { clearProps: 'transform' });
		return;
	}

	if (!pin || !track) return;

	if (progress) gsap.set(progress, { scaleX: 0, transformOrigin: 'left center' });

	const getTravel = () => Math.max(track.scrollWidth - pin.clientWidth, 0);

	const tl = gsap.timeline({
		scrollTrigger: {
			trigger: pin,
			start: 'top top+=96',
			end: () => `+=${Math.max(getTravel(), window.innerWidth * 0.6)}`,
			pin: true,
			scrub: 1,
			invalidateOnRefresh: true,
			anticipatePin: 1,
		},
	});

	tl.to(
		track,
		{
			x: () => -getTravel(),
			ease: 'none',
		},
		0,
	);

	if (progress) {
		tl.to(
			progress,
			{
				scaleX: 1,
				ease: 'none',
			},
			0,
		);
	}

	return () => {
		tl.scrollTrigger?.kill();
		tl.kill();
		gsap.set(track, { clearProps: 'transform' });
		if (progress) gsap.set(progress, { clearProps: 'transform' });
	};
}
