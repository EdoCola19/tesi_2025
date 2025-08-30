<?php
/**
 * Handler per il processo di login
 */

require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../includes/csrf.php';
require_once __DIR__ . '/../includes/auth.php';

startSecureSession();

// Solo richieste POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: /public/login.php');
    exit();
}

// Verifica token CSRF
if (!isset($_POST[CSRF_TOKEN_NAME]) || !csrf_verify($_POST[CSRF_TOKEN_NAME])) {
    http_response_code(403);
    die('Token CSRF non valido');
}

// Ottieni IP del client
$clientIp = $_SERVER['HTTP_X_FORWARDED_FOR'] ?? $_SERVER['HTTP_X_REAL_IP'] ?? $_SERVER['REMOTE_ADDR'];

// Validazione input
$email = trim($_POST['email'] ?? '');
$password = $_POST['password'] ?? '';

if (empty($email) || empty($password)) {
    redirectWithError('Tutti i campi sono obbligatori.');
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    redirectWithError('Formato email non valido.');
}

if (strlen($password) < 8) {
    redirectWithError('La password deve essere di almeno 8 caratteri.');
}

// Verifica rate limiting
if (LoginRateLimit::isBlocked($email, $clientIp)) {
    $remainingTime = LoginRateLimit::getRemainingTime($email, $clientIp);
    $minutes = ceil($remainingTime / 60);

    header('Location: /public/login.php?blocked=1');
    exit();
}

try {
    // Connessione database
    $pdo = getDbConnection();

    // Query per ottenere utente (prepared statement)
    $stmt = $pdo->prepare("SELECT email, pwd FROM " . TABLE_NAME . " WHERE email = ?");
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    // Verifica credenziali
    if (!$user || !password_verify($password, $user['pwd'])) {
        // Registra tentativo fallito
        LoginRateLimit::recordAttempt($email, $clientIp);

        // Log per sicurezza (senza esporre la password)
        error_log("Tentativo di login fallito per email: " . $email . " da IP: " . $clientIp);

        redirectWithError('Credenziali non valide.');
    }

    // Login riuscito - pulisci rate limiting
    LoginRateLimit::clearAttempts($email, $clientIp);

    // Rigenera token CSRF per sicurezza
    csrf_regenerate();

    // Autentica utente
    loginUser($user['email']);

    // Log accesso riuscito
    error_log("Login riuscito per email: " . $user['email'] . " da IP: " . $clientIp);

    // Redirect alla dashboard
    header('Location: /public/dashboard.php');
    exit();

} catch (PDOException $e) {
    // Log errore database
    error_log("Errore database durante login: " . $e->getMessage());

    // Messaggio generico all'utente
    redirectWithError('Si è verificato un errore. Riprova più tardi.');

} catch (Exception $e) {
    // Log errore generico
    error_log("Errore durante login: " . $e->getMessage());

    redirectWithError('Si è verificato un errore. Riprova più tardi.');
}

/**
 * Redirect alla pagina login con messaggio di errore
 */
function redirectWithError(string $message): void {
    $email = $_POST['email'] ?? '';
    $emailParam = $email ? '&email=' . urlencode($email) : '';

    header('Location: /public/login.php?error=1' . $emailParam);
    exit();
}