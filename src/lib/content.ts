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

/** Nav/footer: show Blog only when ≥ 4 published (non-draft) posts exist. */
export async function hasBlog(): Promise<boolean> {
	const published = await getCollection('blog', ({ data }) => !data.draft);
	return published.length >= 4;
}

export async function getPublishableBlog(): Promise<CollectionEntry<'blog'>[]> {
	const entries = await getCollection('blog', ({ data }) => {
		if (!data.draft) return true;
		return includeDrafts;
	});
	return entries.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export function isDraftBlog(entry: CollectionEntry<'blog'>): boolean {
	return entry.data.draft;
}
