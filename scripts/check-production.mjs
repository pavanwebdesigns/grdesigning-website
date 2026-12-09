#!/usr/bin/env node
/**
 * Phase 17 item 2 — production dist checks (fail the job on any).
 */
import { readdir, readFile, access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const siteOrigin = 'https://grdesigning.com';

/** @type {string[]} */
const failures = [];
/** @type {string[]} */
const passes = [];

function fail(msg) {
	failures.push(msg);
}
function ok(msg) {
	passes.push(msg);
}

/** @param {string} dir */
async function walk(dir) {
	/** @type {string[]} */
	const files = [];
	try {
		const entries = await readdir(dir, { withFileTypes: true });
		for (const entry of entries) {
			const full = path.join(dir, entry.name);
			if (entry.isDirectory()) files.push(...(await walk(full)));
			else if (entry.isFile()) files.push(full);
		}
	} catch {
		/* missing dir */
	}
	return files;
}

// --- robots.txt ---
const robotsPath = path.join(dist, 'robots.txt');
try {
	const robots = await readFile(robotsPath, 'utf8');
	const allows = /(?:^|\n)Allow:\s*\//i.test(robots) && !/Disallow:\s*\/\s*$/m.test(robots.replace(/\nAllow:.*/gi, ''));
	const hasSitemap = robots.includes(`Sitemap: ${siteOrigin}/sitemap-index.xml`);
	const disallowAll = /^\s*Disallow:\s*\/\s*$/m.test(robots) && !/Allow:\s*\//i.test(robots);
	if (disallowAll) fail('robots.txt Disallow: / (staging-style)');
	else if (!allows) fail('robots.txt must Allow: /');
	else ok('robots.txt Allow: /');
	if (!hasSitemap) fail(`robots.txt missing Sitemap: ${siteOrigin}/sitemap-index.xml`);
	else ok('robots.txt sitemap uses https://grdesigning.com');
} catch {
	fail('robots.txt missing');
}

const allFiles = await walk(dist);
const htmlFiles = allFiles.filter((f) => f.endsWith('.html'));

// --- noindex (404 may keep noindex; everything else must not) ---
const noindexHits = [];
for (const file of htmlFiles) {
	const rel = path.relative(dist, file);
	if (rel === '404.html') continue;
	const text = await readFile(file, 'utf8');
	if (/name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(text) || /content=["'][^"']*noindex[^"']*["'][^>]*name=["']robots["']/i.test(text)) {
		noindexHits.push(rel);
	}
}
if (noindexHits.length) fail(`noindex meta in: ${noindexHits.join(', ')}`);
else ok('no noindex meta outside 404.html');

// --- canonical / OG host ---
const badHost = [];
for (const file of htmlFiles) {
	const text = await readFile(file, 'utf8');
	const urls = [
		...(text.match(/rel=["']canonical["'][^>]*href=["']([^"']+)["']/gi) ?? []),
		...(text.match(/property=["']og:url["'][^>]*content=["']([^"']+)["']/gi) ?? []),
		...(text.match(/content=["']([^"']+)["'][^>]*property=["']og:url["']/gi) ?? []),
	];
	for (const tag of urls) {
		const href = tag.match(/https?:\/\/[^"'\s>]+/i)?.[0];
		if (href && !href.startsWith(siteOrigin)) {
			badHost.push(`${path.relative(dist, file)} → ${href}`);
		}
	}
}
if (badHost.length) fail(`canonical/OG not on grdesigning.com: ${badHost.slice(0, 5).join('; ')}`);
else ok('canonical/OG URLs use https://grdesigning.com');

// --- no staging host string ---
const stagingHits = [];
for (const file of allFiles) {
	const text = await readFile(file, 'utf8');
	if (text.includes('gr.iampavan.com')) {
		stagingHits.push(path.relative(dist, file));
	}
}
if (stagingHits.length) fail(`gr.iampavan.com found in: ${stagingHits.join(', ')}`);
else ok('no gr.iampavan.com in dist/');

// --- no draft work pages ---
const draftSlugs = [];
const workDir = path.join(root, 'src/content/work');
try {
	const entries = await readdir(workDir);
	for (const name of entries) {
		if (!name.endsWith('.md')) continue;
		const body = await readFile(path.join(workDir, name), 'utf8');
		if (/^permissionConfirmed:\s*false\s*$/m.test(body)) {
			draftSlugs.push(name.replace(/\.md$/, ''));
		}
	}
} catch {
	fail('cannot read src/content/work');
}

const leaked = [];
for (const slug of draftSlugs) {
	try {
		await access(path.join(dist, 'work', slug, 'index.html'));
		leaked.push(slug);
	} catch {
		/* absent — good */
	}
}
if (leaked.length) fail(`draft work pages in dist/work/: ${leaked.join(', ')}`);
else ok(`no draft work pages (${draftSlugs.length} drafts excluded)`);

// --- .htaccess redirects + www → non-www (Phase 18) ---
const htaccessPath = path.join(dist, '.htaccess');
try {
	const ht = await readFile(htaccessPath, 'utf8');
	const hasWwwRule = /www\\\.grdesigning\\\.com/i.test(ht) && /https:\/\/%1%\{REQUEST_URI\}/i.test(ht);
	const oldPaths = ['services\\.html', 'contact\\.html', 'about\\.html', 'portfolio\\.html', 'index\\.html', 'index\\.php'];
	const missingRedirects = oldPaths.filter((p) => !ht.includes(p));
	if (!hasWwwRule) fail('.htaccess missing single-hop www.grdesigning.com → https://grdesigning.com rule');
	else ok('.htaccess has single-hop www → non-www rule (note: live www 301 can only be tested on production)');
	if (missingRedirects.length) fail(`.htaccess missing 301 rules: ${missingRedirects.join(', ')}`);
	else ok('.htaccess has all 6 exact-match old-URL 301 redirects');
} catch {
	fail('.htaccess missing from dist/');
}

console.log('check-production:');
for (const line of passes) console.log(`  ✓ ${line}`);
for (const line of failures) console.error(`  ✗ ${line}`);

if (failures.length) {
	console.error(`\ncheck-production: ${failures.length} check(s) failed`);
	process.exit(1);
}
console.log('check-production: ok');
