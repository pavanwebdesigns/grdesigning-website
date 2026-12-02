import type { ImageMetadata } from 'astro';

const modules = import.meta.glob<{ default: ImageMetadata }>(
	'../assets/work/*/*.{png,jpg,jpeg,webp}',
	{ eager: true },
);

export type WorkScreenshots = {
	desktopFold?: ImageMetadata;
	desktopFull?: ImageMetadata;
	mobileFold?: ImageMetadata;
	mobileFull?: ImageMetadata;
	hasAny: boolean;
};

/** Reads screenshots written by `node scripts/screenshots.mjs`. */
export function getWorkScreenshots(slug: string): WorkScreenshots {
	const result: WorkScreenshots = { hasAny: false };

	for (const [key, mod] of Object.entries(modules)) {
		const normalized = key.replace(/\\/g, '/');
		if (!normalized.includes(`/work/${slug}/`)) continue;
		const file = normalized.split('/').pop() ?? '';
		const img = mod.default;
		if (file === 'desktop-1440-fold.webp' || file === 'desktop-1440-fold.png') {
			result.desktopFold = img;
		} else if (file === 'desktop-1440-full.webp' || file === 'desktop-1440-full.png') {
			result.desktopFull = img;
		} else if (file === 'mobile-390-fold.webp' || file === 'mobile-390-fold.png') {
			result.mobileFold = img;
		} else if (file === 'mobile-390-full.webp' || file === 'mobile-390-full.png') {
			result.mobileFull = img;
		}
	}

	result.hasAny = Boolean(
		result.desktopFold || result.desktopFull || result.mobileFold || result.mobileFull,
	);
	return result;
}
