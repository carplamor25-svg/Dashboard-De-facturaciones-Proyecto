<?php
declare(strict_types=1);

ini_set('display_errors', '0');
ini_set('log_errors', '1');

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Referrer-Policy: no-referrer');
header('Permissions-Policy: camera=(), microphone=(), geolocation=()');
header("Content-Security-Policy: default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'");

$isHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
    || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');

if (session_status() === PHP_SESSION_NONE) {
    ini_set('session.use_strict_mode', '1');
    session_set_cookie_params([
        'lifetime' => 0,
        'path'     => '/',
        'secure'   => $isHttps,
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
}

function sendJson(int $status, array $payload): void
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function getAppConfig(): array
{
    static $cfg = null;
    if ($cfg !== null) {
        return $cfg;
    }

    $configPath = __DIR__ . '/config.php';
    if (!file_exists($configPath)) {
        sendJson(503, [
            'ok'      => false,
            'code'    => 'CONFIG_MISSING',
            'message' => 'Falta configurar api/config.php en Plesk con la base de datos MariaDB y Cloudflare Turnstile.',
        ]);
    }

    $loaded = require $configPath;
    if (!is_array($loaded)) {
        sendJson(500, [
            'ok'      => false,
            'code'    => 'CONFIG_INVALID',
            'message' => 'El archivo api/config.php no devuelve un array válido.',
        ]);
    }

    $cfg = $loaded;
    return $cfg;
}

function getOptionalAppConfig(): ?array
{
    $configPath = __DIR__ . '/config.php';
    if (!file_exists($configPath)) {
        return null;
    }
    $loaded = require $configPath;
    return is_array($loaded) ? $loaded : null;
}

function getDbConnection(): PDO
{
    static $pdo = null;
    if ($pdo !== null) {
        return $pdo;
    }

    $cfg = getAppConfig();
    $host = $cfg['db_host'] ?? 'localhost';
    $port = (int)($cfg['db_port'] ?? 3306);
    $name = $cfg['db_name'] ?? '';
    $user = $cfg['db_user'] ?? '';
    $pass = $cfg['db_pass'] ?? '';

    if ($name === '' || $name === 'TU_BASE_DE_DATOS' || $user === '') {
        sendJson(503, [
            'ok'      => false,
            'code'    => 'DB_NOT_CONFIGURED',
            'message' => 'Configura db_name, db_user y db_pass reales en api/config.php.',
        ]);
    }

    $options = [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ];

    $hostsToTry = [$host];
    if (strtolower($host) === 'localhost') {
        $hostsToTry[] = '127.0.0.1';
    } elseif ($host === '127.0.0.1') {
        $hostsToTry[] = 'localhost';
    }

    $lastException = null;
    foreach ($hostsToTry as $tryHost) {
        $dsn = sprintf('mysql:host=%s;port=%d;dbname=%s;charset=utf8mb4', $tryHost, $port, $name);
        try {
            $pdo = new PDO($dsn, $user, $pass, $options);
            return $pdo;
        } catch (PDOException $e) {
            $lastException = $e;
        }
    }

    $driverCode = (int)($lastException?->errorInfo[1] ?? 0);
    $detail = 'No se pudo conectar a MariaDB. Revisa api/config.php en Plesk.';
    if ($driverCode === 1045) {
        $detail = 'Usuario o contraseña de MariaDB incorrectos en api/config.php (código 1045).';
    } elseif ($driverCode === 1049) {
        $detail = 'La base de datos indicada en db_name no existe en MariaDB (código 1049).';
    } elseif ($driverCode === 1044) {
        $detail = 'El usuario de MariaDB no tiene permisos sobre esa base de datos (código 1044).';
    } elseif ($driverCode === 2002) {
        $detail = 'No se encuentra el servidor MariaDB en db_host/db_port (código 2002).';
    }

    sendJson(503, [
        'ok'      => false,
        'code'    => 'DB_CONNECTION_ERROR',
        'message' => $detail,
    ]);
}

function getJsonBody(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return [];
    }
    $data = json_decode($raw, true);
    if (!is_array($data)) {
        sendJson(400, ['ok' => false, 'message' => 'JSON inválido en la petición.']);
    }
    return $data;
}

function requireSameOrigin(): void
{
    $origin = trim((string)($_SERVER['HTTP_ORIGIN'] ?? ''));
    if ($origin === '') {
        return;
    }

    $scheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https')
        ? 'https'
        : 'http';
    $host = (string)($_SERVER['HTTP_HOST'] ?? '');
    $expected = $scheme . '://' . $host;

    if (!hash_equals($expected, $origin)) {
        sendJson(403, [
            'ok'      => false,
            'code'    => 'INVALID_ORIGIN',
            'message' => 'La petición no procede del mismo sitio.',
        ]);
    }
}

function generateUuidV4(): string
{
    $data = random_bytes(16);
    $data[6] = chr((ord($data[6]) & 0x0f) | 0x40);
    $data[8] = chr((ord($data[8]) & 0x3f) | 0x80);
    return vsprintf('%s%s-%s-%s-%s-%s%s%s', str_split(bin2hex($data), 4));
}

function getClientIp(): string
{
    $candidates = [
        $_SERVER['HTTP_CF_CONNECTING_IP'] ?? null,
        $_SERVER['HTTP_X_FORWARDED_FOR'] ?? null,
        $_SERVER['REMOTE_ADDR'] ?? null,
    ];
    foreach ($candidates as $ip) {
        if (!$ip) {
            continue;
        }
        $first = trim(explode(',', $ip)[0]);
        if (filter_var($first, FILTER_VALIDATE_IP)) {
            return $first;
        }
    }
    return '0.0.0.0';
}

function isTurnstileConfigured(array $cfg): bool
{
    $site = trim((string)($cfg['turnstile_site_key'] ?? ''));
    $secret = trim((string)($cfg['turnstile_secret_key'] ?? ''));
    return $site !== '' && $secret !== '' && !str_starts_with($site, 'TU_') && !str_starts_with($secret, 'TU_');
}

function isRecaptchaConfigured(array $cfg): bool
{
    $site = trim((string)($cfg['recaptcha_site_key'] ?? ''));
    $secret = trim((string)($cfg['recaptcha_secret_key'] ?? ''));
    return $site !== '' && $secret !== ''
        && !str_starts_with($site, 'TU_')
        && !str_starts_with($secret, 'TU_');
}

function postCaptchaVerification(string $url, array $fields): string|false
{
    $postFields = http_build_query($fields);

    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_POST           => true,
            CURLOPT_POSTFIELDS     => $postFields,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT        => 8,
            CURLOPT_HTTPHEADER     => ['Content-Type: application/x-www-form-urlencoded'],
        ]);
        $responseBody = curl_exec($ch);
        curl_close($ch);
        return $responseBody;
    }

    $ctx = stream_context_create([
        'http' => [
            'method'  => 'POST',
            'header'  => "Content-Type: application/x-www-form-urlencoded\r\n",
            'content' => $postFields,
            'timeout' => 8,
        ],
    ]);
    return @file_get_contents($url, false, $ctx);
}

