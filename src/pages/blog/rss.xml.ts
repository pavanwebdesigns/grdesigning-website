import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPublishableBlog } from '../../lib/content';
import { site } from '../../data/site';

export async function GET(context: APIContext) {
	const posts = await getPublishableBlog();
	const published = posts.filter((post) => !post.data.draft);

	return rss({
		title: `${site.name} Blog`,
		description: 'Notes from GR Designing on design, websites, and product builds.',
		site: context.site ?? site.url,
		items: published.map((post) => ({
			title: post.data.title,
			description: post.data.description,
			pubDate: post.data.date,
			link: `/blog/${post.id}/`,
		})),
	});
}
