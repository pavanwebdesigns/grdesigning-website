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

export const workTypeLabels: Record<'client' | 'product', string> = {
	client: 'Client',
	product: 'Product',
};

export const workStatusLabels: Record<'live' | 'pilot' | 'in-development', string> = {
	live: 'Live',
	pilot: 'Pilot',
	'in-development': 'In development',
};

export const serviceGroupLabel: Record<string, 'DESIGN' | 'BUILD'> = {
	'ui-ux': 'DESIGN',
	web: 'BUILD',
	apps: 'BUILD',
	branding: 'DESIGN',
};

export function serviceJsonLd(input: { name: string; description: string; path: string }) {
	return {
		'@context': 'https://schema.org',
		'@type': 'Service',
		name: input.name,
		description: input.description,
		provider: {
			'@type': 'Organization',
			name: site.name,
			url: site.url,
		},
		areaServed: {
			'@type': 'City',
			name: 'Hyderabad',
			containedInPlace: {
				'@type': 'Country',
				name: 'India',
			},
		},
		url: new URL(input.path, site.url).href,
	};
}

export function faqPageJsonLd(faqs: Array<{ question: string; answer: string }>) {
	return {
		'@context': 'https://schema.org',
		'@type': 'FAQPage',
		mainEntity: faqs.map((faq) => ({
			'@type': 'Question',
			name: faq.question,
			acceptedAnswer: {
				'@type': 'Answer',
				text: faq.answer,
			},
		})),
	};
}
