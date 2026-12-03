import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getListedBlog } from '../../lib/content';
import { site } from '../../data/site';

export async function GET(context: APIContext) {
	const posts = await getListedBlog();

	return rss({
		title: `${site.name} Blog`,
		description: 'Notes from GR Designing on design, websites, and product builds.',
		site: context.site ?? site.url,
		items: posts.map((post) => ({
			title: post.data.title,
			description: post.data.description,
			pubDate: post.data.date,
			link: `/blog/${post.id}/`,
		})),
	});
}
