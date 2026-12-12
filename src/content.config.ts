import { defineCollection, reference, z } from 'astro:content';
import { glob } from 'astro/loaders';

const serviceEnum = z.enum(['ui-ux', 'web', 'apps', 'branding']);

const showcaseCard = z.object({
	title: z.string(),
	body: z.string(),
	icon: z.string(),
	visual: z.enum(['stat', 'bars', 'toggle', 'chips', 'progress', 'code', 'toast']).optional(),
	value: z.string().optional(),
	items: z.array(z.string()).optional(),
	position: z.enum(['tl', 'tr', 'l', 'r', 'bl', 'br']),
	hotspot: z
		.object({
			x: z.number(),
			y: z.number(),
		})
		.optional(),
});

const work = defineCollection({
	loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/work' }),
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			client: z.string(),
			/** Optional when year is unconfirmed — omit rather than invent (Phase 21). */
			year: z.number().int().optional(),
			industry: z.string(),
			services: z.array(serviceEnum).min(1),
			summary: z.string(),
			cover: image(),
			/** Generative cover wash colour until a real screenshot exists (§7.2). */
			coverColor: z.string().optional(),
			/** Override generative cover initials; default = first letters of the first two title words. */
			initials: z.string().min(1).max(3).optional(),
			gallery: z.array(image()).default([]),
			/** Required for featured tier; optional for archive (no case-study page). */
			challenge: z.string().optional(),
			approach: z.string().optional(),
			/** Prose outcome; keep any `[CONFIRM …]` notes intact for staging. */
			outcome: z.string().optional(),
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
			/** client = client work; product = our product; concept = product concept (not client work). */
			type: z.enum(['client', 'product', 'concept']),
			role: z.string(),
			stack: z.array(z.string()).default([]),
			status: z.enum(['live', 'pilot', 'in-development', 'concept', 'delivered', 'private']),
			/** Override status pill text (e.g. Little Daffodils → "Launching soon"). */
			statusPill: z.string().min(1).optional(),
			/** One-line credit under the title (concepts). */
			credit: z.string().optional(),
			/** Short “What’s inside” bullets for concept case pages (from screenshots only). */
			whatsInside: z.array(z.string()).min(3).max(5).optional(),
			/** featured = case study; archive = /work/ "More client work" only. */
			tier: z.enum(['featured', 'archive']).default('featured'),
			/** theme → label as "Theme customisation + development", never "custom design". */
			build: z.enum(['custom', 'theme']).default('custom'),
			/** Exploded UI showcase (§7.3 / D15). */
			showcase: z
				.object({
					frame: z.enum(['browser', 'laptop', 'phone']),
					screenshot: image().optional(),
					url: z.string().optional(),
					cards: z.array(showcaseCard).min(1),
				})
				.optional(),
		})
			.superRefine((data, ctx) => {
				if (data.tier !== 'featured') return;
				if (data.type === 'concept') return;
				if (!data.challenge?.trim()) {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						message: 'challenge is required when tier is featured',
						path: ['challenge'],
					});
				}
				if (!data.approach?.trim()) {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						message: 'approach is required when tier is featured',
						path: ['approach'],
					});
				}
			}),
});

const services = defineCollection({
	loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/services' }),
	schema: z.object({
		title: z.string(),
		intro: z.string(),
		includes: z.array(z.string()).min(1),
		order: z.number(),
		key: serviceEnum,
		seoTitle: z.string().optional(),
		seoDescription: z.string().optional(),
		icon: z.string(),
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

/** Blog posts. `hasBlog` requires ≥ 2 non-draft entries (Phase 11c). */
const blog = defineCollection({
	loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' }),
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			description: z.string(),
			date: z.coerce.date(),
			updated: z.coerce.date().optional(),
			tags: z.array(z.string()).default([]),
			cover: image().optional(),
			author: z.enum(['Kiraann', 'Pavan']),
			draft: z.boolean().default(true),
		}),
});

export const collections = { work, services, testimonials, blog };
