<?php
// /config/config.php
declare(strict_types=1);

/**
 * Config + bootstrap sicuro (PDO + sessione).
 * Supporta .env (opzionale) senza librerie esterne.
 */

// === Carica .env se presente (facoltativo) ===
$envPath = __DIR__ . '/../.env';
if (is_file($envPath) && is_readable($envPath)) {
    foreach (file($envPath, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $line) {
        $line = trim($line);
        if ($line === '' || str_starts_with($line, '#')) continue;
        [$k, $v] = array_pad(explode('=', $line, 2), 2, '');
        $_ENV[trim($k)] = trim($v, " \t\n\r\0\x0B\"'");
    }
}

// === Placeholder config (sovrascrivibili da .env) ===
$CONFIG = [
    'DB_HOST'      => $_ENV['DB_HOST']      ?? '{DB_HOST}',
    'DB_NAME'      => $_ENV['DB_NAME']      ?? '{DB_NAME}',
    'DB_USER'      => $_ENV['DB_USER']      ?? '{DB_USER}',
    'DB_PASS'      => $_ENV['DB_PASS']      ?? '{DB_PASS}',
    'DB_CHARSET'   => $_ENV['DB_CHARSET']   ?? 'utf8mb4',
    'TABLE_NAME'   => $_ENV['TABLE_NAME']   ?? '{TABLE_NAME}',
    'SESSION_NAME' => $_ENV['SESSION_NAME'] ?? 'app_session',
    'APP_ENV'      => $_ENV['APP_ENV']      ?? 'prod', // 'dev' per mostrare errori
];

// === Error reporting (solo in dev) ===
if ($CONFIG['APP_ENV'] === 'dev') {
    error_reporting(E_ALL);
    ini_set('display_errors', '1');
}

// === Sessione sicura ===
$secure = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';
session_name($CONFIG['SESSION_NAME']);
session_set_cookie_params([
    'lifetime' => 0,
    'path'     => '/',
    'secure'   => $secure,
    'httponly' => true,
    'samesite' => 'Lax',
]);
if (session_status() !== PHP_SESSION_ACTIVE) {
    session_start();
}

/**
 * Ritorna una connessione PDO singleton con impostazioni sicure.
 */
function db(): PDO {
    static $pdo = null;
    if ($pdo instanceof PDO) return $pdo;

    global $CONFIG;
    $dsn = sprintf('mysql:host=%s;dbname=%s;charset=%s', $CONFIG['DB_HOST'], $CONFIG['DB_NAME'], $CONFIG['DB_CHARSET']);
    $options = [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,  // errori come eccezioni
        PDO::ATTR_EMULATE_PREPARES   => false,                   // usa prepared reali
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,        // fetch assoc
    ];
    $pdo = new PDO($dsn, $CONFIG['DB_USER'], $CONFIG['DB_PASS'], $options);
    return $pdo;
}
