<?php
declare(strict_types=1);

require_once __DIR__ . '/bootstrap.php';

if (!empty($_SESSION['user_id'])) {
    try {
        $pdo = getDbConnection();
        logAuditEvent($pdo, $_SESSION['organization_id'] ?? null, $_SESSION['user_id'], 'LOGOUT');
    } catch (Throwable $e) {
        // Ignorar si falla
    }
}

$_SESSION = [];
if (ini_get('session.use_cookies')) {
    $params = session_get_cookie_params();
    setcookie(session_name(), '', time() - 42000, $params['path'], $params['domain'], $params['secure'], $params['httponly']);
}
session_destroy();

sendJson(200, ['ok' => true]);

