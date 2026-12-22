/**
 * Phase 23 — "Start a project" modal must fit on desktop.
 * Usage: node scripts/check-enquiry-modal.mjs [baseUrl] [outDir]
 */
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';

const base = (process.argv[2] || 'http://127.0.0.1:4321').replace(/\/$/, '');
const outDir = process.argv[3] || 'docs/review/phase-23';
mkdirSync(outDir, { recursive: true });

const viewports = [
	{ w: 1440, h: 900, desktop: true },
	{ w: 1280, h: 800, desktop: true },
	{ w: 1366, h: 700, desktop: true },
	{ w: 390, h: 844, desktop: false },
];

const browser = await chromium.launch();
const results = [];
let failed = false;

async function measure(page) {
	return page.evaluate(() => {
		const dialog = document.querySelector('[data-project-enquiry-dialog]');
		const send = dialog?.querySelector('button[type="submit"]');
		const r = send?.getBoundingClientRect();
		return {
			scrollHeight: dialog?.scrollHeight ?? -1,
			clientHeight: dialog?.clientHeight ?? -1,
			width: Math.round(dialog?.getBoundingClientRect().width ?? 0),
			sendInView: Boolean(r && r.top >= 0 && r.bottom <= window.innerHeight && r.left >= 0 && r.right <= window.innerWidth),
			focused: document.activeElement?.id ?? '',
		};
	});
}

for (const theme of ['light', 'dark']) {
	for (const vp of viewports) {
		const context = await browser.newContext({ viewport: { width: vp.w, height: vp.h } });
		await context.addInitScript((t) => {
			try {
				localStorage.setItem('gr-theme', t);
			} catch {}
		}, theme);
		const page = await context.newPage();
		await page.goto(`${base}/about/`, { waitUntil: 'networkidle' });
		await page.evaluate(() => {
			const a = [...document.querySelectorAll('a[href^="/start-a-project"]')].find(
				(el) => !el.closest('[data-project-enquiry-modal]') && el.getClientRects().length > 0,
			);
			a?.click();
		});
		await page.waitForSelector('[data-project-enquiry-modal]:not([hidden])');
		await page.waitForTimeout(300);

		const m = await measure(page);
		const label = `${vp.w}x${vp.h}-${theme}`;
		await page.screenshot({ path: `${outDir}/${label}.png` });
		results.push({ label, ...m });
		if (vp.desktop && (m.scrollHeight > m.clientHeight || !m.sendInView)) failed = true;

		if (vp.w === 1440 && vp.h === 900) {
			await page.locator('[data-project-enquiry-form] button[type="submit"]').click();
			await page.waitForTimeout(250);
			const e = await measure(page);
			await page.screenshot({ path: `${outDir}/${label}-errors.png` });
			results.push({ label: `${label}-errors`, ...e });
			if (e.scrollHeight > e.clientHeight || !e.sendInView) failed = true;
		}
		await context.close();
	}
}

await browser.close();
console.table(results);
if (failed) {
	console.error('check-enquiry-modal: desktop dialog overflows or Send is off-screen');
	process.exit(1);
}
console.log('check-enquiry-modal: ok');
