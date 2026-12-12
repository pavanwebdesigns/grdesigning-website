#!/usr/bin/env node
/**
 * Phase 22 — list paths present in an old deploy-* tree but missing from new dist/.
 * Does NOT delete anything. Skip api/rate-limit/** and .well-known/**.
 *
 * Usage:
 *   node scripts/stale-files.mjs --old <git-ref> [--new dist] [--label staging]
 * Defaults:
 *   staging old = origin/deploy-staging tip from 4 Dec 2026 (78e3c78)
 *   production old = origin/deploy-production tip from 9 Dec 2026 (bef7690)
 */
import { execSync } from 'node:child_process';
import { readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const DEFAULTS = {
	staging: '78e3c78',
	production: 'bef7690',
};

function parseArgs(argv) {
	/** @type {{ old?: string; newDir: string; label: string; both: boolean }} */
	const out = { newDir: 'dist', label: 'custom', both: false };
	for (let i = 0; i < argv.length; i++) {
		const a = argv[i];
		if (a === '--old' && argv[i + 1]) out.old = argv[++i];
		else if (a === '--new' && argv[i + 1]) out.newDir = argv[++i];
		else if (a === '--label' && argv[i + 1]) out.label = argv[++i];
		else if (a === '--both') out.both = true;
	}
	return out;
}

/** @param {string} dir */
async function walkFiles(dir, base = dir) {
	/** @type {string[]} */
	const files = [];
	let entries;
	try {
		entries = await readdir(dir, { withFileTypes: true });
	} catch {
		return files;
	}
	for (const entry of entries) {
		const full = path.join(dir, entry.name);
		const rel = path.relative(base, full).split(path.sep).join('/');
		if (entry.isDirectory()) {
			files.push(...(await walkFiles(full, base)));
		} else if (entry.isFile()) {
			files.push(rel);
		}
	}
	return files;
}

/** @param {string} ref */
function listGitTree(ref) {
	const out = execSync(`git ls-tree -r --name-only ${ref}`, {
		cwd: root,
		encoding: 'utf8',
	});
	return out
		.split('\n')
		.map((l) => l.trim())
		.filter(Boolean);
}

/** @param {string} rel */
function shouldSkip(rel) {
	return (
		rel.startsWith('api/rate-limit/') ||
		rel === 'api/rate-limit' ||
		rel.startsWith('.well-known/') ||
		rel === '.well-known'
	);
}

/**
 * @param {string} oldRef
 * @param {string} newDir
 * @param {string} label
 */
async function compare(oldRef, newDir, label) {
	const newRoot = path.resolve(root, newDir);
	const newStat = await stat(newRoot).catch(() => null);
	if (!newStat?.isDirectory()) {
		throw new Error(`New build directory missing: ${newDir} (run a build first)`);
	}

	const oldFiles = listGitTree(oldRef).filter((p) => !shouldSkip(p));
	const newFiles = new Set((await walkFiles(newRoot)).filter((p) => !shouldSkip(p)));
	const stale = oldFiles.filter((p) => !newFiles.has(p)).sort();

	console.log(`\n## Stale files — ${label}`);
	console.log(`old: ${oldRef}`);
	console.log(`new: ${newDir}/ (${newFiles.size} files)`);
	console.log(`stale: ${stale.length} paths (not deleted — remove in File Manager)\n`);
	for (const p of stale) console.log(p);
	return stale;
}

const args = parseArgs(process.argv.slice(2));

if (args.both) {
	await compare(DEFAULTS.staging, args.newDir, 'staging (server ≈ Dec 4)');
	await compare(DEFAULTS.production, args.newDir, 'production (server ≈ Dec 9)');
} else {
	const old =
		args.old ||
		(args.label === 'production' ? DEFAULTS.production : DEFAULTS.staging);
	const label = args.label || 'custom';
	await compare(old, args.newDir, label);
}
