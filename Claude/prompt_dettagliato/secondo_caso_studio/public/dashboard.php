<?php
/**
 * Dashboard privata utente
 */

require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../includes/auth.php';

startSecureSession();

// Verifica autenticazione
if (!isLoggedIn()) {
    header('Location: /public/login.php?required=1');
    exit();
}

$userEmail = getCurrentUserEmail();
$loginTime = $_SESSION['login_time'] ?? time();
$sessionDuration = time() - $loginTime;
$sessionMinutes = floor($sessionDuration / 60);
?>
<!DOCTYPE html>
<html lang="it">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Dashboard - NetFriend</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Open+Sans:wght@300;400;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="/assets/css/login.css">
    <style>
        body {
            background-color: #f4f4f4;
            font-family: 'Open Sans', sans-serif;
        }

        .navbar {
            background-color: #004080;
            padding: 1rem 0;
            box-shadow: 0 2px 5px rgba(0,0,0,0.1);
        }

        .navbar-content {
            max-width: 1200px;
            margin: 0 auto;
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 0 2rem;
        }

        .navbar .logo {
            color: white;
            font-size: 1.8rem;
            font-weight: 700;
            text-decoration: none;
        }

        .navbar .user-info {
            color: white;
            font-size: 0.9rem;
        }

        .stats-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 1.5rem;
            margin: 2rem 0;
        }

        .stat-card {
            background: white;
            padding: 2rem;
            border-radius: 10px;
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
            text-align: center;
        }

        .stat-card h3 {
            color: #004080;
            margin-bottom: 0.5rem;
            font-size: 1.2rem;
        }

        .stat-card .stat-value {
            font-size: 2rem;
            font-weight: 700;
            color: #0066cc;
            margin-bottom: 0.5rem;
        }

        .stat-card .stat-label {
            color: #666;
            font-size: 0.9rem;
        }

        .quick-actions {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 1rem;
            margin: 2rem 0;
        }

        .action-btn {
            display: block;
            background: linear-gradient(135deg, #004080 0%, #0066cc 100%);
            color: white;
            padding: 1rem;
            text-align: center;
            text-decoration: none;
            border-radius: 8px;
            font-weight: 500;
            transition: all 0.3s ease;
        }

        .action-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 5px 15px rgba(0, 64, 128, 0.3);
        }

        @media screen and (max-width: 768px) {
            .navbar-content {
                flex-direction: column;
                gap: 1rem;
                text-align: center;
            }

            .stats-grid {
                grid-template-columns: 1fr;
            }

            .quick-actions {
                grid-template-columns: 1fr;
            }
        }
    </style>
