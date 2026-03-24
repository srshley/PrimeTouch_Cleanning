-- ============================================================
-- PRIMETOUCH CLEANING — MySQL Database Schema
-- Version 1.0.0  |  UTF8MB4 / InnoDB
-- ============================================================

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
SET time_zone = "+00:00";
CREATE DATABASE IF NOT EXISTS `primetouch_cleaning`
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `primetouch_cleaning`;

-- ──────────────────────────────────────────────
-- Table: users  (clients, admins, agents)
-- ──────────────────────────────────────────────
CREATE TABLE `users` (
  `id`              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `uuid`            CHAR(36)          NOT NULL UNIQUE DEFAULT (UUID()),
  `role`            ENUM('client','agent','admin') NOT NULL DEFAULT 'client',
  `first_name`      VARCHAR(80)       NOT NULL,
  `last_name`       VARCHAR(80)       NOT NULL,
  `email`           VARCHAR(180)      NOT NULL UNIQUE,
  `phone`           VARCHAR(20)       DEFAULT NULL,
  `password_hash`   VARCHAR(255)      NOT NULL,
  `profile_photo`   VARCHAR(500)      DEFAULT NULL,
  `is_verified`     TINYINT(1)        NOT NULL DEFAULT 0,
  `is_active`       TINYINT(1)        NOT NULL DEFAULT 1,
  `email_verified_at` DATETIME        DEFAULT NULL,
  `remember_token`  VARCHAR(100)      DEFAULT NULL,
  `created_at`      DATETIME          NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`      DATETIME          NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_role`  (`role`),
  INDEX `idx_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ──────────────────────────────────────────────
-- Table: email_verification_tokens
-- ──────────────────────────────────────────────
CREATE TABLE `email_verification_tokens` (
  `id`          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `user_id`     INT UNSIGNED      NOT NULL,
  `token`       VARCHAR(64)       NOT NULL UNIQUE,
  `expires_at`  DATETIME          NOT NULL,
  `created_at`  DATETIME          NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ──────────────────────────────────────────────
-- Table: password_resets
-- ──────────────────────────────────────────────
CREATE TABLE `password_resets` (
  `id`          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `email`       VARCHAR(180)      NOT NULL,
  `token`       VARCHAR(64)       NOT NULL,
  `expires_at`  DATETIME          NOT NULL,
  `used`        TINYINT(1)        DEFAULT 0,
  `created_at`  DATETIME          NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_token` (`token`),
  INDEX `idx_email` (`email`)
) ENGINE=InnoDB;

-- ──────────────────────────────────────────────
-- Table: sessions  (server-side session store)
-- ──────────────────────────────────────────────
CREATE TABLE `sessions` (
  `id`          VARCHAR(128)      PRIMARY KEY,
  `user_id`     INT UNSIGNED      DEFAULT NULL,
  `ip_address`  VARCHAR(45)       DEFAULT NULL,
  `user_agent`  TEXT,
  `payload`     LONGTEXT          NOT NULL,
  `last_activity` INT             NOT NULL,
  INDEX `idx_user_id`      (`user_id`),
  INDEX `idx_last_activity`(`last_activity`)
) ENGINE=InnoDB;

-- ──────────────────────────────────────────────
-- Table: service_categories
-- ──────────────────────────────────────────────
CREATE TABLE `service_categories` (
  `id`          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `name`        VARCHAR(100)      NOT NULL,
  `slug`        VARCHAR(120)      NOT NULL UNIQUE,
  `icon`        VARCHAR(50)       DEFAULT NULL,
  `sort_order`  TINYINT UNSIGNED  DEFAULT 0,
  `is_active`   TINYINT(1)        DEFAULT 1
) ENGINE=InnoDB;

INSERT INTO `service_categories` (`name`, `slug`, `icon`, `sort_order`) VALUES
  ('Residential Cleaning',  'residential',  '🏠', 1),
  ('Commercial Cleaning',   'commercial',   '🏢', 2),
  ('Deep Cleaning',         'deep',         '✨', 3),
  ('Move In/Out Cleaning',  'move-inout',   '📦', 4),
  ('Post-Construction',     'post-construction', '🔨', 5),
  ('Carpet & Upholstery',   'carpet',       '🛋️', 6),
  ('Window Cleaning',       'windows',      '🪟', 7),
  ('Eco-Friendly Cleaning', 'eco',          '🌿', 8);

