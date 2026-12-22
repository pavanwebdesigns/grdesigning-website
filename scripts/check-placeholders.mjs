#!/usr/bin/env node
/**
 * Fail production builds if dist still contains PLACEHOLDER or [CONFIRM …]
 * (A# included — Phase 15.2). Staging skips this check.
 *
 * Phase 17 — also fail when production mail From (A11) is unset. Do not invent
 * the address; set ENQUIRY_FROM (or confirm A11) before a green production job.
 *
 * Markers are case-sensitive: `PLACEHOLDER` and `[CONFIRM`. In .html files the
 * values of `placeholder="…"` attributes (form input hints) are blanked before
 * scanning; text, alt, title, aria-label, meta, JSON-LD and non-HTML files are
 * scanned as-is. The self-test below runs first on every invocation.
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

const SCAN_EXT = new Set(['.html', '.xml', '.txt', '.json', '.webmanifest']);
const MARKER_RE = /PLACEHOLDER|\[CONFIRM[^\]]*\]?/g;
const INPUT_HINT_RE = /(\splaceholder\s*=\s*)("[^"]*"|'[^']*')/gi;

/**
 * @param {string} text
 * @param {string} ext
 * @returns {Array<{ index: number, match: string, text: string }>}
 */
function findMarkers(text, ext) {
	const scanned = ext === '.html' ? text.replace(INPUT_HINT_RE, '$1""') : text;
	return [...scanned.matchAll(MARKER_RE)].map((m) => ({
		index: m.index ?? 0,
		match: m[0],
		text: scanned,
	}));
}

const selfTest = [
	{ html: '<input placeholder="+91">', expectHit: false },
	{ html: '<p>Lowercase placeholder in prose is fine.</p>', expectHit: false },
	{ html: '<p>PLACEHOLDER</p>', expectHit: true },
	{ html: '<img alt="[CONFIRM name]">', expectHit: true },
];
for (const { html, expectHit } of selfTest) {
	if (findMarkers(html, '.html').length > 0 !== expectHit) {
		console.error(`check-placeholders: self-test failed for ${html}`);
		process.exit(1);
	}
}

/** @param {string} dir */
async function walk(dir) {
	/** @type {string[]} */
	const files = [];
	const entries = await readdir(dir, { withFileTypes: true });
	for (const entry of entries) {
		const full = path.join(dir, entry.name);
		if (entry.isDirectory()) {
			files.push(...(await walk(full)));
		} else if (entry.isFile() && SCAN_EXT.has(path.extname(entry.name))) {
			files.push(full);
		}
	}
	return files;
}

const files = await walk(dist);
/** @type {Array<{ file: string, context: string }>} */
const hits = [];

for (const file of files) {
	const raw = await readFile(file, 'utf8');
	for (const { index, match, text } of findMarkers(raw, path.extname(file))) {
		const start = Math.max(0, index - 20);
		const end = Math.min(text.length, index + match.length + 40);
		hits.push({
			file: path.relative(root, file),
			context: text.slice(start, end).replace(/\s+/g, ' '),
		});
	}
}

if (hits.length > 0) {
	console.error(
		'check-placeholders: production dist still contains PLACEHOLDER or [CONFIRM …] — fail.\n',
	);
	for (const hit of hits) {
		console.error(`  ${hit.file}: …${hit.context}…`);
	}
	process.exit(1);
}

/** A11 — production From mailbox; never invent (CONTENT_FINAL open answer). */
const enquiryFrom = (process.env.ENQUIRY_FROM || '').trim();
if (!enquiryFrom || /CONFIRM/i.test(enquiryFrom)) {
	console.error(
		'check-placeholders: [CONFIRM A11] production mail From is not set.\n' +
			'  Set ENQUIRY_FROM to the confirmed mailbox (or drop a config file outside public_html).\n' +
			'  Do not invent an address — confirm with Kiraann first.',
	);
	process.exit(1);
}

console.log(`check-placeholders: ok (${files.length} files; ENQUIRY_FROM set)`);
