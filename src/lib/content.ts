import { getCollection, type CollectionEntry } from 'astro:content';
import { includeDrafts, showDraftMarkers } from './drafts';

/** Placeholder blog scaffolding — hidden from public HTML when draft markers are off. */
function isPlaceholderBlog(entry: CollectionEntry<'blog'>): boolean {
	const blob = `${entry.data.title}\n${entry.data.description}\n${entry.body ?? ''}`;
	return /PLACEHOLDER/i.test(blob);
}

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

/** Nav/footer: show Blog when ≥ 2 published (non-draft) posts exist (Phase 11c). */
export async function hasBlog(): Promise<boolean> {
	const published = await getCollection('blog', ({ data }) => !data.draft);
	return published.length >= 2;
}

export async function getPublishableBlog(): Promise<CollectionEntry<'blog'>[]> {
	const entries = await getCollection('blog', (entry) => {
		if (!showDraftMarkers && isPlaceholderBlog(entry)) return false;
		if (!entry.data.draft) return true;
		return includeDrafts;
	});
	return entries.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export function isDraftBlog(entry: CollectionEntry<'blog'>): boolean {
	return entry.data.draft;
}

/**
 * Returns unique client wordmarks (text names) for the marquee strip.
 * Production: only entries with permissionConfirmed:true, excluding "GR Designing" (internal projects).
 * Staging: all client names with draft flag.
 * Returns fewer than 6 → caller hides the strip.
 */
export async function getClientWordmarks(): Promise<{ name: string; draft: boolean }[]> {
	const all = await getCollection('work');
	// Exclude self-initiated / internal projects
	const INTERNAL = 'GR Designing';

	if (!includeDrafts) {
		const confirmed = all.filter((e) => e.data.permissionConfirmed);
		const unique = [...new Set(confirmed.map((e) => e.data.client).filter((c) => c !== INTERNAL))];
		return unique.map((name) => ({ name, draft: false }));
	} else {
		const unique = [...new Set(all.map((e) => e.data.client).filter((c) => c !== INTERNAL))];
		return unique.map((name) => ({ name, draft: true }));
	}
}
