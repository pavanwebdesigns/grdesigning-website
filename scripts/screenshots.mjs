#!/usr/bin/env node
/**
 * Capture case-study screenshots for GR Designing portfolio entries.
 *
 * Usage (from repo root, after `npx playwright install chromium`):
 *   node scripts/screenshots.mjs
 *   node scripts/screenshots.mjs --only workutilities,playhubplace
 *   node scripts/screenshots.mjs --local "/Volumes/Work/Satish/Website_HTML" index.html --slug peerlearnz
 *   node scripts/screenshots.mjs --local "/Volumes/Work/Osole/osole restaurant" --oluna
 *
 * Reads scripts/screenshots.config.json for remote URLs.
 * Writes WebP into src/assets/work/{slug}/:
 *   desktop-1440-fold.webp, desktop-1440-full.webp,
 *   mobile-390-fold.webp,   mobile-390-full.webp
 * Full-page shots are cropped to max 6000px height.
 */

import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const configPath = path.join(__dirname, 'screenshots.config.json');
const outRoot = path.join(root, 'src/assets/work');

/** Full-page image height cap (CSS px × DPR can exceed this). */
const FULL_PAGE_MAX_HEIGHT = 6000;

const DEFAULT_VIEWPORTS = {
	desktop: { width: 1440, height: 900 },
	mobile: { width: 390, height: 844 },
};

function parseOnly(argv) {
	const flag = argv.find((a) => a.startsWith('--only='));
	if (flag) return flag.slice('--only='.length).split(',').map((s) => s.trim()).filter(Boolean);
	const idx = argv.indexOf('--only');
	if (idx >= 0 && argv[idx + 1]) {
		return argv[idx + 1].split(',').map((s) => s.trim()).filter(Boolean);
	}
	return null;
}

