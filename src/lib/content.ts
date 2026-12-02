import { getCollection, type CollectionEntry } from 'astro:content';

/**
 * Production builds must exclude work with permissionConfirmed: false
 * and testimonials with verified: false (spec §8).
 */
const isProd = import.meta.env.PROD;

export async function getPublishableWork(): Promise<CollectionEntry<'work'>[]> {
	const entries = await getCollection('work', ({ data }) => {
		if (isProd && !data.permissionConfirmed) return false;
		return true;
	});
	return entries.sort((a, b) => a.data.order - b.data.order);
}

export async function getFeaturedWork(): Promise<CollectionEntry<'work'>[]> {
	const entries = await getPublishableWork();
	return entries.filter((entry) => entry.data.featured);
}

/** Only verified testimonials ever render (spec §8). */
export async function getPublishableTestimonials(): Promise<CollectionEntry<'testimonials'>[]> {
	return getCollection('testimonials', ({ data }) => data.verified);
}

export async function getServices(): Promise<CollectionEntry<'services'>[]> {
	const entries = await getCollection('services');
	return entries.sort((a, b) => a.data.order - b.data.order);
}