function verifyTurnstileToken(?string $token): void
{
    $cfg = getAppConfig();
    if (!isTurnstileConfigured($cfg)) {
        return;
    }

    $token = trim((string)$token);
    if ($token === '') {
        sendJson(400, [
            'ok'      => false,
            'code'    => 'TURNSTILE_REQUIRED',
            'message' => 'Completa la verificación de seguridad de Cloudflare Turnstile.',
        ]);
    }

    $responseBody = postCaptchaVerification(
        'https://challenges.cloudflare.com/turnstile/v0/siteverify',
        [
            'secret'   => $cfg['turnstile_secret_key'],
            'response' => $token,
            'remoteip' => getClientIp(),
        ]
    );

    if ($responseBody === false) {
        sendJson(502, [
            'ok'      => false,
            'code'    => 'TURNSTILE_UNREACHABLE',
            'message' => 'No se pudo validar el captcha con Cloudflare.',
        ]);
    }

    $result = json_decode($responseBody, true);
    if (!is_array($result) || empty($result['success'])) {
        sendJson(403, [
            'ok'      => false,
            'code'    => 'TURNSTILE_FAILED',
            'message' => 'Verificación de Cloudflare Turnstile rechazada o caducada. Vuelve a intentarlo.',
        ]);
    }
}

