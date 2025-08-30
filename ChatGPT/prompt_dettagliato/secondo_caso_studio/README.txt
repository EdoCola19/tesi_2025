# /README.txt (breve)
1) Imposta i placeholder in /config/config.php oppure copia /.env.example in /.env e compila i campi.
2) Avvio locale (solo per test rapido): php -S localhost:8000 -t public
3) URL iniziale: http://localhost:8000/login.php
4) Requisiti DB: tabella esistente con colonne (email VARCHAR UNIQUE, pwd VARCHAR hash).
5) Sicurezza: prepared statements, password_verify, CSRF, rate limit 5/15’, sessioni HttpOnly (+Secure se HTTPS).
