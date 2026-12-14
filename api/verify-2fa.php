<?php
declare(strict_types=1);

require_once __DIR__ . '/bootstrap.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendJson(405, ['ok' => false, 'message' => 'Método no permitido.']);
}

$body = getJsonBody();
requireSameOrigin();
$code = trim((string)($body['code'] ?? ''));

if (!preg_match('/^\d{6}$/', $code)) {
    sendJson(400, ['ok' => false, 'message' => 'Introduce el código de 6 dígitos.']);
}

$pending = $_SESSION['two_factor_pending'] ?? null;
if (!is_array($pending) || empty($pending['user_id'])) {
    sendJson(401, [
        'ok'      => false,
        'code'    => '2FA_CHALLENGE_MISSING',
        'message' => 'La solicitud de acceso ha caducado. Inicia sesión de nuevo.',
    ]);
}

$pdo = getDbConnection();
if ((int)($pending['expires_at'] ?? 0) < time()) {
    unset($_SESSION['two_factor_pending']);
    logAuditEvent($pdo, $pending['organization_id'] ?? null, $pending['user_id'], '2FA_CHALLENGE_EXPIRED');
    sendJson(401, ['ok' => false, 'message' => 'El código ha caducado. Inicia sesión de nuevo.']);
}

if ((int)($pending['attempts'] ?? 0) >= 5) {
    unset($_SESSION['two_factor_pending']);
    logAuditEvent($pdo, $pending['organization_id'] ?? null, $pending['user_id'], '2FA_MAX_ATTEMPTS');
    sendJson(429, ['ok' => false, 'message' => 'Demasiados intentos. Inicia sesión de nuevo.']);
}

if (!hash_equals((string)($pending['code_hash'] ?? ''), hash('sha256', $code))) {
    $_SESSION['two_factor_pending']['attempts'] = (int)($pending['attempts'] ?? 0) + 1;
    logAuditEvent($pdo, $pending['organization_id'] ?? null, $pending['user_id'], '2FA_FAILED');
    sendJson(401, ['ok' => false, 'message' => 'El código de acceso no es correcto.']);
}

$pdo->prepare('UPDATE users SET last_login_at = NOW() WHERE id = ?')
    ->execute([$pending['user_id']]);
logAuditEvent($pdo, $pending['organization_id'] ?? null, $pending['user_id'], 'LOGIN_SUCCESS', [
    'role' => $pending['role'] ?? 'user',
    'two_factor' => 'email_code',
]);

session_regenerate_id(true);
$_SESSION['user_id']         = $pending['user_id'];
$_SESSION['organization_id'] = $pending['organization_id'];
$_SESSION['role']            = $pending['role'];
unset($_SESSION['two_factor_pending']);

sendJson(200, [
    'ok'   => true,
    'user' => [
        'id'      => $pending['user_id'],
        'email'   => $pending['email'],
        'name'    => $pending['full_name'],
        'role'    => $pending['role'],
        'company' => $pending['company'],
        'planId'  => $pending['plan_id'],
    ],
]);
