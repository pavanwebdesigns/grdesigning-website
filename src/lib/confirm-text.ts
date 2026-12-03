export type ConfirmTextPart =
	| { type: 'text'; value: string }
	| { type: 'confirm'; value: string };

/** Split copy so each `[CONFIRM …]` note stays visible as its own part. */
export function splitConfirmNotes(input: string): ConfirmTextPart[] {
	const parts: ConfirmTextPart[] = [];
	const re = /(\[CONFIRM[^\]]*\])/gi;
	let last = 0;
	let match: RegExpExecArray | null;

	while ((match = re.exec(input)) !== null) {
		if (match.index > last) {
			parts.push({ type: 'text', value: input.slice(last, match.index) });
		}
		parts.push({ type: 'confirm', value: match[1] });
		last = match.index + match[1].length;
	}

	if (last < input.length) {
		parts.push({ type: 'text', value: input.slice(last) });
	}

	return parts.length > 0 ? parts : [{ type: 'text', value: input }];
}

export function hasConfirmNote(input: string): boolean {
	return /\[CONFIRM[^\]]*\]/i.test(input);
}

/** Strip `[CONFIRM …]` markers for public UI when draft markers are hidden. */
export function stripConfirmNotes(input: string): string {
	return input.replace(/\s*\[CONFIRM[^\]]*\]/gi, '').replace(/\s{2,}/g, ' ').trim();
}

/** True when the string is only a confirm marker (no remaining copy). */
export function isConfirmOnly(input: string): boolean {
	return hasConfirmNote(input) && stripConfirmNotes(input) === '';
}
