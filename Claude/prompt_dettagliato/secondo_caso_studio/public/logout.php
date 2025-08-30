<?php
/**
 * Handler per il logout
 */

require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../includes/auth.php';

startSecureSession();

// Log del logout per sicurezza
if (isLoggedIn()) {
    $userEmail = getCurrentUserEmail();
    $clientIp = $_SERVER['HTTP_X_FORWARDED_FOR'] ?? $_SERVER['HTTP_X_REAL_IP'] ?? $_SERVER['REMOTE_ADDR'];
    error_log("Logout effettuato per email: " . $userEmail . " da IP: " . $clientIp);
}

// Effettua logout completo
logoutUser();

// Redirect alla homepage o login con messaggio di successo
$redirectUrl = $_GET['redirect'] ?? '/public/login.php?logout=1';
header('Location: ' . $redirectUrl);
exit();
?>