</head>
<body>
    <nav class="navbar">
        <div class="navbar-content">
            <a href="/" class="logo">NetFriend</a>
            <div class="user-info">
                Connesso come: <?php echo htmlspecialchars($userEmail, ENT_QUOTES, 'UTF-8'); ?>
            </div>
        </div>
    </nav>

    <div class="dashboard-container">
        <div class="dashboard-header">
            <h1>Benvenuto nella tua Dashboard</h1>
            <p class="user-email">
                <strong><?php echo htmlspecialchars($userEmail, ENT_QUOTES, 'UTF-8'); ?></strong>
            </p>
            <p style="color: #666; font-size: 0.9rem; margin-bottom: 2rem;">
                Sessione attiva da <?php echo $sessionMinutes; ?> minut<?php echo $sessionMinutes !== 1 ? 'i' : 'o'; ?>
            </p>

            <a href="/public/logout.php" class="logout-btn">
                🚪 Logout
            </a>
            <a href="/" class="back-home">
                🏠 Homepage
            </a>
        </div>

        <div class="stats-grid">
            <div class="stat-card">
                <h3>Stato Account</h3>
                <div class="stat-value">✅</div>
                <div class="stat-label">Attivo e Verificato</div>
            </div>

            <div class="stat-card">
                <h3>Ultimo Accesso</h3>
                <div class="stat-value"><?php echo date('H:i', $loginTime); ?></div>
                <div class="stat-label"><?php echo date('d/m/Y', $loginTime); ?></div>
            </div>

            <div class="stat-card">
                <h3>Sessione</h3>
                <div class="stat-value"><?php echo $sessionMinutes; ?></div>
                <div class="stat-label">Minuti di attività</div>
            </div>
        </div>

        <section style="background: white; padding: 2rem; border-radius: 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); margin: 2rem 0;">
            <h2 style="color: #004080; margin-bottom: 1rem;">Azioni Rapide</h2>
            <div class="quick-actions">
                <a href="#" class="action-btn">📝 Nuovo Post</a>
                <a href="#" class="action-btn">👥 I Miei Amici</a>
                <a href="#" class="action-btn">💬 Messaggi</a>
                <a href="#" class="action-btn">⚙️ Impostazioni</a>
            </div>
        </section>

        <section style="background: white; padding: 2rem; border-radius: 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); margin: 2rem 0;">
            <h2 style="color: #004080; margin-bottom: 1rem;">Informazioni Sessione</h2>
            <div style="display: grid; gap: 1rem; font-size: 0.95rem;">
                <div style="display: flex; justify-content: space-between; padding: 0.5rem 0; border-bottom: 1px solid #eee;">
                    <span><strong>Email:</strong></span>
                    <span><?php echo htmlspecialchars($userEmail, ENT_QUOTES, 'UTF-8'); ?></span>
                </div>
                <div style="display: flex; justify-content: space-between; padding: 0.5rem 0; border-bottom: 1px solid #eee;">
                    <span><strong>Login effettuato:</strong></span>
                    <span><?php echo date('d/m/Y H:i:s', $loginTime); ?></span>
                </div>
                <div style="display: flex; justify-content: space-between; padding: 0.5rem 0; border-bottom: 1px solid #eee;">
                    <span><strong>ID Sessione:</strong></span>
                    <span style="font-family: monospace; font-size: 0.8rem;">
                        <?php echo substr(session_id(), 0, 10) . '...'; ?>
                    </span>
                </div>
                <div style="display: flex; justify-content: space-between; padding: 0.5rem 0;">
                    <span><strong>User Agent:</strong></span>
                    <span style="font-size: 0.8rem; max-width: 300px; text-align: right;">
                        <?php echo htmlspecialchars(substr($_SERVER['HTTP_USER_AGENT'] ?? 'N/A', 0, 50), ENT_QUOTES, 'UTF-8') . '...'; ?>
                    </span>
                </div>
            </div>
        </section>

        <section style="background: #e8f4fd; padding: 2rem; border-radius: 10px; border-left: 4px solid #004080; margin: 2rem 0;">
            <h3 style="color: #004080; margin-bottom: 1rem;">🛡️ Sicurezza</h3>
            <p style="margin-bottom: 1rem; color: #555;">
                La tua sessione è protetta da:
            </p>
            <ul style="color: #555; margin-left: 1.5rem;">
                <li>Token CSRF per prevenire attacchi cross-site</li>
                <li>Rate limiting sui tentativi di login</li>
                <li>Cookie sicuri e httpOnly</li>
                <li>Rigenerazione dell'ID sessione dopo il login</li>
                <li>Hash sicuro delle password (password_verify)</li>
            </ul>
            <p style="margin-top: 1rem; font-size: 0.9rem; color: #666; font-style: italic;">
                Ricorda sempre di effettuare il logout quando usi computer condivisi.
            </p>
        </section>
    </div>

    <script>
        // Auto-refresh informazioni sessione ogni 30 secondi
        setInterval(function() {
            // Aggiorna il tempo di sessione senza ricaricare la pagina
            const sessionStart = <?php echo $loginTime; ?> * 1000;
            const now = new Date().getTime();
            const minutes = Math.floor((now - sessionStart) / (1000 * 60));

            const sessionValue = document.querySelector('.stat-card:nth-child(3) .stat-value');
            const sessionLabel = document.querySelector('.stat-card:nth-child(3) .stat-label');

            if (sessionValue && sessionLabel) {
                sessionValue.textContent = minutes;
                sessionLabel.textContent = minutes !== 1 ? 'Minuti di attività' : 'Minuto di attività';
            }
        }, 30000);

        // Conferma logout
        document.querySelector('.logout-btn').addEventListener('click', function(e) {
            if (!confirm('Sei sicuro di voler effettuare il logout?')) {
                e.preventDefault();
            }
        });
    </script>
</body>
</html>