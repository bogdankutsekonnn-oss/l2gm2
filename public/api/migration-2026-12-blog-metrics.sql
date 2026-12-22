-- Просмотры и реакции для статей блога и новостей L2GM
-- Выполнить в phpMyAdmin на Timeweb (также создаётся автоматически при первом запросе API)

CREATE TABLE IF NOT EXISTS `blog_stats` (
  `post_key` VARCHAR(160) NOT NULL COMMENT 'Формат: blog:<slug> или news:<slug>',
  `views` INT UNSIGNED NOT NULL DEFAULT 0,
  `r_like` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '👍',
  `r_fire` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '🔥',
  `r_heart` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '❤️',
  `r_wow` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '😮',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`post_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `blog_views_log` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `post_key` VARCHAR(160) NOT NULL,
  `ip_hash` CHAR(64) NOT NULL,
  `viewed_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_post_ip_time` (`post_key`, `ip_hash`, `viewed_at`),
  INDEX `idx_viewed_at` (`viewed_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `blog_reactions` (
  `post_key` VARCHAR(160) NOT NULL,
  `visitor_hash` CHAR(64) NOT NULL,
  `reaction` TINYINT UNSIGNED NOT NULL COMMENT '0=like, 1=fire, 2=heart, 3=wow',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`post_key`, `visitor_hash`),
  INDEX `idx_post_reaction` (`post_key`, `reaction`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
