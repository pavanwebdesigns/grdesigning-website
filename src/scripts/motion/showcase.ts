import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { gsap, ScrollTrigger, type MotionConditions } from './gsap';

gsap.registerPlugin(DrawSVGPlugin);

/** Nearest point on card edge toward the hotspot, in container coords. */
function edgePoint(card: DOMRect, hotspot: DOMRect, root: DOMRect, side: string) {
	const hx = hotspot.left + hotspot.width / 2 - root.left;
	const hy = hotspot.top + hotspot.height / 2 - root.top;
	const left = card.left - root.left;
	const right = card.right - root.left;
	const top = card.top - root.top;
	const bottom = card.bottom - root.top;
	const cx = left + card.width / 2;
	const cy = top + card.height / 2;

	if (side === 'left') return { x: right, y: Math.min(bottom - 8, Math.max(top + 8, hy)) };
	if (side === 'right') return { x: left, y: Math.min(bottom - 8, Math.max(top + 8, hy)) };
	if (side === 'top') return { x: Math.min(right - 8, Math.max(left + 8, hx)), y: bottom };
	return { x: Math.min(right - 8, Math.max(left + 8, hx)), y: top };
}

/** Short cubic from card edge → hotspot; controls pull outward away from the frame. */
function connectorPath(
	card: DOMRect,
	hotspot: DOMRect,
	root: DOMRect,
	side: string,
): { d: string; x1: number; y1: number } {
	const start = edgePoint(card, hotspot, root, side);
	const x2 = hotspot.left + hotspot.width / 2 - root.left;
	const y2 = hotspot.top + hotspot.height / 2 - root.top;
	const x1 = start.x;
	const y1 = start.y;

	const outward = side === 'left' ? -36 : side === 'right' ? 36 : 0;
	const verticalOut = side === 'top' ? -28 : side === 'bottom' ? 28 : 0;
	const cx1 = x1 + outward + (side === 'top' || side === 'bottom' ? (x2 - x1) * 0.25 : 0);
	const cy1 = y1 + verticalOut + (side === 'left' || side === 'right' ? (y2 - y1) * 0.2 : 0);
	const cx2 = x2 - outward * 0.35;
	const cy2 = y2 - verticalOut * 0.2;

	return {
		d: `M ${x1} ${y1} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${x2} ${y2}`,
		x1,
		y1,
	};
}

function layoutConnectors(root: HTMLElement): boolean {
	const desktop = root.querySelector<HTMLElement>('[data-showcase-desktop]');
	if (!desktop || getComputedStyle(desktop).display === 'none') return false;

	const rootBox = desktop.getBoundingClientRect();
	if (rootBox.width < 8 || rootBox.height < 8) return false;

	const groups = desktop.querySelectorAll<SVGGElement>('[data-showcase-connector-group]');
	let any = false;

	groups.forEach((group) => {
		const index = group.dataset.showcaseIndex;
		const path = group.querySelector<SVGPathElement>('[data-showcase-connector]');
		const dot = group.querySelector<SVGCircleElement>('[data-showcase-connector-dot]');
		const card = desktop.querySelector<HTMLElement>(
			`[data-showcase-card][data-showcase-index="${index}"]`,
		);
		const hotspot = desktop.querySelector<HTMLElement>(
			`[data-showcase-hotspot][data-showcase-index="${index}"]`,
		);
		if (!path || !card || !hotspot) return;

		const side = card.dataset.showcaseSide ?? 'left';
		const { d, x1, y1 } = connectorPath(
			card.getBoundingClientRect(),
			hotspot.getBoundingClientRect(),
			rootBox,
			side,
		);
		path.setAttribute('d', d);
		if (dot) {
			dot.setAttribute('cx', String(x1));
			dot.setAttribute('cy', String(y1));
		}
		any = true;
	});

	return any;
}

