#!/usr/bin/env node
/**
 * Phase 22 — sanitise FTP_SERVER and optional DNS preflight.
 * Writes GitHub Actions outputs: host, protocol, server_dir, skipped.
 * Never prints the host/IP (only length + kind).
 *
 * Env: FTP_SERVER, FTP_USERNAME, FTP_PASSWORD, FTP_SERVER_DIR?, FTP_PROTOCOL?
 *      REQUIRE_FTP=true → missing secrets fail (production); else warn+skip (staging)
 */
import { isIP } from 'node:net';
import { lookup } from 'node:dns/promises';
import { appendFileSync } from 'node:fs';

const requireFtp = process.env.REQUIRE_FTP === 'true';
const outPath = process.env.GITHUB_OUTPUT;

/** @param {string} key @param {string} value */
function setOutput(key, value) {
	if (!outPath) return;
	appendFileSync(outPath, `${key}=${value}\n`);
}

function fail(message) {
	console.error(`::error::${message}`);
	process.exit(1);
}

function warn(message) {
	console.warn(`::warning::${message}`);
}

/**
 * @param {string} raw
 * @returns {string}
 */
function sanitiseHost(raw) {
	let host = String(raw || '').trim();
	host = host.replace(/^ftps:\/\//i, '').replace(/^ftp:\/\//i, '');
	host = host.split('/')[0] ?? '';
	host = host.trim();
	// Drop trailing slash leftovers and whitespace
	host = host.replace(/\/+$/, '').trim();
	// Drop :port if present (IPv6 in brackets not expected for Hostinger FTP)
	if (host.includes(':') && isIP(host) === 0) {
		host = host.split(':')[0] ?? '';
	}
	return host.trim();
}

const server = process.env.FTP_SERVER || '';
const username = process.env.FTP_USERNAME || '';
const password = process.env.FTP_PASSWORD || '';

if (!server || !username || !password) {
	const msg =
		'FTP_SERVER / FTP_USERNAME / FTP_PASSWORD missing in environment.';
	if (requireFtp) {
		fail(`${msg} Required for production.`);
	}
	warn(`${msg} Skipping FTP upload.`);
	setOutput('skipped', 'true');
	process.exit(0);
}

const host = sanitiseHost(server);
if (!host) {
	fail(
		'FTP_SERVER is empty after sanitising. Use a hostname or IP only (no ftp:// / path).',
	);
}

const ipKind = isIP(host);
if (ipKind > 0) {
	console.log(`FTP preflight: IP address (v${ipKind}, length=${host.length}) — DNS check skipped`);
} else {
	try {
		await lookup(host);
		console.log(`FTP preflight: hostname resolved via dns.lookup (length=${host.length})`);
	} catch (err) {
		const code = err && typeof err === 'object' && 'code' in err ? err.code : 'unknown';
		fail(
			`FTP_SERVER hostname does not resolve (${code}). Use a resolvable FTP hostname or an IP. Length=${host.length}.`,
		);
	}
}

let dir = (process.env.FTP_SERVER_DIR || './').trim() || './';
if (!dir.endsWith('/')) dir = `${dir}/`;

const protocol = (process.env.FTP_PROTOCOL || 'ftps').trim().toLowerCase() || 'ftps';
if (protocol !== 'ftps' && protocol !== 'ftp' && protocol !== 'ftps-legacy') {
	fail(`Unsupported FTP_PROTOCOL="${protocol}". Use ftps (preferred).`);
}

// Mask host/IP in Actions logs when echoed via step outputs.
console.log(`::add-mask::${host}`);
setOutput('host', host);
setOutput('protocol', protocol);
setOutput('server_dir', dir);
setOutput('skipped', 'false');
console.log(`FTP preflight ok (protocol=${protocol}, host length=${host.length})`);