-- ──────────────────────────────────────────────
-- Table: services
-- ──────────────────────────────────────────────
CREATE TABLE `services` (
  `id`              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `category_id`     INT UNSIGNED      NOT NULL,
  `name`            VARCHAR(150)      NOT NULL,
  `slug`            VARCHAR(180)      NOT NULL UNIQUE,
  `description`     TEXT              DEFAULT NULL,
  `short_desc`      VARCHAR(255)      DEFAULT NULL,
  `price_type`      ENUM('fixed','hourly','sqft','quote') NOT NULL DEFAULT 'fixed',
  `base_price`      DECIMAL(10,2)     NOT NULL DEFAULT 0.00,
  `duration_hours`  DECIMAL(4,1)      DEFAULT NULL,
  `is_featured`     TINYINT(1)        DEFAULT 0,
  `is_active`       TINYINT(1)        DEFAULT 1,
  `sort_order`      SMALLINT          DEFAULT 0,
  `created_at`      DATETIME          NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`category_id`) REFERENCES `service_categories`(`id`),
  INDEX `idx_category` (`category_id`),
  INDEX `idx_featured` (`is_featured`)
) ENGINE=InnoDB;

INSERT INTO `services` (`category_id`, `name`, `slug`, `short_desc`, `price_type`, `base_price`, `duration_hours`, `is_featured`) VALUES
  (1, 'Standard Home Cleaning',    'standard-home',     'Regular cleaning for your home',           'hourly', 45.00, 2.0, 1),
  (1, 'Premium Home Cleaning',     'premium-home',      'Thorough top-to-bottom clean',             'hourly', 65.00, 3.0, 1),
  (2, 'Office Cleaning',           'office',            'Professional office maintenance',          'sqft',   0.15, NULL, 1),
  (3, 'Deep Clean Package',        'deep-clean',        'Full sanitization & detail clean',         'fixed',  199.00, 5.0, 1),
  (4, 'Move-Out Cleaning',         'move-out',          'Leave your old place spotless',            'fixed',  249.00, 6.0, 0),
  (4, 'Move-In Cleaning',          'move-in',           'Fresh start in your new home',             'fixed',  179.00, 4.0, 0),
  (5, 'Post-Construction Cleanup', 'post-construction', 'Remove dust, debris after renovation',    'quote',  0.00, NULL, 0),
  (6, 'Carpet Deep Clean',         'carpet-deep',       'Steam clean & stain removal',              'fixed',  89.00, 2.0, 0),
  (7, 'Window Cleaning',           'window-clean',      'Interior & exterior window shine',         'fixed',  120.00, 3.0, 0),
  (8, 'Eco-Green Cleaning',        'eco-green',         '100% non-toxic, family-safe products',    'hourly', 55.00, 2.5, 1);

-- ──────────────────────────────────────────────
-- Table: service_add_ons
-- ──────────────────────────────────────────────
CREATE TABLE `service_add_ons` (
  `id`          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `name`        VARCHAR(120)      NOT NULL,
  `price`       DECIMAL(8,2)      NOT NULL,
  `is_active`   TINYINT(1)        DEFAULT 1
) ENGINE=InnoDB;

INSERT INTO `service_add_ons` (`name`, `price`) VALUES
  ('Inside Oven Cleaning',    30.00),
  ('Inside Fridge Cleaning',  25.00),
  ('Interior Cabinet Wipe',   20.00),
  ('Laundry Wash & Fold',     35.00),
  ('Dish Washing',            15.00),
  ('Garage Sweep',            40.00),
  ('Pet Hair Removal',        20.00),
  ('Same-Day Service',        50.00);

-- ──────────────────────────────────────────────
-- Table: addresses
-- ──────────────────────────────────────────────
CREATE TABLE `addresses` (
  `id`              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `user_id`         INT UNSIGNED      NOT NULL,
  `label`           VARCHAR(60)       DEFAULT 'Home',
  `address_line1`   VARCHAR(200)      NOT NULL,
  `address_line2`   VARCHAR(200)      DEFAULT NULL,
  `city`            VARCHAR(100)      NOT NULL,
  `state`           VARCHAR(100)      NOT NULL,
  `zip_code`        VARCHAR(20)       NOT NULL,
  `country`         VARCHAR(60)       NOT NULL DEFAULT 'US',
  `latitude`        DECIMAL(10,7)     DEFAULT NULL,
  `longitude`       DECIMAL(10,7)     DEFAULT NULL,
  `is_default`      TINYINT(1)        DEFAULT 0,
  `created_at`      DATETIME          NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  INDEX `idx_user` (`user_id`)
) ENGINE=InnoDB;

