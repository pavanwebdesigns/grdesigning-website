import { getCollection, type CollectionEntry } from 'astro:content';
import { includeDrafts, showDraftMarkers } from './drafts';

/** Placeholder blog scaffolding — hidden from public HTML when draft markers are off. */
function isPlaceholderBlog(entry: CollectionEntry<'blog'>): boolean {
	const blob = `${entry.data.title}\n${entry.data.description}\n${entry.body ?? ''}`;
	return /PLACEHOLDER/i.test(blob);
}

/** End of build day (UTC) — future-dated posts stay off lists until their date (Phase 12.1). */
function buildDayEnd(): Date {
	const now = new Date();
	return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 23, 59, 59, 999));
}

/** Listed posts: not draft and date ≤ build day (index, related, RSS, nav, sitemap). */
export function isListedBlog(entry: CollectionEntry<'blog'>): boolean {
	if (entry.data.draft) return false;
	return entry.data.date.valueOf() <= buildDayEnd().valueOf();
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

/** Related work for a service key: client/product first, then archive, then concepts (Phase 20). */
export function relatedWorkForService(
	entries: CollectionEntry<'work'>[],
	serviceKey: string,
): CollectionEntry<'work'>[] {
	const related = entries.filter((entry) => entry.data.services.includes(serviceKey as never));
	const primary = related
		.filter((entry) => entry.data.tier !== 'archive' && entry.data.type !== 'concept')
		.sort((a, b) => a.data.order - b.data.order);
	const archive = related
		.filter((entry) => entry.data.tier === 'archive')
		.sort((a, b) => a.data.order - b.data.order);
	const concepts = related
		.filter((entry) => entry.data.type === 'concept' && entry.data.tier !== 'archive')
		.sort((a, b) => a.data.order - b.data.order);
	return [...primary, ...archive, ...concepts];
}

/** Count line for Related work SectionHeader intro (Phase 14). */
export function relatedWorkCountLine(serviceKey: string, count: number): string {
	const nouns: Record<string, string> = {
		web: 'websites',
		apps: 'apps, portals and CRMs',
		'ui-ux': 'UI/UX projects',
		branding: 'brand projects',
	};
	const noun = nouns[serviceKey] ?? 'projects';
	return `${count} ${noun} we've designed and built`;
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

/** Nav/footer: show Blog when ≥ 2 listed posts exist (Phase 11c / 12.1). */
export async function hasBlog(): Promise<boolean> {
	const listed = await getListedBlog();
	return listed.length >= 2;
}

/**
 * Posts that appear in index / related / RSS / nav counts.
 * `draft: false` AND `date <= build day` (Phase 12.1).
 */
export async function getListedBlog(): Promise<CollectionEntry<'blog'>[]> {
	const entries = await getCollection('blog', (entry) => {
		if (!showDraftMarkers && isPlaceholderBlog(entry)) return false;
		return isListedBlog(entry);
	});
	return entries.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

/**
 * Static paths: listed posts always; drafts only when includeDrafts (staging direct URL).
 * Future-dated non-drafts are not listed but still get a page once listed would include them —
 * until then they are excluded from production builds.
 */
export async function getPublishableBlog(): Promise<CollectionEntry<'blog'>[]> {
	const entries = await getCollection('blog', (entry) => {
		if (!showDraftMarkers && isPlaceholderBlog(entry)) return false;
		if (isListedBlog(entry)) return true;
		if (entry.data.draft && includeDrafts) return true;
		return false;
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

	const eligible = all.filter((e) => e.data.type !== 'concept');

	if (!includeDrafts) {
		const confirmed = eligible.filter((e) => e.data.permissionConfirmed);
		const unique = [...new Set(confirmed.map((e) => e.data.client).filter((c) => c !== INTERNAL))];
		return unique.map((name) => ({ name, draft: false }));
	} else {
		const unique = [...new Set(eligible.map((e) => e.data.client).filter((c) => c !== INTERNAL))];
		return unique.map((name) => ({ name, draft: true }));
	}
}
