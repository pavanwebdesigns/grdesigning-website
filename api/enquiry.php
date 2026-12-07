<?php
/**
 * Enquiry endpoint — ContactForm + EnquiryForm POST (JSON or form-urlencoded).
 */
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
	http_response_code(405);
	echo json_encode(['ok' => false, 'error' => 'method_not_allowed']);
	exit;
}

$config = require __DIR__ . '/enquiry-config.php';

$raw = file_get_contents('php://input') ?: '';
$data = [];
$contentType = $_SERVER['CONTENT_TYPE'] ?? $_SERVER['HTTP_CONTENT_TYPE'] ?? '';
if (stripos($contentType, 'application/json') !== false) {
	$decoded = json_decode($raw, true);
	$data = is_array($decoded) ? $decoded : [];
} else {
	$data = $_POST;
}

function field(array $data, string $key): string {
	$v = $data[$key] ?? '';
	return is_string($v) ? trim($v) : (is_numeric($v) ? (string) $v : '');
}

function client_ip(): string {
	$xff = $_SERVER['HTTP_X_FORWARDED_FOR'] ?? '';
	if (is_string($xff) && $xff !== '') {
		$parts = array_map('trim', explode(',', $xff));
		if ($parts[0] !== '') {
			return $parts[0];
		}
	}
	return (string) ($_SERVER['REMOTE_ADDR'] ?? '0.0.0.0');
}

// Honeypot
if (field($data, 'website') !== '') {
	http_response_code(200);
	echo json_encode(['ok' => true]);
	exit;
}

$name = field($data, 'name');
$email = field($data, 'email');
$phone = field($data, 'phone');
$contact = field($data, 'contact');
$company = field($data, 'company');
$service = field($data, 'serviceLabel') ?: field($data, 'service');
$budget = field($data, 'budgetLabel') ?: field($data, 'budget');
$timeline = field($data, 'timelineLabel') ?: field($data, 'timeline');
$message = field($data, 'message');
$pageUrl = field($data, 'pageUrl') ?: (string) ($_SERVER['HTTP_REFERER'] ?? '');
$formStarted = field($data, 'formStarted');
$type = field($data, 'type') ?: 'project-enquiry';

if ($name === '' || mb_strlen($name) > 120) {
	http_response_code(422);
	echo json_encode(['ok' => false, 'error' => 'invalid_name']);
	exit;
}

$hasEmail = $email !== '' && filter_var($email, FILTER_VALIDATE_EMAIL);
$hasPhone = preg_replace('/\D+/', '', $phone) !== null && strlen(preg_replace('/\D+/', '', $phone) ?: '') >= 10;
$contactEmail = $contact !== '' && filter_var($contact, FILTER_VALIDATE_EMAIL);
$contactPhone = $contact !== '' && strlen(preg_replace('/\D+/', '', $contact) ?: '') >= 10;

if ($type === 'general-enquiry') {
	if (!$contactEmail && !$contactPhone) {
		http_response_code(422);
		echo json_encode(['ok' => false, 'error' => 'invalid_contact']);
		exit;
	}
} else {
	if (!$hasEmail && !$hasPhone) {
		http_response_code(422);
		echo json_encode(['ok' => false, 'error' => 'invalid_email_or_phone']);
		exit;
	}
}

$msgLen = mb_strlen($message);
if ($msgLen < 10 || $msgLen > 5000) {
	http_response_code(422);
	echo json_encode(['ok' => false, 'error' => 'invalid_message']);
	exit;
}

// Minimum fill time
$started = is_numeric($formStarted) ? (float) $formStarted : 0.0;
$nowMs = microtime(true) * 1000;
if ($started <= 0 || ($nowMs - $started) < ((int) $config['min_fill_seconds'] * 1000)) {
	http_response_code(429);
	echo json_encode(['ok' => false, 'error' => 'too_fast']);
	exit;
}

