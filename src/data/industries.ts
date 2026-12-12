/**
 * Canonical industry groups (Phase 15.4).
 * Drives /industries/, nav, footer, home strip and the /work/ filter.
 */
export type IndustryIcon =
	| 'education'
	| 'healthcare'
	| 'restaurant'
	| 'realty'
	| 'agency'
	| 'corporate'
	| 'ngo'
	| 'training'
	| 'trade'
	| 'fintech'
	| 'tools'
	| 'games';

export type Industry = {
	slug: string;
	name: string;
	icon: IndustryIcon;
	/** ≤ 48 chars */
	oneLine: string;
	/** Sub-type chips on the industries card */
	tags: string[];
	/** Exactly 3 — what businesses in this group usually need (not client claims) */
	needs: string[];
	/** Dedicated page when set; otherwise `/work/?industry=<slug>`. */
	href?: string;
	match: RegExp;
};

export const industries: Industry[] = [
	{
		slug: 'education',
		name: 'Education',
		icon: 'education',
		oneLine: 'Preschools, schools and ed-tech',
		tags: ['Preschools', 'Schools', 'Ed-tech'],
		needs: [
			'Admissions enquiries that reach the office the same day',
			'Branch pages with maps, contacts and timings',
			'Fees, attendance and parent updates in one system',
		],
		href: '/industries/education/',
		match: /education|preschool|ed-?tech|school/i,
	},
	{
		slug: 'healthcare',
		name: 'Healthcare',
		icon: 'healthcare',
		oneLine: 'Clinics and healthcare services',
		tags: ['Clinics', 'Healthcare services'],
		needs: [
			'Services and doctors explained in plain words',
			'One-tap call, WhatsApp and directions',
			'Trust signals: credentials, photos, real reviews',
		],
		match: /health/i,
	},
	{
		slug: 'restaurants',
		name: 'Restaurants & food',
		icon: 'restaurant',
		oneLine: 'Restaurant POS and kitchen ops',
		tags: ['Restaurants', 'POS & kitchen ops'],
		needs: [
			'A menu that loads fast on any phone',
			'Orders and table flow your staff can run',
			'Location, timings and call buttons up front',
		],
		match: /restaurant|food/i,
	},
	{
		slug: 'realty',
		name: 'Real estate & construction',
		icon: 'realty',
		oneLine: 'Realty and construction websites',
		tags: ['Realty', 'Construction'],
		needs: [
			'Project pages with plans, gallery and location',
			'Enquiry forms that capture every lead',
			'Proof of delivered projects',
		],
		match: /real estate|construction|realty/i,
	},
	{
		slug: 'business',
		name: 'Business & corporate',
		icon: 'corporate',
		oneLine: 'Agencies, groups, institutes and trade',
		tags: ['Marketing agencies', 'Corporate groups', 'IT training', 'Import & export'],
		needs: [
			'Who you are and what you do in ten seconds',
			'Service pages written for how clients search',
			'Enquiries that land in the right inbox',
		],
		match: /marketing|agency|corporate|training|import|export|hr|recruit/i,
	},
	{
		slug: 'ngos',
		name: 'NGOs & foundations',
		icon: 'ngo',
		oneLine: 'NGO and foundation websites',
		tags: ['NGOs', 'Foundations'],
		needs: [
			'The cause and the impact, up front',
			'Clear ways to donate, volunteer or contact',
			'Events and updates that are easy to post',
		],
		match: /ngo|foundation/i,
	},
	{
		slug: 'products',
		name: 'Digital products',
		icon: 'tools',
		oneLine: 'Our own tools, apps and games',
		tags: ['Fintech', 'Online tools', 'Games'],
		needs: [
			'Simple screens people come back to',
			'Fast on a phone, no install needed',
			'Designed, built and run by our own team',
		],
		match: /tax|fintech|productivity|online tools|entertainment|games/i,
	},
];

/**
 * Old /work/?industry= slugs → new group slug (Phase 15.4).
 * Kept so bookmarks and internal links still filter correctly.
 */
export const INDUSTRY_ALIASES: Record<string, string> = {
	agencies: 'business',
	corporate: 'business',
	training: 'business',
	trade: 'business',
	fintech: 'products',
	tools: 'products',
	games: 'products',
};
