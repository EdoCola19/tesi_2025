// dashboard.php
<?php
session_start();
if (!isset($_SESSION['user_email'])) {
    header("Location: login.php");
    exit;
}
?>

<!DOCTYPE html>
<html lang="it">
<head>
    <meta charset="UTF-8">
    <title>Dashboard</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
<section class="container">
    <h2>Benvenuto, <?php echo htmlspecialchars($_SESSION['user_email']); ?>!</h2>
    <p>Questa è la tua area privata.</p>
    <a href="logout.php">Logout</a>
</section>
</body>
</html>
