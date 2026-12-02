import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

export type MotionConditions = {
	isDesktop: boolean;
	/** Always true under 1024px — ensures matchMedia callback runs on phones. */
	isMobile: boolean;
	isFinePointer: boolean;
	reduceMotion: boolean;
};
