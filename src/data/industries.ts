/**
 * Canonical industry list (Phase 9a). Single source for /industries/, nav, footer, work filter.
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
	oneLine: string;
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
		href: '/industries/education/',
		match: /education|preschool|ed-?tech|school/i,
	},
	{
		slug: 'healthcare',
		name: 'Healthcare',
		icon: 'healthcare',
		oneLine: 'Clinics and health services',
		match: /health/i,
	},
	{
		slug: 'restaurants',
		name: 'Restaurants',
		icon: 'restaurant',
		oneLine: 'POS, menus and kitchen ops',
		match: /restaurant/i,
	},
	{
		slug: 'realty',
		name: 'Real estate & construction',
		icon: 'realty',
		oneLine: 'Developers, builders and property',
		match: /real estate|construction|realty/i,
	},
	{
		slug: 'agencies',
		name: 'Marketing agencies',
		icon: 'agency',
		oneLine: 'Agencies and growth studios',
		match: /marketing|agency/i,
	},
	{
		slug: 'corporate',
		name: 'Corporate groups',
		icon: 'corporate',
		oneLine: 'Multi-brand and group sites',
		match: /corporate/i,
	},
	{
		slug: 'ngos',
		name: 'NGOs',
		icon: 'ngo',
		oneLine: 'Foundations and non-profits',
		match: /ngo/i,
	},
	{
		slug: 'training',
		name: 'IT training',
		icon: 'training',
		oneLine: 'Training institutes and courses',
		match: /it training|training/i,
	},
	{
		slug: 'trade',
		name: 'Import & export',
		icon: 'trade',
		oneLine: 'Trade and logistics businesses',
		match: /import|export/i,
	},
	{
		slug: 'fintech',
		name: 'Fintech',
		icon: 'fintech',
		oneLine: 'Finance tools and products',
		match: /tax|fintech|professional services/i,
	},
	{
		slug: 'tools',
		name: 'Online tools',
		icon: 'tools',
		oneLine: 'Utilities and productivity apps',
		match: /productivity|online tools/i,
	},
	{
		slug: 'games',
		name: 'Games & entertainment',
		icon: 'games',
		oneLine: 'Games, venues and entertainment',
		match: /entertainment|games/i,
	},
];