-- ──────────────────────────────────────────────
-- Table: bookings
-- ──────────────────────────────────────────────
CREATE TABLE `bookings` (
  `id`              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `booking_ref`     VARCHAR(16)       NOT NULL UNIQUE,
  `client_id`       INT UNSIGNED      NOT NULL,
  `service_id`      INT UNSIGNED      NOT NULL,
  `agent_id`        INT UNSIGNED      DEFAULT NULL,
  `address_id`      INT UNSIGNED      NOT NULL,
  `scheduled_date`  DATE              NOT NULL,
  `scheduled_time`  TIME              NOT NULL,
  `duration_hours`  DECIMAL(4,1)      DEFAULT NULL,
  `bedrooms`        TINYINT UNSIGNED  DEFAULT NULL,
  `bathrooms`       TINYINT UNSIGNED  DEFAULT NULL,
  `sqft`            SMALLINT UNSIGNED DEFAULT NULL,
  `notes`           TEXT              DEFAULT NULL,
  `access_info`     TEXT              DEFAULT NULL,
  `status`          ENUM('pending','confirmed','in_progress','completed','cancelled','refunded')
                                      NOT NULL DEFAULT 'pending',
  `subtotal`        DECIMAL(10,2)     NOT NULL DEFAULT 0.00,
  `addons_total`    DECIMAL(10,2)     NOT NULL DEFAULT 0.00,
  `discount`        DECIMAL(10,2)     NOT NULL DEFAULT 0.00,
  `tax`             DECIMAL(10,2)     NOT NULL DEFAULT 0.00,
  `total`           DECIMAL(10,2)     NOT NULL DEFAULT 0.00,
  `payment_status`  ENUM('unpaid','paid','partial','refunded') NOT NULL DEFAULT 'unpaid',
  `cancel_reason`   TEXT              DEFAULT NULL,
  `completed_at`    DATETIME          DEFAULT NULL,
  `created_at`      DATETIME          NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`      DATETIME          NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`client_id`)  REFERENCES `users`(`id`),
  FOREIGN KEY (`service_id`) REFERENCES `services`(`id`),
  FOREIGN KEY (`agent_id`)   REFERENCES `users`(`id`) ON DELETE SET NULL,
  FOREIGN KEY (`address_id`) REFERENCES `addresses`(`id`),
  INDEX `idx_client`  (`client_id`),
  INDEX `idx_agent`   (`agent_id`),
  INDEX `idx_status`  (`status`),
  INDEX `idx_date`    (`scheduled_date`)
) ENGINE=InnoDB;

-- ──────────────────────────────────────────────
-- Table: booking_add_ons  (junction)
-- ──────────────────────────────────────────────
CREATE TABLE `booking_add_ons` (
  `booking_id`  INT UNSIGNED NOT NULL,
  `add_on_id`   INT UNSIGNED NOT NULL,
  `price`       DECIMAL(8,2) NOT NULL,
  PRIMARY KEY (`booking_id`, `add_on_id`),
  FOREIGN KEY (`booking_id`) REFERENCES `bookings`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`add_on_id`)  REFERENCES `service_add_ons`(`id`)
) ENGINE=InnoDB;

-- ──────────────────────────────────────────────
-- Table: payments
-- ──────────────────────────────────────────────
CREATE TABLE `payments` (
  `id`              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `booking_id`      INT UNSIGNED      NOT NULL,
  `user_id`         INT UNSIGNED      NOT NULL,
  `method`          ENUM('stripe','paypal','zelle','cash','check','credit') NOT NULL,
  `provider_tx_id`  VARCHAR(255)      DEFAULT NULL COMMENT 'Stripe PaymentIntent ID, PayPal order ID, etc.',
  `amount`          DECIMAL(10,2)     NOT NULL,
  `currency`        CHAR(3)           NOT NULL DEFAULT 'USD',
  `status`          ENUM('pending','processing','succeeded','failed','refunded','disputed')
                                      NOT NULL DEFAULT 'pending',
  `refund_amount`   DECIMAL(10,2)     DEFAULT NULL,
  `refunded_at`     DATETIME          DEFAULT NULL,
  `metadata`        JSON              DEFAULT NULL,
  `created_at`      DATETIME          NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`      DATETIME          NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`booking_id`) REFERENCES `bookings`(`id`),
  FOREIGN KEY (`user_id`)    REFERENCES `users`(`id`),
  INDEX `idx_booking` (`booking_id`),
  INDEX `idx_status`  (`status`),
  INDEX `idx_provider_tx` (`provider_tx_id`)
) ENGINE=InnoDB;

