import { gsap, ScrollTrigger, type MotionConditions } from './gsap';
import { HERO_COMPLETE } from './hero';

export function init(conditions: MotionConditions): (() => void) | void {
	const root = document.querySelector<HTMLElement>('[data-hero-shapes]');
	const stage = document.querySelector<HTMLElement>('[data-hero-build-stage]');
	const tilt = document.querySelector<HTMLElement>('[data-hero-build-tilt]');
	if (!root && !tilt) return;

	const shapes = root ? gsap.utils.toArray<HTMLElement>('[data-hero-shape]', root) : [];
	const drifts = root ? gsap.utils.toArray<HTMLElement>('[data-hero-drift]', root) : [];
	const layers = root ? gsap.utils.toArray<HTMLElement>('[data-hero-parallax]', root) : [];

	const cleanups: Array<() => void> = [];
	let introPlayed = false;
	let floatTweens: gsap.core.Tween[] = [];
	let safetyTimer = 0;

	const playIntro = () => {
		if (introPlayed || shapes.length === 0) return;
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
		if (shapes.length) gsap.set(shapes, { clearProps: 'all' });
		if (drifts.length) gsap.set(drifts, { clearProps: 'all' });
		if (layers.length) gsap.set(layers, { clearProps: 'all' });
		if (tilt) gsap.set(tilt, { clearProps: 'transform' });
		return;
	}

	if (shapes.length) {
		gsap.set(shapes, { autoAlpha: 0, y: 48, scale: 0.72 });

		const onHeroComplete = () => playIntro();
		window.addEventListener(HERO_COMPLETE, onHeroComplete);
		cleanups.push(() => window.removeEventListener(HERO_COMPLETE, onHeroComplete));

		safetyTimer = window.setTimeout(() => {
			if (!introPlayed) playIntro();
		}, 1600);
		cleanups.push(() => window.clearTimeout(safetyTimer));
	}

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

	// Desktop: frame starts tilted and flattens as it enters view.
	if (tilt && conditions.isDesktop) {
		gsap.set(tilt, {
			rotateX: 18,
			scale: 0.92,
			transformOrigin: 'center top',
			force3D: true,
		});

		const flatten = gsap.to(tilt, {
			rotateX: 0,
			scale: 1,
			ease: 'none',
			paused: true,
		});

		const stTilt = ScrollTrigger.create({
			trigger: stage ?? tilt,
			start: 'top 85%',
			end: 'top 35%',
			scrub: true,
			onUpdate: (self) => {
				flatten.progress(self.progress);
			},
		});

		cleanups.push(() => {
			stTilt.kill();
			flatten.kill();
			gsap.set(tilt, { clearProps: 'transform' });
		});
	}

	const parallaxRoot = stage ?? root;
	if (conditions.isDesktop && conditions.isFinePointer && layers.length > 0 && parallaxRoot) {
		const proxies = layers.map((layer) => {
			const amount = Number(layer.dataset.parallax || 12);
			const xTo = gsap.quickTo(layer, 'x', { duration: 0.6, ease: 'power3.out' });
			const yTo = gsap.quickTo(layer, 'y', { duration: 0.6, ease: 'power3.out' });
			return { amount, xTo, yTo };
		});

		const onMove = (event: PointerEvent) => {
			const rect = parallaxRoot.getBoundingClientRect();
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

		parallaxRoot.addEventListener('pointermove', onMove);
		parallaxRoot.addEventListener('pointerleave', onLeave);
		cleanups.push(() => {
			parallaxRoot.removeEventListener('pointermove', onMove);
			parallaxRoot.removeEventListener('pointerleave', onLeave);
		});
	}

	return () => {
		floatTweens.forEach((t) => t.kill());
		cleanups.forEach((fn) => fn());
		if (shapes.length) gsap.set(shapes, { clearProps: 'all' });
		if (drifts.length) gsap.set(drifts, { clearProps: 'all' });
		if (layers.length) gsap.set(layers, { clearProps: 'all' });
	};
}
