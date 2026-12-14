<?php
declare(strict_types=1);

require_once __DIR__ . '/bootstrap.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendJson(405, ['ok' => false, 'message' => 'Método no permitido.']);
}

$body = getJsonBody();
verifyTurnstileToken($body['turnstileToken'] ?? null);
verifyRecaptchaToken($body['recaptchaToken'] ?? null);

$fullName    = trim((string)($body['fullName'] ?? ''));
$companyName = trim((string)($body['companyName'] ?? ''));
$taxId       = strtoupper(trim((string)($body['taxId'] ?? '')));
$email       = strtolower(trim((string)($body['email'] ?? '')));
$password    = (string)($body['password'] ?? '');

if (mb_strlen($fullName) < 2 || mb_strlen($fullName) > 80) {
    sendJson(400, ['ok' => false, 'message' => 'Introduce tu nombre completo.']);
}
if (mb_strlen($companyName) < 2 || mb_strlen($companyName) > 120) {
    sendJson(400, ['ok' => false, 'message' => 'Introduce el nombre de tu empresa o actividad autónoma.']);
}
if (mb_strlen($taxId) < 5 || mb_strlen($taxId) > 20 || !preg_match('/^[A-Z0-9-]+$/', $taxId)) {
    sendJson(400, ['ok' => false, 'message' => 'Introduce un NIF o CIF válido.']);
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($email) > 120) {
    sendJson(400, ['ok' => false, 'message' => 'Introduce un correo electrónico válido.']);
}
if (strlen($password) < 8 || strlen($password) > 128) {
    sendJson(400, ['ok' => false, 'message' => 'La contraseña debe tener al menos 8 caracteres.']);
}

$pdo = getDbConnection();
$cfg = getAppConfig();
$configuredAdminEmail = strtolower(trim((string)($cfg['admin_email'] ?? '')));
$assignedRole = ($configuredAdminEmail !== '' && $email === $configuredAdminEmail)
    ? 'admin'
    : 'company_admin';

// Comprobar correo duplicado
$check = $pdo->prepare('SELECT id FROM users WHERE email = ? LIMIT 1');
$check->execute([$email]);
if ($check->fetch()) {
    sendJson(409, ['ok' => false, 'message' => 'Ya existe una cuenta registrada con ese correo electrónico.']);
}

$orgId  = generateUuidV4();
$userId = generateUuidV4();
$roleId = generateUuidV4();
$planId = 'basico';

// Asegurar que existe el plan por si la BD está vacía
$planCheck = $pdo->prepare('SELECT id FROM plans WHERE id = ? LIMIT 1');
$planCheck->execute([$planId]);
if (!$planCheck->fetch()) {
    $fallbackPlan = $pdo->query('SELECT id FROM plans LIMIT 1')->fetch();
    if ($fallbackPlan) {
        $planId = $fallbackPlan['id'];
    } else {
        $pdo->prepare(
            'INSERT INTO plans (id, name, description, price_eur_month, price_eur_year, max_invoices_month, max_users, delivery_sla_hours)
             VALUES (?, ?, ?, 0, 0, 10, 2, 24)'
        )->execute(['gratuito', 'Plan Gratuito', 'Plan inicial']);
        $planId = 'gratuito';
    }
}

$pdo->beginTransaction();
try {
    $stmtOrg = $pdo->prepare(
        'INSERT INTO `organizations` (`id`, `fiscal_name`, `trade_name`, `tax_id_encrypted`, `tax_id_hash`, `country`, `current_plan_id`)
         VALUES (?, ?, ?, ?, ?, ?, ?)'
    );
    $stmtOrg->execute([
        $orgId,
        $companyName,
        $companyName,
        encryptField($taxId),
        hash('sha256', $taxId),
        'ES',
        $planId,
    ]);

    $stmtUser = $pdo->prepare(
        'INSERT INTO `users` (`id`, `organization_id`, `email`, `email_verified`, `password_hash`, `full_name`, `is_two_factor_enabled`, `preferred_language`, `is_active`, `last_login_at`)
         VALUES (?, ?, ?, 1, ?, ?, 0, ?, 1, NOW())'
    );
    $stmtUser->execute([
        $userId,
        $orgId,
        $email,
        hashPasswordSecure($password),
        $fullName,
        'es',
    ]);

    // Los nuevos usuarios se registran como company_admin (salvo que coincida exactamente con admin_email en config.php)
    $stmtRole = $pdo->prepare(
        'INSERT INTO `user_roles` (`id`, `user_id`, `role`) VALUES (?, ?, ?)'
    );
    $stmtRole->execute([$roleId, $userId, $assignedRole]);

    logAuditEvent($pdo, $orgId, $userId, 'REGISTER_SUCCESS', [
        'email'   => $email,
        'company' => $companyName,
        'role'    => $assignedRole,
    ]);

    $pdo->commit();
} catch (Throwable $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    sendJson(500, ['ok' => false, 'message' => 'Error al guardar el registro en la base de datos.']);
}

sendJson(201, [
    'ok'            => true,
    'requiresLogin' => true,
    'user'          => [
        'id'      => $userId,
        'email'   => $email,
        'name'    => $fullName,
        'role'    => $assignedRole,
        'company' => $companyName,
        'planId'  => $planId,
    ],
]);

