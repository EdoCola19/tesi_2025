<?php
// /includes/auth.php
declare(strict_types=1);

/**
 * Utility di autenticazione (session-based).
 */

function isLoggedIn(): bool {
    return isset($_SESSION['user_email']);
}

function requireAuth(): void {
    if (!isLoggedIn()) {
        header('Location: /public/login.php');
        exit;
    }
}

function loginUser(string $email): void {
    // Rigenera ID per mitigare session fixation
    session_regenerate_id(true);
    $_SESSION['user_email'] = $email;
    $_SESSION['login_time'] = time();
}

function logoutUser(): void {
    // Cancella variabili e cookie di sessione
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();
        setcookie(session_name(), '', time() - 42000, $params['path'], $params['domain'] ?? '', $params['secure'], $params['httponly']);
    }
    session_destroy();
}
