// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { unified } from '@astrojs/markdown-remark';
import rehypeSlug from 'rehype-slug';
import tailwindcss from '@tailwindcss/vite';

const isStaging = process.env.PUBLIC_SITE_ENV === 'staging';

// https://astro.build/config
export default defineConfig({
	site: 'https://grdesigning.com',
	output: 'static',
	trailingSlash: 'always',
	prefetch: {
		prefetchAll: false,
		defaultStrategy: 'hover',
	},
	markdown: {
		processor: unified({
			rehypePlugins: [rehypeSlug],
		}),
	},
	// Staging: do not emit / link a sitemap (Phase 4).
	integrations: isStaging ? [mdx()] : [mdx(), sitemap()],
	vite: {
		plugins: [tailwindcss()],
		// Phase 14c.1 — Safari < 18 needs -webkit-backdrop-filter; Lightning CSS
		// only emits it when cssTarget includes those Safari versions (hand-writing
		// both props collapses to -webkit-only and Chrome gets no blur).
		build: {
			cssTarget: ['chrome111', 'edge111', 'firefox114', 'safari15', 'ios15'],
		},
	},
});
