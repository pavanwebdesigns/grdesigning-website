/**
 * Hero assemble stage — fictional Sunrise Preschool sample screens.
 * Source: docs/prototypes/hero-assemble-v2.html (Phase 16). Do not swap in real clients/metrics.
 */

export const HERO_ASSEMBLE_CHART = [
	[0, 0.78],
	[0.12, 0.62],
	[0.25, 0.68],
	[0.37, 0.45],
	[0.5, 0.52],
	[0.62, 0.32],
	[0.75, 0.38],
	[0.88, 0.2],
	[1, 0.14],
] as const;

export type HeroAssembleDraw = 'stroke' | 'fill' | 'line' | 'line0' | 'poly';

export type HeroAssembleItem = {
	r: readonly [number, number, number, number];
	d: HeroAssembleDraw;
	k?: string;
	html?: string;
	w?: number;
	acc?: boolean;
	sat?: boolean;
};

export type HeroAssembleShape = {
	word: 'websites' | 'apps' | 'portals' | 'brands';
	tab: string;
	box: readonly [number, number];
	items: HeroAssembleItem[];
};

const C = HERO_ASSEMBLE_CHART;

const chartArea = C.map((p) => `L${4 + p[0] * 92} ${18 + p[1] * 76}`).join(' ');
const chartLine = C.map((p) => `${4 + p[0] * 92} ${18 + p[1] * 76}`).join(' L');
const chartFill = `M4 ${18 + C[0][1] * 76} ${chartArea} L96 96 L4 96Z`;

