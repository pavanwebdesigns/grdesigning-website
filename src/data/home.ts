import { includeDrafts } from '../lib/drafts';
import { site } from './site';
import { foundingYearClean } from './site';

export const home = {
	hero: {
		/** Screen-reader H1 + SEO sentence (Phase 11b). */
		headline: 'We design and build websites, apps, portals, CRMs and brands people enjoy using.',
		line1: 'We design & build',
		/** Outlined slide-up rotator (Phase 11b). */
		rotateWords: ['websites', 'apps', 'portals', 'CRMs', 'brands'] as const,
		/** Static line-2 under prefers-reduced-motion. */
		reducedMotionWord: 'digital products',
		line3Before: 'people',
		/** Word that receives the hand-drawn underline (M13) */
		markWord: 'enjoy',
		line3After: 'using.',
		subline:
			'UI/UX, websites, apps, portals, CRMs and brand identity — designed and built by one team in Hyderabad.',
		primaryCta: { label: 'Start a project', href: '/start-a-project/' },
		secondaryCta: { label: 'See our work', href: '/work/' },
		badge: {
			chip: 'New',
			label: 'School ERP for preschools — see how it works →',
			href: '/work/schooldesk-erp/',
		},
		metaRow: 'Hyderabad · Design + Build · Websites, apps, portals, CRMs',
	},
	/**
	 * Verified stats only render in production.
	 * Projects delivered (A3) and Clients (A4) are omitted until Pavan/Kiran confirm numbers.
	 * Industries count is computed dynamically in StatCounter.astro from work entries.
	 */
	stats: [
		{ label: 'Years designing', value: 12, suffix: '+', verified: true },
	],
	/**
	 * Client wordmarks are sourced from work entries in LogoMarquee.astro.
	 * See src/lib/content.ts → getClientWordmarks().
	 * This static array is intentionally empty.
	 */
	clientLogos: [] as Array<{ name: string; src: null; verified: boolean }>,
	process: [
		{
			key: 'discover',
			title: 'Discover',
			body: 'We start with a call and your goals: who the site or app is for, what it must do, and what success looks like.',
		},
		{
			key: 'define',
			title: 'Define',
			body: 'You get a written scope, timeline and quote before any design starts — so the brief is clear for everyone.',
		},
		{
			key: 'design',
			title: 'Design',
			body: 'Wireframes, then full designs you can click through. You review each round; we refine until it feels right.',
		},
		{
			key: 'build',
			title: 'Build',
			body: 'The same team builds it: fast, accessible, and easy for you to update after launch without a specialist.',
		},
		{
			key: 'launch',
			title: 'Launch & Grow',
			body: 'We launch, hand over everything you own, and stay on for fixes and improvements as the product grows.',
		},
	],
	aboutTeaser: {
		yearsLine: '12+ years designing',
		story:
			'GR Designing has designed brands, print and websites for Hyderabad businesses since 2014. Today design and engineering sit in one team — so the people who design your product also build it.',
		cta: { label: 'About the studio', href: '/about/' },
	},
	finalCta: {
		headline: 'Have a project in mind?',
		markWord: 'project',
		button: { label: 'Start a project', href: '/start-a-project/' },
		whatsappLabel: 'Or chat on WhatsApp',
	},
} as const;

export function getVerifiedStats() {
	const verified = home.stats.filter((s) => s.verified).slice(0, 4);
	if (verified.length > 0) return { items: verified, draft: false as const };
	if (includeDrafts) return { items: home.stats.slice(0, 4), draft: true as const };
	return { items: [] as typeof home.stats, draft: false as const };
}

export function getClientLogos() {
	// Client wordmarks are now computed from work entries in LogoMarquee.astro.
	// This function is kept for backward compatibility but always returns empty.
	return { items: [] as typeof home.clientLogos, draft: false as const };
}

export function getHeroMeta() {
	const items: { label: string; value: string }[] = [];

	const cleanYear = foundingYearClean();
	if (cleanYear) {
		items.push({ label: 'Since', value: cleanYear });
	}
	items.push({ label: 'City', value: 'Hyderabad' });

	// Projects delivered (A3) — omit until confirmed
	// When A3 is answered, add: items.push({ label: 'Projects', value: `${count}+` });

	return items;
}
