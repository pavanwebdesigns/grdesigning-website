import type { CollectionEntry } from 'astro:content';

export type IndustryChip = {
	id: string;
	label: string;
	icon: 'education' | 'healthcare' | 'realty' | 'restaurant' | 'ngo' | 'agency' | 'corporate' | 'fintech' | 'tools' | 'games' | 'ai' | 'trade' | 'training';
};

/** Map raw work.industry strings → strip chips (deduped, stable order). */
const RULES: Array<{ test: RegExp; chip: IndustryChip }> = [
	{ test: /education|preschool|ed-?tech|school/i, chip: { id: 'education', label: 'Education', icon: 'education' } },
	{ test: /health/i, chip: { id: 'healthcare', label: 'Healthcare', icon: 'healthcare' } },
	{ test: /real estate|construction|realty/i, chip: { id: 'realty', label: 'Real estate & construction', icon: 'realty' } },
	{ test: /restaurant/i, chip: { id: 'restaurants', label: 'Restaurants', icon: 'restaurant' } },
	{ test: /ngo/i, chip: { id: 'ngos', label: 'NGOs', icon: 'ngo' } },
	{ test: /marketing|agency/i, chip: { id: 'agencies', label: 'Marketing agencies', icon: 'agency' } },
	{ test: /corporate/i, chip: { id: 'corporate', label: 'Corporate groups', icon: 'corporate' } },
	{ test: /tax|fintech|professional services/i, chip: { id: 'fintech', label: 'Fintech/tax', icon: 'fintech' } },
	{ test: /productivity|online tools/i, chip: { id: 'tools', label: 'Online tools', icon: 'tools' } },
	{ test: /entertainment|games/i, chip: { id: 'games', label: 'Games & entertainment', icon: 'games' } },
	{ test: /enterprise ai|ai services/i, chip: { id: 'ai', label: 'Enterprise AI', icon: 'ai' } },
	{ test: /import|export/i, chip: { id: 'trade', label: 'Import & export', icon: 'trade' } },
	{ test: /it training|training/i, chip: { id: 'training', label: 'IT training', icon: 'training' } },
];

export function industriesFromWork(entries: CollectionEntry<'work'>[]): IndustryChip[] {
	const seen = new Set<string>();
	const out: IndustryChip[] = [];

	for (const entry of entries) {
		const industry = entry.data.industry;
		const rule = RULES.find((r) => r.test.test(industry));
		if (!rule) continue;
		if (seen.has(rule.chip.id)) continue;
		seen.add(rule.chip.id);
		out.push(rule.chip);
	}

	return out;
}
