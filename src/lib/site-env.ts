/**
 * Staging vs production (Phase 4).
 * Default `production` when unset — staging builds must set PUBLIC_SITE_ENV=staging.
 */
export type SiteEnv = 'production' | 'staging';

export const siteEnv: SiteEnv =
	import.meta.env.PUBLIC_SITE_ENV === 'staging' ? 'staging' : 'production';

export const isStaging = siteEnv === 'staging';
