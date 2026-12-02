import { getCollection, type CollectionEntry } from 'astro:content';
import { includeDrafts } from './drafts';

export async function getPublishableWork(): Promise<CollectionEntry<'work'>[]> {
	const entries = await getCollection('work', ({ data }) => {
		if (data.permissionConfirmed) return true;
		return includeDrafts;
	});
	return entries.sort((a, b) => a.data.order - b.data.order);
}

export async function getFeaturedWork(): Promise<CollectionEntry<'work'>[]> {
	const entries = await getPublishableWork();
	return entries.filter((entry) => entry.data.featured);
}

export async function getPublishableTestimonials(): Promise<CollectionEntry<'testimonials'>[]> {
	return getCollection('testimonials', ({ data }) => {
		if (data.verified) return true;
		return includeDrafts;
	});
}

export async function getServices(): Promise<CollectionEntry<'services'>[]> {
	const entries = await getCollection('services');
	return entries.sort((a, b) => a.data.order - b.data.order);
}

export function isDraftWork(entry: CollectionEntry<'work'>): boolean {
	return !entry.data.permissionConfirmed;
}

export function isDraftTestimonial(entry: CollectionEntry<'testimonials'>): boolean {
	return !entry.data.verified;
}
