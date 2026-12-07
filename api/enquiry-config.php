<?php
/**
 * Enquiry mail config — included by enquiry.php only (deny direct HTTP via .htaccess).
 *
 * Production From/To prefer a file outside the web root (or env), never invent A11.
 * Example outside public_html: ../enquiry-mail.php returning ['from' => '…', 'to' => '…', 'cc' => […]].
 */
declare(strict_types=1);

$host = strtolower((string) ($_SERVER['HTTP_HOST'] ?? ''));
$host = preg_replace('/:\d+$/', '', $host) ?: $host;

$isProduction =
	(bool) preg_match('/(^|\.)grdesigning\.com$/i', $host) &&
	!preg_match('/staging/i', $host);

/**
 * Load optional overrides from ENQUIRY_MAIL_CONFIG path, or a file next to the web root.
 * @return array{from?: string, to?: string, cc?: list<string>, from_name?: string}
 */
function enquiry_load_external_mail_config(): array
{
	$candidates = [];
	$envPath = getenv('ENQUIRY_MAIL_CONFIG');
	if (is_string($envPath) && $envPath !== '') {
		$candidates[] = $envPath;
	}
	// public/api → public → (web root parent)
	$candidates[] = dirname(__DIR__, 2) . '/enquiry-mail.php';
	$candidates[] = dirname(__DIR__, 3) . '/enquiry-mail.php';

	foreach ($candidates as $path) {
		if (is_string($path) && $path !== '' && is_file($path)) {
			$cfg = require $path;
			return is_array($cfg) ? $cfg : [];
		}
	}
	return [];
}

$external = enquiry_load_external_mail_config();
$fromEnv = getenv('ENQUIRY_FROM');
$fromEnv = is_string($fromEnv) ? trim($fromEnv) : '';

if ($isProduction) {
	// To/CC from Phase 17 prompt; From only from external config or ENQUIRY_FROM — [CONFIRM A11].
	$from = '';
	if (isset($external['from']) && is_string($external['from'])) {
		$from = trim($external['from']);
	} elseif ($fromEnv !== '') {
		$from = $fromEnv;
	}
	if ($from === '' || stripos($from, 'CONFIRM') !== false) {
		$from = ''; // A11 open — enquiry.php must refuse; never invent noreply@…
	}

	$to = (isset($external['to']) && is_string($external['to']) && $external['to'] !== '')
		? trim($external['to'])
		: 'info@grdesigning.com';
	$cc = (isset($external['cc']) && is_array($external['cc']))
		? array_values(array_map('strval', $external['cc']))
		: ['pavan.webdesigns@gmail.com'];
} else {
	// Staging From must match Hostinger SPF (iampavan.com).
	$from = 'noreply@iampavan.com';
	$to = 'pavan.webdesigns@gmail.com';
	$cc = [];
}

$fromName = (isset($external['from_name']) && is_string($external['from_name']) && $external['from_name'] !== '')
	? $external['from_name']
	: 'GR Designing website';

return [
	'is_production' => $isProduction,
	'from' => $from,
	'from_name' => $fromName,
	'to' => $to,
	'cc' => $cc,
	'rate_limit_dir' => __DIR__ . '/rate-limit',
	'rate_limit_max' => 5,
	'rate_limit_window' => 3600,
	'min_fill_seconds' => 3,
];
