import { defineCollection, reference, z } from 'astro:content';
import { glob } from 'astro/loaders';

const serviceEnum = z.enum(['ui-ux', 'web', 'branding']);

const work = defineCollection({
	loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/work' }),
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			client: z.string(),
			year: z.number().int(),
			industry: z.string(),
			services: z.array(serviceEnum).min(1),
			summary: z.string(),
			cover: image(),
			gallery: z.array(image()).default([]),
			challenge: z.string(),
			approach: z.string(),
			results: z
				.array(
					z.object({
						label: z.string(),
						value: z.string(),
					}),
				)
				.optional(),
			testimonialRef: reference('testimonials').optional(),
			liveUrl: z.string().url().optional(),
			featured: z.boolean().default(false),
			order: z.number(),
			permissionConfirmed: z.boolean(),
		}),
});

/**
 * Services schema — fields inferred from page template (spec §4.4).
 * Full schema not listed in §8; see docs/OPEN_QUESTIONS.md.
 */
const services = defineCollection({
	loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/services' }),
	schema: z.object({
		title: z.string(),
		intro: z.string(),
		includes: z.array(z.string()).min(1),
		order: z.number(),
		faqs: z
			.array(
				z.object({
					question: z.string(),
					answer: z.string(),
				}),
			)
			.default([]),
	}),
});

const testimonials = defineCollection({
	loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/testimonials' }),
	schema: ({ image }) =>
		z.object({
			quote: z.string(),
			name: z.string(),
			role: z.string(),
			company: z.string(),
			photo: image().optional(),
			verified: z.boolean(),
		}),
});

export const collections = { work, services, testimonials };
