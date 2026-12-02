import { gsap, ScrollTrigger, type MotionConditions } from './gsap';

/** Sticky case-study TOC — highlight active section via ScrollTrigger. */

export function init(conditions: MotionConditions): (() => void) | void {
	const nav = document.querySelector<HTMLElement>('[data-case-toc]');
	if (!nav) return;

	const links = gsap.utils.toArray<HTMLAnchorElement>(nav.querySelectorAll('[data-case-toc-link]'));
	if (links.length === 0) return;

	const setActive = (id: string) => {
		links.forEach((link) => {
			const active = link.getAttribute('href') === `#${id}`;
			link.setAttribute('aria-current', active ? 'true' : 'false');
			link.dataset.active = active ? 'true' : 'false';
		});
	};

	const firstId = links[0]?.getAttribute('href')?.slice(1);
	if (firstId) setActive(firstId);

	if (conditions.reduceMotion) return;

	const triggers: ScrollTrigger[] = [];

	links.forEach((link) => {
		const id = link.getAttribute('href')?.slice(1);
		if (!id) return;
		const section = document.getElementById(id);
		if (!section) return;

		triggers.push(
			ScrollTrigger.create({
				trigger: section,
				start: 'top 35%',
				end: 'bottom 35%',
				onEnter: () => setActive(id),
				onEnterBack: () => setActive(id),
			}),
		);
	});

	return () => {
		triggers.forEach((t) => t.kill());
	};
}
