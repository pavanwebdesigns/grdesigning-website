#!/usr/bin/env node
/**
 * Fail production builds if dist still contains PLACEHOLDER or [CONFIRM …]
 * (A# included — Phase 15.2). Staging skips this check.
 *
 * Phase 17 — also fail when production mail From (A11) is unset. Do not invent
 * the address; set ENQUIRY_FROM (or confirm A11) before a green production job.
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
	const text = await readFile(file, 'utf8');
	const re = /PLACEHOLDER|\[CONFIRM[^\]]*\]/gi;
	let match;
	while ((match = re.exec(text)) !== null) {
		const start = Math.max(0, match.index - 20);
		const end = Math.min(text.length, match.index + match[0].length + 40);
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
