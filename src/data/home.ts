import { includeDrafts } from '../lib/drafts';
import { site } from './site';

export const home = {
	hero: {
		headline: 'We design and build digital products people actually enjoy using.',
		/** Word that receives the hand-drawn underline (M13) */
		markWord: 'enjoy',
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
	/** Used by hero meta; verified stats only show when flagged true */
	stats: [
		{ label: 'Years designing', value: 12, suffix: '+', verified: false },
		{ label: 'Projects delivered', value: 0, suffix: '+', verified: false },
		{ label: 'Clients', value: 0, suffix: '+', verified: false },
		{ label: 'Industries', value: 0, suffix: '', verified: false },
	],
	/** Never invent client names — drafts show grey LOGO boxes only */
	clientLogos: [
		{ name: 'PLACEHOLDER', src: null, verified: false },
		{ name: 'PLACEHOLDER', src: null, verified: false },
		{ name: 'PLACEHOLDER', src: null, verified: false },
		{ name: 'PLACEHOLDER', src: null, verified: false },
		{ name: 'PLACEHOLDER', src: null, verified: false },
		{ name: 'PLACEHOLDER', src: null, verified: false },
	],
	process: [
		{
			key: 'discover',
			title: 'Discover',
			body: 'PLACEHOLDER — Listen, research, and map the problem space.',
		},
		{
			key: 'define',
			title: 'Define',
			body: 'PLACEHOLDER — Align on goals, audience, and success metrics.',
		},
		{
			key: 'design',
			title: 'Design',
			body: 'PLACEHOLDER — Explore, iterate, and refine the experience.',
		},
		{
			key: 'build',
			title: 'Build',
			body: 'PLACEHOLDER — Ship clean, accessible interfaces that perform.',
		},
		{
			key: 'launch',
			title: 'Launch & Grow',
			body: 'PLACEHOLDER — Measure, learn, and keep improving.',
		},
	],
	aboutTeaser: {
		story:
			'PLACEHOLDER — We are a small Hyderabad studio that designs products people enjoy using. Real team story arrives with Kiran.',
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
	const verified = home.clientLogos.filter((l) => l.verified);
	if (verified.length >= 6) return { items: verified, draft: false as const };
	if (includeDrafts) return { items: home.clientLogos, draft: true as const };
	return { items: [] as typeof home.clientLogos, draft: false as const };
}

export function getHeroMeta() {
	const items: { label: string; value: string }[] = [];
	if (site.foundingYear !== 'PLACEHOLDER') {
		items.push({ label: 'Since', value: String(site.foundingYear) });
	} else if (includeDrafts) {
		items.push({ label: 'Since', value: 'PLACEHOLDER' });
	}
	items.push({ label: 'City', value: 'Hyderabad' });

	const projectsStat = home.stats.find((s) => s.label.toLowerCase().includes('project'));
	if (projectsStat?.verified) {
		items.push({ label: 'Projects', value: `${projectsStat.value}${projectsStat.suffix}` });
	} else if (includeDrafts) {
		items.push({ label: 'Projects', value: 'PLACEHOLDER' });
	}

	return items;
}
