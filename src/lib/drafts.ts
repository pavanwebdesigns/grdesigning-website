/**
 * Drafts flag (OPEN_QUESTIONS answers):
 * DEV or PUBLIC_INCLUDE_DRAFTS=true → show unconfirmed/unverified content with DRAFT badge.
 * Production (flag unset) excludes them.
 */
export const includeDrafts =
	import.meta.env.DEV || import.meta.env.PUBLIC_INCLUDE_DRAFTS === 'true';

/**
 * Visible DRAFT / [CONFIRM] UI markers (Phase 11a).
 * Default false — including staging. Set PUBLIC_SHOW_DRAFT_MARKERS=true only when reviewing markers.
 * Does not change which draft entries are included (see includeDrafts).
 */
export const showDraftMarkers = import.meta.env.PUBLIC_SHOW_DRAFT_MARKERS === 'true';
