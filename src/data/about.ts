export const aboutPage = {
	hero: {
		title: 'A design & development studio in Hyderabad.',
		/** Phase 15 — 2 lines at ≥1024px */
		line1: 'A design & development studio',
		line2: 'in Hyderabad.',
		intro:
			'We design and build websites, apps, portals and CRMs — and the brands behind them — from our studio in Begumpet, Hyderabad.',
	},
	/**
	 * Three short paragraphs for the "Our story" prose block.
	 */
	story: [
		'GR Designing began in 2014 as a branding and design studio in Begumpet \u2014 logos, brochures, advertising and websites for Hyderabad businesses.',
		'As clients\u2019 needs moved online, so did the work. In 2026 Kiraann and Pavan brought design and engineering into one team, so the studio now takes a product from first sketch to launch: websites, school ERPs, client portals and CRMs.',
		'We\u2019re still small on purpose. You talk to the people who design and build your product \u2014 no hand-offs, no lost intent.',
	],
	/** Vertical timeline (Phase 15) — year + title + one line. */
	milestones: [
		{
			year: '2014',
			title: 'Studio begins',
			detail: 'Branding, print and websites for local businesses.',
		},
		{
			year: '2014–2025',
			title: 'Brands & websites',
			detail: 'Logos, campaigns and sites across education, healthcare, real estate and more.',
		},
		{
			year: '2026',
			title: 'Design + build in one team',
			detail: 'Kiraann and Pavan join forces; apps, portals and CRMs join the services.',
		},
		{
			year: '2026',
			title: 'SchoolDesk',
			detail: 'Our own school ERP, piloting with a Hyderabad preschool.',
		},
	],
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
			/** Title wording: confirm with Kiraann [CONFIRM A5]. */
			role: 'Founder · Design lead [CONFIRM A5]',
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
			bio: 'TODO(Pavan): short line for Priyanka.',
			initials: 'P',
		},
	],
	/** Trust list — DRAFT until Kiraann confirms each item [CONFIRM A6]. */
	alwaysGet: {
		title: 'What you always get',
		items: [
			{ label: 'Clear written quote', icon: 'quote' as const },
			{ label: 'Weekly progress updates', icon: 'updates' as const },
			{ label: 'You own your domain and content', icon: 'ownership' as const },
			{ label: 'Handover notes', icon: 'handover' as const },
			{ label: 'Post-launch support period', icon: 'support' as const },
		],
		confirmNote: '[CONFIRM A6 — Kiraann to confirm all 5 items before publishing]',
	},
} as const;

export function getAboutMilestones() {
	return { items: aboutPage.milestones, draft: false as const };
}
