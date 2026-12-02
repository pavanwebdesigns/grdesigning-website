// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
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
	// Staging: do not emit / link a sitemap (Phase 4).
	integrations: isStaging ? [] : [sitemap()],
	vite: {
		plugins: [tailwindcss()],
	},
});
