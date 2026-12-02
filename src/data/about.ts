import { includeDrafts } from '../lib/drafts';

export const aboutPage = {
	hero: {
		title: 'A design & development studio in Hyderabad.',
		intro:
			'PLACEHOLDER — We design and build digital products people enjoy using — UI/UX, websites, apps, portals, CRMs and brand identity, by one team.',
	},
	milestones: [
		{
			label: 'PLACEHOLDER — Studio begins',
			detail: 'PLACEHOLDER — Founding story arrives with Kiran.',
		},
		{
			label: 'PLACEHOLDER — First product work',
			detail: 'PLACEHOLDER — Early product and web projects.',
		},
		{
			label: 'PLACEHOLDER — Design + build together',
			detail: 'PLACEHOLDER — One team owns craft from concept to code.',
		},
		{
			label: 'PLACEHOLDER — Today',
			detail: 'PLACEHOLDER — Still shipping from Begumpet, Hyderabad.',
		},
	],
	principles: [
		{
			title: 'Clarity over decoration',
			body: 'PLACEHOLDER — Make the useful thing obvious before making it ornate.',
		},
		{
			title: 'Design and code in one team',
			body: 'PLACEHOLDER — The people who design it help build it, so intent survives shipping.',
		},
		{
			title: 'Honest timelines',
			body: 'PLACEHOLDER — Say what we can deliver, when, and what would change that.',
		},
		{
			title: 'Built to last',
			body: 'PLACEHOLDER — Prefer systems and code a future teammate can maintain.',
		},
	],
	team: [
		{
			name: 'Kiran',
			role: 'PLACEHOLDER — Founder / Design lead',
			initials: 'K',
			clay: 'brand' as const,
		},
		{
			name: 'Pavan',
			role: 'PLACEHOLDER — Design & engineering',
			initials: 'P',
			clay: 'code' as const,
			note: 'Pavan has run his own web studio, WebArrow Design Solutions, since 2022. [CONFIRM start year with Pavan — Gmail shows the profile existed by Dec 2022; it may be older]',
		},
	],
	photoSlot: {
		label: 'PLACEHOLDER — Team photo',
		note: 'Real studio / team photo lands here (D12 exception).',
	},
	/** Trust list — DRAFT until Kiran confirms each item. */
	alwaysGet: {
		title: 'What you always get',
		items: [
			'Clear written quote',
			'Weekly progress updates',
			'You own your domain and content',
			'Handover notes',
			'Post-launch support period',
		],
		confirmNote:
			'[CONFIRM each with Kiran — only list what you will really do]',
	},
} as const;

export function getAboutMilestones() {
	if (includeDrafts) return { items: aboutPage.milestones, draft: true as const };
	return { items: [] as typeof aboutPage.milestones, draft: false as const };
}
