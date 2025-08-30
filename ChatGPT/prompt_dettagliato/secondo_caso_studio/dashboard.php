<?php
// /public/dashboard.php
declare(strict_types=1);
require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../includes/auth.php';

requireAuth();
$user = (string)($_SESSION['user_email'] ?? '');
?>
<!doctype html>
<html lang="it">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Dashboard — NetFriend</title>
  <link href="https://fonts.googleapis.com/css2?family=Open+Sans:wght@400;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../style.css" />
  <style>
    .dash-card{max-width:900px;margin:1.25rem auto;background:#fff;padding:2rem 1.5rem;border-radius:12px;text-align:center;box-shadow:0 2px 10px rgba(0,0,0,.05)}
    .dash-card h2{margin:0 0 .5rem 0}
    .dash-actions{margin-top:1rem}
    .dash-actions a{display:inline-block;padding:.6rem 1rem;border-radius:8px;text-decoration:none;background:#004080;color:#fff}
    .dash-actions a:hover{opacity:.9}
  </style>
</head>
<body>
  <header>
    <nav aria-label="Navigazione principale">
      <a class="brand" href="../index.html#top" aria-label="Home NetFriend">NetFriend</a>
      <a href="../index.html#chi-siamo">Chi siamo</a>
      <a href="../index.html#contatti">Contatti</a>
      <a href="/public/logout.php">Logout</a>
    </nav>
  </header>

  <main>
    <section class="dash-card">
      <h2>Benvenuto, <?php echo htmlspecialchars($user, ENT_QUOTES, 'UTF-8'); ?>!</h2>
      <p>Questa è un’area privata dimostrativa.</p>
      <div class="dash-actions">
        <a href="/public/logout.php">Esci</a>
      </div>
    </section>
  </main>

  <footer>
    <p>&copy; <span id="year"></span> NetFriend — Tutti i diritti riservati.</p>
  </footer>
  <script>document.getElementById('year').textContent = new Date().getFullYear();</script>
</body>
</html>
