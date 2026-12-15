import {
	HERO_ASSEMBLE_CHART,
	HERO_ASSEMBLE_DUR,
	HERO_ASSEMBLE_SHAPES,
	heroAssembleRect,
	heroAssembleVisible,
	type HeroAssembleShape,
} from '../../data/hero-assemble';
import type { MotionConditions } from './gsap';

type Particle = {
	x: number;
	y: number;
	vx: number;
	vy: number;
	k: number;
	r: number;
	ph: number;
	fx: number;
	fy: number;
	acc: boolean;
	amb: boolean;
};

const C = HERO_ASSEMBLE_CHART;
const SHAPES = HERO_ASSEMBLE_SHAPES;
const DUR = HERO_ASSEMBLE_DUR;

function isWide(): boolean {
	return window.innerWidth > 900;
}

function particleCount(): number {
	return window.innerWidth < 700 ? 260 : 460;
}

function sample(shape: HeroAssembleShape, n: number, W: number, H: number, wide: boolean): Particle[] {
	const its = shape.items
		.filter((it) => it.d && heroAssembleVisible(it, wide))
		.map((it) => ({ ...it, r: heroAssembleRect(shape, it, wide) }));
	const pts: Array<Pick<Particle, 'fx' | 'fy' | 'acc' | 'amb'>> = [];
	const amb = Math.round(n * 0.07);
	const wt = its.map((it) => {
		const [x, y, w, h] = it.r;
		const pw = w * W;
		const ph = h * H;
		const m = it.w || 1;
		if (it.d === 'stroke') return 2 * (pw + ph) * m;
		if (it.d === 'fill') return (pw * ph) / 55 * m;
		if (it.d === 'poly') return pw * 1.1 * m;
		return pw * m;
	});
	const tot = wt.reduce((a, b) => a + b, 0) || 1;
	const left = n - amb;

	its.forEach((it, i) => {
		const c = Math.round((left * wt[i]!) / tot);
		const [x, y, w, h] = it.r;
		for (let q = 0; q < c; q++) {
			let fx: number;
			let fy: number;
			const u = Math.random();
			if (it.d === 'fill') {
				fx = x + Math.random() * w;
				fy = y + Math.random() * h;
			} else if (it.d === 'line' || it.d === 'line0') {
				fx = x + u * w;
				fy = y + h;
			} else if (it.d === 'poly') {
				const t = u * (C.length - 1);
				const a = Math.floor(t);
				const f = t - a;
				const p = C[a]!;
				const p2 = C[Math.min(a + 1, C.length - 1)]!;
				fx = x + (0.04 + (p[0] + (p2[0] - p[0]) * f) * 0.92) * w;
				fy = y + (0.18 + (p[1] + (p2[1] - p[1]) * f) * 0.76) * h;
			} else {
				const P = 2 * (w * W + h * H);
				const d = u * P;
				const ww = w * W;
				const hh = h * H;
				if (d < ww) {
					fx = x + d / W;
					fy = y;
				} else if (d < ww + hh) {
					fx = x + w;
					fy = y + (d - ww) / H;
				} else if (d < 2 * ww + hh) {
					fx = x + w - (d - ww - hh) / W;
					fy = y + h;
				} else {
					fx = x;
					fy = y + h - (d - 2 * ww - hh) / H;
				}
			}
			pts.push({ fx, fy, acc: !!it.acc, amb: false });
		}
	});

	while (pts.length < n) {
		pts.push({
			fx: Math.random(),
			fy: Math.random(),
			acc: Math.random() < 0.15,
			amb: true,
		});
	}
	pts.length = n;
	for (let i = pts.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[pts[i], pts[j]] = [pts[j]!, pts[i]!];
	}
	return pts as Particle[];
}

/** Idle when available (timeout = latest start); no-ric fallback = 300ms (Phase 16.3). */
function runIdle(cb: () => void, idleTimeout = 2500): void {
	const ric = (
		window as Window & {
			requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
		}
	).requestIdleCallback;
	if (typeof ric === 'function') {
		ric(cb, { timeout: idleTimeout });
	} else {
		window.setTimeout(cb, 300);
	}
}

