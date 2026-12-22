<?php
/**
 * Просмотры и реакции статей блога и новостей.
 *
 * GET  /api/blog-metrics.php?keys=blog:slug1,news:slug2
 *      → { "items": { "blog:slug1": { "views": 12, "reactions": [1,0,2,0] } } }
 *
 * POST /api/blog-metrics.php
 *   {"action": "view", "key": "blog:slug"}
 *   {"action": "react", "key": "blog:slug", "choice": 0|1|2|3|null, "visitor": "..."}
 */

require_once __DIR__ . '/config.php';

const REACTION_COLUMNS = ['r_like', 'r_fire', 'r_heart', 'r_wow'];

function isValidPostKey($key) {
    return is_string($key) && preg_match('/^(blog|news):[a-z0-9-]{2,140}$/', $key) === 1;
}

function ensureBlogMetricsTables(PDO $pdo) {
    static $checked = false;
    if ($checked) return;
    $checked = true;

    $pdo->exec(
        "CREATE TABLE IF NOT EXISTS `blog_stats` (
            `post_key` VARCHAR(160) NOT NULL,
            `views` INT UNSIGNED NOT NULL DEFAULT 0,
            `r_like` INT UNSIGNED NOT NULL DEFAULT 0,
            `r_fire` INT UNSIGNED NOT NULL DEFAULT 0,
            `r_heart` INT UNSIGNED NOT NULL DEFAULT 0,
            `r_wow` INT UNSIGNED NOT NULL DEFAULT 0,
            `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            PRIMARY KEY (`post_key`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci"
    );

    $pdo->exec(
        "CREATE TABLE IF NOT EXISTS `blog_views_log` (
            `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
            `post_key` VARCHAR(160) NOT NULL,
            `ip_hash` CHAR(64) NOT NULL,
            `viewed_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (`id`),
            INDEX `idx_post_ip_time` (`post_key`, `ip_hash`, `viewed_at`),
            INDEX `idx_viewed_at` (`viewed_at`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci"
    );

    $pdo->exec(
        "CREATE TABLE IF NOT EXISTS `blog_reactions` (
            `post_key` VARCHAR(160) NOT NULL,
            `visitor_hash` CHAR(64) NOT NULL,
            `reaction` TINYINT UNSIGNED NOT NULL,
            `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            PRIMARY KEY (`post_key`, `visitor_hash`),
            INDEX `idx_post_reaction` (`post_key`, `reaction`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci"
    );
}

function formatStatsRow($row) {
    if (!$row) {
        return ['views' => 0, 'reactions' => [0, 0, 0, 0]];
    }
    return [
        'views' => (int)$row['views'],
        'reactions' => [
            (int)$row['r_like'],
            (int)$row['r_fire'],
            (int)$row['r_heart'],
            (int)$row['r_wow'],
        ],
    ];
}

function fetchStatsRow(PDO $pdo, $key) {
    $stmt = $pdo->prepare(
        'SELECT views, r_like, r_fire, r_heart, r_wow FROM blog_stats WHERE post_key = ? LIMIT 1'
    );
    $stmt->execute([$key]);
    return formatStatsRow($stmt->fetch());
}

try {
    $pdo = getDB();
    ensureBlogMetricsTables($pdo);
} catch (Exception $e) {
    jsonResponse(['error' => 'Metrics unavailable'], 503);
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    $rawKeys = isset($_GET['keys']) ? trim((string)$_GET['keys']) : '';
    $items = [];

    if ($rawKeys !== '') {
        $keys = array_values(array_unique(array_filter(
            array_map('trim', explode(',', $rawKeys)),
            'isValidPostKey'
        )));
        $keys = array_slice($keys, 0, 100);

        if (count($keys) > 0) {
            $placeholders = implode(',', array_fill(0, count($keys), '?'));
            $stmt = $pdo->prepare(
                "SELECT post_key, views, r_like, r_fire, r_heart, r_wow
                 FROM blog_stats
                 WHERE post_key IN ($placeholders)"
            );
            $stmt->execute($keys);
            foreach ($stmt->fetchAll() as $row) {
                $items[$row['post_key']] = formatStatsRow($row);
            }
        }
    } else {
        $stmt = $pdo->query('SELECT post_key, views, r_like, r_fire, r_heart, r_wow FROM blog_stats LIMIT 500');
        foreach ($stmt->fetchAll() as $row) {
            $items[$row['post_key']] = formatStatsRow($row);
        }
    }

    // Не кэшируем ответ прокси-серверами, чтобы свежие реакции подтягивались сразу
    header('Cache-Control: no-store, max-age=0');
    jsonResponse(['items' => $items]);
}

if ($method !== 'POST') {
    jsonResponse(['error' => 'Method not allowed'], 405);
}

$input = json_decode(file_get_contents('php://input'), true);
if (!is_array($input)) {
    jsonResponse(['error' => 'Invalid JSON'], 400);
}

$action = isset($input['action']) ? (string)$input['action'] : '';
$key = isset($input['key']) ? trim((string)$input['key']) : '';

if (!isValidPostKey($key)) {
    jsonResponse(['error' => 'Invalid post key'], 400);
}

$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$salt = defined('ADMIN_TOKEN') ? ADMIN_TOKEN : 'l2gm-metrics-salt';

if ($action === 'view') {
    $ipHash = hash('sha256', $ip . '|' . $salt);

    try {
        // Антидубль: один уникальный просмотр с IP на статью за 6 часов
        $stmt = $pdo->prepare(
            'SELECT 1 FROM blog_views_log
             WHERE post_key = ? AND ip_hash = ? AND viewed_at > DATE_SUB(NOW(), INTERVAL 6 HOUR)
             LIMIT 1'
        );
        $stmt->execute([$key, $ipHash]);

        if (!$stmt->fetch()) {
            $pdo->prepare('INSERT INTO blog_views_log (post_key, ip_hash) VALUES (?, ?)')
                ->execute([$key, $ipHash]);

            $pdo->prepare(
                'INSERT INTO blog_stats (post_key, views) VALUES (?, 1)
                 ON DUPLICATE KEY UPDATE views = views + 1'
            )->execute([$key]);

            // Периодическая чистка лога просмотров старше 7 дней
            if (mt_rand(1, 200) === 1) {
                $pdo->exec('DELETE FROM blog_views_log WHERE viewed_at < DATE_SUB(NOW(), INTERVAL 7 DAY) LIMIT 5000');
            }
        }

        jsonResponse(['ok' => true, 'key' => $key, 'stats' => fetchStatsRow($pdo, $key)]);
    } catch (Exception $e) {
        jsonResponse(['error' => 'Failed to record view'], 500);
    }
}

if ($action === 'react') {
    $choice = array_key_exists('choice', $input) ? $input['choice'] : null;
    if ($choice !== null) {
        if (!is_int($choice) && !(is_string($choice) && ctype_digit($choice))) {
            jsonResponse(['error' => 'Invalid choice'], 400);
        }
        $choice = (int)$choice;
        if ($choice < 0 || $choice > 3) {
            jsonResponse(['error' => 'Choice out of range'], 400);
        }
    }

    $visitor = isset($input['visitor']) ? substr(trim((string)$input['visitor']), 0, 64) : '';
    $visitorHash = hash('sha256', ($visitor !== '' ? $visitor : $ip) . '|' . $ip . '|' . $salt);

    try {
        $pdo->beginTransaction();

        if ($choice === null) {
            $pdo->prepare('DELETE FROM blog_reactions WHERE post_key = ? AND visitor_hash = ?')
                ->execute([$key, $visitorHash]);
        } else {
            $pdo->prepare(
                'INSERT INTO blog_reactions (post_key, visitor_hash, reaction) VALUES (?, ?, ?)
                 ON DUPLICATE KEY UPDATE reaction = VALUES(reaction)'
            )->execute([$key, $visitorHash, $choice]);
        }

        // Пересчитываем агрегаты по статье из blog_reactions — исключает рассинхрон счётчиков
        $stmt = $pdo->prepare(
            'SELECT reaction, COUNT(*) AS cnt FROM blog_reactions WHERE post_key = ? GROUP BY reaction'
        );
        $stmt->execute([$key]);
        $counts = [0, 0, 0, 0];
        foreach ($stmt->fetchAll() as $row) {
            $idx = (int)$row['reaction'];
            if ($idx >= 0 && $idx <= 3) {
                $counts[$idx] = (int)$row['cnt'];
            }
        }

        $pdo->prepare(
            'INSERT INTO blog_stats (post_key, views, r_like, r_fire, r_heart, r_wow)
             VALUES (?, 0, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE
               r_like = VALUES(r_like),
               r_fire = VALUES(r_fire),
               r_heart = VALUES(r_heart),
               r_wow = VALUES(r_wow)'
        )->execute([$key, $counts[0], $counts[1], $counts[2], $counts[3]]);

        $pdo->commit();

        jsonResponse([
            'ok' => true,
            'key' => $key,
            'choice' => $choice,
            'stats' => fetchStatsRow($pdo, $key),
        ]);
    } catch (Exception $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        jsonResponse(['error' => 'Failed to save reaction'], 500);
    }
}

jsonResponse(['error' => 'Unknown action'], 400);
