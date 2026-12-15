/**
 * Homepage success-stories / stats band (feedback-dec15).
 * Empty `value` → that stat is not rendered. No sample numbers.
 * Optional quote cards: leave empty until real testimonials are confirmed.
 */
export type SuccessStat = {
	label: string;
	/** Empty string = hide this slot. */
	value: string;
	suffix?: string;
};

export type SuccessQuote = {
	quote: string;
	name: string;
	role: string;
	company: string;
};

export const successStats: SuccessStat[] = [
	{ label: 'TODO(Kiraann): stat 1 label', value: '' },
	{ label: 'TODO(Kiraann): stat 2 label', value: '' },
	{ label: 'TODO(Kiraann): stat 3 label', value: '' },
	{ label: 'TODO(Kiraann): stat 4 label', value: '' },
];

/** Optional quotes for the band — empty until real names/quotes arrive. */
export const successQuotes: SuccessQuote[] = [];

export function getRenderableSuccessStats(): SuccessStat[] {
	return successStats.filter((s) => s.value.trim().length > 0).slice(0, 4);
}

export function getRenderableSuccessQuotes(): SuccessQuote[] {
	return successQuotes.filter(
		(q) =>
			q.quote.trim().length > 0 &&
			q.name.trim().length > 0 &&
			!/^TODO\b/i.test(q.name) &&
			!/^PLACEHOLDER\b/i.test(q.name),
	);
}
