import { gsap, ScrollTrigger, type MotionConditions } from './gsap';
import { HERO_COMPLETE } from './hero';

export function init(conditions: MotionConditions): (() => void) | void {
	const root = document.querySelector<HTMLElement>('[data-hero-shapes]');
	if (!root) return;

	const shapes = gsap.utils.toArray<HTMLElement>('[data-hero-shape]', root);
	const drifts = gsap.utils.toArray<HTMLElement>('[data-hero-drift]', root);
	const layers = gsap.utils.toArray<HTMLElement>('[data-hero-parallax]', root);
	if (shapes.length === 0) return;

	const cleanups: Array<() => void> = [];
	let introPlayed = false;
	let floatTweens: gsap.core.Tween[] = [];
	let safetyTimer = 0;

	const playIntro = () => {
		if (introPlayed) return;
		introPlayed = true;

		if (conditions.reduceMotion) {
			gsap.set(shapes, { clearProps: 'all' });
			return;
		}

		gsap.fromTo(
			shapes,
			{ autoAlpha: 0, y: 48, scale: 0.72 },
			{
				autoAlpha: 1,
				y: 0,
				scale: 1,
				duration: 1.05,
				stagger: 0.12,
				ease: 'back.out(1.4)',
				onComplete: startIdle,
			},
		);
	};

	const startIdle = () => {
		if (conditions.reduceMotion) return;
		floatTweens = shapes.map((shape, i) =>
			gsap.to(shape, {
				y: i % 2 === 0 ? -8 : 8,
				rotation: i % 2 === 0 ? -3 : 3,
				duration: 6 + i * 0.8,
				ease: 'sine.inOut',
				yoyo: true,
				repeat: -1,
			}),
		);
	};

	if (conditions.reduceMotion) {
		gsap.set(shapes, { clearProps: 'all' });
		gsap.set(drifts, { clearProps: 'all' });
		gsap.set(layers, { clearProps: 'all' });
		return;
	}

	gsap.set(shapes, { autoAlpha: 0, y: 48, scale: 0.72 });

	const onHeroComplete = () => playIntro();
	window.addEventListener(HERO_COMPLETE, onHeroComplete);
	cleanups.push(() => window.removeEventListener(HERO_COMPLETE, onHeroComplete));

	safetyTimer = window.setTimeout(() => {
		if (!introPlayed) playIntro();
	}, 1600);
	cleanups.push(() => window.clearTimeout(safetyTimer));

	const hero = document.querySelector<HTMLElement>('[data-home-hero]');
	if (hero && drifts.length > 0) {
		const drift = gsap.to(drifts, {
			x: (i) => (i - 1) * 36,
			y: (i) => (i === 1 ? -24 : 20),
			autoAlpha: 0.78,
			ease: 'none',
			paused: true,
		});

		const st = ScrollTrigger.create({
			trigger: hero,
			start: 'top top',
			end: 'bottom top',
			scrub: true,
			onUpdate: (self) => {
				drift.progress(self.progress);
			},
		});

		cleanups.push(() => {
			st.kill();
			drift.kill();
		});
	}

	if (conditions.isDesktop && conditions.isFinePointer && layers.length > 0) {
		const proxies = layers.map((layer) => {
			const amount = Number(layer.dataset.parallax || 12);
			const xTo = gsap.quickTo(layer, 'x', { duration: 0.6, ease: 'power3.out' });
			const yTo = gsap.quickTo(layer, 'y', { duration: 0.6, ease: 'power3.out' });
			return { amount, xTo, yTo };
		});

		const onMove = (event: PointerEvent) => {
			const rect = root.getBoundingClientRect();
			const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
			const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
			proxies.forEach(({ amount, xTo, yTo }) => {
				xTo(-nx * amount);
				yTo(-ny * amount);
			});
		};

		const onLeave = () => {
			proxies.forEach(({ xTo, yTo }) => {
				xTo(0);
				yTo(0);
			});
		};

		root.addEventListener('pointermove', onMove);
		root.addEventListener('pointerleave', onLeave);
		cleanups.push(() => {
			root.removeEventListener('pointermove', onMove);
			root.removeEventListener('pointerleave', onLeave);
		});
	}

	return () => {
		floatTweens.forEach((t) => t.kill());
		cleanups.forEach((fn) => fn());
		gsap.set(shapes, { clearProps: 'all' });
		gsap.set(drifts, { clearProps: 'all' });
		gsap.set(layers, { clearProps: 'all' });
	};
}