function verifyRecaptchaToken(?string $token): void
{
    $cfg = getAppConfig();
    if (!isRecaptchaConfigured($cfg)) {
        return;
    }

    $token = trim((string)$token);
    if ($token === '') {
        sendJson(400, [
            'ok'      => false,
            'code'    => 'RECAPTCHA_REQUIRED',
            'message' => 'Completa la casilla "No soy un robot" de Google.',
        ]);
    }

    $responseBody = postCaptchaVerification(
        'https://www.google.com/recaptcha/api/siteverify',
        [
            'secret'   => $cfg['recaptcha_secret_key'],
            'response' => $token,
            'remoteip' => getClientIp(),
        ]
    );

    if ($responseBody === false) {
        sendJson(502, [
            'ok'      => false,
            'code'    => 'RECAPTCHA_UNREACHABLE',
            'message' => 'No se pudo validar el captcha con Google.',
        ]);
    }

    $result = json_decode($responseBody, true);
    if (!is_array($result) || empty($result['success'])) {
        sendJson(403, [
            'ok'      => false,
            'code'    => 'RECAPTCHA_FAILED',
            'message' => 'Verificación de Google reCAPTCHA rechazada o caducada. Vuelve a intentarlo.',
        ]);
    }
}

function encryptField(string $plaintext): string
{
    $cfg = getAppConfig();
    $keyRaw = (string)($cfg['encryption_key'] ?? 'default-key');
    $key = hash('sha256', $keyRaw, true);
    $iv = random_bytes(16);
    $cipher = openssl_encrypt($plaintext, 'AES-256-CBC', $key, OPENSSL_RAW_DATA, $iv);
    if ($cipher === false) {
        return base64_encode($plaintext);
    }
    return base64_encode($iv . $cipher);
}

function hashPasswordSecure(string $password): string
{
    if (defined('PASSWORD_ARGON2ID')) {
        return password_hash($password, PASSWORD_ARGON2ID);
    }
    return password_hash($password, PASSWORD_DEFAULT);
}

function sendTwoFactorEmail(string $recipient, string $code): void
{
    $cfg = getAppConfig();
    $from = trim((string)($cfg['email_from'] ?? ''));
    $fromName = trim((string)($cfg['email_from_name'] ?? 'Dashboard Facturas'));
    $emailJsServiceId = trim((string)($cfg['emailjs_service_id'] ?? ''));
    $emailJsTemplateId = trim((string)($cfg['emailjs_template_id'] ?? ''));
    $emailJsPublicKey = trim((string)($cfg['emailjs_public_key'] ?? ''));
    $emailJsPrivateKey = trim((string)($cfg['emailjs_private_key'] ?? ''));
    $smtpPass = trim((string)($cfg['smtp_pass'] ?? ''));

    if ($from === '' || !filter_var($from, FILTER_VALIDATE_EMAIL)) {
        unset($_SESSION['two_factor_pending']);
        sendJson(503, [
            'ok'      => false,
            'code'    => 'EMAIL_NOT_CONFIGURED',
            'message' => 'Configura email_from en api/config.php para enviar el código de acceso.',
        ]);
    }

    $subject = 'Tu código de acceso - Dashboard Facturas';
    $body = "Hola,\n\n"
        . "Tu código de acceso es: {$code}\n\n"
        . "Caduca en 10 minutos. Si no has solicitado este acceso, ignora este correo.\n\n"
        . "Dashboard de Facturaciones";

    if ($emailJsServiceId !== '' && $emailJsTemplateId !== '' && $emailJsPublicKey !== '') {
        try {
            sendEmailJsEmail(
                $emailJsServiceId,
                $emailJsTemplateId,
                $emailJsPublicKey,
                $emailJsPrivateKey,
                $recipient,
                $code,
                $fromName
            );
            return;
        } catch (Throwable $e) {
            unset($_SESSION['two_factor_pending']);
            error_log('EmailJS 2FA failed: ' . $e->getMessage());
            sendJson(502, [
                'ok'      => false,
                'code'    => 'EMAIL_SEND_FAILED',
                'message' => 'EmailJS rechazó el envío del código. Revisa Service ID, Template ID y claves.',
            ]);
        }
    }

    if ($smtpPass !== '') {
        try {
            sendSmtpEmail($cfg, $recipient, $from, $fromName, $subject, $body);
            return;
        } catch (Throwable $e) {
            unset($_SESSION['two_factor_pending']);
            error_log('SMTP 2FA failed: ' . $e->getMessage());
            sendJson(502, [
                'ok'      => false,
                'code'    => 'EMAIL_SEND_FAILED',
                'message' => 'No se pudo enviar el código por SMTP. Revisa la configuración de correo de Plesk.',
            ]);
        }

    }

    $headers = [
        'From: ' . $fromName . ' <' . $from . '>',
        'Reply-To: ' . $from,
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=UTF-8',
        'X-Mailer: PHP/' . PHP_VERSION,
    ];

    if (!@mail($recipient, $subject, $body, implode("\r\n", $headers), '-f' . $from)) {
        unset($_SESSION['two_factor_pending']);
        sendJson(502, [
            'ok'      => false,
            'code'    => 'EMAIL_SEND_FAILED',
            'message' => 'No se pudo enviar el código por correo. Revisa la configuración de correo de Plesk.',
        ]);
    }
}

