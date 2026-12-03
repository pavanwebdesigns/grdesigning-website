#!/usr/bin/env node
/**
 * Fail production builds if public HTML still contains PLACEHOLDER or [CONFIRM.
 * Runs only when PUBLIC_SITE_ENV is production (or unset — production default).
 * Staging keeps confirm markers visible for review.
 */
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const siteEnv = process.env.PUBLIC_SITE_ENV || 'production';

if (siteEnv === 'staging') {
	console.log('check-placeholders: skipped (PUBLIC_SITE_ENV=staging)');
	process.exit(0);
}

/** Case-sensitive: avoid matching CSS `placeholder:` utilities. */
const needle = /PLACEHOLDER|\[CONFIRM/;

/** @param {string} dir */
async function walkHtml(dir) {
	/** @type {string[]} */
	const files = [];
	const entries = await readdir(dir, { withFileTypes: true });
	for (const entry of entries) {
		const full = path.join(dir, entry.name);
		if (entry.isDirectory()) {
			files.push(...(await walkHtml(full)));
		} else if (entry.isFile() && entry.name.endsWith('.html')) {
			files.push(full);
		}
	}
	return files;
}

const htmlFiles = await walkHtml(dist);
/** @type {Array<{ file: string, matches: string[] }>} */
const hits = [];

for (const file of htmlFiles) {
	const text = await readFile(file, 'utf8');
	const found = text.match(new RegExp(needle.source, 'g')) ?? [];
	if (found.length === 0) continue;
	const unique = [...new Set(found.map((m) => m.slice(0, 24)))];
	hits.push({ file: path.relative(root, file), matches: unique });
}

if (hits.length > 0) {
	console.error(
		'check-placeholders: production HTML still contains PLACEHOLDER or [CONFIRM — fix copy or keep it on staging only.\n',
	);
	for (const hit of hits) {
		console.error(`  ${hit.file}: ${hit.matches.join(', ')}`);
	}
	process.exit(1);
}

console.log(`check-placeholders: ok (${htmlFiles.length} HTML files)`);
