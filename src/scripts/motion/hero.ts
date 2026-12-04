import { SplitText } from 'gsap/SplitText';
import { gsap, type MotionConditions } from './gsap';

gsap.registerPlugin(SplitText);

export const HERO_COMPLETE = 'gr:hero-complete';
/** Phase 12 — hero intro plays once per tab session. */
export const HERO_SESSION_KEY = 'gr:hero-intro-seen';

/** True when this page load skipped the hero intro (session already saw it). */
export let heroIntroSkipped = false;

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

/**
 * Phase 16 — text intro only. Rotating word is driven by hero-assemble (stage).
 */
export function init(conditions: MotionConditions): (() => void) | void {
	const title = document.querySelector<HTMLElement>('[data-hero-title]');
	if (!title) return;

	title.classList.add('is-visible');

	if (conditions.reduceMotion) {
		markHeroSeen();
		emitHeroComplete();
		return;
	}

	let completed = false;
	let lineTween: gsap.core.Tween | null = null;
	const skipIntro = heroSeenThisSession();

	const finish = () => {
		if (completed) return;
		completed = true;
		markHeroSeen();
		emitHeroComplete();
	};

	if (skipIntro) {
		heroIntroSkipped = true;
		finish();
		return;
	}

	const lineEls = gsap.utils.toArray<HTMLElement>('[data-hero-line]', title);
	if (!lineEls.length) {
		finish();
		return;
	}

	const splits = lineEls.map((el) =>
		SplitText.create(el, {
			type: 'lines',
			mask: 'lines',
			linesClass: 'hero-line',
		}),
	);

	const lines = splits.flatMap((s) => s.lines as HTMLElement[]);
	const word = title.querySelector<HTMLElement>('[data-hero-word]');

	lineTween = gsap.from(lines, {
		yPercent: 100,
		duration: 0.9,
		stagger: 0.08,
		ease: 'power4.out',
		onComplete: finish,
	});

	if (word) {
		gsap.from(word, {
			yPercent: 100,
			duration: 0.9,
			delay: 0.08,
			ease: 'power4.out',
		});
	}

	return () => {
		lineTween?.kill();
		splits.forEach((s) => s.revert());
	};
}
