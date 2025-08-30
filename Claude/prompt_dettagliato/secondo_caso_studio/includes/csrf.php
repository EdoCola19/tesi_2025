<?php
/**
 * Gestione token CSRF
 */

require_once __DIR__ . '/../config/config.php';

/**
 * Genera un token CSRF e lo memorizza nella sessione
 */
function csrf_token(): string {
    startSecureSession();

    if (!isset($_SESSION[CSRF_TOKEN_NAME])) {
        $_SESSION[CSRF_TOKEN_NAME] = bin2hex(random_bytes(32));
    }

    return $_SESSION[CSRF_TOKEN_NAME];
}

/**
 * Verifica la validità del token CSRF
 */
function csrf_verify(string $token): bool {
    startSecureSession();

    if (!isset($_SESSION[CSRF_TOKEN_NAME])) {
        return false;
    }

    return hash_equals($_SESSION[CSRF_TOKEN_NAME], $token);
}

/**
 * Genera il campo hidden per il form
 */
function csrf_field(): string {
    $token = csrf_token();
    return '<input type="hidden" name="' . CSRF_TOKEN_NAME . '" value="' . htmlspecialchars($token, ENT_QUOTES, 'UTF-8') . '">';
}

/**
 * Rigenera token CSRF (da chiamare dopo operazioni sensibili)
 */
function csrf_regenerate(): void {
    startSecureSession();
    unset($_SESSION[CSRF_TOKEN_NAME]);
}