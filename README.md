# FORMA Commerce — initial implementation

A React/TypeScript storefront and FastAPI/PostgreSQL commerce foundation. This is an incomplete implementation of the supplied specification, not a production release.

## Windows startup
Install Docker Desktop with WSL2. In PowerShell, from this directory:

```powershell
Copy-Item .env.example .env
notepad .env
docker compose up --build -d
docker compose ps
docker compose logs backend
```
Replace all placeholder secrets with unique random values before startup. Open http://localhost:8080. Register a customer or sign in using the administrator credentials you configured. The database is internal to Compose. Prices are stored in paise. The initial database schema and 30 products are created at backend startup.

## Architecture
Browser -> Nginx -> React static frontend or FastAPI -> PostgreSQL. Authentication uses short-lived bearer JWTs held in browser memory and Argon2 password hashing. Reloading requires login again. Checkout uses customer and product row locks in PostgreSQL and a unique customer/idempotency key. Cart prices are estimates; checkout calculates authoritative totals. COD only. Product images are original category illustrations, not photography.

## Verification
Python syntax compilation passed. Docker is unavailable in the authoring environment. npm offline installation failed because dependencies were not cached. Frontend compilation, live API, database locking and browser behavior remain unverified. Run `docker compose up --build -d`, `docker compose exec backend python -m compileall app`, and `curl.exe http://localhost:8080/api/health`. Run `npm install` and `npm run build` inside frontend to generate a lockfile and verify TypeScript.

## Release blockers
Alembic migrations, normalized order items and variants, Redis, Razorpay, refresh/reset flows, wishlist, server carts, coupons, taxes/shipping, reviews, image uploads, full admin CRUD interface, order transitions, analytics, rate limiting, security hardening, automated integration and browser tests, CI/CD, AWS deployment and Next.js demonstration remain outstanding. Do not expose this application publicly until these are implemented and tested. The UI uses CSS rather than the requested Tailwind/shadcn stack. No live deployment has occurred.
