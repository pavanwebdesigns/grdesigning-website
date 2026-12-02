import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { gsap, ScrollTrigger, type MotionConditions } from './gsap';

gsap.registerPlugin(DrawSVGPlugin);

function connectorPath(
	from: DOMRect,
	to: DOMRect,
	root: DOMRect,
	side: string,
): string {
	const x1 = from.left + from.width / 2 - root.left;
	const y1 = from.top + from.height / 2 - root.top;
	const x2 = to.left + to.width / 2 - root.left;
	const y2 = to.top + to.height / 2 - root.top;
	const dx = (x2 - x1) * 0.45;
	const dy = side === 'top' || side === 'bottom' ? (y2 - y1) * 0.2 : 0;
	const cx1 = x1 + (side === 'left' ? -Math.abs(dx) : side === 'right' ? Math.abs(dx) : dx);
	const cy1 = y1 + (side === 'top' ? -24 : side === 'bottom' ? 24 : dy);
	const cx2 = x2 - dx * 0.35;
	const cy2 = y2;
	return `M ${x1} ${y1} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${x2} ${y2}`;
}

function layoutConnectors(root: HTMLElement) {
	const desktop = root.querySelector<HTMLElement>('[data-showcase-desktop]');
	if (!desktop || getComputedStyle(desktop).display === 'none') return;

	const rootBox = desktop.getBoundingClientRect();
	const paths = desktop.querySelectorAll<SVGPathElement>('[data-showcase-connector]');
	paths.forEach((path) => {
		const index = path.dataset.showcaseIndex;
		const card = desktop.querySelector<HTMLElement>(`[data-showcase-card][data-showcase-index="${index}"]`);
		const hotspot = desktop.querySelector<HTMLElement>(
			`[data-showcase-hotspot][data-showcase-index="${index}"]`,
		);
		if (!card || !hotspot) return;
		const side = card.dataset.showcaseSide ?? 'left';
		path.setAttribute(
			'd',
			connectorPath(card.getBoundingClientRect(), hotspot.getBoundingClientRect(), rootBox, side),
		);
	});
}