function sendEmailJsEmail(
    string $serviceId,
    string $templateId,
    string $publicKey,
    string $privateKey,
    string $recipient,
    string $code,
    string $fromName
): void {
    $payload = [
        'service_id' => $serviceId,
        'template_id' => $templateId,
        'user_id' => $publicKey,
        'template_params' => [
            'to_email' => $recipient,
            'code' => $code,
            'from_name' => $fromName,
            'expiry_minutes' => 10,
        ],
    ];

    if ($privateKey !== '') {
        $payload['accessToken'] = $privateKey;
    }

    $json = json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    if ($json === false) {
        throw new RuntimeException('No se pudo preparar la solicitud de EmailJS');
    }

    $response = postJsonRequest(
        'https://api.emailjs.com/api/v1.0/email/send',
        $json,
        ['Content-Type: application/json']
    );

    if ($response['status'] !== 200) {
        throw new RuntimeException(
            'EmailJS HTTP ' . $response['status'] . ': ' . substr($response['body'], 0, 300)
        );
    }
}

function postJsonRequest(string $url, string $payload, array $headers): array
{
    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        if ($ch !== false) {
            curl_setopt_array($ch, [
                CURLOPT_POST           => true,
                CURLOPT_POSTFIELDS     => $payload,
                CURLOPT_HTTPHEADER     => $headers,
                CURLOPT_RETURNTRANSFER => true,
                CURLOPT_TIMEOUT        => 10,
            ]);
            $body = curl_exec($ch);
            $status = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
            curl_close($ch);
            if ($body !== false && $status > 0) {
                return ['status' => $status, 'body' => (string)$body];
            }
        }
    }

    $context = stream_context_create([
        'http' => [
            'method'  => 'POST',
            'header'  => implode("\r\n", $headers) . "\r\n",
            'content' => $payload,
            'timeout' => 10,
            'ignore_errors' => true,
        ],
    ]);
    $body = @file_get_contents($url, false, $context);
    $status = 0;
    if (isset($http_response_header[0]) && preg_match('/\s([0-9]{3})\s/', $http_response_header[0], $matches)) {
        $status = (int)$matches[1];
    }

    if ($body === false || $status === 0) {
        throw new RuntimeException('No se pudo conectar con el servicio de correo');
    }

    return ['status' => $status, 'body' => (string)$body];
}