function parseLocal(argv) {
	const idx = argv.indexOf('--local');
	if (idx < 0) return null;
	const folder = argv[idx + 1];
	if (!folder) {
		throw new Error('--local requires a folder path under /Volumes/Work/…');
	}
	let file = 'index.html';
	let slug = null;
	let i = idx + 2;
	if (argv[i] && !argv[i].startsWith('--')) {
		file = argv[i];
		i += 1;
	}
	const slugIdx = argv.indexOf('--slug');
	if (slugIdx >= 0 && argv[slugIdx + 1]) slug = argv[slugIdx + 1];
	const oluna = argv.includes('--oluna');
	const skipHero = argv.includes('--skip-hero');
	return { folder, file, slug, oluna, skipHero };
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

async function hideCookieBanners(page, selectors = []) {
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
		const candidates = Array.from(document.querySelectorAll('body *')).filter((el) => {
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

/** Hide common preloaders / loaders on local theme sites. */
async function hidePreloaders(page) {
	await page.evaluate(() => {
		const selectors = [
			'#preloader',
			'.preloader',
			'.loader',
			'.loading',
			'#loading',
			'.page-loader',
			'[class*="preloader" i]',
			'[id*="preloader" i]',
		];
		for (const sel of selectors) {
			document.querySelectorAll(sel).forEach((el) => {
				if (el instanceof HTMLElement) {
					el.style.setProperty('display', 'none', 'important');
					el.style.setProperty('opacity', '0', 'important');
					el.style.setProperty('visibility', 'hidden', 'important');
				}
			});
		}
		document.body?.classList.remove('loading', 'is-loading', 'preloader-active');
	});
}

/** Close / hide modal popups that cover the fold on local captures. */
async function dismissOverlays(page) {
	const closeSelectors = [
		'.modal .close',
		'.modal [data-dismiss="modal"]',
		'.modal .btn-close',
		'[aria-label="Close"]',
		'.popup-close',
		'#popup .close',
		'.mfp-close',
	];
	for (const sel of closeSelectors) {
		try {
			const el = page.locator(sel).first();
			if (await el.isVisible({ timeout: 400 })) {
				await el.click({ timeout: 1000 });
				await page.waitForTimeout(200);
			}
		} catch {
			/* ignore */
		}
	}

	await page.evaluate(() => {
		document.querySelectorAll('.modal, .popup, .mfp-wrap, [class*="popup" i], [id*="popup" i]').forEach((node) => {
			if (!(node instanceof HTMLElement)) return;
			const style = window.getComputedStyle(node);
			if (style.position === 'fixed' || style.position === 'absolute' || node.classList.contains('modal')) {
				node.style.setProperty('display', 'none', 'important');
				node.classList.remove('show', 'in', 'open');
			}
		});
		document.querySelectorAll('.modal-backdrop, .mfp-bg').forEach((node) => {
			if (node instanceof HTMLElement) node.remove();
		});
		document.body.classList.remove('modal-open');
		document.body.style.removeProperty('overflow');
	});
}

async function settleLocal(page) {
	await hidePreloaders(page);
	await hideCookieBanners(page);
	await hidePreviewBadges(page);
	await dismissOverlays(page);
	await page.waitForTimeout(2500);
	await hidePreloaders(page);
	await dismissOverlays(page);
}

/**
 * @param {import('playwright').Browser} browser
 * @param {{ slug: string, url: string, skipHero?: boolean }} project
 * @param {{ viewports?: typeof DEFAULT_VIEWPORTS, deviceScaleFactor?: number, cookieBannerSelectors?: string[], settleMs?: number, outDir?: string }} config
 */
async function captureProject(browser, project, config) {
	const viewports = config.viewports ?? DEFAULT_VIEWPORTS;
	const outDir = path.join(root, config.outDir ?? 'src/assets/work', project.slug);
	await mkdir(outDir, { recursive: true });

	const jobs = [
		{
			name: 'desktop',
			viewport: viewports.desktop,
			fold: 'desktop-1440-fold.webp',
			full: 'desktop-1440-full.webp',
			isMobile: false,
		},
		{
			name: 'mobile',
			viewport: viewports.mobile,
			fold: 'mobile-390-fold.webp',
			full: 'mobile-390-full.webp',
			isMobile: true,
		},
	];

	for (const job of jobs) {
		const context = await browser.newContext({
			viewport: job.viewport,
			deviceScaleFactor: config.deviceScaleFactor ?? 1,
			isMobile: job.isMobile,
			hasTouch: job.isMobile,
			userAgent: job.isMobile
				? 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'
				: undefined,
		});
		const page = await context.newPage();
		console.log(`  → ${project.slug} ${job.name} ${job.viewport.width}×${job.viewport.height}`);

		await page.goto(project.url, { waitUntil: 'networkidle', timeout: 90_000 });
		if (project.url.startsWith('file:')) {
			await settleLocal(page);
		} else {
			await page.waitForTimeout(config.settleMs ?? 1000);
			await hideCookieBanners(page, config.cookieBannerSelectors ?? []);
			await hidePreviewBadges(page);
			await page.waitForTimeout(200);
		}

		if (project.skipHero) {
			await page.evaluate(() => {
				const hero =
					document.querySelector('header') ||
					document.querySelector('.hero') ||
					document.querySelector('#hero') ||
					document.querySelector('section');
				const next = hero?.nextElementSibling;
				if (next) next.scrollIntoView({ block: 'start' });
				else window.scrollBy(0, Math.min(window.innerHeight * 0.85, 700));
			});
			await page.waitForTimeout(400);
		}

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

/**
 * Log into O'Luna Waiter (first staff, PIN 0000, Start Shift), then capture key screens.
 * @param {import('playwright').Browser} browser
 * @param {string} baseDir Absolute path to `osole restaurant`
 */
async function captureOluna(browser, baseDir) {
	const slug = 'oluna-restaurant-pos';
	const outDir = path.join(outRoot, slug);
	await mkdir(outDir, { recursive: true });

	const rootLogin = pathToFileURL(path.join(baseDir, 'Login.html')).href;
	const shots = [
		{
			key: 'waiter-floor',
			file: path.join(baseDir, 'Waiter', '1-Vetro - Floor View.html'),
			next: 'waiter',
		},
		{
			key: 'waiter-menu',
			file: path.join(baseDir, 'Waiter', '2-Vetro - Menu & Order Screen.html'),
			next: 'waiter',
		},
		{
			key: 'kds-queue',
			file: path.join(baseDir, 'KDS (Kitchen)', '1-Vetro - KDS Queue.html'),
			next: 'kds',
		},
		{
			key: 'admin-financial',
			file: path.join(baseDir, 'Admin', '4-Vetro Admin - Financial Report.html'),
			next: 'admin',
		},
	];

	/**
	 * @param {import('playwright').Page} page
	 * @param {'waiter' | 'kds' | 'admin'} next
	 */
	async function clearOlunaSession(page) {
		await page.goto(rootLogin, { waitUntil: 'domcontentloaded', timeout: 90_000 });
		await page.evaluate(() => {
			try {
				localStorage.removeItem('oluna_active_staff');
				sessionStorage.clear();
			} catch {
				/* ignore */
			}
			if (globalThis.OlunaStore?.clearActiveStaff) {
				globalThis.OlunaStore.clearActiveStaff();
			}
		});
	}

	async function loginThroughUi(page, next) {
		await clearOlunaSession(page);
		const loginUrl = `${rootLogin}?next=${next}`;
		await page.goto(loginUrl, { waitUntil: 'domcontentloaded', timeout: 90_000 });
		await settleLocal(page);
		await page.waitForSelector('#staffGrid > *', { timeout: 15_000 });

		const staff = page.locator('#staffGrid > *').first();
		await staff.click({ timeout: 10_000 });
		await page.waitForTimeout(200);

		for (const digit of ['0', '0', '0', '0']) {
			const key = page
				.locator('#keypad button, #keypad [data-digit], #keypad > *')
				.filter({ hasText: new RegExp(`^${digit}$`) })
				.first();
			if (await key.count()) {
				await key.click();
			} else {
				await page.keyboard.type(digit);
			}
			await page.waitForTimeout(80);
		}
		await page.waitForTimeout(400);

		const start = page.locator('#startShiftBtn').first();
		if (await start.isVisible({ timeout: 3000 }).catch(() => false)) {
			await start.click();
			await page.waitForTimeout(800);
		}
	}

	const context = await browser.newContext({
		viewport: DEFAULT_VIEWPORTS.desktop,
		deviceScaleFactor: 1,
	});
	const page = await context.newPage();

	console.log(`  → ${slug} O'Luna multi-screen capture`);

	const captured = [];
	for (const shot of shots) {
		await loginThroughUi(page, shot.next);
		const target = pathToFileURL(shot.file).href;
		await page.goto(target, { waitUntil: 'domcontentloaded', timeout: 90_000 });
		await settleLocal(page);

		const foldName = `${shot.key}-desktop-1440-fold.webp`;
		const foldPath = path.join(outDir, foldName);
		const buf = await page.screenshot({ fullPage: false, type: 'png' });
		await saveWebp(buf, foldPath);
		captured.push(foldName);
		console.log(`    saved ${foldName}`);
	}

	// Canonical portfolio fold/full from Waiter Floor View (post-login)
	await loginThroughUi(page, 'waiter');
	await page.goto(pathToFileURL(shots[0].file).href, { waitUntil: 'domcontentloaded', timeout: 90_000 });
	await settleLocal(page);

	const foldBuf = await page.screenshot({ fullPage: false, type: 'png' });
	const fullBuf = await page.screenshot({ fullPage: true, type: 'png' });
	await saveWebp(foldBuf, path.join(outDir, 'desktop-1440-fold.webp'));
	await saveWebp(fullBuf, path.join(outDir, 'desktop-1440-full.webp'), {
		maxHeight: FULL_PAGE_MAX_HEIGHT,
	});

	const mobileCtx = await browser.newContext({
		viewport: DEFAULT_VIEWPORTS.mobile,
		deviceScaleFactor: 1,
		isMobile: true,
		hasTouch: true,
	});
	const mobile = await mobileCtx.newPage();
	await loginThroughUi(mobile, 'waiter');
	await mobile.goto(pathToFileURL(shots[0].file).href, { waitUntil: 'domcontentloaded', timeout: 90_000 });
	await settleLocal(mobile);
	const mFold = await mobile.screenshot({ fullPage: false, type: 'png' });
	const mFull = await mobile.screenshot({ fullPage: true, type: 'png' });
	await saveWebp(mFold, path.join(outDir, 'mobile-390-fold.webp'));
	await saveWebp(mFull, path.join(outDir, 'mobile-390-full.webp'), {
		maxHeight: FULL_PAGE_MAX_HEIGHT,
	});
	await mobileCtx.close();
	await context.close();

	const manifest = {
		slug,
		url: rootLogin,
		capturedAt: new Date().toISOString(),
		files: [
			'desktop-1440-fold.webp',
			'desktop-1440-full.webp',
			'mobile-390-fold.webp',
			'mobile-390-full.webp',
			...captured,
		],
	};
	await writeFile(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, '\t') + '\n');
}

function slugFromFolder(folder) {
	const base = path.basename(folder).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
	return base || 'local-site';
}

/** Skip demo tour overlay if present. Keep DEMO · SAMPLE DATA chip + "Start demo tour". */
async function skipSchooldeskTour(page) {
	for (let i = 0; i < 3; i += 1) {
		const body = await page.locator('body').innerText();
		// Exact "DEMO TOUR" (tour banner) — not "Start demo tour"
		if (!body.includes('DEMO TOUR')) return;
		const skip = page.getByRole('button', { name: /^Skip$/i });
		try {
			if (await skip.isVisible({ timeout: 800 })) {
				await skip.click({ timeout: 1500 });
				await page.waitForTimeout(400);
			}
		} catch {
			/* no Skip yet */
		}
		await page.waitForTimeout(300);
	}
	const still = await page.locator('body').innerText();
	if (still.includes('DEMO TOUR')) {
		throw new Error('SchoolDesk demo tour still visible after Skip — cannot capture');
	}
}

async function assertNoDemoTour(page, label) {
	const body = await page.locator('body').innerText();
	if (body.includes('DEMO TOUR')) {
		throw new Error(`Capture blocked: "${label}" still contains DEMO TOUR`);
	}
}

async function assertDistinctWebps(outDir, files) {
	/** @type {Map<string, string>} */
	const hashes = new Map();
	for (const file of files) {
		const buf = await readFile(path.join(outDir, file));
		const digest = createHash('md5').update(buf).digest('hex');
		const prior = [...hashes.entries()].find(([, h]) => h === digest);
		if (prior) {
			throw new Error(`Identical screenshots: ${prior[0]} and ${file} (md5 ${digest})`);
		}
		hashes.set(file, digest);
		console.log(`  md5 ${digest.slice(0, 8)}… ${file}`);
	}
}

/**
 * SchoolDesk demo at admin.littleintellects.in — sample data only.
 * Navigate via sidebar (hash alone is blocked by the tour).
 * node scripts/screenshots.mjs --schooldesk
 */
async function captureSchooldesk(browser) {
	const base = 'https://admin.littleintellects.in/';
	const outDir = path.join(outRoot, 'schooldesk');
	await mkdir(outDir, { recursive: true });
	const files = [];

	async function shot(page, name) {
		await assertNoDemoTour(page, name);
		await page.waitForTimeout(2500); // charts finish animating
		await assertNoDemoTour(page, name);
		const buf = await page.screenshot({ fullPage: false, type: 'png' });
		const file = `${name}.webp`;
		await saveWebp(buf, path.join(outDir, file));
		files.push(file);
		console.log('  saved', file);
	}

	async function openSidebar(page, linkText, headingRe) {
		await page.locator('aside, nav').getByText(linkText, { exact: true }).first().click();
		await page.getByRole('heading', { name: headingRe }).first().waitFor({
			state: 'visible',
			timeout: 20_000,
		});
		await page.waitForTimeout(600);
	}

	const desktop = await browser.newContext({
		viewport: DEFAULT_VIEWPORTS.desktop,
		deviceScaleFactor: 1,
	});
	const page = await desktop.newPage();
	await page.goto(base, { waitUntil: 'networkidle', timeout: 90_000 });
	await page.getByRole('button', { name: /Admin \(Naveen\)/i }).click();
	await page.getByRole('heading', { name: /^Dashboard$/i }).first().waitFor({
		state: 'visible',
		timeout: 20_000,
	});
	await skipSchooldeskTour(page);
	await page.waitForTimeout(800);
	await shot(page, 'dashboard-desktop');

	await openSidebar(page, 'Enquiries', /Enquiries\s*&\s*Admissions/i);
	await shot(page, 'enquiries-desktop');

	await openSidebar(page, 'Fees & Payments', /Fees\s*&\s*Payments/i);
	await shot(page, 'fees-desktop');

	await openSidebar(page, 'Attendance', /^Attendance$/i);
	await shot(page, 'attendance-desktop');

	await openSidebar(page, 'Students', /^Students$/i);
	await shot(page, 'students-desktop');

	// Log out via avatar menu → Parent on mobile
	await page.getByText(/Naveen/i).first().click();
	await page.waitForTimeout(400);
	const logout = page.getByText(/log\s*out|sign\s*out/i).first();
	await logout.click({ timeout: 5000 });
	await page.getByRole('button', { name: /^Parent$/i }).waitFor({
		state: 'visible',
		timeout: 15_000,
	});
	await desktop.close();

	const mobile = await browser.newContext({
		viewport: DEFAULT_VIEWPORTS.mobile,
		deviceScaleFactor: 1,
		isMobile: true,
		hasTouch: true,
	});
	const mPage = await mobile.newPage();
	await mPage.goto(base + '#/login', { waitUntil: 'networkidle', timeout: 90_000 });
	await mPage.getByRole('button', { name: /^Parent$/i }).click();
	await mPage.waitForTimeout(2000);
	await skipSchooldeskTour(mPage);
	// Parent home — wait until we're not on the login screen
	await mPage.getByRole('button', { name: /^Parent$/i }).waitFor({ state: 'hidden', timeout: 15_000 }).catch(() => {});
	await mPage.waitForTimeout(1000);
	const parentText = await mPage.locator('body').innerText();
	if (/QUICK DEMO ACCESS/i.test(parentText)) {
		throw new Error('Parent capture still on login screen');
	}
	await shot(mPage, 'parent-mobile');
	await mobile.close();

	await assertDistinctWebps(outDir, files);

	await writeFile(
		path.join(outDir, 'manifest.json'),
		JSON.stringify(
			{ slug: 'schooldesk', url: base, capturedAt: new Date().toISOString(), files },
			null,
			'\t',
		) + '\n',
	);
}

async function main() {
	const argv = process.argv.slice(2);
	const local = parseLocal(argv);
	const schooldesk = argv.includes('--schooldesk');

	const browser = await chromium.launch({ headless: true });

	try {
		if (schooldesk) {
			console.log('Capturing SchoolDesk demo screenshots…');
			await captureSchooldesk(browser);
			console.log('Done. Screenshots are in src/assets/work/schooldesk/');
			return;
		}

		if (local) {
			const absFolder = path.resolve(local.folder);
			if (local.oluna || /osole|o.?luna/i.test(absFolder)) {
				await captureOluna(browser, absFolder);
			} else {
				const entry = path.join(absFolder, local.file);
				const url = pathToFileURL(entry).href;
				const slug = local.slug || slugFromFolder(absFolder);
				console.log(`Capturing local ${slug} from ${url}`);
				await captureProject(
					browser,
					{ slug, url, skipHero: local.skipHero },
					{ viewports: DEFAULT_VIEWPORTS, deviceScaleFactor: 1, outDir: 'src/assets/work' },
				);
			}
			console.log('Done. Screenshots are in src/assets/work/{slug}/');
			return;
		}

		const config = JSON.parse(await readFile(configPath, 'utf8'));
		const only = parseOnly(argv);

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
		for (const project of projects) {
			await captureProject(browser, project, config);
		}
		console.log('Done. Screenshots are in src/assets/work/{slug}/');
	} finally {
		await browser.close();
	}
}

main().catch((err) => {
	console.error(err);
	process.exit(1);
});