-- ──────────────────────────────────────────────
-- Table: invoices
-- ──────────────────────────────────────────────
CREATE TABLE `invoices` (
  `id`              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `invoice_no`      VARCHAR(20)       NOT NULL UNIQUE,
  `booking_id`      INT UNSIGNED      NOT NULL,
  `client_id`       INT UNSIGNED      NOT NULL,
  `subtotal`        DECIMAL(10,2)     NOT NULL,
  `tax`             DECIMAL(10,2)     NOT NULL DEFAULT 0.00,
  `discount`        DECIMAL(10,2)     NOT NULL DEFAULT 0.00,
  `total`           DECIMAL(10,2)     NOT NULL,
  `status`          ENUM('draft','sent','paid','overdue','void') NOT NULL DEFAULT 'draft',
  `due_date`        DATE              NOT NULL,
  `paid_at`         DATETIME          DEFAULT NULL,
  `notes`           TEXT              DEFAULT NULL,
  `created_at`      DATETIME          NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`booking_id`) REFERENCES `bookings`(`id`),
  FOREIGN KEY (`client_id`)  REFERENCES `users`(`id`)
) ENGINE=InnoDB;

-- ──────────────────────────────────────────────
-- Table: reviews
-- ──────────────────────────────────────────────
CREATE TABLE `reviews` (
  `id`          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `booking_id`  INT UNSIGNED      NOT NULL UNIQUE,
  `client_id`   INT UNSIGNED      NOT NULL,
  `agent_id`    INT UNSIGNED      DEFAULT NULL,
  `rating`      TINYINT UNSIGNED  NOT NULL CHECK (`rating` BETWEEN 1 AND 5),
  `title`       VARCHAR(150)      DEFAULT NULL,
  `body`        TEXT              DEFAULT NULL,
  `is_approved` TINYINT(1)        DEFAULT 0,
  `admin_reply` TEXT              DEFAULT NULL,
  `created_at`  DATETIME          NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`booking_id`) REFERENCES `bookings`(`id`),
  FOREIGN KEY (`client_id`)  REFERENCES `users`(`id`),
  FOREIGN KEY (`agent_id`)   REFERENCES `users`(`id`) ON DELETE SET NULL,
  INDEX `idx_rating` (`rating`),
  INDEX `idx_approved` (`is_approved`)
) ENGINE=InnoDB;

-- ──────────────────────────────────────────────
-- Table: notifications
-- ──────────────────────────────────────────────
CREATE TABLE `notifications` (
  `id`          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `user_id`     INT UNSIGNED      NOT NULL,
  `type`        VARCHAR(80)       NOT NULL,
  `title`       VARCHAR(200)      NOT NULL,
  `body`        TEXT              DEFAULT NULL,
  `data`        JSON              DEFAULT NULL,
  `is_read`     TINYINT(1)        DEFAULT 0,
  `read_at`     DATETIME          DEFAULT NULL,
  `created_at`  DATETIME          NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  INDEX `idx_user_read` (`user_id`, `is_read`)
) ENGINE=InnoDB;

-- ──────────────────────────────────────────────
-- Table: coupons
-- ──────────────────────────────────────────────
CREATE TABLE `coupons` (
  `id`              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `code`            VARCHAR(30)       NOT NULL UNIQUE,
  `type`            ENUM('percent','fixed') NOT NULL DEFAULT 'percent',
  `value`           DECIMAL(8,2)      NOT NULL,
  `min_order`       DECIMAL(8,2)      DEFAULT 0.00,
  `max_uses`        INT UNSIGNED      DEFAULT NULL,
  `used_count`      INT UNSIGNED      DEFAULT 0,
  `per_user_limit`  TINYINT UNSIGNED  DEFAULT 1,
  `expires_at`      DATETIME          DEFAULT NULL,
  `is_active`       TINYINT(1)        DEFAULT 1,
  `created_at`      DATETIME          NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ──────────────────────────────────────────────
-- Table: coupon_usages
-- ──────────────────────────────────────────────
CREATE TABLE `coupon_usages` (
  `id`          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `coupon_id`   INT UNSIGNED NOT NULL,
  `user_id`     INT UNSIGNED NOT NULL,
  `booking_id`  INT UNSIGNED NOT NULL,
  `used_at`     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`coupon_id`)  REFERENCES `coupons`(`id`),
  FOREIGN KEY (`user_id`)    REFERENCES `users`(`id`),
  FOREIGN KEY (`booking_id`) REFERENCES `bookings`(`id`)
) ENGINE=InnoDB;