export function init(conditions: MotionConditions): (() => void) | void {
	const roots = Array.from(document.querySelectorAll<HTMLElement>('[data-project-showcase]'));
	if (!roots.length) return;

	const cleanups: Array<() => void> = [];
	const reduce = conditions.reduceMotion;
	const fine = conditions.isFinePointer;

	roots.forEach((root) => {
		// Work index compact: CSS hover only — no connectors / timeline.
		if (root.dataset.showcaseCompact === 'true') return;

		const desktop = root.querySelector<HTMLElement>('[data-showcase-desktop]');
		const mobile = root.querySelector<HTMLElement>('[data-showcase-mobile]');
		const connectorsLayer = desktop?.querySelector<HTMLElement>('[data-showcase-connectors]');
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
		const connectorDots = Array.from(
			desktop?.querySelectorAll<SVGCircleElement>('[data-showcase-connector-dot]') ?? [],
		);
		const hotspots = Array.from(
			desktop?.querySelectorAll<HTMLElement>('[data-showcase-hotspot]') ?? [],
		);
		const isDesktopLayout = () => window.matchMedia('(min-width: 768px)').matches;

		const showConnectors = (visible: boolean) => {
			if (!connectorsLayer) return;
			connectorsLayer.style.opacity = visible ? '1' : '0';
			connectorsLayer.dataset.connectorsReady = visible ? 'true' : 'false';
		};

		showConnectors(false);

		if (reduce) {
			gsap.set(
				[desktopFrame, mobileFrame, ...cards, ...mobileCards, ...connectors, ...hotspots].filter(
					Boolean,
				),
				{ clearProps: 'all' },
			);
			if (isDesktopLayout()) {
				requestAnimationFrame(() => {
					layoutConnectors(root);
					showConnectors(true);
					gsap.set([...connectors, ...connectorDots], { autoAlpha: 1, drawSVG: '100%' });
				});
			}
			return;
		}

		if (desktopFrame) {
			gsap.set(desktopFrame, { y: 40, clipPath: 'inset(12% 8% 12% 8% round 16px)' });
		}
		gsap.set(cards, { scale: 0.9, autoAlpha: 0, rotate: (i) => (i % 2 === 0 ? -4 : 4) });
		gsap.set(connectors, { drawSVG: '0%', autoAlpha: 0 });
		gsap.set(connectorDots, { autoAlpha: 0, scale: 0 });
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
			0.35,
		);

		tl.to(
			hotspots,
			{ scale: 1, autoAlpha: 1, duration: 0.35, stagger: 0.06, ease: 'back.out(1.6)' },
			0.75,
		);

		// Connectors only after frame + cards have landed (avoids stray long diagonals).
		tl.add(() => {
			layoutConnectors(root);
			showConnectors(true);
			gsap.set(connectors, { drawSVG: '0%', autoAlpha: 1 });
			gsap.set(connectorDots, { autoAlpha: 1, scale: 1 });
		}, 1.05);

		tl.to(
			connectors,
			{ drawSVG: '100%', duration: 0.65, stagger: 0.08, ease: 'power2.inOut' },
			1.08,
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
				1.7,
			);
		});

		const st = ScrollTrigger.create({
			trigger: root,
			start: 'top 75%',
			once: true,
			onEnter: () => {
				if (isDesktopLayout()) tl.play(0);
				else {
					gsap.set(
						[desktopFrame, ...cards, ...connectors, ...hotspots].filter(Boolean),
						{ clearProps: 'all' },
					);
					showConnectors(false);
				}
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

		const ro = new ResizeObserver(() => {
			if (!isDesktopLayout()) return;
			if (connectorsLayer?.dataset.connectorsReady !== 'true') return;
			layoutConnectors(root);
		});
		if (desktop) ro.observe(desktop);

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
					gsap.to(card, { x: nx * depth, duration: 0.45, overwrite: 'auto' });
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
					if (hotspot) gsap.to(hotspot, { scale: 1.35, duration: 0.25, overwrite: 'auto' });
				};
				const leave = () => {
					gsap.to(card, { scale: 1, duration: 0.25, overwrite: 'auto' });
					if (hotspot) gsap.to(hotspot, { scale: 1, duration: 0.25, overwrite: 'auto' });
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
			ro.disconnect();
			pointerCleanups.forEach((fn) => fn());
		});
	});

	return () => cleanups.forEach((fn) => fn());
}
