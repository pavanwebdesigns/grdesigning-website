/**
 * Phase 15.8 — Convert Montserrat text to SVG path logos (dev-time only).
 * Outputs: src/assets/brand/logo.svg, logo-tagline.svg, public favicons.
 * Site ships no Montserrat font files.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import opentype from 'opentype.js';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const require = createRequire(import.meta.url);

const montserratRoot = path.dirname(require.resolve('@fontsource/montserrat/package.json'));
const fontFiles = {
	300: path.join(montserratRoot, 'files/montserrat-latin-300-normal.woff'),
	500: path.join(montserratRoot, 'files/montserrat-latin-500-normal.woff'),
	700: path.join(montserratRoot, 'files/montserrat-latin-700-normal.woff'),
};

const fonts = {
	300: opentype.parse(fs.readFileSync(fontFiles[300]).buffer),
	500: opentype.parse(fs.readFileSync(fontFiles[500]).buffer),
	700: opentype.parse(fs.readFileSync(fontFiles[700]).buffer),
};

/** @param {opentype.Font} font @param {string} text @param {number} fontSize */
function layout(font, text, fontSize) {
	let x = 0;
	const glyphs = [];
	for (const ch of text) {
		const g = font.charToGlyph(ch);
		glyphs.push({ g, x });
		x += (g.advanceWidth / font.unitsPerEm) * fontSize;
	}
	return { glyphs, width: x };
}

/** @param {opentype.Font} font @param {string} text @param {number} fontSize @param {number} ox @param {number} oy */
function pathData(font, text, fontSize, ox, oy) {
	const { glyphs } = layout(font, text, fontSize);
	const parts = [];
	for (const { g, x } of glyphs) {
		const p = g.getPath(x + ox, oy, fontSize);
		let d = p.toPathData(2);
		if (d && !/[zZ]\s*$/.test(d)) d += 'Z';
		if (d) parts.push(d);
	}
	return parts.join('');
}

function bboxFor(font, text, fontSize) {
	const { glyphs } = layout(font, text, fontSize);
	let minX = Infinity,
		minY = Infinity,
		maxX = -Infinity,
		maxY = -Infinity;
	for (const { g, x } of glyphs) {
		const bb = g.getPath(x, 0, fontSize).getBoundingBox();
		minX = Math.min(minX, bb.x1);
		minY = Math.min(minY, bb.y1);
		maxX = Math.max(maxX, bb.x2);
		maxY = Math.max(maxY, bb.y2);
	}
	return { minX, minY, maxX, maxY, width: maxX - minX, height: maxY - minY };
}

function buildWordmark({ withTagline = false } = {}) {
	const grSize = 72;
	const desSize = 72;
	const gap = grSize * 0.28;
	const tagSize = 14;
	const tagTracking = 0.5; // em

	const grLayout = layout(fonts[700], 'GR', grSize);
	const desLayout = layout(fonts[300], 'DESIGNING', desSize);
	const wordWidth = grLayout.width + gap + desLayout.width;

	const grBb = bboxFor(fonts[700], 'GR', grSize);
	const desBb = bboxFor(fonts[300], 'DESIGNING', desSize);
	const wordTop = Math.min(grBb.minY, desBb.minY);
	const wordBottom = Math.max(grBb.maxY, desBb.maxY);
	const baseline = -wordTop + 8; // padding top

	const grPath = pathData(fonts[700], 'GR', grSize, 0, baseline);
	const desPath = pathData(fonts[300], 'DESIGNING', desSize, grLayout.width + gap, baseline);

	let height = wordBottom - wordTop + 16;
	let tagPath = '';
	let viewWidth = wordWidth;
	let content = '';

	if (withTagline) {
		const tag = 'DESIGN & DEVELOPMENT';
		const font = fonts[500];
		const chars = [...tag];
		/** Advance + optional letter-spacing after each glyph (not after last). */
		function tagAdvances() {
			const items = [];
			for (let i = 0; i < chars.length; i++) {
				const ch = chars[i];
				const g = font.charToGlyph(ch);
				const advance = (g.advanceWidth / font.unitsPerEm) * tagSize;
				const tracking = i < chars.length - 1 && ch !== ' ' ? tagSize * tagTracking : 0;
				items.push({ ch, g, advance, tracking });
			}
			return items;
		}
		const items = tagAdvances();
		let rawW = 0;
		let tMinY = Infinity;
		let tMaxY = -Infinity;
		for (const it of items) {
			rawW += it.advance + it.tracking;
			const bb = it.g.getPath(0, 0, tagSize).getBoundingBox();
			tMinY = Math.min(tMinY, bb.y1);
			tMaxY = Math.max(tMaxY, bb.y2);
		}
		const tagBaseline = baseline + (wordBottom - wordTop) + tagSize * 1.8;
		const tagOy = tagBaseline;
		const tagOx = (wordWidth - rawW) / 2;
		let tx = tagOx;
		const centred = [];
		for (const it of items) {
			const p = it.g.getPath(tx, tagOy, tagSize);
			let d = p.toPathData(2);
			if (d.includes('NaN')) {
				throw new Error(`NaN in tagline path for "${it.ch}" (glyph ${it.g.index})`);
			}
			if (d && !/[zZ]\s*$/.test(d)) d += 'Z';
			if (d) centred.push(d);
			tx += it.advance + it.tracking;
		}
		tagPath = centred.join('');
		height = tagOy + (tMaxY - tMinY) + 16;
		content = `<path fill="var(--color-accent, #ff5a1f)" d="${grPath}"/>
  <path fill="currentColor" d="${desPath}"/>
  <path fill="var(--color-muted, #5a5956)" d="${tagPath}"/>`;
	} else {
		content = `<path fill="var(--color-accent, #ff5a1f)" d="${grPath}"/>
  <path fill="currentColor" d="${desPath}"/>`;
	}

	const padX = 4;
	return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${(viewWidth + padX * 2).toFixed(2)} ${height.toFixed(2)}" fill="none" role="img" aria-label="GR Designing">
  <g transform="translate(${padX},0)">
  ${content}
  </g>
</svg>
`;
}

function buildFavicon() {
	const size = 128;
	const rx = 28;
	const fontSize = 54;
	const text = 'GR';
	const bb = bboxFor(fonts[700], text, fontSize);
	const ox = size / 2 - (bb.minX + bb.width / 2);
	const oy = size / 2 - (bb.minY + bb.height / 2) + 1;
	const d = pathData(fonts[700], text, fontSize, ox, oy);
	return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" role="img" aria-label="GR Designing">
  <rect width="${size}" height="${size}" rx="${rx}" ry="${rx}" fill="#0e0e10"/>
  <path fill="#ff5a1f" d="${d}"/>
</svg>
`;
}

