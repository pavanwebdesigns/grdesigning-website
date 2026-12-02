import { gsap, type MotionConditions } from './gsap';

/** FAQ accordion: one open at a time; height animation with JS fallback. */

export function init(conditions: MotionConditions): (() => void) | void {
	const root = document.querySelector<HTMLElement>('[data-faq-accordion]');
	if (!root) return;

	const items = gsap.utils.toArray<HTMLDetailsElement>(root.querySelectorAll('details'));
	if (items.length === 0) return;

	const supportsInterpolate =
		typeof CSS !== 'undefined' &&
		typeof CSS.supports === 'function' &&
		CSS.supports('interpolate-size', 'allow-keywords');

	const onToggle = (event: Event) => {
		const opened = event.currentTarget as HTMLDetailsElement;
		if (!opened.open) return;
		items.forEach((item) => {
			if (item !== opened && item.open) item.open = false;
		});
	};

	items.forEach((item) => item.addEventListener('toggle', onToggle));

	if (conditions.reduceMotion || supportsInterpolate) {
		return () => {
			items.forEach((item) => item.removeEventListener('toggle', onToggle));
		};
	}

	const onClick = (event: Event) => {
		const summary = event.currentTarget as HTMLElement;
		const details = summary.parentElement as HTMLDetailsElement | null;
		if (!details) return;
		event.preventDefault();

		const panel = details.querySelector<HTMLElement>('[data-faq-panel]');
		if (!panel) {
			details.open = !details.open;
			return;
		}

		if (details.open) {
			gsap.to(panel, {
				height: 0,
				duration: 0.28,
				ease: 'power2.inOut',
				onComplete: () => {
					details.open = false;
					gsap.set(panel, { clearProps: 'height' });
				},
			});
			return;
		}

		items.forEach((item) => {
			if (item !== details && item.open) {
				const other = item.querySelector<HTMLElement>('[data-faq-panel]');
				if (other) {
					gsap.to(other, {
						height: 0,
						duration: 0.22,
						ease: 'power2.in',
						onComplete: () => {
							item.open = false;
							gsap.set(other, { clearProps: 'height' });
						},
					});
				} else {
					item.open = false;
				}
			}
		});

		details.open = true;
		gsap.set(panel, { height: 0 });
		gsap.to(panel, {
			height: 'auto',
			duration: 0.32,
			ease: 'power2.out',
			onComplete: () => gsap.set(panel, { clearProps: 'height' }),
		});
	};

	items.forEach((item) => {
		const summary = item.querySelector('summary');
		summary?.addEventListener('click', onClick);
	});

	return () => {
		items.forEach((item) => {
			item.removeEventListener('toggle', onToggle);
			item.querySelector('summary')?.removeEventListener('click', onClick);
		});
	};
}
