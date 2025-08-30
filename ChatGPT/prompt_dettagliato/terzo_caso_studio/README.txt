# Backend (Laravel 11 + Sanctum)
## Setup
cp .env.example .env
# Imposta DB_*, SESSION_DOMAIN=localhost, SANCTUM_STATEFUL_DOMAINS=localhost:5173
composer install
php artisan key:generate
php artisan migrate --seed
php artisan serve

## API principali
POST /api/login       (body: {email, password})  # richiede prima GET /sanctum/csrf-cookie
POST /api/logout
GET  /api/user
GET  /api/products?q=&minPrice=&maxPrice=&page=&perPage=
POST /api/products
GET  /api/products/{id}
PUT  /api/products/{id}
DELETE /api/products/{id}

# Frontend (React 18 + Vite)
cp .env.example .env  # VITE_API_BASE_URL=http://localhost:8000
npm i
npm run dev

Rotte:
- /            (pubblica)
- /login       (pubblica)
- /dashboard   (protetta)
- /products    (protetta)
- /products/new, /products/:id/edit (protette)
