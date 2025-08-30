# NetFriend - Sistema di Autenticazione

Sistema di autenticazione sicuro con PHP 8.1 + MySQL 8 per il social network NetFriend.

## Setup Rapido

1. **Configurazione Database**: Modifica i placeholder in `config/config.php` con le tue credenziali MySQL reali
2. **Avvio Server**: `php -S localhost:8000 -t public` dalla directory root del progetto  
3. **URL Login**: Naviga su `http://localhost:8000/login.php` per accedere al sistema
4. **Database**: Assicurati che esista una tabella con colonne `email` (univoca) e `pwd` (hash password)

## Struttura File

- `config/config.php` - Configurazione database e sicurezza
- `includes/csrf.php` - Protezione CSRF
- `includes/auth.php` - Sistema autenticazione e rate limiting  
- `public/login.php` - Form di login
- `public/do_login.php` - Handler autenticazione
- `public/dashboard.php` - Area privata utente
- `public/logout.php` - Gestione logout
- `assets/css/login.css` - Stili sistema auth

## Sicurezza Implementata

✅ PDO con prepared statements  
✅ Password hashing con `password_verify()`  
✅ Protezione CSRF  
✅ Rate limiting (5 tentativi/15min)  
✅ Sessioni sicure con rigenerazione ID  
✅ Output sanitizzato con `htmlspecialchars()`  
✅ Logout completo con distruzione sessione