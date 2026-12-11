<?php
declare(strict_types=1);

require_once __DIR__ . '/bootstrap.php';

if (empty($_SESSION['user_id'])) {
    sendJson(200, ['ok' => true, 'authenticated' => false]);
}

$user = requireAuthenticatedUser();

sendJson(200, [
    'ok'            => true,
    'authenticated' => true,
    'user'          => [
        'id'      => $user['id'],
        'email'   => $user['email'],
        'name'    => $user['full_name'],
        'role'    => $user['role'],
        'company' => $user['fiscal_name'],
        'planId'  => $user['current_plan_id'],
    ],
]);

