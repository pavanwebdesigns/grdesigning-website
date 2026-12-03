#!/usr/bin/env node
/**
 * Fail production builds if public HTML still contains PLACEHOLDER or non-A#
 * [CONFIRM …] markers. Allowed: [CONFIRM A1] … [CONFIRM A99] (Phase 10 open answers).
 * Staging keeps all confirm markers visible for review.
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

/** Allowed open-answer markers from docs/CONTENT_FINAL.md */
const allowedConfirm = /\[CONFIRM A\d+\]/gi;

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
/** @type {Set<string>} */
const blockingA = new Set();

for (const file of htmlFiles) {
	const text = await readFile(file, 'utf8');
	const withoutAllowed = text.replace(allowedConfirm, '');
	const found = withoutAllowed.match(/PLACEHOLDER|\[CONFIRM[^\]]*\]/g) ?? [];
	if (found.length === 0) {
		const aMarks = text.match(allowedConfirm) ?? [];
		for (const m of aMarks) blockingA.add(m);
		continue;
	}
	const unique = [...new Set(found.map((m) => m.slice(0, 48)))];
	hits.push({ file: path.relative(root, file), matches: unique });
	const aMarks = text.match(allowedConfirm) ?? [];
	for (const m of aMarks) blockingA.add(m);
}

if (hits.length > 0) {
	console.error(
		'check-placeholders: production HTML still contains PLACEHOLDER or non-A# [CONFIRM — fix copy or keep it on staging only.\n',
	);
	for (const hit of hits) {
		console.error(`  ${hit.file}: ${hit.matches.join(', ')}`);
	}
	process.exit(1);
}

if (blockingA.size > 0) {
	console.log(
		`check-placeholders: ok with open answers still present: ${[...blockingA].sort().join(', ')}`,
	);
} else {
	console.log(`check-placeholders: ok (${htmlFiles.length} HTML files)`);
}
