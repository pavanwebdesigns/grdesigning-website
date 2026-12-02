/**
 * Drafts flag (OPEN_QUESTIONS answers):
 * DEV or PUBLIC_INCLUDE_DRAFTS=true → show unconfirmed/unverified content with DRAFT badge.
 * Production (flag unset) excludes them.
 */
export const includeDrafts =
	import.meta.env.DEV || import.meta.env.PUBLIC_INCLUDE_DRAFTS === 'true';
