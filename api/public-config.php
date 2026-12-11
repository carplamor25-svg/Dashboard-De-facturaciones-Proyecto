<?php
declare(strict_types=1);

require_once __DIR__ . '/bootstrap.php';

$cfg = getOptionalAppConfig();
$configured = $cfg !== null
    && !empty($cfg['db_name'])
    && $cfg['db_name'] !== 'TU_BASE_DE_DATOS';

$turnstileSiteKey = ($cfg && isTurnstileConfigured($cfg))
    ? trim((string)$cfg['turnstile_site_key'])
    : '';
$recaptchaSiteKey = ($cfg && isRecaptchaConfigured($cfg))
    ? trim((string)$cfg['recaptcha_site_key'])
    : '';

sendJson(200, [
    'ok'               => true,
    'configured'       => $configured,
    'turnstileEnabled' => $turnstileSiteKey !== '',
    'turnstileSiteKey' => $turnstileSiteKey,
    'recaptchaEnabled' => $recaptchaSiteKey !== '',
    'recaptchaSiteKey' => $recaptchaSiteKey,
]);

