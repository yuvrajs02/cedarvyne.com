<?php
/* =========================================================================
   Cedar Vyne — form-handler.php
   A small, self-contained endpoint for the download and newsletter forms.
   Only needed if you want the details emailed to you from your own hosting
   (Hostinger runs PHP). If you use Formspree, delete this file and put the
   form-service URL in forms-config.js instead.

   Setup:
     1. Upload this file next to index.html (in public_html on Hostinger).
     2. Change $to below to the inbox that should receive the details.
     3. In forms-config.js set both endpoints to "form-handler.php".

   It accepts a normal form POST and replies with JSON. It never puts the
   visitor's text into an email header, so it cannot be used to send spam
   through your domain.
   ========================================================================= */

declare(strict_types=1);

$to       = 'hello@cedarvyne.com';           // <-- your inbox
$fromName = 'Cedar Vyne website';

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
    exit;
}

/* Trim, drop control characters, and cap the length of every field. */
function field(string $key, int $max = 500): string
{
    $value = isset($_POST[$key]) ? (string) $_POST[$key] : '';
    $value = str_replace(["\r", "\n", "\0"], ' ', $value);
    $value = trim(preg_replace('/\s+/', ' ', $value) ?? '');
    return mb_substr($value, 0, $max);
}

/* Honeypot: the forms do not include this field, so only bots fill it. */
if (field('website') !== '') {
    echo json_encode(['ok' => true]);
    exit;
}

$email = filter_var(field('email', 254), FILTER_VALIDATE_EMAIL);
if ($email === false) {
    http_response_code(422);
    echo json_encode(['ok' => false, 'error' => 'A valid email address is required']);
    exit;
}

$type = field('form', 40) === 'newsletter' ? 'Newsletter signup' : 'Resource download';

$lines = [
    'Type:      ' . $type,
    'Name:      ' . (field('name') ?: '—'),
    'Email:     ' . $email,
    'Role:      ' . (field('role') ?: '—'),
    'Resource:  ' . (field('resource') ?: '—'),
    'File:      ' . (field('file', 200) ?: '—'),
    'Details:   ' . (field('details', 2000) ?: '—'),
    'Page:      ' . (field('page', 200) ?: '—'),
    'Sent:      ' . gmdate('Y-m-d H:i:s') . ' UTC',
    'IP:        ' . ($_SERVER['REMOTE_ADDR'] ?? 'unknown'),
];

$host    = $_SERVER['HTTP_HOST'] ?? 'localhost';
$host    = preg_replace('/[^a-z0-9.\-]/i', '', $host) ?: 'localhost';
$subject = $fromName . ' — ' . $type;

$headers = implode("\r\n", [
    'From: ' . $fromName . ' <no-reply@' . $host . '>',
    'Reply-To: ' . $email,
    'Content-Type: text/plain; charset=utf-8',
    'X-Mailer: PHP/' . phpversion(),
]);

$sent = mail($to, $subject, implode("\n", $lines), $headers);

if (!$sent) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => 'The message could not be sent']);
    exit;
}

echo json_encode(['ok' => true]);
