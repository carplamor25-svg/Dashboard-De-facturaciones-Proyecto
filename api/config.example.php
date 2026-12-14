<?php
/**
 * Plantilla de configuración para Plesk (PHP 8 + MariaDB + Cloudflare Turnstile).
 *
 * INSTRUCCIONES EN PLESK:
 * 1. Copia este archivo como `api/config.php` dentro de la carpeta raíz de tu web en Plesk.
 * 2. Rellena tus credenciales reales de MariaDB y tus claves de Cloudflare Turnstile.
 * 3. NUNCA subas `api/config.php` a GitHub (está bloqueado en .gitignore).
 */

return [
    // Conexión MariaDB (Plesk -> Bases de datos -> Información de la conexión)
    'db_host' => 'localhost',
    'db_port' => 3306,
    'db_name' => 'TU_BASE_DE_DATOS', // Ej: easymedia o dashboard_facturas
    'db_user' => 'carlos',
    'db_pass' => 'TU_CONTRASENA_DE_MARIADB',

    // Cloudflare Turnstile (Panel Cloudflare -> Turnstile -> Tu Widget)
    // Si aún no has creado el widget, déjalo vacío y créalo en Cloudflare -> Turnstile
    'turnstile_site_key'   => '',
    'turnstile_secret_key' => '',

    // Google reCAPTCHA v2 (Panel Google reCAPTCHA -> Crear sitio -> Casilla "No soy un robot")
    // La clave secreta solo se usa en el servidor; nunca la pongas en HTML o Git.
    'recaptcha_site_key'   => '',
    'recaptcha_secret_key' => '',

    // Clave interna para cifrado de NIF/CIF en BD (cámbiala por una cadena aleatoria larga)
    'encryption_key' => 'CAMBIAR_POR_CLAVE_SECRETA_ALEATORIA_MIN_32_CHARS',

    // Correo del único administrador (opcional): si pones aquí tu correo,
    // al registrarte en /app/ recibirás automáticamente el rol 'admin'.
    'admin_email' => '',

    // Remitente de los códigos 2FA. Debe existir como buzón en Plesk
    // o como remitente autorizado por tu proveedor de correo.
    'email_from'      => 'no-reply@TU-DOMINIO.es',
    'email_from_name' => 'Dashboard Facturas',

    // EmailJS REST API. Las claves se guardan solo en api/config.php.
    'emailjs_service_id'  => '',
    'emailjs_template_id' => '',
    'emailjs_public_key'  => '',
    'emailjs_private_key' => '',

    // SMTP autenticado de Plesk (opcional). Si smtp_pass está vacío,
    // se usa el mail() local de Plesk como respaldo.
    'smtp_host'   => 'localhost',
    'smtp_port'   => 587,
    'smtp_user'   => 'no-reply@TU-DOMINIO.es',
    'smtp_pass'   => '',
    'smtp_secure' => 'tls',
];

