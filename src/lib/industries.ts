import type { CollectionEntry } from 'astro:content';
import type { ImageMetadata } from 'astro';
import {
	industries,
	INDUSTRY_ALIASES,
	type Industry,
	type IndustryIcon,
} from '../data/industries';

export type { Industry, IndustryIcon };
export { industries, INDUSTRY_ALIASES };

export type IndustryChip = {
	id: string;
	label: string;
	icon: IndustryIcon;
};

/** Map legacy filter slugs (and pass-through current ones). */
export function resolveIndustrySlug(slug: string): string {
	if (!slug || slug === 'all') return slug;
	return INDUSTRY_ALIASES[slug] ?? slug;
}

export function getIndustryBySlug(slug: string): Industry | undefined {
	const resolved = resolveIndustrySlug(slug);
	return industries.find((item) => item.slug === resolved);
}

export function industryForWork(entry: CollectionEntry<'work'>): Industry | undefined {
	return industries.find((item) => item.match.test(entry.data.industry));
}

/** Canonical browse URL (education page or work filter). */
export function industryHref(industry: Industry): string {
	return industry.href ?? `/work/?industry=${industry.slug}`;
}

/**
 * Home / footer / industries-index links (feedback-dec15):
 * Education → dedicated page; Digital products → work filter; others → /industries/#slug.
 */
export function industryNavHref(industry: Industry): string {
	if (industry.slug === 'education') return '/industries/education/';
	if (industry.slug === 'products') return '/work/?industry=products';
	return `/industries/#${industry.slug}`;
}

/** Card / CTA URL when the group has no publishable work in this build. */
export function industryEmptyHref(industry: Industry): string {
	return `/start-a-project/?industry=${industry.slug}`;
}

export function countByIndustry(entries: CollectionEntry<'work'>[]): Map<string, number> {
	const counts = new Map<string, number>();
	for (const entry of entries) {
		/** Concepts never inflate “N projects” counts (Phase 20). */
		if (entry.data.type === 'concept') continue;
		const industry = industryForWork(entry);
		if (!industry) continue;
		counts.set(industry.slug, (counts.get(industry.slug) ?? 0) + 1);
	}
	return counts;
}

/** Industries that have ≥1 publishable project in the current build. */
export function industriesWithProjects(entries: CollectionEntry<'work'>[]): Industry[] {
	const counts = countByIndustry(entries);
	return industries.filter((item) => (counts.get(item.slug) ?? 0) > 0);
}

/** Home strip chips — same order as the canonical list, only those with work. */
export function industriesFromWork(entries: CollectionEntry<'work'>[]): IndustryChip[] {
	return industriesWithProjects(entries).map((item) => ({
		id: item.slug,
		label: item.name,
		icon: item.icon,
	}));
}

/** Up to 3 publishable projects for a group — client/product first, then concepts. */
export function workForIndustry(
	entries: CollectionEntry<'work'>[],
	industry: Industry,
): CollectionEntry<'work'>[] {
	const matched = entries.filter((entry) => industryForWork(entry)?.slug === industry.slug);
	const primary = matched.filter((entry) => entry.data.type !== 'concept');
	const concepts = matched.filter((entry) => entry.data.type === 'concept');
	return [...primary, ...concepts].slice(0, 3);
}

function assetLooksPlaceholder(image: ImageMetadata): boolean {
	const src = String(image.src ?? '');
	return /placeholder-work/i.test(src);
}

/** First real screenshot/cover for a project — never placeholder-work-*.png. */
export function workThumbnail(entry: CollectionEntry<'work'>): ImageMetadata | undefined {
	const shot = entry.data.showcase?.screenshot ?? entry.data.cover;
	if (!shot || assetLooksPlaceholder(shot)) return undefined;
	return shot;
}

export function workProjectHref(entry: CollectionEntry<'work'>): string | undefined {
	if (entry.data.tier === 'featured') return `/work/${entry.id}/`;
	if (entry.data.liveUrl) return entry.data.liveUrl;
	return undefined;
}
