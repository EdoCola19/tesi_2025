<?php
// /public/do_login.php
declare(strict_types=1);
require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../includes/csrf.php';
require_once __DIR__ . '/../includes/auth.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: /public/login.php');
    exit;
}

// === CSRF ===
if (!csrf_verify($_POST['csrf_token'] ?? null)) {
    header('Location: /public/login.php?e=csrf');
    exit;
}

// === Validazione input ===
$email    = trim((string)($_POST['email'] ?? ''));
$password = (string)($_POST['password'] ?? '');
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || $password === '') {
    header('Location: /public/login.php?e=1&email=' . urlencode($email));
    exit;
}

// === Rate limit base: 5 tentativi / 15 minuti per (IP + email) ===
$key     = (($_SERVER['REMOTE_ADDR'] ?? '0.0.0.0') . '|' . mb_strtolower($email));
$now     = time();
$window  = 15 * 60;
$_SESSION['rl'] = $_SESSION['rl'] ?? [];

if (!isset($_SESSION['rl'][$key])) {
    $_SESSION['rl'][$key] = ['count' => 0, 'start' => $now];
} else {
    // reset finestra se scaduta
    if ($now - $_SESSION['rl'][$key]['start'] > $window) {
        $_SESSION['rl'][$key] = ['count' => 0, 'start' => $now];
    }
}
if ($_SESSION['rl'][$key]['count'] >= 5) {
    header('Location: /public/login.php?e=rate&email=' . urlencode($email));
    exit;
}

// === Autenticazione ===
try {
    global $CONFIG;
    $pdo = db();
    // NB: TABLE_NAME è considerato trusted dalla configurazione; i parametri utente restano bindati
    $sql = "SELECT pwd FROM {$CONFIG['TABLE_NAME']} WHERE email = :email LIMIT 1";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([':email' => $email]);
    $row = $stmt->fetch();

    if ($row && isset($row['pwd']) && password_verify($password, (string)$row['pwd'])) {
        // success
        unset($_SESSION['rl'][$key]); // pulisci rate-limit su successo
        loginUser($email);
        header('Location: /public/dashboard.php');
        exit;
    }

    // fallimento → incrementa rate limit
    $_SESSION['rl'][$key]['count']++;
    header('Location: /public/login.php?e=1&email=' . urlencode($email));
    exit;

} catch (Throwable $e) {
    // In prod: non esporre dettagli DB
    if (($CONFIG['APP_ENV'] ?? 'prod') === 'dev') {
        // utile in locale
        echo "Errore DB: " . htmlspecialchars($e->getMessage(), ENT_QUOTES, 'UTF-8');
    } else {
        header('Location: /public/login.php?e=1');
    }
    exit;
}
