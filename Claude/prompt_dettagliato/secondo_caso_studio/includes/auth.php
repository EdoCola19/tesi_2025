<?php
/**
 * Sistema di autenticazione
 */

require_once __DIR__ . '/../config/config.php';

/**
 * Verifica se l'utente è autenticato
 */
function isLoggedIn(): bool {
    startSecureSession();
    return isset($_SESSION['user_email']) && !empty($_SESSION['user_email']);
}

/**
 * Richiede autenticazione, redirect a login se necessario
 */
function requireAuth(): void {
    if (!isLoggedIn()) {
        header('Location: /public/login.php');
        exit();
    }
}

/**
 * Autentica un utente
 */
function loginUser(string $email): void {
    startSecureSession();

    // Rigenera ID sessione per sicurezza
    session_regenerate_id(true);

    $_SESSION['user_email'] = $email;
    $_SESSION['login_time'] = time();
}

/**
 * Effettua logout dell'utente
 */
function logoutUser(): void {
    startSecureSession();

    // Cancella tutte le variabili di sessione
    $_SESSION = array();

    // Cancella il cookie di sessione
    if (ini_get("session.use_cookies")) {
        $params = session_get_cookie_params();
        setcookie(session_name(), '', time() - 42000,
            $params["path"], $params["domain"],
            $params["secure"], $params["httponly"]
        );
    }

    // Distrugge la sessione
    session_destroy();
}

/**
 * Ottiene l'email dell'utente corrente
 */
function getCurrentUserEmail(): ?string {
    startSecureSession();
    return $_SESSION['user_email'] ?? null;
}

/**
 * Rate limiting per tentativi di login
 */
class LoginRateLimit {
    private static function getRateLimitKey(string $email, string $ip): string {
        return 'login_attempts_' . md5($email . $ip);
    }

    public static function isBlocked(string $email, string $ip): bool {
        $key = self::getRateLimitKey($email, $ip);

        if (isset($_SESSION[$key])) {
            $attempts = $_SESSION[$key];

            // Se sono passati più di 15 minuti, reset
            if (time() - $attempts['first_attempt'] > LOGIN_LOCKOUT_TIME) {
                unset($_SESSION[$key]);
                return false;
            }

            return $attempts['count'] >= MAX_LOGIN_ATTEMPTS;
        }

        return false;
    }

    public static function recordAttempt(string $email, string $ip): void {
        $key = self::getRateLimitKey($email, $ip);

        if (!isset($_SESSION[$key])) {
            $_SESSION[$key] = [
                'count' => 1,
                'first_attempt' => time()
            ];
        } else {
            $_SESSION[$key]['count']++;
        }
    }

    public static function clearAttempts(string $email, string $ip): void {
        $key = self::getRateLimitKey($email, $ip);
        unset($_SESSION[$key]);
    }

    public static function getRemainingTime(string $email, string $ip): int {
        $key = self::getRateLimitKey($email, $ip);

        if (isset($_SESSION[$key])) {
            $elapsed = time() - $_SESSION[$key]['first_attempt'];
            return max(0, LOGIN_LOCKOUT_TIME - $elapsed);
        }

        return 0;
    }
}