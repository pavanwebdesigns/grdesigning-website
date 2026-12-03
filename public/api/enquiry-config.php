<?php
/**
 * Enquiry mail config — included by enquiry.php only (deny direct HTTP via .htaccess).
 */
declare(strict_types=1);

$host = strtolower((string) ($_SERVER['HTTP_HOST'] ?? ''));
$host = preg_replace('/:\d+$/', '', $host) ?: $host;

$isProduction =
	(bool) preg_match('/(^|\.)grdesigning\.com$/i', $host) &&
	!preg_match('/staging/i', $host);

return [
	'is_production' => $isProduction,
	'from' => 'noreply@grdesigning.com',
	'from_name' => 'GR Designing website',
	'to' => $isProduction ? 'info@grdesigning.com' : 'pavan.webdesigns@gmail.com',
	'cc' => $isProduction ? ['pavan.webdesigns@gmail.com'] : [],
	'rate_limit_dir' => __DIR__ . '/rate-limit',
	'rate_limit_max' => 5,
	'rate_limit_window' => 3600,
	'min_fill_seconds' => 3,
];