export function init(conditions: MotionConditions): (() => void) | void {
	const roots = Array.from(document.querySelectorAll<HTMLElement>('[data-project-showcase]'));
	if (!roots.length) return;

	const cleanups: Array<() => void> = [];
	const reduce = conditions.reduceMotion;
	const fine = conditions.isFinePointer && !conditions.isMobile;

	roots.forEach((root) => {
		const desktop = root.querySelector<HTMLElement>('[data-showcase-desktop]');
		const mobile = root.querySelector<HTMLElement>('[data-showcase-mobile]');
		const desktopFrame = desktop?.querySelector<HTMLElement>('[data-showcase-frame]') ?? null;
		const mobileFrame = mobile?.querySelector<HTMLElement>('[data-showcase-frame]') ?? null;
		const cards = Array.from(
			desktop?.querySelectorAll<HTMLElement>('[data-showcase-card]') ?? [],
		);
		const mobileCards = Array.from(
			mobile?.querySelectorAll<HTMLElement>('[data-showcase-card]') ?? [],
		);
		const connectors = Array.from(
			desktop?.querySelectorAll<SVGPathElement>('[data-showcase-connector]') ?? [],
		);
		const hotspots = Array.from(
			desktop?.querySelectorAll<HTMLElement>('[data-showcase-hotspot]') ?? [],
		);
		const isDesktopLayout = () => window.matchMedia('(min-width: 768px)').matches;

		layoutConnectors(root);

		if (reduce) {
			gsap.set(
				[desktopFrame, mobileFrame, ...cards, ...mobileCards, ...connectors, ...hotspots].filter(
					Boolean,
				),
				{ clearProps: 'all' },
			);
			return;
		}

		if (desktopFrame) {
			gsap.set(desktopFrame, { y: 40, clipPath: 'inset(12% 8% 12% 8% round 16px)' });
		}
		gsap.set(cards, { scale: 0.9, autoAlpha: 0, rotate: (i) => (i % 2 === 0 ? -4 : 4) });
		gsap.set(connectors, { drawSVG: '0%' });
		gsap.set(hotspots, { scale: 0, autoAlpha: 0 });
		gsap.set(mobileCards, { autoAlpha: 1, clearProps: 'transform' });

		const tl = gsap.timeline({
			paused: true,
			defaults: { ease: 'power2.out' },
		});

		if (desktopFrame) {
			tl.to(
				desktopFrame,
				{
					y: 0,
					clipPath: 'inset(0% 0% 0% 0% round 16px)',
					duration: 0.9,
					ease: 'power3.out',
				},
				0,
			);
		}

		if (connectors.length) {
			tl.to(
				connectors,
				{ drawSVG: '100%', duration: 0.7, stagger: 0.08, ease: 'power2.inOut' },
				0.55,
			);
		}

		tl.to(
			hotspots,
			{ scale: 1, autoAlpha: 1, duration: 0.35, stagger: 0.06, ease: 'back.out(1.6)' },
			0.7,
		);

		tl.to(
			cards,
			{
				scale: 1,
				autoAlpha: 1,
				rotate: (i) => (i % 2 === 0 ? -1.5 : 1.5),
				duration: 0.55,
				stagger: 0.12,
				ease: 'back.out(1.6)',
			},
			0.85,
		);

		cards.forEach((card, i) => {
			tl.to(
				card,
				{
					y: i % 2 === 0 ? -6 : 6,
					duration: 5 + (i % 3),
					yoyo: true,
					repeat: -1,
					ease: 'sine.inOut',
				},
				1.6,
			);
		});

		const st = ScrollTrigger.create({
			trigger: root,
			start: 'top 75%',
			once: true,
			onEnter: () => {
				layoutConnectors(root);
				if (isDesktopLayout()) tl.play(0);
				else gsap.set([desktopFrame, ...cards, ...connectors, ...hotspots].filter(Boolean), {
					clearProps: 'all',
				});
			},
		});

		const pauseIo = new IntersectionObserver(
			(entries) => {
				entries.forEach((entry) => {
					if (entry.isIntersecting) tl.timeScale(1);
					else tl.timeScale(0);
				});
			},
			{ threshold: 0.05 },
		);
		pauseIo.observe(root);

		const onResize = () => layoutConnectors(root);
		window.addEventListener('resize', onResize);

		const pointerCleanups: Array<() => void> = [];
		if (fine && desktop) {
			const onMove = (event: PointerEvent) => {
				if (!isDesktopLayout()) return;
				const box = desktop.getBoundingClientRect();
				const nx = ((event.clientX - box.left) / box.width - 0.5) * 2;
				const ny = ((event.clientY - box.top) / box.height - 0.5) * 2;
				if (desktopFrame) {
					gsap.to(desktopFrame, { x: nx * 6, y: ny * 6, duration: 0.4, overwrite: 'auto' });
				}
				cards.forEach((card, i) => {
					const depth = 12 + (i % 3) * 4;
					gsap.to(card, {
						x: nx * depth,
						duration: 0.45,
						overwrite: 'auto',
					});
				});
			};

			desktop.addEventListener('pointermove', onMove);
			pointerCleanups.push(() => desktop.removeEventListener('pointermove', onMove));

			cards.forEach((card) => {
				const index = card.dataset.showcaseIndex;
				const hotspot = desktop.querySelector<HTMLElement>(
					`[data-showcase-hotspot][data-showcase-index="${index}"]`,
				);
				const enter = () => {
					gsap.to(card, { scale: 1.04, duration: 0.25, overwrite: 'auto' });
					card.dataset.active = 'true';
					if (hotspot) {
						gsap.to(hotspot, { scale: 1.35, duration: 0.25, overwrite: 'auto' });
						hotspot.dataset.active = 'true';
					}
				};
				const leave = () => {
					gsap.to(card, { scale: 1, duration: 0.25, overwrite: 'auto' });
					card.dataset.active = 'false';
					if (hotspot) {
						gsap.to(hotspot, { scale: 1, duration: 0.25, overwrite: 'auto' });
						hotspot.dataset.active = 'false';
					}
				};
				card.addEventListener('pointerenter', enter);
				card.addEventListener('pointerleave', leave);
				pointerCleanups.push(() => {
					card.removeEventListener('pointerenter', enter);
					card.removeEventListener('pointerleave', leave);
				});

				if (hotspot) {
					const hEnter = () => {
						gsap.to(card, { scale: 1.04, duration: 0.25, overwrite: 'auto' });
						gsap.to(hotspot, { scale: 1.35, duration: 0.25, overwrite: 'auto' });
					};
					const hLeave = () => {
						gsap.to(card, { scale: 1, duration: 0.25, overwrite: 'auto' });
						gsap.to(hotspot, { scale: 1, duration: 0.25, overwrite: 'auto' });
					};
					hotspot.addEventListener('pointerenter', hEnter);
					hotspot.addEventListener('pointerleave', hLeave);
					pointerCleanups.push(() => {
						hotspot.removeEventListener('pointerenter', hEnter);
						hotspot.removeEventListener('pointerleave', hLeave);
					});
				}
			});
		}

		cleanups.push(() => {
			st.kill();
			tl.kill();
			pauseIo.disconnect();
			window.removeEventListener('resize', onResize);
			pointerCleanups.forEach((fn) => fn());
		});
	});

	return () => cleanups.forEach((fn) => fn());
}
