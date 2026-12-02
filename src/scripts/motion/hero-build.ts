import { gsap, type MotionConditions } from './gsap';
import { HERO_COMPLETE } from './hero';

const URL = 'lumencafe.in';
const HEADLINE = 'Slow coffee, fast mornings.';

function q<T extends HTMLElement>(root: ParentNode, sel: string) {
	return root.querySelector<T>(sel);
}

function qa<T extends HTMLElement>(root: ParentNode, sel: string) {
	return Array.from(root.querySelectorAll<T>(sel));
}

function typeText(el: HTMLElement | null, full: string, proxy: { t: number }) {
	if (!el) return;
	el.textContent = full.slice(0, Math.round(proxy.t));
}

export function init(conditions: MotionConditions): (() => void) | void {
	const frame = document.querySelector<HTMLElement>('[data-hero-build-frame]');
	const stages = document.querySelector<HTMLElement>('[data-hb-stages]');
	if (!frame || !stages) return;

	const progress = q<HTMLElement>(stages, '[data-hb-progress]');
	const chips = qa<HTMLElement>(stages, '[data-hb-chip]');
	const replay = q<HTMLButtonElement>(stages, '[data-hb-replay]');

	const url = q<HTMLElement>(frame, '[data-hb-url]');
	const lock = q<HTMLElement>(frame, '[data-hb-lock]');
	const live = q<HTMLElement>(frame, '[data-hb-live]');
	const guides = q<HTMLElement>(frame, '[data-hb-guides]');
	const headline = q<HTMLElement>(frame, '[data-hb-headline]');
	const sub = q<HTMLElement>(frame, '[data-hb-sub]');
	const cta = q<HTMLElement>(frame, '[data-hb-cta]');
	const brand = q<HTMLElement>(frame, '[data-hb-brand]');
	const navLinks = q<HTMLElement>(frame, '[data-hb-nav-links]');
	const placeholder = q<HTMLElement>(frame, '[data-hb-placeholder]');
	const cup = q<HTMLElement>(frame, '[data-hb-cup]');
	const steam = q<SVGPathElement>(frame, '[data-hb-steam-path]');
	const cards = qa<HTMLElement>(frame, '[data-hb-card]');
	const footer = q<HTMLElement>(frame, '[data-hb-block="footer"]');
	const nav = q<HTMLElement>(frame, '[data-hb-block="nav"]');
	const heroBlock = q<HTMLElement>(frame, '[data-hb-block="hero"]');
	const cardsBlock = q<HTMLElement>(frame, '[data-hb-block="cards"]');
	const imageBlock = q<HTMLElement>(frame, '[data-hb-block="image"]');
	const codeDesk = q<HTMLElement>(frame, '[data-hb-code-desktop]');
	const codeMob = q<HTMLElement>(frame, '[data-hb-code-mobile]');
	const codeLines = qa<HTMLElement>(frame, '[data-hb-code-line]');
	const codeLinesM = qa<HTMLElement>(frame, '[data-hb-code-line-m]');
	const swatch = q<HTMLElement>(frame, '[data-hb-swatch]');
	const cursorK = q<HTMLElement>(frame, '[data-hb-cursor="kiran"]');
	const cursorP = q<HTMLElement>(frame, '[data-hb-cursor="pavan"]');
	const perf = q<HTMLElement>(frame, '[data-hb-perf]');
	const perfRing = q<SVGCircleElement>(frame, '[data-hb-perf-ring]');
	const perfNum = q<HTMLElement>(frame, '[data-hb-perf-num]');
	const toast = q<HTMLElement>(frame, '[data-hb-toast]');
	const page = q<HTMLElement>(frame, '[data-hb-page]');

	const isMobile = () => window.matchMedia('(max-width: 767px)').matches;
	const cleanups: Array<() => void> = [];
	let loops = 0;
	let tl: gsap.core.Timeline | null = null;
	let started = false;
	let inView = true;

	const setChip = (active: number) => {
		chips.forEach((chip, i) => {
			const on = i <= active;
			chip.classList.toggle('border-ink', on);
			chip.classList.toggle('text-ink', on);
			chip.classList.toggle('text-muted', !on);
			chip.classList.toggle('border-line', !on);
		});
	};

	const showLaunchStatic = () => {
		gsap.set(
			[lock, live, toast, perf, cup, headline, cta, brand, navLinks, cardsBlock, nav, heroBlock].filter(Boolean),
			{ clearProps: 'all' },
		);
		if (url) url.textContent = URL;
		if (headline) headline.textContent = HEADLINE;
		if (perfNum) perfNum.textContent = '98';
		if (perfRing) gsap.set(perfRing, { attr: { 'stroke-dasharray': '86 88' } });
		gsap.set([guides, placeholder, swatch, cursorK, cursorP, codeDesk, codeMob].filter(Boolean), {
			autoAlpha: 0,
		});
		setChip(3);
		if (progress) gsap.set(progress, { scaleX: 1, transformOrigin: 'left center' });
		if (replay) replay.classList.add('hidden');
	};

	if (conditions.reduceMotion) {
		showLaunchStatic();
		chips.forEach((c) => {
			c.classList.add('border-ink', 'text-ink');
			c.classList.remove('text-muted', 'border-line');
		});
		return;
	}

	const resetToWire = () => {
		if (url) url.textContent = '';
		if (headline) headline.textContent = '';
		if (perfNum) perfNum.textContent = '0';
		gsap.set([lock, live, toast, perf, cup, sub, swatch, cursorP].filter(Boolean), { autoAlpha: 0 });
		gsap.set(guides, { autoAlpha: 0 });
		gsap.set(placeholder, { autoAlpha: 1, display: 'flex' });
		gsap.set([nav, heroBlock, cardsBlock, footer, imageBlock].filter(Boolean), {
			autoAlpha: 0,
			y: 24,
			scale: 0.96,
		});
		gsap.set(cards, { autoAlpha: 0, y: 16 });
		gsap.set([cta, brand, navLinks].filter(Boolean), { autoAlpha: 0 });
		gsap.set(codeDesk, { xPercent: 100, autoAlpha: 0 });
		gsap.set(codeMob, { yPercent: 100, autoAlpha: 0 });
		gsap.set([...codeLines, ...codeLinesM], { autoAlpha: 0, y: 6 });
		gsap.set(cursorK, { autoAlpha: 0, x: -40, y: -20 });
		if (perfRing) gsap.set(perfRing, { attr: { 'stroke-dasharray': '0 88' } });
		gsap.set(page, { backgroundColor: 'transparent' });
		cards.forEach((c) => {
			c.style.backgroundColor = '';
			c.classList.add('bg-ink/5');
		});
		if (nav) {
			nav.style.backgroundColor = '';
			nav.classList.add('bg-ink/5');
		}
		setChip(0);
		if (progress) gsap.set(progress, { scaleX: 0, transformOrigin: 'left center' });
		if (replay) replay.classList.add('hidden');
	};

	const buildTimeline = () => {
		const mobile = isMobile();
		const total = mobile ? 8 : 12;
		const hold = 3;
		const t = gsap.timeline({
			paused: true,
			defaults: { ease: 'power2.out' },
			onUpdate: () => {
				if (!progress) return;
				const p = Math.min(1, t.time() / total);
				gsap.set(progress, { scaleX: p });
			},
		});

		const urlProxy = { t: 0 };
		const headProxy = { t: 0 };
		const perfProxy = { n: 0 };

		// —— 01 Wireframe ——
		t.set({}, {}, 0);
		t.call(() => setChip(0), [], 0);
		t.to(cursorK, { autoAlpha: 1, duration: 0.25 }, 0.05);
		t.to(guides, { autoAlpha: 1, duration: 0.3 }, 0.1);

		const wireBlocks = mobile
			? [nav, heroBlock, cardsBlock].filter(Boolean)
			: [nav, heroBlock, imageBlock, cardsBlock, footer].filter(Boolean);

		wireBlocks.forEach((block, i) => {
			const at = 0.25 + i * (mobile ? 0.35 : 0.4);
			t.to(
				cursorK,
				{
					x: (i % 2) * 80 - 20,
					y: 40 + i * 28,
					duration: 0.35,
					ease: 'power3.out',
				},
				at,
			);
			t.to(block!, { autoAlpha: 1, y: 0, scale: 1, duration: 0.4, ease: 'back.out(1.4)' }, at + 0.15);
			if (block === cardsBlock) {
				t.to(mobile ? cards.slice(0, 2) : cards, {
					autoAlpha: 1,
					y: 0,
					stagger: 0.06,
					duration: 0.3,
				}, at + 0.2);
			}
			t.fromTo(guides, { autoAlpha: 0.35 }, { autoAlpha: 1, duration: 0.15, yoyo: true, repeat: 1 }, at + 0.15);
		});

		// —— 02 Design ——
		const d0 = mobile ? 2.2 : 2.5;
		t.call(() => setChip(1), [], d0);
		t.to(guides, { autoAlpha: 0, duration: 0.3 }, d0);
		t.to(page, { backgroundColor: 'var(--color-surface)', duration: 0.4 }, d0);
		t.to([nav, ...cards].filter(Boolean), {
			backgroundColor: 'var(--color-paper)',
			duration: 0.4,
			stagger: 0.05,
		}, d0);
		t.to([brand, navLinks, cta].filter(Boolean), { autoAlpha: 1, duration: 0.35, stagger: 0.05 }, d0 + 0.2);

		t.to(headProxy, {
			t: HEADLINE.length,
			duration: mobile ? 0.9 : 1.1,
			ease: 'none',
			onUpdate: () => typeText(headline, HEADLINE, headProxy),
		}, d0 + 0.35);

		if (!mobile) {
			t.to(placeholder, { autoAlpha: 0, duration: 0.25 }, d0 + 1.2);
			t.fromTo(cup, { autoAlpha: 0, scale: 0.85 }, { autoAlpha: 1, scale: 1, duration: 0.5 }, d0 + 1.25);
			if (steam) {
				t.fromTo(
					steam,
					{ strokeDasharray: 64, strokeDashoffset: 64 },
					{ strokeDashoffset: 0, duration: 0.6 },
					d0 + 1.5,
				);
			}
			t.to(cursorK, { x: 120, y: 60, duration: 0.4 }, d0 + 1.8);
			t.fromTo(swatch, { autoAlpha: 0, scale: 0.9 }, { autoAlpha: 1, scale: 1, duration: 0.35 }, d0 + 2.1);
			t.to(swatch, { autoAlpha: 0, duration: 0.3 }, d0 + 2.7);
			t.to(cta, { backgroundColor: 'var(--color-accent)', duration: 0.25 }, d0 + 2.5);
		} else {
			t.to(cursorK, { autoAlpha: 0, duration: 0.25 }, d0 + 1.5);
		}

		// —— 03 Build ——
		const b0 = mobile ? 4.2 : 5.5;
		t.call(() => setChip(2), [], b0);
		t.to(cursorK, { autoAlpha: 0, duration: 0.2 }, b0);

		if (mobile) {
			t.to(codeMob, { yPercent: 0, autoAlpha: 1, duration: 0.45 }, b0);
			codeLinesM.forEach((line, i) => {
				t.to(line, { autoAlpha: 1, y: 0, duration: 0.25 }, b0 + 0.35 + i * 0.35);
				const pulseTarget = i === 0 ? heroBlock : cards[Math.min(i - 1, cards.length - 1)];
				if (pulseTarget) {
					t.to(pulseTarget, { scale: 1.03, duration: 0.12, yoyo: true, repeat: 1 }, b0 + 0.45 + i * 0.35);
				}
			});
			t.to(codeMob, { yPercent: 100, autoAlpha: 0, duration: 0.4 }, b0 + 2.2);
		} else {
			t.to(codeDesk, { xPercent: 0, autoAlpha: 1, duration: 0.5 }, b0);
			t.to(cursorP, { autoAlpha: 1, duration: 0.3 }, b0 + 0.2);
			codeLines.forEach((line, i) => {
				t.to(line, { autoAlpha: 1, y: 0, duration: 0.28 }, b0 + 0.45 + i * 0.45);
				const pulseTarget = i === 0 ? heroBlock : i === 1 ? cards[0] : cardsBlock;
				if (pulseTarget) {
					t.to(pulseTarget, { scale: 1.025, duration: 0.12, yoyo: true, repeat: 1 }, b0 + 0.55 + i * 0.45);
				}
			});
			t.to(cursorP, { autoAlpha: 0, duration: 0.25 }, b0 + 2.6);
			t.to(codeDesk, { xPercent: 100, autoAlpha: 0, duration: 0.45 }, b0 + 2.8);
		}

		// —— 04 Launch ——
		const l0 = mobile ? 6.6 : 9;
		t.call(() => setChip(3), [], l0);
		t.to(urlProxy, {
			t: URL.length,
			duration: 0.7,
			ease: 'none',
			onUpdate: () => typeText(url, URL, urlProxy),
		}, l0);
		t.to(lock, { autoAlpha: 1, duration: 0.25 }, l0 + 0.5);
		t.fromTo(live, { autoAlpha: 0, scale: 0.8 }, { autoAlpha: 1, scale: 1, duration: 0.35, ease: 'back.out(1.6)' }, l0 + 0.65);

		if (!mobile && perf && perfRing && perfNum) {
			t.fromTo(perf, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.35 }, l0 + 0.8);
			t.to(perfProxy, {
				n: 98,
				duration: 0.9,
				ease: 'power1.out',
				onUpdate: () => {
					const n = Math.round(perfProxy.n);
					perfNum.textContent = String(n);
					gsap.set(perfRing, { attr: { 'stroke-dasharray': `${(n / 100) * 88} 88` } });
				},
			}, l0 + 0.85);
		}

		t.fromTo(
			toast,
			{ autoAlpha: 0, y: mobile ? 16 : -12 },
			{ autoAlpha: 1, y: 0, duration: 0.4, ease: 'power3.out' },
			l0 + (mobile ? 0.9 : 1.5),
		);

		// Hold + loop
		t.to({}, { duration: hold }, total);

		t.eventCallback('onComplete', () => {
			loops += 1;
			if (loops >= 3) {
				if (replay) replay.classList.remove('hidden');
				return;
			}
			const fade = gsap.timeline({
				onComplete: () => {
					resetToWire();
					if (inView) t.restart();
				},
			});
			fade.to(frame, { autoAlpha: 0.35, duration: 0.3 });
			fade.to(frame, { autoAlpha: 1, duration: 0.3 });
		});

		return t;
	};

	const start = () => {
		if (started) return;
		started = true;
		resetToWire();
		tl = buildTimeline();
		if (inView) tl.play();
	};

	const onHeroDone = () => {
		window.setTimeout(start, 300);
	};
	window.addEventListener(HERO_COMPLETE, onHeroDone);
	cleanups.push(() => window.removeEventListener(HERO_COMPLETE, onHeroDone));
	window.setTimeout(() => {
		if (!started) start();
	}, 2200);

	const io = new IntersectionObserver(
		([entry]) => {
			inView = entry.isIntersecting;
			if (!tl) return;
			if (inView) tl.play();
			else tl.pause();
		},
		{ threshold: 0.2 },
	);
	io.observe(frame);
	cleanups.push(() => io.disconnect());

	if (replay) {
		const onReplay = () => {
			loops = 0;
			replay.classList.add('hidden');
			resetToWire();
			tl?.kill();
			tl = buildTimeline();
			tl.play();
		};
		replay.addEventListener('click', onReplay);
		cleanups.push(() => replay.removeEventListener('click', onReplay));
	}

	return () => {
		tl?.kill();
		cleanups.forEach((fn) => fn());
		showLaunchStatic();
	};
}
