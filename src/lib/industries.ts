import type { CollectionEntry } from 'astro:content';
import { industries, type Industry, type IndustryIcon } from '../data/industries';

export type { Industry, IndustryIcon };
export { industries };

export type IndustryChip = {
	id: string;
	label: string;
	icon: IndustryIcon;
};

export function industryForWork(entry: CollectionEntry<'work'>): Industry | undefined {
	return industries.find((item) => item.match.test(entry.data.industry));
}

export function industryHref(industry: Industry): string {
	return industry.href ?? `/work/?industry=${industry.slug}`;
}

export function countByIndustry(entries: CollectionEntry<'work'>[]): Map<string, number> {
	const counts = new Map<string, number>();
	for (const entry of entries) {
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