export function init(conditions: MotionConditions): (() => void) | void {
	const root = document.querySelector<HTMLElement>('[data-hero-assemble]');
	const stage = root?.querySelector<HTMLElement>('[data-ha-stage]');
	const canvas = root?.querySelector<HTMLCanvasElement>('[data-ha-canvas]');
	const wordEl = document.querySelector<HTMLElement>('[data-hero-word]');
	if (!root || !stage || !canvas) return;

	const ctx = canvas.getContext('2d');
	if (!ctx) return;

	const screens = [...root.querySelectorAll<HTMLElement>('[data-ha-screen]')];
	const tabs = [...root.querySelectorAll<HTMLButtonElement>('[data-ha-tab]')];
	const reduce = conditions.reduceMotion;

	let W = 1;
	let H = 1;
	let DPR = 1;
	let ink = '#0e0e10';
	let acc = '#ff5a1f';
	let wide = isWide();
	let N = particleCount();
	let P: Particle[] = [];
	let cur = 0;
	let phase: 'form' | 'show' | 'leave' = 'form';
	let t0 = 0;
	let dotA = 0;
	let dotT = 1;
	let mx = -1e4;
	let my = -1e4;
	let raf = 0;
	let running = true;
	let started = false;
	let stopped = false;

	const makeParticles = () =>
		Array.from({ length: N }, () => ({
			x: 0,
			y: 0,
			vx: 0,
			vy: 0,
			k: 0.02 + Math.random() * 0.026,
			r: Math.random() < 0.05 ? 2.8 : 1 + Math.random() * 1.3,
			ph: Math.random() * 6.28,
			fx: 0.5,
			fy: 0.5,
			acc: false,
			amb: false,
		}));

	P = makeParticles();

	function colors() {
		const cs = getComputedStyle(document.body);
		ink = cs.color || '#0e0e10';
		acc = getComputedStyle(document.documentElement).getPropertyValue('--color-accent').trim() || '#ff5a1f';
	}

	function resize() {
		const b = stage!.getBoundingClientRect();
		W = Math.max(1, b.width);
		H = Math.max(1, b.height);
		DPR = Math.min(2, window.devicePixelRatio || 1);
		canvas!.width = W * DPR;
		canvas!.height = H * DPR;
	}

	function swapWord(w: string) {
		if (!wordEl) return;
		if (wordEl.textContent === w) return;
		wordEl.classList.add('is-out');
		window.setTimeout(() => {
			wordEl.textContent = w;
			wordEl.classList.remove('is-out');
		}, 260);
	}

	function setWordInstant(w: string) {
		if (!wordEl) return;
		wordEl.classList.remove('is-out');
		wordEl.textContent = w;
	}

	function progress(i: number, ms: number) {
		tabs.forEach((t, j) => {
			t.setAttribute('aria-selected', j === i ? 'true' : 'false');
			const b = t.querySelector('b');
			if (!b) return;
			b.style.transition = 'none';
			b.style.transform = `scaleX(${j < i ? 1 : 0})`;
			if (j === i) {
				b.getBoundingClientRect();
				b.style.transition = `transform ${ms}ms linear`;
				b.style.transform = 'scaleX(1)';
			}
		});
	}

	function formatCount(to: number, dec: number, loc: string | undefined) {
		return loc ? Math.round(to).toLocaleString('en-IN') : to.toFixed(dec);
	}

	/** Keep SSR finals visible; nudge from ~92% → 100% (never flash 0). */
	function counts(el: HTMLElement) {
		el.querySelectorAll<HTMLElement>('[data-count]').forEach((n) => {
			const to = Number(n.dataset.count);
			if (!Number.isFinite(to)) return;
			const dec = Number(n.dataset.dec || 0);
			const loc = n.dataset.loc;
			n.textContent = formatCount(to, dec, loc);
			if (reduce) return;

			const from = to * 0.92;
			n.textContent = formatCount(from, dec, loc);
			window.setTimeout(() => {
				const st = performance.now();
				const f = (t: number) => {
					const k = Math.min(1, (t - st) / 700);
					const e = 1 - Math.pow(1 - k, 3);
					const v = from + (to - from) * e;
					n.textContent = formatCount(v, dec, loc);
					if (k < 1) requestAnimationFrame(f);
					else n.textContent = formatCount(to, dec, loc);
				};
				requestAnimationFrame(f);
			}, 200);
		});
	}

	function clearShows() {
		screens.forEach((s) => s.classList.remove('show'));
	}

	function enter(i: number, now: number) {
		cur = i;
		const pts = sample(SHAPES[i]!, N, W, H, wide);
		P.forEach((p, j) => {
			const src = pts[j]!;
			p.fx = src.fx;
			p.fy = src.fy;
			p.acc = src.acc;
			p.amb = src.amb;
		});
		phase = 'form';
		t0 = now;
		dotT = 1;
		clearShows();
		swapWord(SHAPES[i]!.word);
		progress(i, DUR.form + DUR.show);
		colors();
	}

	function show(now: number) {
		phase = 'show';
		t0 = now;
		const screen = screens[cur];
		if (screen) {
			screen.classList.add('show');
			/* Chart is SSR-final; optional subtle re-draw class (skipped under reduce). */
			if (!reduce) {
				screen.removeAttribute('data-ha-chart-run');
				void screen.offsetWidth;
				screen.setAttribute('data-ha-chart-run', 'true');
			}
			counts(screen);
		}
		dotT = 0;
	}

	function leave(now: number) {
		phase = 'leave';
		t0 = now;
		screens[cur]?.classList.remove('show');
		dotT = 1;
		P.forEach((p) => {
			p.vx += (Math.random() - 0.5) * 7;
			p.vy += (Math.random() - 0.5) * 7;
		});
	}

	/** Phase 16.2 — physics at fixed 60Hz; draw may be capped on mobile. */
	const STEP_MS = 1000 / 60;
	const MAX_STEPS = 4;
	let lastFrame = 0;
	let lastDraw = 0;
	let accum = 0;
	let simTime = 0;

	function useCappedPath(): boolean {
		const fine = window.matchMedia('(pointer: fine)').matches;
		const cores = navigator.hardwareConcurrency || 4;
		return !fine || window.innerWidth < 700 || cores <= 4;
	}

	const pointerLive = () => mx > -1e3;

	function stepPhysics(dtWall: number) {
		simTime += dtWall;
		dotA += (dotT - dotA) * (dotT > dotA ? 0.12 : 0.06);
		const tt = simTime * 0.0011;
		const repel = pointerLive();
		for (const p of P) {
			const ambAmp = p.amb ? 6 : 0.7;
			const tx = p.fx * W + Math.sin(tt + p.ph) * ambAmp;
			const ty = p.fy * H + Math.cos(tt * 1.3 + p.ph) * ambAmp;
			p.vx += (tx - p.x) * p.k;
			p.vy += (ty - p.y) * p.k;
			if (repel) {
				const dx = p.x - mx;
				const dy = p.y - my;
				const d2 = dx * dx + dy * dy;
				if (d2 < 8100) {
					const d = Math.sqrt(d2) || 1;
					const f = (1 - d / 90) * 2.2;
					p.vx += (dx / d) * f;
					p.vy += (dy / d) * f;
				}
			}
			p.vx *= 0.84;
			p.vy *= 0.84;
			p.x += p.vx;
			p.y += p.vy;
		}
	}

	function drawDots(useCircles: boolean) {
		const c = ctx!;
		c.setTransform(DPR, 0, 0, DPR, 0, 0);
		c.clearRect(0, 0, W, H);

		const plot = (test: (p: Particle) => boolean) => {
			c.beginPath();
			for (const p of P) {
				if (!test(p)) continue;
				if (useCircles) {
					c.moveTo(p.x + p.r, p.y);
					c.arc(p.x, p.y, p.r, 0, Math.PI * 2);
				} else {
					c.rect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
				}
			}
		};

		plot((p) => p.amb && !p.acc);
		c.fillStyle = ink;
		c.globalAlpha = 0.32;
		c.fill();

		plot((p) => p.amb && p.acc);
		c.fillStyle = acc;
		c.globalAlpha = 0.5;
		c.fill();

		plot((p) => !p.amb && !p.acc);
		c.fillStyle = ink;
		c.globalAlpha = dotA * 0.78;
		c.fill();

		plot((p) => !p.amb && p.acc);
		c.fillStyle = acc;
		c.globalAlpha = dotA;
		c.fill();
	}

	function frame(now: number) {
		if (!running || stopped) {
			raf = 0;
			return;
		}
		raf = requestAnimationFrame(frame);

		// Phase timers stay wall-clock (independent of physics step rate).
		const el = now - t0;
		if (phase === 'form' && el > DUR.form) show(now);
		else if (phase === 'show' && el > DUR.show) leave(now);
		else if (phase === 'leave' && el > DUR.leave) enter((cur + 1) % 3, now);

		const capped = useCappedPath();
		const drawMs = capped ? 1000 / 30 : 1000 / 60;

		if (!lastFrame) lastFrame = now;
		let delta = now - lastFrame;
		lastFrame = now;
		// Drop backlog after a long pause / tab return
		if (delta > STEP_MS * MAX_STEPS * 2) delta = STEP_MS * MAX_STEPS;
		accum += delta;

		let steps = 0;
		while (accum >= STEP_MS && steps < MAX_STEPS) {
			stepPhysics(STEP_MS);
			accum -= STEP_MS;
			steps += 1;
		}
		if (steps === MAX_STEPS) accum = 0;

		if (now - lastDraw < drawMs) return;
		lastDraw = now;
		drawDots(!capped);
	}

	function resetClock(now: number) {
		lastFrame = now;
		lastDraw = 0;
		accum = 0;
	}

	function startLoop() {
		if (stopped || started) return;
		resize();
		colors();
		const now = performance.now();
		P.forEach((p) => {
			p.x = Math.random() * W * 1.4 - W * 0.2;
			p.y = Math.random() * H * 1.4 - H * 0.2;
		});
		// First paint already shows website statically — clear before form.
		clearShows();
		enter(0, now);
		started = true;
		running = !document.hidden;
		resetClock(now);
		if (running) raf = requestAnimationFrame(frame);
	}

	const cleanups: Array<() => void> = [];

	const onTab = (i: number) => {
		clearShows();
		if (reduce) {
			screens[i]?.classList.add('show');
			progress(i, 0);
			setWordInstant(SHAPES[i]!.word);
			cur = i;
			return;
		}
		P.forEach((p) => {
			p.vx += (Math.random() - 0.5) * 7;
			p.vy += (Math.random() - 0.5) * 7;
		});
		if (!started) {
			startLoop();
		}
		enter(i, performance.now());
		if (running && !raf) raf = requestAnimationFrame(frame);
	};

	tabs.forEach((t, i) => {
		const handler = () => onTab(i);
		t.addEventListener('click', handler);
		cleanups.push(() => t.removeEventListener('click', handler));
	});

	if (reduce) {
		// Static screens with SSR finals (counts + chart); tabs switch instantly.
		clearShows();
		screens[0]?.classList.add('show');
		screens.forEach((s) => counts(s));
		progress(0, 0);
		setWordInstant('websites');
		return () => {
			stopped = true;
			cleanups.forEach((fn) => fn());
		};
	}

	const ro = new ResizeObserver(() => {
		const nextWide = isWide();
		const nextN = particleCount();
		resize();
		if (nextWide !== wide || nextN !== N) {
			wide = nextWide;
			if (nextN !== N) {
				N = nextN;
				P = makeParticles();
				P.forEach((p) => {
					p.x = Math.random() * W;
					p.y = Math.random() * H;
				});
			} else {
				wide = nextWide;
			}
			wide = nextWide;
			if (started) enter(cur, performance.now());
		}
	});
	ro.observe(stage);
	cleanups.push(() => ro.disconnect());

	const io = new IntersectionObserver((es) => {
		running = Boolean(es[0]?.isIntersecting) && !document.hidden;
		if (running && started && !raf) {
			const now = performance.now();
			t0 = now;
			resetClock(now);
			raf = requestAnimationFrame(frame);
		}
	});
	io.observe(stage);
	cleanups.push(() => io.disconnect());

	const onVis = () => {
		running = !document.hidden;
		if (running && started && !raf) {
			const now = performance.now();
			t0 = now;
			resetClock(now);
			raf = requestAnimationFrame(frame);
		}
	};
	document.addEventListener('visibilitychange', onVis);
	cleanups.push(() => document.removeEventListener('visibilitychange', onVis));

	const onMove = (e: PointerEvent) => {
		const b = stage!.getBoundingClientRect();
		mx = e.clientX - b.left;
		my = e.clientY - b.top;
	};
	const onLeave = () => {
		mx = my = -1e4;
	};
	if (conditions.isFinePointer) {
		stage.addEventListener('pointermove', onMove);
		stage.addEventListener('pointerleave', onLeave);
		cleanups.push(() => {
			stage.removeEventListener('pointermove', onMove);
			stage.removeEventListener('pointerleave', onLeave);
		});
	}

	const mo = new MutationObserver(colors);
	mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
	cleanups.push(() => mo.disconnect());

	const mq = matchMedia('(prefers-color-scheme: dark)');
	mq.addEventListener('change', colors);
	cleanups.push(() => mq.removeEventListener('change', colors));

	const boot = () => {
		const fontsReady = document.fonts?.ready ?? Promise.resolve();
		void fontsReady.then(() => runIdle(startLoop));
	};
	boot();

	return () => {
		stopped = true;
		running = false;
		if (raf) cancelAnimationFrame(raf);
		raf = 0;
		cleanups.forEach((fn) => fn());
	};
}
