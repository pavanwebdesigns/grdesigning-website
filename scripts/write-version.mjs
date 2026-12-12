#!/usr/bin/env node
/**
 * Phase 22 — write dist/version.json after astro build.
 * sha: GITHUB_SHA → PUBLIC_BUILD_SHA → git rev-parse HEAD
 */
import { execSync } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');

function resolveSha() {
	const fromEnv = (process.env.GITHUB_SHA || process.env.PUBLIC_BUILD_SHA || '').trim();
	if (fromEnv) return fromEnv;
	try {
		return execSync('git rev-parse HEAD', { cwd: root, encoding: 'utf8' }).trim();
	} catch {
		return 'unknown';
	}
}

const sha = resolveSha();
const env = process.env.PUBLIC_SITE_ENV === 'staging' ? 'staging' : 'production';
const builtAt = (process.env.PUBLIC_BUILD_AT || new Date().toISOString()).trim();

const payload = { sha, env, builtAt };

await mkdir(dist, { recursive: true });
await writeFile(path.join(dist, 'version.json'), `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
console.log(`write-version: dist/version.json → ${env} ${sha.slice(0, 7)} @ ${builtAt}`);
