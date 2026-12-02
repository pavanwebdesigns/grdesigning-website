// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
	site: 'https://grdesigning.com',
	output: 'static',
	trailingSlash: 'always',
	prefetch: {
		prefetchAll: false,
		defaultStrategy: 'hover',
	},
	integrations: [sitemap()],
	vite: {
		plugins: [tailwindcss()],
	},
});
