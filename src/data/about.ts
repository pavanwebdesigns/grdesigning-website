/**
 * About page copy — Our story timeline published from Kiraann (feedback-dec15-2).
 */

/** “Our story” intro — matches the timeline below. */
const story = [
	'GR Designing began in 2010 as a design studio in Begumpet, Hyderabad — logos, websites, branding and advertising for local businesses.',
	'Over the years design and development came under one roof, and the work grew into mobile apps, CRMs, web applications and portals.',
	'We\u2019re still small on purpose. You talk to the people who design and build your product \u2014 no hand-offs, no lost intent.',
] as const;

const milestones = [
	{
		year: '2010–2011',
		title: 'Design Studio',
		detail: 'Started as a design studio in Begumpet, Hyderabad.',
	},
	{
		year: '2012–2014',
		title: 'Logo & websites',
		detail: 'Logos and websites for local businesses.',
	},
	{
		year: '2014–2016',
		title: 'Branding & Advertising',
		detail: 'Brand identities, print and advertising campaigns.',
	},
	{
		year: '2016–2020',
		title: 'Design–Build team',
		detail: 'Design and development under one roof.',
	},
	{
		year: '2020–2022',
		title: 'Mobile Apps & CRMs',
		detail: 'Mobile apps and CRMs for growing teams.',
	},
	{
		year: '2022–2026',
		title: 'Applications & Portals',
		detail: 'Web applications, school ERPs, portals and client dashboards.',
	},
] as const;

export const aboutPage = {
	hero: {
		title: 'A design & development studio in Hyderabad.',
		/** Phase 15 — 2 lines at ≥1024px */
		line1: 'A design & development studio',
		line2: 'in Hyderabad.',
		intro:
			'We design and build websites, apps, portals and CRMs — and the brands behind them — from our studio in Begumpet, Hyderabad.',
	},
	story,
	milestones,
	principles: [
		{
			title: 'Clarity over decoration',
			body: 'Make the useful thing obvious before making it ornate.',
			icon: 'clarity' as const,
		},
		{
			title: 'Design and code in one team',
			body: 'The people who design it help build it, so intent survives shipping.',
			icon: 'team' as const,
		},
		{
			title: 'Honest timelines',
			body: 'Say what we can deliver, when, and what would change that.',
			icon: 'timeline' as const,
		},
		{
			title: 'Built to last',
			body: 'Prefer systems and code a future teammate can maintain.',
			icon: 'lasting' as const,
		},
	],
	team: [
		{
			name: 'Kiraann',
			slug: 'kiraann',
			/** CLIENT-CONFIRM A5 — title wording. */
			role: 'Founder · Design lead',
			bio: 'Leads brand and product design.',
			initials: 'K',
		},
		{
			name: 'Pavan',
			slug: 'pavan',
			role: 'Design & engineering',
			bio: 'UI/UX designer and full-stack developer — designs and builds websites and web apps.',
			initials: 'P',
		},
		{
			name: 'Bhanu',
			slug: 'bhanu',
			role: 'UI/UX Designer',
			bio: 'Designs interfaces and user flows.',
			initials: 'B',
		},
		{
			name: 'Priyanka',
			slug: 'priyanka',
			role: 'Content & Digital Marketing Strategist',
			/** No description line by design (Kiraann). */
			bio: '',
			initials: 'P',
		},
		{
			name: 'Hakshala',
			slug: 'hakshala',
			role: 'Business Analytics & Outreach',
			/** No description line — same as Priyanka. */
			bio: '',
			initials: 'H',
		},
	],
	/** Trust list — CLIENT-CONFIRM A6 before production. */
	alwaysGet: {
		title: 'What you always get',
		items: [
			{ label: 'Clear written quote', icon: 'quote' as const },
			{ label: 'Weekly progress updates', icon: 'updates' as const },
			{ label: 'You own your domain and content', icon: 'ownership' as const },
			{ label: 'Handover notes', icon: 'handover' as const },
			{ label: 'Post-launch support period', icon: 'support' as const },
		],
		confirmNote: '',
	},
} as const;

export function getAboutMilestones() {
	return {
		items: aboutPage.milestones,
		draft: false as boolean,
	};
}
