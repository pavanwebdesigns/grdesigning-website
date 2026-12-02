import { site } from '../data/site';

export type BreadcrumbItem = {
	name: string;
	path: string;
};

export function breadcrumbJsonLd(items: BreadcrumbItem[]) {
	return {
		'@context': 'https://schema.org',
		'@type': 'BreadcrumbList',
		itemListElement: items.map((item, i) => ({
			'@type': 'ListItem',
			position: i + 1,
			name: item.name,
			item: new URL(item.path, site.url).href,
		})),
	};
}

export function creativeWorkJsonLd(input: {
	name: string;
	description: string;
	year: number;
	industry: string;
	path: string;
}) {
	return {
		'@context': 'https://schema.org',
		'@type': 'CreativeWork',
		name: input.name,
		description: input.description,
		creator: {
			'@type': 'Organization',
			name: site.name,
			url: site.url,
		},
		dateCreated: String(input.year),
		about: input.industry,
		url: new URL(input.path, site.url).href,
	};
}

export const serviceLabels: Record<string, string> = {
	'ui-ux': 'UI/UX',
	web: 'Websites',
	apps: 'Apps & Portals',
	branding: 'Branding',
};
