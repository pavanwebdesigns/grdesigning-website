import { hasConfirmNote, stripConfirmNotes } from './confirm-text';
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
	year?: number;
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
		...(input.year != null ? { dateCreated: String(input.year) } : {}),
		about: input.industry,
		url: new URL(input.path, site.url).href,
	};
}

export const serviceLabels: Record<string, string> = {
	'ui-ux': 'UI/UX',
	web: 'Websites',
	apps: 'Apps & Portals',
	branding: 'Branding & Advertising',
};

export const workTypeLabels: Record<'client' | 'product' | 'concept', string> = {
	client: 'Client',
	product: 'Product',
	concept: 'Concept',
};

export const workStatusLabels: Record<
	'live' | 'pilot' | 'in-development' | 'concept' | 'delivered' | 'private',
	string
> = {
	live: 'Live',
	pilot: 'Pilot',
	'in-development': 'In development',
	concept: 'Client demo',
	delivered: 'Delivered',
	private: 'Private tool',
};

/** Status pill text — optional frontmatter `statusPill` wins. */
export function workStatusPill(
	status: keyof typeof workStatusLabels,
	override?: string,
): string {
	return override?.trim() || workStatusLabels[status];
}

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

export function localBusinessJsonLd() {
	/** Phase 15.2 — never emit [CONFIRM] in JSON-LD; omit unconfirmed hours (A2). */
	const hoursConfirmed = !hasConfirmNote(site.hours) && !site.hours.includes('PLACEHOLDER');

	return {
		'@context': 'https://schema.org',
		'@type': 'LocalBusiness',
		name: site.name,
		url: site.url,
		email: site.email,
		telephone: site.phone,
		address: {
			'@type': 'PostalAddress',
			streetAddress: `${site.address.line1}, ${site.address.line2}`,
			addressLocality: 'Hyderabad',
			addressRegion: 'Telangana',
			postalCode: '500016',
			addressCountry: 'IN',
		},
		geo: {
			'@type': 'GeoCoordinates',
			latitude: site.geo.latitude,
			longitude: site.geo.longitude,
		},
		...(hoursConfirmed ? { openingHours: stripConfirmNotes(site.hours) } : {}),
		areaServed: {
			'@type': 'City',
			name: 'Hyderabad',
		},
	};
}

export function articleJsonLd(input: {
	title: string;
	description: string;
	path: string;
	date: Date;
	updated?: Date;
	author: 'Kiraann' | 'Pavan';
}) {
	return {
		'@context': 'https://schema.org',
		'@type': 'BlogPosting',
		headline: input.title,
		description: input.description,
		datePublished: input.date.toISOString(),
		dateModified: (input.updated ?? input.date).toISOString(),
		author: {
			'@type': 'Person',
			name: input.author,
		},
		publisher: {
			'@type': 'Organization',
			name: site.name,
			url: site.url,
		},
		mainEntityOfPage: new URL(input.path, site.url).href,
		url: new URL(input.path, site.url).href,
	};
}
