<?php
declare(strict_types=1);

require_once __DIR__ . '/bootstrap.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendJson(405, ['ok' => false, 'message' => 'Método no permitido.']);
}

$body = getJsonBody();
requireSameOrigin();
verifyTurnstileToken($body['turnstileToken'] ?? null);
verifyRecaptchaToken($body['recaptchaToken'] ?? null);

$email    = strtolower(trim((string)($body['email'] ?? '')));
$password = (string)($body['password'] ?? '');

if (!filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($email) > 120
    || strlen($password) < 8 || strlen($password) > 128) {
    sendJson(400, ['ok' => false, 'message' => 'Introduce un correo electrónico y una contraseña válidos.']);
}

$pdo = getDbConnection();

$stmt = $pdo->prepare(
    'SELECT u.id, u.organization_id, u.email, u.password_hash, u.full_name, u.failed_login_attempts,
            u.lockout_until, u.is_active,
            o.fiscal_name, o.current_plan_id,
            COALESCE(
                (SELECT ur.role FROM user_roles ur WHERE ur.user_id = u.id
                 ORDER BY FIELD(ur.role, "admin", "company_admin", "auditor", "employee", "user") LIMIT 1),
                "user"
            ) AS role
     FROM users u
     INNER JOIN organizations o ON o.id = u.organization_id
     WHERE u.email = ?
     LIMIT 1'
);
$stmt->execute([$email]);
$user = $stmt->fetch();

if (!$user) {
    logAuditEvent($pdo, null, null, 'LOGIN_FAILED', ['email' => $email, 'reason' => 'USER_NOT_FOUND']);
    sendJson(401, ['ok' => false, 'message' => 'Correo o contraseña incorrectos.']);
}

if (!(bool)$user['is_active']) {
    sendJson(403, ['ok' => false, 'message' => 'Esta cuenta está desactivada.']);
}

if (!empty($user['lockout_until']) && strtotime($user['lockout_until']) > time()) {
    sendJson(429, ['ok' => false, 'message' => 'Cuenta bloqueada temporalmente por demasiados intentos. Espera unos minutos.']);
}

if (!password_verify($password, $user['password_hash'])) {
    $attempts = ((int)$user['failed_login_attempts']) + 1;
    $lockUntil = $attempts >= 5 ? date('Y-m-d H:i:s', time() + 900) : null;

    $pdo->prepare('UPDATE users SET failed_login_attempts = ?, lockout_until = ? WHERE id = ?')
        ->execute([$attempts, $lockUntil, $user['id']]);

    logAuditEvent($pdo, $user['organization_id'], $user['id'], 'LOGIN_FAILED', ['attempts' => $attempts]);
    sendJson(401, ['ok' => false, 'message' => 'Correo o contraseña incorrectos.']);
}

$pdo->prepare('UPDATE users SET failed_login_attempts = 0, lockout_until = NULL WHERE id = ?')
    ->execute([$user['id']]);

if ($user['role'] === 'admin') {
    $pdo->prepare('UPDATE users SET last_login_at = NOW() WHERE id = ?')->execute([$user['id']]);
    logAuditEvent($pdo, $user['organization_id'], $user['id'], 'LOGIN_SUCCESS', [
        'role' => $user['role'],
        'two_factor' => 'bypassed_superadmin',
    ]);

    session_regenerate_id(true);
    $_SESSION['user_id']         = $user['id'];
    $_SESSION['organization_id'] = $user['organization_id'];
    $_SESSION['role']            = $user['role'];
    unset($_SESSION['two_factor_pending']);

    sendJson(200, [
        'ok'   => true,
        'user' => [
            'id'      => $user['id'],
            'email'   => $user['email'],
            'name'    => $user['full_name'],
            'role'    => $user['role'],
            'company' => $user['fiscal_name'],
            'planId'  => $user['current_plan_id'],
        ],
    ]);
}

$code = str_pad((string)random_int(0, 999999), 6, '0', STR_PAD_LEFT);
$_SESSION['two_factor_pending'] = [
    'user_id'         => $user['id'],
    'organization_id' => $user['organization_id'],
    'email'           => $user['email'],
    'full_name'       => $user['full_name'],
    'role'            => $user['role'],
    'company'         => $user['fiscal_name'],
    'plan_id'         => $user['current_plan_id'],
    'code_hash'       => hash('sha256', $code),
    'expires_at'      => time() + 600,
    'attempts'        => 0,
];

sendTwoFactorEmail($user['email'], $code);
logAuditEvent($pdo, $user['organization_id'], $user['id'], '2FA_CHALLENGE_SENT', [
    'role' => $user['role'],
]);

sendJson(200, [
    'ok'             => true,
    'requiresTwoFactor' => true,
    'message'        => 'Código de acceso enviado al correo electrónico asociado a la cuenta.',
]);

