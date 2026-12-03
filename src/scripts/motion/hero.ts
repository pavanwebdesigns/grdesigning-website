import { SplitText } from 'gsap/SplitText';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { gsap, type MotionConditions } from './gsap';

gsap.registerPlugin(SplitText, DrawSVGPlugin);

export const HERO_COMPLETE = 'gr:hero-complete';
/** Phase 12 — hero intro + build play once per tab session. */
export const HERO_SESSION_KEY = 'gr:hero-intro-seen';

/** True when this page load skipped the hero intro (session already saw it). Read by hero-build. */
export let heroIntroSkipped = false;

const ROTATE_HOLD = 2.2;
const ROTATE_EASE = 'power3.inOut';

function emitHeroComplete() {
	window.dispatchEvent(new CustomEvent(HERO_COMPLETE));
}

function heroSeenThisSession(): boolean {
	try {
		return sessionStorage.getItem(HERO_SESSION_KEY) === '1';
	} catch {
		return false;
	}
}

function markHeroSeen(): void {
	try {
		sessionStorage.setItem(HERO_SESSION_KEY, '1');
	} catch {
		/* private mode */
	}
}

function initRotator(root: HTMLElement, reduceMotion: boolean): (() => void) | void {
	const words = gsap.utils.toArray<HTMLElement>('[data-hero-rotate-word]', root);
	if (!words.length) return;

	if (reduceMotion) {
		words.forEach((w) => {
			w.removeAttribute('data-active');
			w.style.visibility = 'hidden';
		});
		return;
	}

	gsap.set(words, { yPercent: 100, visibility: 'hidden' });
	gsap.set(words[0], { yPercent: 0, visibility: 'visible' });
	words[0]?.setAttribute('data-active', 'true');

	let index = 0;
	let tween: gsap.core.Timeline | null = null;
	let timer: ReturnType<typeof setTimeout> | null = null;
	let stopped = false;
	let inView = true;
	let pageVisible = document.visibilityState === 'visible';

	const clearTimer = () => {
		if (timer !== null) {
			clearTimeout(timer);
			timer = null;
		}
	};

	const canRun = () => !stopped && inView && pageVisible;

	const advance = () => {
		if (!canRun()) return;
		const from = words[index];
		const next = (index + 1) % words.length;
		const to = words[next];
		if (!from || !to) return;

		to.setAttribute('data-active', 'true');
		gsap.set(to, { yPercent: 100, visibility: 'visible' });

		tween?.kill();
		tween = gsap
			.timeline({
				onComplete: () => {
					from.removeAttribute('data-active');
					gsap.set(from, { visibility: 'hidden', yPercent: 100 });
					schedule();
				},
			})
			.to(from, { yPercent: -100, duration: 0.55, ease: ROTATE_EASE }, 0)
			.to(to, { yPercent: 0, duration: 0.55, ease: ROTATE_EASE }, 0);

		index = next;
	};

	const schedule = () => {
		clearTimer();
		if (!canRun()) return;
		timer = setTimeout(advance, ROTATE_HOLD * 1000);
	};

	const syncPause = () => {
		if (!canRun()) {
			clearTimer();
			tween?.pause();
			return;
		}
		tween?.resume();
		if (!timer) schedule();
	};

	const onVisibility = () => {
		pageVisible = document.visibilityState === 'visible';
		syncPause();
	};

	document.addEventListener('visibilitychange', onVisibility);

	const io = new IntersectionObserver(
		([entry]) => {
			inView = Boolean(entry?.isIntersecting);
			syncPause();
		},
		{ threshold: 0.15 },
	);
	io.observe(root);

	schedule();

	return () => {
		stopped = true;
		clearTimer();
		tween?.kill();
		io.disconnect();
		document.removeEventListener('visibilitychange', onVisibility);
	};
}

export function init(conditions: MotionConditions): (() => void) | void {
	const title = document.querySelector<HTMLElement>('[data-hero-title]');
	if (!title) return;

	title.classList.add('is-visible');

	const rotateRoot = title.querySelector<HTMLElement>('[data-hero-rotate]');
	let rotateCleanup: (() => void) | void;

	if (conditions.reduceMotion) {
		rotateCleanup = initRotator(rotateRoot ?? title, true);
		markHeroSeen();
		emitHeroComplete();
		return () => rotateCleanup?.();
	}

	const mark = document.querySelector<SVGPathElement>('[data-hero-mark] [data-mark-path]');
	let markDrawn = false;
	let markTween: gsap.core.Tween | null = null;
	let completed = false;
	let rotateStarted = false;
	let lineTween: gsap.core.Tween | null = null;
	const skipIntro = heroSeenThisSession();

	const finish = () => {
		if (completed) return;
		completed = true;
		markHeroSeen();
		if (!rotateStarted && rotateRoot) {
			rotateStarted = true;
			rotateCleanup = initRotator(rotateRoot, false);
		}
		emitHeroComplete();
	};

	if (skipIntro) {
		heroIntroSkipped = true;
		if (mark) {
			mark.classList.add('is-visible');
			gsap.set(mark, { drawSVG: '100%' });
		}
		finish();
		return () => rotateCleanup?.();
	}

	const lineEls = gsap.utils.toArray<HTMLElement>('[data-hero-line]', title);
	if (!lineEls.length) {
		finish();
		return () => rotateCleanup?.();
	}

	/** One SplitText per visual line so the rotator (line 2) is never split. */
	const splits = lineEls.map((el) =>
		SplitText.create(el, {
			type: 'lines',
			mask: 'lines',
			linesClass: 'hero-line',
		}),
	);

	const lines = splits.flatMap((s) => s.lines as HTMLElement[]);
	const rotateMask = title.querySelector<HTMLElement>('[data-hero-rotate-mask]');

	lineTween = gsap.from(lines, {
		yPercent: 100,
		duration: 0.9,
		stagger: 0.08,
		ease: 'power4.out',
		onComplete: () => {
			if (!markDrawn && mark) {
				markDrawn = true;
				mark.classList.add('is-visible');
				gsap.set(mark, { drawSVG: '0%' });
				markTween = gsap.to(mark, {
					drawSVG: '100%',
					duration: 0.8,
					ease: 'power2.out',
				});
			}
			finish();
		},
	});

	if (rotateMask) {
		gsap.from(rotateMask.querySelector('[data-hero-rotate]'), {
			yPercent: 100,
			duration: 0.9,
			delay: 0.08,
			ease: 'power4.out',
		});
	}

	return () => {
		markTween?.kill();
		lineTween?.kill();
		splits.forEach((s) => s.revert());
		rotateCleanup?.();
	};
}
