<?php
declare(strict_types=1);

require_once __DIR__ . '/bootstrap.php';

$user = requireAuthenticatedUser();

if ($user['role'] !== 'admin') {
    sendJson(403, [
        'ok'      => false,
        'message' => 'Acceso denegado: panel reservado exclusivamente al administrador.',
    ]);
}

$pdo = getDbConnection();

$usersStmt = $pdo->query(
    'SELECT u.id, u.full_name AS name, u.email, u.is_active, u.created_at,
            o.fiscal_name AS company,
            COALESCE(
                (SELECT ur.role FROM user_roles ur WHERE ur.user_id = u.id
                 ORDER BY FIELD(ur.role, "admin", "company_admin", "auditor", "employee", "user") LIMIT 1),
                "user"
            ) AS role
     FROM users u
     INNER JOIN organizations o ON o.id = u.organization_id
     ORDER BY u.created_at DESC
     LIMIT 100'
);

$logsStmt = $pdo->query(
    'SELECT a.created_at AS time, a.event_type AS event,
            COALESCE(u.email, "sistema") AS user,
            a.ip_address AS ip, a.details
     FROM audit_logs a
     LEFT JOIN users u ON u.id = a.user_id
     ORDER BY a.created_at DESC
     LIMIT 50'
);

$logs = array_map(static function (array $row): array {
    $details = $row['details'];
    if (is_string($details) && $details !== '') {
        $decoded = json_decode($details, true);
        if (is_array($decoded)) {
            $details = json_encode($decoded, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        }
    }
    $row['details'] = $details ?: '-';
    return $row;
}, $logsStmt->fetchAll());

sendJson(200, [
    'ok'        => true,
    'users'     => $usersStmt->fetchAll(),
    'auditLogs' => $logs,
]);

