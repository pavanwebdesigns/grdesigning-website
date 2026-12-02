import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

export type MotionConditions = {
	isDesktop: boolean;
	isFinePointer: boolean;
	reduceMotion: boolean;
};
