/**
 * Single source of truth for studio contact + meta.
 * foundingYear / project counts remain PLACEHOLDER until Kiran confirms (D5, D9).
 */
export const site = {
	name: 'GR Designing',
	legalName: 'GR Designing',
	tagline: 'UI/UX, Product & Web Design Studio — Hyderabad',
	url: 'https://grdesigning.com',
	locale: 'en_IN',
	foundingYear: 'PLACEHOLDER',
	phone: '+91 PLACEHOLDER',
	phoneHref: 'tel:+91PLACEHOLDER',
	whatsapp: '+91 PLACEHOLDER',
	whatsappHref:
		'https://wa.me/91PLACEHOLDER?text=' +
		encodeURIComponent("Hi GR Designing, I'd like to discuss a project."),
	email: 'hello@grdesigning.com',
	emailHref: 'mailto:hello@grdesigning.com',
	address: {
		line1: 'Begumpet',
		line2: 'Hyderabad, Telangana, India',
		mapsUrl: 'https://maps.google.com/?q=Begumpet+Hyderabad',
	},
	hours: 'PLACEHOLDER — confirm with Kiran',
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