// Rate limit (file-based, per IP)
$rateDir = (string) $config['rate_limit_dir'];
if (!is_dir($rateDir)) {
	@mkdir($rateDir, 0750, true);
}
$ip = client_ip();
$rateFile = $rateDir . '/' . hash('sha256', $ip) . '.json';
$window = (int) $config['rate_limit_window'];
$max = (int) $config['rate_limit_max'];
$now = time();
$hits = [];
if (is_file($rateFile)) {
	$prev = json_decode((string) file_get_contents($rateFile), true);
	if (is_array($prev)) {
		foreach ($prev as $ts) {
			if (is_int($ts) || is_float($ts) || (is_string($ts) && ctype_digit($ts))) {
				$t = (int) $ts;
				if ($t > $now - $window) {
					$hits[] = $t;
				}
			}
		}
	}
}
if (count($hits) >= $max) {
	http_response_code(429);
	echo json_encode(['ok' => false, 'error' => 'rate_limited']);
	exit;
}
$hits[] = $now;
@file_put_contents($rateFile, json_encode($hits), LOCK_EX);

$replyTo = $hasEmail ? $email : ($contactEmail ? $contact : '');
$tz = new DateTimeZone('Asia/Kolkata');
$when = (new DateTimeImmutable('now', $tz))->format('Y-m-d H:i:s T');

$subjectService = $service !== '' ? $service : ($type === 'general-enquiry' ? 'General enquiry' : 'Project');
$subject = 'New enquiry — ' . $name . ' — ' . $subjectService;

$lines = [
	'New website enquiry',
	'-------------------',
	'When (IST): ' . $when,
	'Page: ' . ($pageUrl !== '' ? $pageUrl : '(unknown)'),
	'Host: ' . ($config['is_production'] ? 'production' : 'staging'),
	'Form: ' . $type,
	'',
	'Name: ' . $name,
];
if ($company !== '') {
	$lines[] = 'Company: ' . $company;
}
if ($email !== '') {
	$lines[] = 'Email: ' . $email;
}
if ($phone !== '') {
	$lines[] = 'Phone: ' . $phone;
}
if ($contact !== '') {
	$lines[] = 'Email/phone: ' . $contact;
}
if ($service !== '') {
	$lines[] = 'Service: ' . $service;
}
if ($budget !== '') {
	$lines[] = 'Budget: ' . $budget;
}
if ($timeline !== '') {
	$lines[] = 'Timeline: ' . $timeline;
}
$lines[] = '';
$lines[] = 'Message:';
$lines[] = $message;
$body = implode("\n", $lines);

$from = (string) ($config['from'] ?? '');
$fromName = (string) $config['from_name'];
$to = (string) $config['to'];

// Production From is [CONFIRM A11] until set outside public_html / ENQUIRY_FROM — do not invent.
if ($from === '' || !filter_var($from, FILTER_VALIDATE_EMAIL)) {
	http_response_code(503);
	echo json_encode(['ok' => false, 'error' => 'mail_from_unconfigured']);
	exit;
}

$headers = [];
$headers[] = 'From: ' . sprintf('%s <%s>', $fromName, $from);
$headers[] = 'MIME-Version: 1.0';
$headers[] = 'Content-Type: text/plain; charset=UTF-8';
$headers[] = 'Content-Transfer-Encoding: 8bit';
$headers[] = 'X-Mailer: GR-Designing-Enquiry';
if ($replyTo !== '' && filter_var($replyTo, FILTER_VALIDATE_EMAIL)) {
	$headers[] = 'Reply-To: ' . $replyTo;
}
$cc = $config['cc'] ?? [];
if (is_array($cc) && count($cc) > 0) {
	$headers[] = 'Cc: ' . implode(', ', array_map('strval', $cc));
}

$ok = @mail($to, '=?UTF-8?B?' . base64_encode($subject) . '?=', $body, implode("\r\n", $headers));

if (!$ok) {
	http_response_code(500);
	echo json_encode(['ok' => false, 'error' => 'mail_failed']);
	exit;
}

http_response_code(200);
echo json_encode(['ok' => true]);
