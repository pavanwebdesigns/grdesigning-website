#!/usr/bin/env node
/**
 * Capture case-study screenshots for GR Designing portfolio entries.
 *
 * Usage (from repo root, after `npx playwright install chromium`):
 *   node scripts/screenshots.mjs
 *   node scripts/screenshots.mjs --only workutilities,playhubplace
 *
 * Reads scripts/screenshots.config.json. Skips projects with an empty `url`.
 * Writes WebP into src/assets/work/{slug}/:
 *   desktop-1440-fold.webp, desktop-1440-full.webp,
 *   mobile-390-fold.webp,   mobile-390-full.webp
 * Full-page shots are cropped to max 6000px height.
 */

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const configPath = path.join(__dirname, 'screenshots.config.json');

/** Full-page image height cap (CSS px × DPR can exceed this). */
const FULL_PAGE_MAX_HEIGHT = 6000;

function parseOnly(argv) {
	const flag = argv.find((a) => a.startsWith('--only='));
	if (flag) return flag.slice('--only='.length).split(',').map((s) => s.trim()).filter(Boolean);
	const idx = argv.indexOf('--only');
	if (idx >= 0 && argv[idx + 1]) {
		return argv[idx + 1].split(',').map((s) => s.trim()).filter(Boolean);
	}
	return null;
}

/**
 * @param {Buffer} buffer
 * @param {string} outPath
 * @param {{ maxHeight?: number }} [opts]
 */
async function saveWebp(buffer, outPath, opts = {}) {
	const maxHeight = opts.maxHeight ?? Infinity;
	const meta = await sharp(buffer).metadata();
	let pipeline = sharp(buffer);

	if (meta.height && meta.height > maxHeight && meta.width) {
		pipeline = sharp(buffer).extract({
			left: 0,
			top: 0,
			width: meta.width,
			height: maxHeight,
		});
	}

	await pipeline.webp({ quality: 82, effort: 5 }).toFile(outPath);
}

async function hideCookieBanners(page, selectors) {
	for (const selector of selectors) {
		try {
			const el = page.locator(selector).first();
			if (await el.isVisible({ timeout: 800 })) {
				await el.click({ timeout: 1000 });
				await page.waitForTimeout(300);
			}
		} catch {
			/* ignore missing banners */
		}
	}

	await page.evaluate(() => {
		const nodes = document.querySelectorAll(
			'[id*="cookie" i], [class*="cookie" i], [id*="consent" i], [class*="consent" i]',
		);
		nodes.forEach((node) => {
			const style = window.getComputedStyle(node);
			if (style.position === 'fixed' || style.position === 'sticky') {
				node.style.setProperty('display', 'none', 'important');
			}
		});
	});
}

/** Hide staging/preview badges so portfolio shots look clean. */
async function hidePreviewBadges(page) {
	await page.evaluate(() => {
		const candidates = Array.from(
			document.querySelectorAll('body *'),
		).filter((el) => {
			if (!(el instanceof HTMLElement)) return false;
			const text = (el.textContent || '').trim();
			if (!/^(PREVIEW|STAGING|DEMO)$/i.test(text)) return false;
			if (el.children.length > 2) return false;
			return true;
		});
		candidates.forEach((el) => {
			el.style.setProperty('display', 'none', 'important');
			el.setAttribute('data-screenshot-hidden', 'preview-badge');
		});
	});
}

async function captureProject(browser, project, config) {
	const outDir = path.join(root, config.outDir, project.slug);
	await mkdir(outDir, { recursive: true });

	const jobs = [
		{
			name: 'desktop',
			viewport: config.viewports.desktop,
			fold: 'desktop-1440-fold.webp',
			full: 'desktop-1440-full.webp',
			isMobile: false,
		},
		{
			name: 'mobile',
			viewport: config.viewports.mobile,
			fold: 'mobile-390-fold.webp',
			full: 'mobile-390-full.webp',
			isMobile: true,
		},
	];

	for (const job of jobs) {
		const context = await browser.newContext({
			viewport: job.viewport,
			deviceScaleFactor: config.deviceScaleFactor,
			isMobile: job.isMobile,
			hasTouch: job.isMobile,
			userAgent: job.isMobile
				? 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'
				: undefined,
		});
		const page = await context.newPage();
		console.log(`  → ${project.slug} ${job.name} ${job.viewport.width}×${job.viewport.height}`);

		await page.goto(project.url, { waitUntil: 'networkidle', timeout: 90_000 });
		await page.waitForTimeout(config.settleMs ?? 1000);
		await hideCookieBanners(page, config.cookieBannerSelectors ?? []);
		await hidePreviewBadges(page);
		await page.waitForTimeout(200);

		const foldPath = path.join(outDir, job.fold);
		const fullPath = path.join(outDir, job.full);

		const foldBuf = await page.screenshot({ fullPage: false, type: 'png' });
		const fullBuf = await page.screenshot({ fullPage: true, type: 'png' });

		await saveWebp(foldBuf, foldPath);
		await saveWebp(fullBuf, fullPath, { maxHeight: FULL_PAGE_MAX_HEIGHT });

		await context.close();
	}

	const manifest = {
		slug: project.slug,
		url: project.url,
		capturedAt: new Date().toISOString(),
		files: [
			'desktop-1440-fold.webp',
			'desktop-1440-full.webp',
			'mobile-390-fold.webp',
			'mobile-390-full.webp',
		],
	};
	await writeFile(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, '\t') + '\n');
}

async function main() {
	const config = JSON.parse(await readFile(configPath, 'utf8'));
	const only = parseOnly(process.argv.slice(2));

	const projects = (config.projects ?? []).filter((p) => {
		if (only && !only.includes(p.slug)) return false;
		if (!p.url || !String(p.url).trim()) {
			console.log(`skip ${p.slug} — no url${p.note ? ` (${p.note})` : ''}`);
			return false;
		}
		return true;
	});

	if (projects.length === 0) {
		console.log('No projects to capture. Fill urls in scripts/screenshots.config.json');
		process.exit(0);
	}

	console.log(`Capturing ${projects.length} project(s)…`);
	const browser = await chromium.launch({ headless: true });

	try {
		for (const project of projects) {
			await captureProject(browser, project, config);
		}
	} finally {
		await browser.close();
	}

	console.log('Done. Screenshots are in src/assets/work/{slug}/');
}

main().catch((err) => {
	console.error(err);
	process.exit(1);
});
