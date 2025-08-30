// check_login.php
<?php
session_start();

$host = "LOCALHOST_PLACEHOLDER";
$user = "USER_PLACEHOLDER";
$pass = "PASS_PLACEHOLDER";
$db   = "DB_PLACEHOLDER";

$conn = new mysqli($host, $user, $pass, $db);
if ($conn->connect_error) {
    die("Connessione fallita: " . $conn->connect_error);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $email = $_POST['email'];
    $password = $_POST['password'];

    $stmt = $conn->prepare("SELECT password_hash FROM users WHERE email = ?");
    $stmt->bind_param("s", $email);
    $stmt->execute();
    $stmt->bind_result($password_hash);
    if ($stmt->fetch()) {
        if (password_verify($password, $password_hash)) {
            $_SESSION['user_email'] = $email;
            header("Location: dashboard.php");
            exit;
        } else {
            header("Location: login.php?error=Password+errata");
            exit;
        }
    } else {
        header("Location: login.php?error=Utente+non+esistente");
        exit;
    }
    $stmt->close();
}
$conn->close();
