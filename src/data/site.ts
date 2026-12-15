/**
 * Single source of truth for studio contact + meta.
 * Pending client confirms live in docs/CLIENT-CONFIRM.md (A1 hours/year, A2).
 */
export const site = {
	name: 'GR Designing',
	legalName: 'GR Designing',
	tagline: 'Design & development studio — Hyderabad',
	url: 'https://grdesigning.com',
	locale: 'en_IN',
	/** Footer “Since …” — see CLIENT-CONFIRM A1 (story update may move this to 2010). */
	foundingYear: '2014',
	phone: '+91 98859 98556',
	phoneHref: 'tel:+919885998556',
	whatsapp: '+91 98859 98556',
	whatsappHref:
		'https://wa.me/919885998556?text=' +
		encodeURIComponent("Hi GR Designing, I'd like to discuss a project."),
	email: 'info@grdesigning.com',
	emailHref: 'mailto:info@grdesigning.com',
	address: {
		line1: '4th Floor, Gumidelli Commercial Complex',
		line2: '1-10-39 to 44, Old Airport Road, Begumpet',
		line3: 'Hyderabad, Telangana 500016',
		mapsUrl: 'https://maps.app.goo.gl/DvBoy2PBs35SeR29A',
	},
	/** Google Maps short link for Gumidelli Commercial Complex, Begumpet. */
	geo: {
		latitude: '17.4435',
		longitude: '78.4710',
	},
	/** CLIENT-CONFIRM A2 — published without markers. */
	hours: 'Mon–Sat, 10:00 am – 7:00 pm IST',
	responseTime: 'We reply within one working day.',
	socials: [
		{ label: 'Facebook', href: 'https://www.facebook.com/GRDESIGNING', active: true },
		{ label: 'Behance', href: '', active: false },
		{ label: 'Dribbble', href: '', active: false },
		{ label: 'LinkedIn', href: '', active: false },
		{ label: 'Instagram', href: '', active: false },
	],
	nav: [
		{ label: 'Work', href: '/work/' },
		{ label: 'Services', href: '/services/' },
		{ label: 'About', href: '/about/' },
	],
	cta: { label: 'Start a project', href: '/start-a-project/' },
} as const;

export type SiteConfig = typeof site;

/**
 * Returns the founding year as a plain number string.
 * Use this for meta descriptions, JSON-LD, and anywhere raw HTML strings are used.
 */
export function foundingYearClean(): string {
	return String(site.foundingYear).replace(/\s*\[CONFIRM[^\]]*\]/gi, '').trim();
}