const brandDir = path.join(root, 'src/assets/brand');
fs.mkdirSync(brandDir, { recursive: true });

const logo = buildWordmark({ withTagline: false });
const logoTagline = buildWordmark({ withTagline: true });
const favicon = buildFavicon();

fs.writeFileSync(path.join(brandDir, 'logo.svg'), logo);
fs.writeFileSync(path.join(brandDir, 'logo-tagline.svg'), logoTagline);
fs.writeFileSync(path.join(root, 'public/favicon.svg'), favicon);

const favSvg = Buffer.from(favicon);
await sharp(favSvg).resize(180, 180).png().toFile(path.join(root, 'public/apple-touch-icon.png'));
await sharp(favSvg)
	.resize(32, 32)
	.png()
	.toFile(path.join(root, 'public/favicon-32.png'));
await sharp(favSvg)
	.resize(16, 16)
	.png()
	.toFile(path.join(root, 'public/favicon-16.png'));

// ICO via sharp isn't native — use PNG 32 as .ico fallback with ImageMagick if present
try {
	const { execSync } = await import('node:child_process');
	execSync(
		'magick public/favicon.svg -background none -resize 32x32 \\( +clone \\) \\( -clone 0 -resize 16x16 \\) \\( -clone 0 -resize 32x32 \\) -delete 0 public/favicon.ico',
		{ cwd: root, stdio: 'inherit' },
	);
} catch {
	// Fallback: copy 32png (browsers accept PNG named ico poorly — still regenerate with magick when available)
	fs.copyFileSync(path.join(root, 'public/favicon-32.png'), path.join(root, 'public/favicon.ico'));
}

fs.unlinkSync(path.join(root, 'public/favicon-32.png'));
fs.unlinkSync(path.join(root, 'public/favicon-16.png'));

// OG image 1200×630 — paper bg, centred logo-tagline
const ogW = 1200;
const ogH = 630;
const paper = '#f5f3ee';
const taglineSvg = fs.readFileSync(path.join(brandDir, 'logo-tagline.svg'), 'utf8');
const ogLogo = taglineSvg
	.replace(/currentColor/g, '#0e0e10')
	.replace(/var\(--color-accent,\s*#ff5a1f\)/g, '#ff5a1f')
	.replace(/var\(--color-muted,\s*#5a5956\)/g, '#5a5956');

const tagMeta = /viewBox="0 0 ([0-9.]+) ([0-9.]+)"/.exec(taglineSvg);
const tw = Number(tagMeta?.[1] ?? 800);
const th = Number(tagMeta?.[2] ?? 120);
const targetW = 720;
const targetH = (th / tw) * targetW;
const left = Math.round((ogW - targetW) / 2);
const top = Math.round((ogH - targetH) / 2);

const taglinePng = await sharp(Buffer.from(ogLogo))
	.resize(targetW, Math.round(targetH))
	.png()
	.toBuffer();

await sharp({
	create: { width: ogW, height: ogH, channels: 3, background: paper },
})
	.composite([{ input: taglinePng, left, top }])
	.jpeg({ quality: 88 })
	.toFile(path.join(root, 'public/og-default.jpg'));

console.log('Wrote logo.svg, logo-tagline.svg, favicon.svg/ico, apple-touch-icon.png, og-default.jpg');
