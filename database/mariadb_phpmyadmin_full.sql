-- ==============================================================================
-- DASHBOARD DE FACTURACIONES Y NÓMINAS
-- SCRIPT COMPLETO PARA MARIADB / phpMyAdmin (Plesk - ProfesionalHosting)
-- Incluye: 19 Tablas (InnoDB utf8mb4) + Datos Demo + Triggers de Auditoría
-- NOTA: MariaDB no soporta Row-Level Security (RLS) nativo de PostgreSQL;
--       el aislamiento multitenant por organization_id se aplica en el backend.
-- ==============================================================================

SET NAMES utf8mb4;
SET TIME_ZONE = '+00:00';
SET FOREIGN_KEY_CHECKS = 0;

-- Limpieza segura para permitir re-importación limpia en caso de reintento
DROP TABLE IF EXISTS `api_keys`;
DROP TABLE IF EXISTS `notifications`;
DROP TABLE IF EXISTS `jobs`;
DROP TABLE IF EXISTS `data_requests`;
DROP TABLE IF EXISTS `consents`;
DROP TABLE IF EXISTS `audit_deletions`;
DROP TABLE IF EXISTS `audit_logs`;
DROP TABLE IF EXISTS `ai_advice`;
DROP TABLE IF EXISTS `reports`;
DROP TABLE IF EXISTS `payslips`;
DROP TABLE IF EXISTS `invoice_lines`;
DROP TABLE IF EXISTS `invoices`;
DROP TABLE IF EXISTS `uploads`;
DROP TABLE IF EXISTS `payments`;
DROP TABLE IF EXISTS `subscriptions`;
DROP TABLE IF EXISTS `user_roles`;
DROP TABLE IF EXISTS `users`;
DROP TABLE IF EXISTS `organizations`;
DROP TABLE IF EXISTS `plans`;