export const HERO_ASSEMBLE_SHAPES: HeroAssembleShape[] = [
	{
		word: 'websites',
		tab: 'Website',
		box: [0.15, 0.7],
		items: [
			{
				sat: true,
				r: [0.015, 0.22, 0.135, 0.2],
				d: 'stroke',
				k: 'sat',
				html: '<small><i></i>Website enquiry</small><b>Playgroup · just now</b>',
			},
			{
				sat: true,
				r: [0.85, 0.58, 0.135, 0.2],
				d: 'stroke',
				k: 'sat',
				html: '<small>Sent to</small><b>Office WhatsApp</b>',
			},
			{ r: [0.02, 0.04, 0.96, 0.92], d: 'stroke', k: 'frame' },
			{
				r: [0.02, 0.04, 0.96, 0.09],
				d: 'line0',
				k: 'chrome',
				html: '<i></i><i></i><i></i><span>yourschool.in</span>',
			},
			{
				r: [0.07, 0.19, 0.48, 0.15],
				d: 'fill',
				w: 0.55,
				k: 't-title',
				html: 'Little minds,<br>big mornings.',
			},
			{
				r: [0.07, 0.36, 0.44, 0.05],
				d: 'fill',
				w: 0.3,
				k: 't-sub',
				html: 'Play-based preschool · 5 branches across the city',
			},
			{
				r: [0.07, 0.45, 0.18, 0.065],
				d: 'fill',
				w: 1.2,
				acc: true,
				k: 't-btn',
				html: 'Book a visit',
			},
			{
				r: [0.61, 0.18, 0.32, 0.33],
				d: 'fill',
				w: 0.6,
				k: 't-img',
				html: '<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice"><circle cx="64" cy="42" r="18" fill="#ff5a1f"/><path d="M0 78 Q30 58 55 72 T100 64 V100 H0Z" fill="#ff5a1f" opacity=".35"/><path d="M0 88 Q40 70 70 84 T100 80 V100 H0Z" fill="#ff5a1f" opacity=".6"/></svg>',
			},
			{
				r: [0.07, 0.6, 0.27, 0.29],
				d: 'stroke',
				k: 't-card',
				html: '<b>Programs</b><span>Playgroup to UKG</span>',
			},
			{
				r: [0.365, 0.6, 0.27, 0.29],
				d: 'stroke',
				k: 't-card',
				html: '<b>Branches</b><span>Maps, timings, call</span>',
			},
			{
				r: [0.66, 0.6, 0.27, 0.29],
				d: 'stroke',
				k: 't-card',
				html: '<b>Admissions</b><span>Enquire in one minute</span>',
			},
		],
	},
	{
		word: 'apps',
		tab: 'Parent app',
		box: [0.25, 0.5],
		items: [
			{
				sat: true,
				r: [0.06, 0.3, 0.16, 0.2],
				d: 'stroke',
				k: 'sat',
				html: '<small><i></i>Fee paid · UPI</small><b>₹18,500 received</b>',
			},
			{
				sat: true,
				r: [0.78, 0.55, 0.16, 0.2],
				d: 'stroke',
				k: 'sat',
				html: '<small>Attendance</small><b>Marked 8:42 am</b>',
			},
			{ r: [0.335, 0.02, 0.33, 0.96], d: 'stroke', k: 'phone' },
			{ r: [0.455, 0.045, 0.09, 0.022], d: 'fill', w: 2, k: 'notch' },
			{
				r: [0.365, 0.1, 0.27, 0.06],
				d: 'fill',
				w: 0.4,
				k: 'a-hi',
				html: '<small>Good morning</small><b>Anika’s day</b>',
			},
			{
				r: [0.365, 0.18, 0.27, 0.17],
				d: 'fill',
				w: 1,
				acc: true,
				k: 'a-fee',
				html: '<small>Term fee · due 10 Jan</small><b>₹<span data-count="18500" data-loc="1">18,500</span></b><em>Pay now</em>',
			},
			{
				r: [0.365, 0.38, 0.13, 0.14],
				d: 'stroke',
				k: 'a-mini',
				html: '<b><span data-count="96">96</span>%</b><small>Attendance</small>',
			},
			{
				r: [0.505, 0.38, 0.13, 0.14],
				d: 'stroke',
				k: 'a-mini',
				html: '<b>Art</b><small>Today’s theme</small>',
			},
			{
				r: [0.365, 0.555, 0.27, 0.065],
				d: 'stroke',
				k: 'a-row',
				html: 'Bus 4<span>arriving 8:10</span>',
			},
			{
				r: [0.365, 0.64, 0.27, 0.065],
				d: 'stroke',
				k: 'a-row',
				html: 'Homework<span>Colours sheet</span>',
			},
			{
				r: [0.365, 0.725, 0.27, 0.065],
				d: 'stroke',
				k: 'a-row',
				html: 'Photos<span>Sports day · 12</span>',
			},
			{
				r: [0.335, 0.88, 0.33, 0.1],
				d: 'line0',
				k: 'tabs',
				html: '<i></i><i></i><i></i><i></i>',
			},
		],
	},
	{
		word: 'portals',
		tab: 'Office portal',
		box: [0.15, 0.7],
		items: [
			{
				sat: true,
				r: [0.015, 0.62, 0.135, 0.2],
				d: 'stroke',
				k: 'sat',
				html: '<small><i></i>Reminder</small><b>Sent to 12 parents</b>',
			},
			{
				sat: true,
				r: [0.85, 0.2, 0.135, 0.2],
				d: 'stroke',
				k: 'sat',
				html: '<small>Report</small><b>Term 2 exported</b>',
			},
			{ r: [0.02, 0.04, 0.96, 0.92], d: 'stroke', k: 'frame' },
			{
				r: [0.02, 0.04, 0.18, 0.92],
				d: 'fill',
				w: 0.35,
				k: 'p-side',
				html: '<b>SchoolDesk</b><span class="on">Dashboard</span><span>Enquiries</span><span>Fees</span><span>Attendance</span><span>Parents</span>',
			},
			{
				r: [0.235, 0.09, 0.225, 0.17],
				d: 'stroke',
				k: 'p-stat',
				html: '<small>New enquiries</small><b data-count="48">48</b><em>+12 this week</em>',
			},
			{
				r: [0.48, 0.09, 0.225, 0.17],
				d: 'stroke',
				k: 'p-stat',
				html: '<small>Fees collected</small><b>₹<span data-count="4.2" data-dec="1">4.2</span>L</b><em>86% of term</em>',
			},
			{
				r: [0.725, 0.09, 0.225, 0.17],
				d: 'stroke',
				k: 'p-stat',
				html: '<small>Attendance today</small><b><span data-count="94">94</span>%</b><em>3 branches</em>',
			},
			{
				r: [0.235, 0.3, 0.715, 0.33],
				d: 'stroke',
				k: 'p-chart',
				html: `<small>Enquiries · last 8 weeks</small><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path class="a" d="${chartFill}"/><path class="l" pathLength="1" d="M${chartLine}"/></svg>`,
			},
			{ r: [0.235, 0.3, 0.715, 0.33], d: 'poly', acc: true, w: 1.6 },
			{
				r: [0.235, 0.66, 0.715, 0.075],
				d: 'line',
				k: 'p-row',
				html: 'Aarav M.<span>Playgroup</span><b class="pill">Visit booked</b>',
			},
			{
				r: [0.235, 0.745, 0.715, 0.075],
				d: 'line',
				k: 'p-row',
				html: 'Diya R.<span>Nursery</span><b class="pill">Fee paid</b>',
			},
			{
				r: [0.235, 0.83, 0.715, 0.075],
				d: 'line',
				k: 'p-row',
				html: 'Kabir S.<span>LKG</span><b class="pill">Call back</b>',
			},
		],
	},
	{
		word: 'brands',
		tab: 'Brand & ads',
		box: [0.12, 0.76],
		items: [
			{
				sat: true,
				r: [0.015, 0.28, 0.14, 0.2],
				d: 'stroke',
				k: 'sat',
				html: '<small>Campaign</small><b>Spring launch</b>',
			},
			{
				sat: true,
				r: [0.84, 0.52, 0.14, 0.2],
				d: 'stroke',
				k: 'sat',
				html: '<small>System</small><b>One brand kit</b>',
			},
			{ r: [0.02, 0.04, 0.96, 0.92], d: 'stroke', k: 'frame' },
			{
				r: [0.08, 0.12, 0.22, 0.36],
				d: 'fill',
				w: 1.1,
				acc: true,
				k: 'b-logo',
				html: '<svg viewBox="0 0 80 80" fill="none" aria-hidden="true"><circle cx="40" cy="40" r="28" fill="#ff5a1f"/><path d="M58 28 A 22 22 0 1 0 58 52" stroke="#0e0e10" stroke-width="3.5" stroke-linecap="round" fill="none"/><path d="M40 40 H62" stroke="#0e0e10" stroke-width="3.5" stroke-linecap="round"/></svg><b>Mark</b>',
			},
			{
				r: [0.34, 0.14, 0.58, 0.14],
				d: 'stroke',
				k: 'b-swatches',
				html: '<i class="ink"></i><i class="acc"></i><i class="paper"></i><i class="mute"></i><span>Palette</span>',
			},
			{
				r: [0.34, 0.34, 0.28, 0.52],
				d: 'stroke',
				k: 'b-social',
				html: '<em></em><b>New season</b><span>Social post · 1:1</span>',
			},
			{
				r: [0.66, 0.34, 0.26, 0.52],
				d: 'fill',
				w: 0.9,
				acc: true,
				k: 'b-hoard',
				html: '<small>Outdoor</small><b>Same mark.<br>Bigger stage.</b>',
			},
		],
	},
];

/** Map item rect into the centred box when the stage is wide (≥900). */
export function heroAssembleRect(
	shape: HeroAssembleShape,
	item: HeroAssembleItem,
	wide: boolean,
): readonly [number, number, number, number] {
	const r = item.r;
	if (item.sat || !wide) return r;
	const b = shape.box;
	return [b[0] + r[0] * b[1], r[1], r[2] * b[1], r[3]];
}

export function heroAssembleVisible(item: HeroAssembleItem, wide: boolean): boolean {
	return !item.sat || wide;
}

export const HERO_ASSEMBLE_DUR = { form: 1500, show: 3800, leave: 450 } as const;

export const HERO_ASSEMBLE_ARIA =
	'Animated preview: website, parent app, office portal, and branding & advertising kit';