-- ──────────────────────────────────────────────
-- Table: agent_schedules
-- ──────────────────────────────────────────────
CREATE TABLE `agent_schedules` (
  `id`          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `agent_id`    INT UNSIGNED      NOT NULL,
  `day_of_week` TINYINT UNSIGNED  NOT NULL COMMENT '0=Sun, 6=Sat',
  `start_time`  TIME              NOT NULL,
  `end_time`    TIME              NOT NULL,
  `is_available`TINYINT(1)        DEFAULT 1,
  FOREIGN KEY (`agent_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  INDEX `idx_agent_day` (`agent_id`, `day_of_week`)
) ENGINE=InnoDB;

-- ──────────────────────────────────────────────
-- Table: agent_time_off
-- ──────────────────────────────────────────────
CREATE TABLE `agent_time_off` (
  `id`          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `agent_id`    INT UNSIGNED NOT NULL,
  `date`        DATE         NOT NULL,
  `reason`      VARCHAR(200) DEFAULT NULL,
  FOREIGN KEY (`agent_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  INDEX `idx_agent_date` (`agent_id`, `date`)
) ENGINE=InnoDB;

-- ──────────────────────────────────────────────
-- Table: activity_logs (audit trail)
-- ──────────────────────────────────────────────
CREATE TABLE `activity_logs` (
  `id`            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `user_id`       INT UNSIGNED      DEFAULT NULL,
  `action`        VARCHAR(100)      NOT NULL,
  `model_type`    VARCHAR(80)       DEFAULT NULL,
  `model_id`      INT UNSIGNED      DEFAULT NULL,
  `old_values`    JSON              DEFAULT NULL,
  `new_values`    JSON              DEFAULT NULL,
  `ip_address`    VARCHAR(45)       DEFAULT NULL,
  `user_agent`    VARCHAR(500)      DEFAULT NULL,
  `created_at`    DATETIME          NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_user`  (`user_id`),
  INDEX `idx_model` (`model_type`, `model_id`),
  INDEX `idx_action`(`action`)
) ENGINE=InnoDB;

-- ──────────────────────────────────────────────
-- Table: settings (site config key-value)
-- ──────────────────────────────────────────────
CREATE TABLE `settings` (
  `key`     VARCHAR(100)  PRIMARY KEY,
  `value`   TEXT          DEFAULT NULL,
  `group`   VARCHAR(60)   DEFAULT 'general',
  `label`   VARCHAR(200)  DEFAULT NULL
) ENGINE=InnoDB;

INSERT INTO `settings` (`key`, `value`, `group`, `label`) VALUES
  ('site_name',           'PrimeTouch Cleaning',    'general',  'Site Name'),
  ('site_email',          'hello@primetouchcleaning.com', 'general', 'Contact Email'),
  ('site_phone',          '+1 (555) 987-6543',      'general',  'Contact Phone'),
  ('tax_rate',            '8.5',                    'billing',  'Tax Rate (%)'),
  ('stripe_public_key',   '',                       'payments', 'Stripe Publishable Key'),
  ('stripe_secret_key',   '',                       'payments', 'Stripe Secret Key'),
  ('stripe_webhook_secret','',                      'payments', 'Stripe Webhook Secret'),
  ('paypal_client_id',    '',                       'payments', 'PayPal Client ID'),
  ('paypal_client_secret','',                       'payments', 'PayPal Client Secret'),
  ('paypal_mode',         'sandbox',                'payments', 'PayPal Mode (sandbox/live)'),
  ('zelle_email',         '',                       'payments', 'Zelle Registered Email'),
  ('zelle_phone',         '',                       'payments', 'Zelle Phone Number'),
  ('booking_advance_hours','4',                     'booking',  'Min hours in advance for booking'),
  ('max_bookings_per_day','20',                     'booking',  'Max bookings per day'),
  ('cancellation_hours',  '24',                     'booking',  'Free cancellation window (hours)'),
  ('smtp_host',           '',                       'email',    'SMTP Host'),
  ('smtp_port',           '587',                    'email',    'SMTP Port'),
  ('smtp_user',           '',                       'email',    'SMTP Username'),
  ('smtp_pass',           '',                       'email',    'SMTP Password');

-- ──────────────────────────────────────────────
-- Demo Users (passwords are bcrypt of "password123")
-- ──────────────────────────────────────────────
INSERT INTO `users` (`role`, `first_name`, `last_name`, `email`, `password_hash`, `is_verified`, `is_active`) VALUES
  ('admin', 'Admin',   'PrimeTouch', 'admin@primetouchcleaning.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/JvjFzZtmS', 1, 1),
  ('agent', 'Maria',   'Johnson',    'agent@primetouchcleaning.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/JvjFzZtmS', 1, 1),
  ('client','John',    'Smith',      'client@example.com',           '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/JvjFzZtmS', 1, 1);