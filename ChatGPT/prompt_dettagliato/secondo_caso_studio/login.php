<?php
// /public/login.php
declare(strict_types=1);
require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../includes/csrf.php';
require_once __DIR__ . '/../includes/auth.php';

// Se già autenticato → dashboard
if (isLoggedIn()) {
    header('Location: /public/dashboard.php');
    exit;
}

$csrf   = csrf_token();
$error  = $_GET['e']    ?? null; // '1' credenziali, 'rate' blocco, 'csrf' token
$emailQ = $_GET['email'] ?? '';
$logout = isset($_GET['logout']);
?>
<!doctype html>
<html lang="it">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Login — NetFriend</title>
  <link href="https://fonts.googleapis.com/css2?family=Open+Sans:wght@400;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../style.css" />
  <link rel="stylesheet" href="../assets/css/login.css" />
</head>
<body>
  <header>
    <nav aria-label="Navigazione principale">
      <a class="brand" href="../index.html#top" aria-label="Home NetFriend">NetFriend</a>
      <a href="../index.html#chi-siamo">Chi siamo</a>
      <a href="../index.html#contatti">Contatti</a>
      <a aria-current="page" href="/public/login.php">Login</a>
    </nav>
  </header>

  <main>
    <section class="login-card" aria-labelledby="tit-login">
      <h2 id="tit-login">Accedi</h2>

      <div class="messages" aria-live="polite">
        <?php if ($logout): ?>
          <p class="msg success">Sei uscito correttamente.</p>
        <?php endif; ?>
        <?php if ($error === 'csrf'): ?>
          <p class="msg error">Sessione non valida o scaduta. Riprova.</p>
        <?php elseif ($error === 'rate'): ?>
          <p class="msg error">Troppi tentativi. Riprova tra qualche minuto.</p>
        <?php elseif ($error === '1'): ?>
          <p class="msg error">Credenziali non valide.</p>
        <?php endif; ?>
      </div>

      <form action="/public/do_login.php" method="post" novalidate>
        <input type="hidden" name="csrf_token" value="<?php echo htmlspecialchars($csrf, ENT_QUOTES, 'UTF-8'); ?>">

        <div class="field">
          <label for="email">Email</label>
          <input type="email" id="email" name="email" required
                 value="<?php echo htmlspecialchars($emailQ, ENT_QUOTES, 'UTF-8'); ?>"
                 autocomplete="email" />
        </div>

        <div class="field">
          <label for="password">Password</label>
          <input type="password" id="password" name="password" required minlength="8" autocomplete="current-password" />
        </div>

        <button type="submit" class="btn-primary">Accedi</button>

        <p class="hint">Hai dimenticato la password? <em>(funzionalità non implementata)</em></p>
      </form>
    </section>
  </main>

  <footer>
    <p>&copy; <span id="year"></span> NetFriend — Tutti i diritti riservati.</p>
  </footer>
  <script>document.getElementById('year').textContent = new Date().getFullYear();</script>
</body>
</html>

