import type { CollectionEntry } from 'astro:content';

export function readingTimeMinutes(body: string): number {
	const words = body.trim().split(/\s+/).filter(Boolean).length;
	return Math.max(1, Math.round(words / 200));
}

export function extractToc(body: string): Array<{ id: string; label: string }> {
	const items: Array<{ id: string; label: string }> = [];
	for (const match of body.matchAll(/^##\s+(.+)$/gm)) {
		const label = match[1].trim();
		items.push({ id: slugify(label), label });
	}
	return items;
}

export function slugify(input: string): string {
	return input
		.toLowerCase()
		.replace(/[^\w\s-]/g, '')
		.trim()
		.replace(/\s+/g, '-');
}

export function relatedPosts(
	current: CollectionEntry<'blog'>,
	all: CollectionEntry<'blog'>[],
	limit = 3,
): CollectionEntry<'blog'>[] {
	const tags = new Set(current.data.tags);
	return all
		.filter((post) => post.id !== current.id)
		.map((post) => ({
			post,
			score: post.data.tags.reduce((n, tag) => n + (tags.has(tag) ? 1 : 0), 0),
		}))
		.filter((entry) => entry.score > 0)
		.sort((a, b) => b.score - a.score || b.post.data.date.valueOf() - a.post.data.date.valueOf())
		.slice(0, limit)
		.map((entry) => entry.post);
}

export function allTags(posts: CollectionEntry<'blog'>[]): string[] {
	const set = new Set<string>();
	posts.forEach((post) => post.data.tags.forEach((tag) => set.add(tag)));
	return [...set].sort((a, b) => a.localeCompare(b));
}

export function formatBlogDate(date: Date): string {
	return new Intl.DateTimeFormat('en-IN', {
		day: 'numeric',
		month: 'short',
		year: 'numeric',
	}).format(date);
}

/** Last in-article internal link — used for the end-of-post CTA (Phase 11c). */
export function extractPostCta(body: string): { label: string; href: string } | null {
	const matches = [...body.matchAll(/\[([^\]]+)\]\((\/[^)\s]+)\)/g)];
	const last = matches.at(-1);
	if (!last) return null;
	return { label: last[1].trim(), href: last[2] };
}
