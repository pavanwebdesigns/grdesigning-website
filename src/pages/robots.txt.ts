import type { APIRoute } from 'astro';
import { isStaging } from '../lib/site-env';
import { site } from '../data/site';

export const prerender = true;

export const GET: APIRoute = () => {
	const body = isStaging
		? ['User-agent: *', 'Disallow: /', ''].join('\n')
		: [
				'User-agent: *',
				'Allow: /',
				`Sitemap: ${new URL('sitemap-index.xml', site.url).href}`,
				'',
			].join('\n');

	return new Response(body, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
		},
	});
};
