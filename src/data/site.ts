/**
 * Single source of truth for studio contact + meta.
 * Contact details from current live site (OPEN_QUESTIONS answers) — re-confirm with Kiran.
 * foundingYear remains PLACEHOLDER until D5 is unblocked.
 */
export const site = {
	name: 'GR Designing',
	legalName: 'GR Designing',
	tagline: 'Design & development studio — Hyderabad',
	url: 'https://grdesigning.com',
	locale: 'en_IN',
	foundingYear: 'PLACEHOLDER',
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
		mapsUrl:
			'https://maps.google.com/?q=Gumidelli+Commercial+Complex+Old+Airport+Road+Begumpet+Hyderabad',
	},
	/** Confirm with Kiran before publishing LocalBusiness geo. */
	geo: {
		latitude: 'PLACEHOLDER',
		longitude: 'PLACEHOLDER',
	},
	hours: 'PLACEHOLDER — confirm with Kiran',
	responseTime: 'PLACEHOLDER — usually within one business day',
	socials: [
		{ label: 'Behance', href: 'PLACEHOLDER', active: false },
		{ label: 'Dribbble', href: 'PLACEHOLDER', active: false },
		{ label: 'LinkedIn', href: 'PLACEHOLDER', active: false },
		{ label: 'Instagram', href: 'PLACEHOLDER', active: false },
	],
	nav: [
		{ label: 'Work', href: '/work/' },
		{ label: 'Services', href: '/services/' },
		{ label: 'About', href: '/about/' },
	],
	cta: { label: 'Start a project', href: '/start-a-project/' },
} as const;

export type SiteConfig = typeof site;
