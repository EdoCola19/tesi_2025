<?php
// /public/logout.php
declare(strict_types=1);
require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../includes/auth.php';

logoutUser();
header('Location: /public/login.php?logout=1');
exit;
