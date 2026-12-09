#!/usr/bin/env node
/**
 * Phase 18 item 5 — verify dist/_astro raster images stay ≤ 600 kB and
 * never exceed their source file size. Prints top 5 largest images.
 */
import { readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const astroDir = path.join(root, 'dist', '_astro');
const assetsDir = path.join(root, 'src', 'assets');
const MAX_BYTES = 600 * 1024;
const RASTER_EXT = new Set(['.png', '.jpg', '.jpeg', '.webp', '.avif', '.gif']);

/** @param {string} dir */
async function walk(dir) {
	/** @type {Array<{ full: string, name: string, size: number }>} */
	const out = [];
	try {
		const entries = await readdir(dir, { withFileTypes: true });
		for (const entry of entries) {
			const full = path.join(dir, entry.name);
			if (entry.isDirectory()) out.push(...(await walk(full)));
			else if (entry.isFile() && RASTER_EXT.has(path.extname(entry.name).toLowerCase())) {
				const s = await stat(full);
				out.push({ full, name: entry.name, size: s.size });
			}
		}
	} catch {
		/* missing dir */
	}
	return out;
}

const emitted = await walk(astroDir);
const sources = await walk(assetsDir);

/** Max source size per basename stem (conservative check against inflation). */
/** @type {Map<string, number>} */
const maxSourceByStem = new Map();
for (const src of sources) {
	const stem = path.basename(src.name, path.extname(src.name));
	const prev = maxSourceByStem.get(stem) ?? 0;
	if (src.size > prev) maxSourceByStem.set(stem, src.size);
}

emitted.sort((a, b) => b.size - a.size);

const oversized = emitted.filter((f) => f.size > MAX_BYTES);
const inflated = [];
for (const f of emitted) {
	const stem = f.name.split('.')[0];
	const srcSize = maxSourceByStem.get(stem);
	// Allow tiny metadata overhead (2 kB) on verbatim copies
	if (srcSize && f.size > srcSize + 2048) {
		inflated.push({ name: f.name, size: f.size, srcSize });
	}
}

console.log('check-images: top 5 largest raster images in dist/_astro:');
for (const img of emitted.slice(0, 5)) {
	console.log(`  ${(img.size / 1024).toFixed(1).padStart(6)} kB  ${img.name}`);
}

if (oversized.length > 0) {
	console.error(`\ncheck-images: ${oversized.length} image(s) exceed 600 kB:`);
	for (const img of oversized) {
		console.error(`  ${(img.size / 1024).toFixed(1)} kB  dist/_astro/${img.name}`);
	}
}

if (inflated.length > 0) {
	console.error(`\ncheck-images: ${inflated.length} image(s) grew larger than their source:`);
	for (const img of inflated.slice(0, 10)) {
		console.error(
			`  ${(img.size / 1024).toFixed(1)} kB (source ${(img.srcSize / 1024).toFixed(1)} kB)  dist/_astro/${img.name}`,
		);
	}
}

if (oversized.length > 0 || inflated.length > 0) {
	process.exit(1);
}

console.log(`check-images: ok (${emitted.length} raster images, all ≤ 600 kB)`);