function sendSmtpEmail(array $cfg, string $recipient, string $from, string $fromName, string $subject, string $body): void
{
    $host = trim((string)($cfg['smtp_host'] ?? 'localhost'));
    $port = (int)($cfg['smtp_port'] ?? 587);
    $user = trim((string)($cfg['smtp_user'] ?? $from));
    $pass = (string)($cfg['smtp_pass'] ?? '');
    $secure = strtolower(trim((string)($cfg['smtp_secure'] ?? 'tls')));

    if ($host === '' || $port < 1 || $user === '' || $pass === '') {
        throw new RuntimeException('Faltan datos SMTP');
    }

    $transport = $secure === 'ssl' ? 'ssl' : 'tcp';
    $socket = @stream_socket_client(
        $transport . '://' . $host . ':' . $port,
        $errno,
        $error,
        10,
        STREAM_CLIENT_CONNECT
    );
    if ($socket === false) {
        throw new RuntimeException('No se pudo conectar con SMTP: ' . $error);
    }

    stream_set_timeout($socket, 10);
    smtpReadResponse($socket, [220]);
    smtpCommand($socket, 'EHLO ' . gethostname(), [250]);

    if ($secure === 'tls') {
        smtpCommand($socket, 'STARTTLS', [220]);
        if (!stream_socket_enable_crypto($socket, true, STREAM_CRYPTO_METHOD_TLS_CLIENT)) {
            fclose($socket);
            throw new RuntimeException('No se pudo activar TLS');
        }
        smtpCommand($socket, 'EHLO ' . gethostname(), [250]);
    }

    smtpCommand($socket, 'AUTH LOGIN', [334]);
    smtpCommand($socket, base64_encode($user), [334]);
    smtpCommand($socket, base64_encode($pass), [235]);
    smtpCommand($socket, 'MAIL FROM:<' . $from . '>', [250]);
    smtpCommand($socket, 'RCPT TO:<' . $recipient . '>', [250, 251]);
    smtpCommand($socket, 'DATA', [354]);

    $encodedSubject = '=?UTF-8?B?' . base64_encode($subject) . '?=';
    $message = 'From: ' . $fromName . ' <' . $from . ">\r\n"
        . 'To: <' . $recipient . ">\r\n"
        . 'Subject: ' . $encodedSubject . "\r\n"
        . "MIME-Version: 1.0\r\n"
        . "Content-Type: text/plain; charset=UTF-8\r\n"
        . "Content-Transfer-Encoding: 8bit\r\n"
        . "X-Mailer: PHP/" . PHP_VERSION . "\r\n\r\n"
        . str_replace(["\r\n", "\n"], "\r\n", $body)
        . "\r\n.\r\n";

    fwrite($socket, $message);
    smtpReadResponse($socket, [250]);
    smtpCommand($socket, 'QUIT', [221]);
    fclose($socket);
}

function smtpCommand($socket, string $command, array $expectedCodes): void
{
    fwrite($socket, $command . "\r\n");
    smtpReadResponse($socket, $expectedCodes);
}

function smtpReadResponse($socket, array $expectedCodes): void
{
    $response = '';
    while (!feof($socket)) {
        $line = fgets($socket, 515);
        if ($line === false) {
            break;
        }
        $response .= $line;
        if (strlen($line) >= 4 && $line[3] === ' ') {
            break;
        }
    }

    $code = (int)substr($response, 0, 3);
    if (!in_array($code, $expectedCodes, true)) {
        throw new RuntimeException('Respuesta SMTP inesperada: ' . trim($response));
    }
}

function logAuditEvent(PDO $pdo, ?string $orgId, ?string $userId, string $eventType, array $details = []): void
{
    try {
        $stmt = $pdo->prepare(
            'INSERT INTO `audit_logs` (`id`, `organization_id`, `user_id`, `event_type`, `ip_address`, `user_agent`, `country_code`, `details`)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
        );
        $stmt->execute([
            generateUuidV4(),
            $orgId,
            $userId,
            $eventType,
            getClientIp(),
            substr((string)($_SERVER['HTTP_USER_AGENT'] ?? 'Unknown'), 0, 500),
            substr((string)($_SERVER['HTTP_CF_IPCOUNTRY'] ?? ''), 0, 5) ?: null,
            json_encode($details, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
        ]);
    } catch (Throwable $e) {
        // No interrumpir flujo principal si falla auditoría secundaria
    }
}

function requireAuthenticatedUser(): array
{
    if (empty($_SESSION['user_id'])) {
        sendJson(401, [
            'ok'      => false,
            'code'    => 'UNAUTHORIZED',
            'message' => 'Debes iniciar sesión para continuar.',
        ]);
    }

    $pdo = getDbConnection();
    $stmt = $pdo->prepare(
        'SELECT u.id, u.organization_id, u.email, u.full_name, u.is_active,
                o.fiscal_name, o.current_plan_id,
                COALESCE(
                    (SELECT ur.role FROM user_roles ur WHERE ur.user_id = u.id
                     ORDER BY FIELD(ur.role, "admin", "company_admin", "auditor", "employee", "user") LIMIT 1),
                    "user"
                ) AS role
         FROM users u
         INNER JOIN organizations o ON o.id = u.organization_id
         WHERE u.id = ?
         LIMIT 1'
    );
    $stmt->execute([$_SESSION['user_id']]);
    $user = $stmt->fetch();

    if (!$user || !(bool)$user['is_active']) {
        $_SESSION = [];
        session_destroy();
        sendJson(401, ['ok' => false, 'message' => 'Sesión no válida o usuario desactivado.']);
    }

    $_SESSION['role'] = $user['role'];
    $_SESSION['organization_id'] = $user['organization_id'];

    return $user;
}