-- ------------------------------------------------------------------------------
-- 1. Tabla de Planes de Suscripción
-- ------------------------------------------------------------------------------
CREATE TABLE `plans` (
    `id` VARCHAR(50) NOT NULL,
    `name` VARCHAR(100) NOT NULL,
    `description` TEXT NULL,
    `price_eur_month` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    `price_eur_year` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    `max_invoices_month` INT NOT NULL DEFAULT 10,
    `max_users` INT NOT NULL DEFAULT 1,
    `delivery_sla_hours` INT NOT NULL DEFAULT 24,
    `has_payslip_audit` TINYINT(1) NOT NULL DEFAULT 0,
    `has_telegram_bot` TINYINT(1) NOT NULL DEFAULT 0,
    `has_api_access` TINYINT(1) NOT NULL DEFAULT 0,
    `is_active` TINYINT(1) NOT NULL DEFAULT 1,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 2. Tabla de Organizaciones (Empresas o Autónomos clientes)
-- ------------------------------------------------------------------------------
CREATE TABLE `organizations` (
    `id` CHAR(36) NOT NULL DEFAULT (UUID()),
    `fiscal_name` VARCHAR(255) NOT NULL,
    `trade_name` VARCHAR(255) NULL,
    `tax_id_encrypted` TEXT NOT NULL,
    `tax_id_hash` VARCHAR(64) NOT NULL,
    `address` TEXT NULL,
    `postal_code` VARCHAR(10) NULL,
    `city` VARCHAR(100) NULL,
    `country` VARCHAR(2) NOT NULL DEFAULT 'ES',
    `current_plan_id` VARCHAR(50) NOT NULL DEFAULT 'gratuito',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    INDEX `idx_orgs_tax_id_hash` (`tax_id_hash`),
    CONSTRAINT `fk_orgs_plan` FOREIGN KEY (`current_plan_id`) REFERENCES `plans` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 3. Tabla de Usuarios y Perfiles
-- ------------------------------------------------------------------------------
CREATE TABLE `users` (
    `id` CHAR(36) NOT NULL DEFAULT (UUID()),
    `organization_id` CHAR(36) NOT NULL,
    `email` VARCHAR(255) NOT NULL,
    `email_verified` TINYINT(1) NOT NULL DEFAULT 0,
    `email_verification_token` VARCHAR(128) NULL,
    `email_verification_expires` DATETIME NULL,
    `password_hash` VARCHAR(255) NOT NULL,
    `full_name` VARCHAR(150) NOT NULL,
    `phone_encrypted` TEXT NULL,
    `totp_secret_encrypted` TEXT NULL,
    `is_two_factor_enabled` TINYINT(1) NOT NULL DEFAULT 0,
    `recovery_codes_hashes` JSON NULL,
    `webauthn_credentials` JSON NULL,
    `preferred_language` VARCHAR(5) NOT NULL DEFAULT 'es',
    `password_reset_token` VARCHAR(128) NULL,
    `password_reset_expires` DATETIME NULL,
    `failed_login_attempts` INT NOT NULL DEFAULT 0,
    `lockout_until` DATETIME NULL,
    `last_login_at` DATETIME NULL,
    `is_active` TINYINT(1) NOT NULL DEFAULT 1,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_users_email` (`email`),
    INDEX `idx_users_org` (`organization_id`),
    INDEX `idx_users_email` (`email`),
    CONSTRAINT `fk_users_org` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 4. Tabla de Asignación de Roles (RBAC)
-- ------------------------------------------------------------------------------
CREATE TABLE `user_roles` (
    `id` CHAR(36) NOT NULL DEFAULT (UUID()),
    `user_id` CHAR(36) NOT NULL,
    `role` ENUM('user', 'employee', 'company_admin', 'admin', 'auditor') NOT NULL DEFAULT 'user',
    `granted_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_user_role` (`user_id`, `role`),
    INDEX `idx_user_roles_lookup` (`user_id`, `role`),
    CONSTRAINT `fk_user_roles_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 5. Suscripciones y Pagos
-- ------------------------------------------------------------------------------
CREATE TABLE `subscriptions` (
    `id` CHAR(36) NOT NULL DEFAULT (UUID()),
    `organization_id` CHAR(36) NOT NULL,
    `plan_id` VARCHAR(50) NOT NULL,
    `status` ENUM('trialing', 'active', 'past_due', 'canceled', 'unpaid') NOT NULL DEFAULT 'active',
    `external_subscription_id` VARCHAR(100) NULL,
    `current_period_start` DATETIME NOT NULL,
    `current_period_end` DATETIME NOT NULL,
    `cancel_at_period_end` TINYINT(1) NOT NULL DEFAULT 0,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    CONSTRAINT `fk_subs_org` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_subs_plan` FOREIGN KEY (`plan_id`) REFERENCES `plans` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `payments` (
    `id` CHAR(36) NOT NULL DEFAULT (UUID()),
    `organization_id` CHAR(36) NOT NULL,
    `amount_eur` DECIMAL(10,2) NOT NULL CHECK (`amount_eur` >= 0),
    `status` VARCHAR(50) NOT NULL,
    `payment_method` VARCHAR(50) NOT NULL,
    `invoice_number` VARCHAR(100) NULL,
    `external_payment_id` VARCHAR(100) NULL,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    CONSTRAINT `fk_payments_org` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 6. Subidas de Archivos Temporales (Política de Borrado Seguro)
-- ------------------------------------------------------------------------------
CREATE TABLE `uploads` (
    `id` CHAR(36) NOT NULL DEFAULT (UUID()),
    `organization_id` CHAR(36) NOT NULL,
    `uploaded_by` CHAR(36) NOT NULL,
    `original_filename` VARCHAR(255) NOT NULL,
    `file_type_declared` VARCHAR(100) NOT NULL,
    `file_type_detected` VARCHAR(100) NOT NULL,
    `file_size_bytes` BIGINT NOT NULL CHECK (`file_size_bytes` > 0 AND `file_size_bytes` <= 25000000),
    `storage_temp_path` TEXT NOT NULL,
    `file_sha256` VARCHAR(64) NOT NULL,
    `status` ENUM('SUBIDO', 'EN_COLA', 'PROCESANDO_IA', 'AUDITADO_FISCAL', 'GENERADO', 'DESTRUIDO_SEGURO', 'ERROR') NOT NULL DEFAULT 'SUBIDO',
    `shredded_at` DATETIME NULL,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `expires_at` DATETIME NOT NULL DEFAULT (CURRENT_TIMESTAMP + INTERVAL 24 HOUR),
    PRIMARY KEY (`id`),
    INDEX `idx_uploads_org_status` (`organization_id`, `status`),
    CONSTRAINT `fk_uploads_org` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_uploads_user` FOREIGN KEY (`uploaded_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 7. Facturas Procesadas (Datos Normalizados Extraídos por IA)
-- ------------------------------------------------------------------------------
CREATE TABLE `invoices` (
    `id` CHAR(36) NOT NULL DEFAULT (UUID()),
    `organization_id` CHAR(36) NOT NULL,
    `upload_id` CHAR(36) NULL,
    `invoice_type` ENUM('INGRESO', 'GASTO') NOT NULL,
    `invoice_number` VARCHAR(100) NOT NULL,
    `issue_date` DATE NOT NULL,
    `due_date` DATE NULL,
    `issuer_name` VARCHAR(255) NOT NULL,
    `issuer_tax_id` VARCHAR(50) NOT NULL,
    `receiver_name` VARCHAR(255) NOT NULL,
    `receiver_tax_id` VARCHAR(50) NOT NULL,
    `tax_base` DECIMAL(12,2) NOT NULL CHECK (`tax_base` >= 0),
    `vat_rate` DECIMAL(5,2) NOT NULL CHECK (`vat_rate` IN (0.00, 4.00, 10.00, 21.00)),
    `vat_amount` DECIMAL(12,2) NOT NULL CHECK (`vat_amount` >= 0),
    `irpf_rate` DECIMAL(5,2) NOT NULL DEFAULT 0.00 CHECK (`irpf_rate` IN (0.00, 7.00, 15.00, 19.00)),
    `irpf_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00 CHECK (`irpf_amount` >= 0),
    `total_amount` DECIMAL(12,2) NOT NULL CHECK (`total_amount` >= 0),
    `is_arithmetically_valid` TINYINT(1) NOT NULL DEFAULT 1,
    `ai_confidence_score` DECIMAL(5,2) NOT NULL DEFAULT 100.00 CHECK (`ai_confidence_score` BETWEEN 0 AND 100),
    `ai_model_used` VARCHAR(100) NOT NULL,
    `requires_manual_review` TINYINT(1) NOT NULL DEFAULT 0,
    `manual_reviewed_by` CHAR(36) NULL,
    `manual_reviewed_at` DATETIME NULL,
    `raw_extraction_data` JSON NULL,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_org_invoice` (`organization_id`, `issuer_tax_id`, `invoice_number`, `issue_date`),
    INDEX `idx_invoices_org_date` (`organization_id`, `issue_date`),
    INDEX `idx_invoices_org_type` (`organization_id`, `invoice_type`),
    CONSTRAINT `fk_invoices_org` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_invoices_upload` FOREIGN KEY (`upload_id`) REFERENCES `uploads` (`id`) ON DELETE SET NULL,
    CONSTRAINT `fk_invoices_reviewer` FOREIGN KEY (`manual_reviewed_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 8. Líneas de Detalle de Factura
-- ------------------------------------------------------------------------------
CREATE TABLE `invoice_lines` (
    `id` CHAR(36) NOT NULL DEFAULT (UUID()),
    `invoice_id` CHAR(36) NOT NULL,
    `line_number` INT NOT NULL,
    `concept` TEXT NOT NULL,
    `quantity` DECIMAL(10,3) NOT NULL DEFAULT 1.000,
    `unit_price` DECIMAL(12,2) NOT NULL,
    `discount_percentage` DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    `line_tax_base` DECIMAL(12,2) NOT NULL,
    `vat_rate` DECIMAL(5,2) NOT NULL,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    INDEX `idx_lines_invoice` (`invoice_id`),
    CONSTRAINT `fk_lines_invoice` FOREIGN KEY (`invoice_id`) REFERENCES `invoices` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 9. Nóminas y Auditoría de Retenciones / Seguridad Social
-- ------------------------------------------------------------------------------
CREATE TABLE `payslips` (
    `id` CHAR(36) NOT NULL DEFAULT (UUID()),
    `organization_id` CHAR(36) NOT NULL,
    `upload_id` CHAR(36) NULL,
    `worker_name` VARCHAR(255) NOT NULL,
    `worker_nif_encrypted` TEXT NOT NULL,
    `period_month` INT NOT NULL CHECK (`period_month` BETWEEN 1 AND 12),
    `period_year` INT NOT NULL CHECK (`period_year` >= 2000),
    `gross_salary` DECIMAL(12,2) NOT NULL CHECK (`gross_salary` >= 0),
    `ss_worker_deduction` DECIMAL(12,2) NOT NULL CHECK (`ss_worker_deduction` >= 0),
    `ss_company_cost` DECIMAL(12,2) NOT NULL CHECK (`ss_company_cost` >= 0),
    `irpf_rate` DECIMAL(5,2) NOT NULL CHECK (`irpf_rate` >= 0),
    `irpf_withheld` DECIMAL(12,2) NOT NULL CHECK (`irpf_withheld` >= 0),
    `net_salary` DECIMAL(12,2) NOT NULL CHECK (`net_salary` >= 0),
    `has_anomalies` TINYINT(1) NOT NULL DEFAULT 0,
    `anomaly_notes` TEXT NULL,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    CONSTRAINT `fk_payslips_org` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_payslips_upload` FOREIGN KEY (`upload_id`) REFERENCES `uploads` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 10. Informes Generados, URLs Firmadas y Caducidad
-- ------------------------------------------------------------------------------
CREATE TABLE `reports` (
    `id` CHAR(36) NOT NULL DEFAULT (UUID()),
    `organization_id` CHAR(36) NOT NULL,
    `title` VARCHAR(255) NOT NULL,
    `period_start` DATE NOT NULL,
    `period_end` DATE NOT NULL,
    `metrics_summary` JSON NOT NULL,
    `pdf_storage_path` TEXT NULL,
    `signed_url_token` VARCHAR(128) NOT NULL,
    `signed_url_password_hash` VARCHAR(255) NULL,
    `expires_at` DATETIME NOT NULL,
    `access_count` INT NOT NULL DEFAULT 0,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_reports_token` (`signed_url_token`),
    INDEX `idx_reports_token` (`signed_url_token`),
    CONSTRAINT `fk_reports_org` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 11. Consejos de IA y Auditoría de Fugas
-- ------------------------------------------------------------------------------
CREATE TABLE `ai_advice` (
    `id` CHAR(36) NOT NULL DEFAULT (UUID()),
    `organization_id` CHAR(36) NOT NULL,
    `category` VARCHAR(100) NOT NULL,
    `advice_text` TEXT NOT NULL,
    `legal_source` TEXT NULL,
    `confidence_level` VARCHAR(20) NOT NULL DEFAULT 'ALTO',
    `dismissed` TINYINT(1) NOT NULL DEFAULT 0,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    CONSTRAINT `fk_advice_org` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 12. Logs de Auditoría Inmutables (OWASP / ENS / RGPD)
-- ------------------------------------------------------------------------------
CREATE TABLE `audit_logs` (
    `id` CHAR(36) NOT NULL DEFAULT (UUID()),
    `organization_id` CHAR(36) NULL,
    `user_id` CHAR(36) NULL,
    `event_type` VARCHAR(100) NOT NULL,
    `ip_address` VARCHAR(45) NOT NULL,
    `user_agent` TEXT NOT NULL,
    `country_code` VARCHAR(5) NULL,
    `details` JSON NULL,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    INDEX `idx_audit_created` (`created_at`),
    INDEX `idx_audit_user` (`user_id`),
    CONSTRAINT `fk_audit_org` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`) ON DELETE SET NULL,
    CONSTRAINT `fk_audit_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 13. Registro de Destrucción Criptográfica
-- ------------------------------------------------------------------------------
CREATE TABLE `audit_deletions` (
    `id` CHAR(36) NOT NULL DEFAULT (UUID()),
    `organization_id` CHAR(36) NOT NULL,
    `original_file_sha256` VARCHAR(64) NOT NULL,
    `shred_method` VARCHAR(100) NOT NULL DEFAULT 'DOD_5220_22_M_3_PASS',
    `shredded_bytes` BIGINT NOT NULL,
    `shredded_by_cron` TINYINT(1) NOT NULL DEFAULT 1,
    `timestamp_destroyed` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    CONSTRAINT `fk_deletions_org` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 14. Consentimientos RGPD y Ejercicio de Derechos ARCO
-- ------------------------------------------------------------------------------
CREATE TABLE `consents` (
    `id` CHAR(36) NOT NULL DEFAULT (UUID()),
    `user_id` CHAR(36) NOT NULL,
    `consent_type` VARCHAR(100) NOT NULL,
    `version` VARCHAR(20) NOT NULL,
    `accepted_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `ip_address` VARCHAR(45) NOT NULL,
    PRIMARY KEY (`id`),
    CONSTRAINT `fk_consents_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `data_requests` (
    `id` CHAR(36) NOT NULL DEFAULT (UUID()),
    `user_id` CHAR(36) NOT NULL,
    `request_type` ENUM('ACCESO', 'RECTIFICACION', 'SUPRESION', 'PORTABILIDAD', 'OPOSICION') NOT NULL,
    `status` ENUM('RECIBIDA', 'EN_TRAMITE', 'COMPLETADA', 'RECHAZADA') NOT NULL DEFAULT 'RECIBIDA',
    `completed_at` DATETIME NULL,
    `notes` TEXT NULL,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    CONSTRAINT `fk_data_requests_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 15. Colas de Trabajo y Notificaciones
-- ------------------------------------------------------------------------------
CREATE TABLE `jobs` (
    `id` CHAR(36) NOT NULL DEFAULT (UUID()),
    `queue_name` VARCHAR(100) NOT NULL,
    `payload` JSON NOT NULL,
    `status` ENUM('PENDIENTE', 'EN_CURSO', 'COMPLETADO', 'FALLIDO') NOT NULL DEFAULT 'PENDIENTE',
    `retry_count` INT NOT NULL DEFAULT 0,
    `max_retries` INT NOT NULL DEFAULT 3,
    `error_message` TEXT NULL,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `notifications` (
    `id` CHAR(36) NOT NULL DEFAULT (UUID()),
    `organization_id` CHAR(36) NOT NULL,
    `user_id` CHAR(36) NULL,
    `channel` VARCHAR(50) NOT NULL,
    `title` VARCHAR(255) NOT NULL,
    `message` TEXT NOT NULL,
    `is_read` TINYINT(1) NOT NULL DEFAULT 0,
    `sent_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    CONSTRAINT `fk_notifications_org` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_notifications_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 16. Claves de API Hash
-- ------------------------------------------------------------------------------
CREATE TABLE `api_keys` (
    `id` CHAR(36) NOT NULL DEFAULT (UUID()),
    `organization_id` CHAR(36) NOT NULL,
    `name` VARCHAR(100) NOT NULL,
    `key_prefix` VARCHAR(16) NOT NULL,
    `key_hash` VARCHAR(64) NOT NULL,
    `last_used_at` DATETIME NULL,
    `expires_at` DATETIME NULL,
    `is_active` TINYINT(1) NOT NULL DEFAULT 1,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    CONSTRAINT `fk_api_keys_org` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;

-- ==============================================================================
-- DATOS SEED DEMO: "Estudio Creativo Vega SL" (CIF B-12345678)
-- ==============================================================================

INSERT IGNORE INTO `plans` (`id`, `name`, `description`, `price_eur_month`, `price_eur_year`, `max_invoices_month`, `max_users`, `delivery_sla_hours`, `has_payslip_audit`, `has_telegram_bot`, `has_api_access`)
VALUES
('gratuito', 'Plan Gratuito (Demo)', 'Prueba limitada con borrado automático', 0.00, 0.00, 5, 1, 48, 0, 0, 0),
('basico', 'Plan Básico', 'Hasta 20 facturas/mes, dashboard mensual, entrega < 24h', 50.00, 500.00, 20, 2, 24, 1, 0, 0),
('profesional', 'Plan Profesional', 'Hasta 60 facturas/mes, histórico acumulado, < 12h, soporte prioritario', 80.00, 800.00, 60, 5, 12, 1, 1, 1),
('empresa', 'Instalación On-Premise', 'Servidor propio, manual, 1h formación y soporte dedicado', 200.00, 2000.00, 9999, 20, 1, 1, 1, 1);

INSERT IGNORE INTO `organizations` (`id`, `fiscal_name`, `trade_name`, `tax_id_encrypted`, `tax_id_hash`, `address`, `postal_code`, `city`, `country`, `current_plan_id`)
VALUES (
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    'Estudio Creativo Vega SL',
    'Estudio Vega',
    'ENC_AES256_B12345678_DEMO',
    SHA2('B-12345678', 256),
    'Calle Gran Vía 28, Planta 4',
    '28013',
    'Madrid',
    'ES',
    'profesional'
);

INSERT IGNORE INTO `users` (`id`, `organization_id`, `email`, `email_verified`, `password_hash`, `full_name`, `is_two_factor_enabled`, `preferred_language`)
VALUES
(
    'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b22',
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    'empresa@estudiovega.es',
    1,
    '$argon2id$v=19$m=65536,t=3,p=4$dGVzdHNhbHRzZWVkZGVtbw$KqQn8QYq+eCvhLd1tQ7e9oU6e7W6vQz9r5Q1x3y4z8A',
    'Carlos Vega Morán (Gerente Empresa)',
    1,
    'es'
),
(
    'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d44',
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    'empleado@estudiovega.es',
    1,
    '$argon2id$v=19$m=65536,t=3,p=4$ZW1wbGVhZG9zYWx0ZGVtbw$MpQn9QYq+eCvhLd1tQ7e9oU6e7W6vQz9r5Q1x3y4z8B',
    'Laura Gómez Sanz (Empleado - Vista Consulta)',
    0,
    'es'
),
(
    'c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c33',
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    'admin@dashboardfacturas.es',
    1,
    '$argon2id$v=19$m=65536,t=3,p=4$YWRtaW5zYWx0c2VlZGRlbW8$JqPn7PXp+dCuhKd0sP6d8nT5d6V5uPy8q4P0w2x3y7Z',
    'Administrador del Sistema (SuperAdmin)',
    1,
    'es'
);

INSERT IGNORE INTO `user_roles` (`id`, `user_id`, `role`) VALUES
(UUID(), 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b22', 'company_admin'),
(UUID(), 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d44', 'employee'),
(UUID(), 'c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c33', 'admin');

-- 10 Facturas de Ingresos
INSERT IGNORE INTO `invoices` (
    `id`, `organization_id`, `invoice_type`, `invoice_number`, `issue_date`, `due_date`,
    `issuer_name`, `issuer_tax_id`, `receiver_name`, `receiver_tax_id`,
    `tax_base`, `vat_rate`, `vat_amount`, `irpf_rate`, `irpf_amount`, `total_amount`,
    `ai_confidence_score`, `ai_model_used`
) VALUES
(UUID(), 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'INGRESO', 'F-2025-018', '2025-10-12', '2025-11-12',
 'Estudio Creativo Vega SL', 'B-12345678', 'Restaurante La Mesa SL', 'B-87654321',
 1800.00, 21.00, 378.00, 15.00, 270.00, 1908.00, 99.50, 'gemma2:9b-local'),
(UUID(), 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'INGRESO', 'F-2025-019', '2025-10-28', '2025-11-28',
 'Estudio Creativo Vega SL', 'B-12345678', 'Tech Startup Innova SL', 'B-99887766',
 3500.00, 21.00, 735.00, 15.00, 525.00, 3710.00, 98.80, 'gemma2:9b-local'),
(UUID(), 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'INGRESO', 'F-2025-020', '2025-11-15', '2025-12-15',
 'Estudio Creativo Vega SL', 'B-12345678', 'Boutique Mariposa SL', 'B-11223344',
 1200.00, 21.00, 252.00, 15.00, 180.00, 1272.00, 99.10, 'gemma2:9b-local'),
(UUID(), 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'INGRESO', 'F-2025-021', '2025-11-30', '2025-12-30',
 'Estudio Creativo Vega SL', 'B-12345678', 'Hotel Costa Blanca SA', 'A-55443322',
 4200.00, 21.00, 882.00, 15.00, 630.00, 4452.00, 99.40, 'gemma2:9b-local'),
(UUID(), 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'INGRESO', 'F-2025-022', '2025-12-18', '2026-01-18',
 'Estudio Creativo Vega SL', 'B-12345678', 'Tech Startup Innova SL', 'B-99887766',
 950.00, 21.00, 199.50, 15.00, 142.50, 1007.00, 97.90, 'gemma2:9b-local'),
(UUID(), 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'INGRESO', 'F-2026-001', '2026-01-14', '2026-02-14',
 'Estudio Creativo Vega SL', 'B-12345678', 'Centro Médico Salud+ SL', 'B-44332211',
 2400.00, 21.00, 504.00, 15.00, 360.00, 2544.00, 99.20, 'gemma2:9b-local'),
(UUID(), 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'INGRESO', 'F-2026-002', '2026-01-29', '2026-02-28',
 'Estudio Creativo Vega SL', 'B-12345678', 'Restaurante La Mesa SL', 'B-87654321',
 600.00, 21.00, 126.00, 15.00, 90.00, 636.00, 98.70, 'gemma2:9b-local'),
(UUID(), 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'INGRESO', 'F-2026-003', '2026-02-12', '2026-03-12',
 'Estudio Creativo Vega SL', 'B-12345678', 'Hotel Costa Blanca SA', 'A-55443322',
 2800.00, 21.00, 588.00, 15.00, 420.00, 2968.00, 99.00, 'gemma2:9b-local'),
(UUID(), 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'INGRESO', 'F-2026-004', '2026-02-27', '2026-03-27',
 'Estudio Creativo Vega SL', 'B-12345678', 'Tech Startup Innova SL', 'B-99887766',
 3800.00, 21.00, 798.00, 15.00, 570.00, 4028.00, 99.60, 'gemma2:9b-local'),
(UUID(), 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'INGRESO', 'F-2026-005', '2026-03-20', '2026-04-20',
 'Estudio Creativo Vega SL', 'B-12345678', 'Boutique Mariposa SL', 'B-11223344',
 5500.00, 21.00, 1155.00, 15.00, 825.00, 5830.00, 99.80, 'gemma2:9b-local');

-- 6 Facturas de Gastos
INSERT IGNORE INTO `invoices` (
    `id`, `organization_id`, `invoice_type`, `invoice_number`, `issue_date`, `due_date`,
    `issuer_name`, `issuer_tax_id`, `receiver_name`, `receiver_tax_id`,
    `tax_base`, `vat_rate`, `vat_amount`, `irpf_rate`, `irpf_amount`, `total_amount`,
    `ai_confidence_score`, `ai_model_used`
) VALUES
(UUID(), 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'GASTO', 'ADBE-25-10', '2025-10-01', '2025-10-01',
 'Adobe Systems Software Ireland Ltd', 'IE-987654321', 'Estudio Creativo Vega SL', 'B-12345678',
 59.99, 21.00, 12.60, 0.00, 0.00, 72.59, 99.90, 'gemma2:9b-local'),
(UUID(), 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'GASTO', 'TEF-25-11', '2025-11-05', '2025-11-05',
 'Telefónica de España SAU', 'A-28015865', 'Estudio Creativo Vega SL', 'B-12345678',
 49.95, 21.00, 10.49, 0.00, 0.00, 60.44, 99.50, 'gemma2:9b-local'),
(UUID(), 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'GASTO', 'IBE-25-12', '2025-12-10', '2025-12-10',
 'Iberdrola Clientes SAU', 'A-95748372', 'Estudio Creativo Vega SL', 'B-12345678',
 145.30, 21.00, 30.51, 0.00, 0.00, 175.81, 98.40, 'gemma2:9b-local'),
(UUID(), 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'GASTO', 'HUB-26-01', '2026-01-15', '2026-01-15',
 'Impact Hub Madrid SL', 'B-86420975', 'Estudio Creativo Vega SL', 'B-12345678',
 250.00, 21.00, 52.50, 0.00, 0.00, 302.50, 99.70, 'gemma2:9b-local'),
(UUID(), 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'GASTO', 'GOO-26-02', '2026-02-08', '2026-02-08',
 'Google Cloud EMEA Limited', 'IE-6388047V', 'Estudio Creativo Vega SL', 'B-12345678',
 23.40, 21.00, 4.91, 0.00, 0.00, 28.31, 99.80, 'gemma2:9b-local'),
(UUID(), 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'GASTO', 'ADBE-26-03', '2026-03-01', '2026-03-01',
 'Adobe Systems Software Ireland Ltd', 'IE-987654321', 'Estudio Creativo Vega SL', 'B-12345678',
 59.99, 21.00, 12.60, 0.00, 0.00, 72.59, 99.90, 'gemma2:9b-local');

-- Consejos de IA Demostrativos
INSERT INTO `ai_advice` (`id`, `organization_id`, `category`, `advice_text`, `legal_source`, `confidence_level`)
VALUES
(
    UUID(),
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    'DEDUCCION_IVA',
    'Tienes deducciones de suministros (luz e internet) en oficina mixta. Conforme a la resolución vinculante DGT V1234-21, asegúrate de aplicar el porcentaje de afectación a la actividad (30% sobre el metro cuadrado afecto).',
    'Ley 37/1992 del IVA (Art. 95) y DGT V1234-21',
    'ALTO'
),
(
    UUID(),
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    'IRPF_OPTIMIZACION',
    'Las retenciones soportadas del 15% sobre ingresos suman 4.012,50 €. Podrás deducirlas íntegramente en tu declaración anual del Impuesto sobre Sociedades (Modelo 200) o pago fraccionado (Modelo 202).',
    'Ley 27/2014 del Impuesto sobre Sociedades (Art. 128)',
    'ALTO'
),
(
    UUID(),
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    'ALERTAS_FLUJO_CAJA',
    'Tu cliente "Tech Startup Innova SL" representa el 30,8% de tus ingresos totales (8.250 €). Se recomienda diversificar para reducir la concentración de riesgo de crédito comercial.',
    'Principio Contable de Prudencia y Gestión de Riesgo Financiero',
    'MEDIO'
);

-- ==============================================================================
-- TRIGGERS DE AUDITORÍA INMUTABLE PARA FACTURAS (MariaDB)
-- ==============================================================================

DELIMITER $$

DROP TRIGGER IF EXISTS `trg_audit_invoices_update`$$
CREATE TRIGGER `trg_audit_invoices_update`
AFTER UPDATE ON `invoices`
FOR EACH ROW
BEGIN
    INSERT INTO `audit_logs` (`id`, `organization_id`, `user_id`, `event_type`, `ip_address`, `user_agent`, `details`)
    VALUES (
        UUID(),
        NEW.`organization_id`,
        NULLIF(@app_current_user_id, ''),
        'INVOICE_MODIFIED',
        '127.0.0.1',
        'MariaDB Internal Trigger',
        JSON_OBJECT(
            'invoice_number', NEW.`invoice_number`,
            'old_total', OLD.`total_amount`,
            'new_total', NEW.`total_amount`,
            'modified_at', NOW()
        )
    );
END$$

DROP TRIGGER IF EXISTS `trg_audit_invoices_delete`$$
CREATE TRIGGER `trg_audit_invoices_delete`
AFTER DELETE ON `invoices`
FOR EACH ROW
BEGIN
    INSERT INTO `audit_logs` (`id`, `organization_id`, `user_id`, `event_type`, `ip_address`, `user_agent`, `details`)
    VALUES (
        UUID(),
        OLD.`organization_id`,
        NULLIF(@app_current_user_id, ''),
        'INVOICE_DELETED',
        '127.0.0.1',
        'MariaDB Internal Trigger',
        JSON_OBJECT(
            'invoice_number', OLD.`invoice_number`,
            'total_amount', OLD.`total_amount`,
            'deleted_at', NOW()
        )
    );
END$$

DELIMITER ;

