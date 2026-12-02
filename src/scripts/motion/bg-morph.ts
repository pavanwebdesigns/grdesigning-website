import { gsap, ScrollTrigger, type MotionConditions } from './gsap';

export function init(conditions: MotionConditions): (() => void) | void {
	const sections = gsap.utils.toArray<HTMLElement>('[data-bg-morph="ink"]');
	if (sections.length === 0) return;

	const body = document.body;
	const rootStyles = getComputedStyle(document.documentElement);
	const paper = rootStyles.getPropertyValue('--color-paper').trim() || '#f5f3ee';
	const ink = rootStyles.getPropertyValue('--color-ink').trim() || '#0e0e10';

	const active = new Set<HTMLElement>();
	const tweens: gsap.core.Tween[] = [];
	const triggers: ScrollTrigger[] = [];

	const applyInk = (toInk: boolean) => {
		tweens.forEach((t) => t.kill());
		tweens.length = 0;

		body.dataset.bgMorph = toInk ? 'ink' : 'paper';

		if (conditions.reduceMotion) {
			body.style.backgroundColor = toInk ? ink : paper;
			return;
		}

		tweens.push(
			gsap.to(body, {
				backgroundColor: toInk ? ink : paper,
				duration: 0.55,
				ease: 'power2.out',
				overwrite: 'auto',
			}),
		);
	};

	const sync = () => applyInk(active.size > 0);

	sections.forEach((section) => {
		const st = ScrollTrigger.create({
			trigger: section,
			start: 'top 60%',
			end: 'bottom 40%',
			onEnter: () => {
				active.add(section);
				sync();
			},
			onEnterBack: () => {
				active.add(section);
				sync();
			},
			onLeave: () => {
				active.delete(section);
				sync();
			},
			onLeaveBack: () => {
				active.delete(section);
				sync();
			},
		});
		triggers.push(st);
	});

	return () => {
		triggers.forEach((t) => t.kill());
		tweens.forEach((t) => t.kill());
		active.clear();
		body.style.backgroundColor = '';
		delete body.dataset.bgMorph;
	};
}
