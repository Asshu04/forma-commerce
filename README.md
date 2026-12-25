
# FORMA Commerce

A full-stack e-commerce platform for premium workspace furniture and accessories, built with React, TypeScript, FastAPI, PostgreSQL, and Docker.

FORMA demonstrates modern frontend development, REST API architecture, relational database management, secure session-based authentication, transactional order processing, and containerized application infrastructure.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white)


![CI](https://github.com/Asshu04/forma-commerce/actions/workflows/ci.yml/badge.svg)
![Tests](https://img.shields.io/badge/Integration_Tests-43_passed-brightgreen)
![Coverage](https://img.shields.io/badge/Backend_Coverage-79%25-green)


## Live Demo

- **Live Website:** [FORMA Commerce](https://forma-commerce-x5qn.onrender.com)
- **API Health:** [Backend Status](https://forma-commerce-x5qn.onrender.com/api/health)
- **API Documentation:** [Swagger UI](https://forma-commerce-x5qn.onrender.com/docs)

> FORMA is hosted on Render's free tier with Neon PostgreSQL.
> The first request after inactivity may take 50–60 seconds or longer.

This is a functional portfolio application. All purchases are
demonstration orders, and no real payments are collected.

## Project Status

Functional full-stack portfolio application under active development.

The core shopping workflow, database migrations, customer authentication, order processing, and administrator dashboard have been implemented and manually tested locally.

Public deployment and comprehensive automated security testing are pending.

## Application Screenshots

### Homepage
![FORMA Homepage](docs/screenshots/homepage.png)

### Product Catalogue
![Product Catalogue](docs/screenshots/catalogue.png)

### Product Details
![Product Details](docs/screenshots/product-details.png)

### Shopping Cart
![Shopping Cart](docs/screenshots/cart.png)

### Checkout
![Checkout](docs/screenshots/checkout.png)

### Customer Account
![Customer Account](docs/screenshots/account.png)

### Administrator Dashboard
![Administrator Dashboard](docs/screenshots/admin-dashboard.png)

## Features

### Customer Storefront

- Modern workspace furniture storefront
- Catalogue containing 30 seeded products
- Five product categories
- Product search, filtering, sorting, and pagination
- Individual product detail pages
- Reusable product image fallback component
- Shopping cart with quantity management
- Client-side cart persistence
- Customer registration and login
- Checkout with shipping address validation
- Cash-on-delivery order placement
- Customer order history
- Persistent authentication sessions

### Administrator Dashboard

- Role-based administrator access
- Automatic administrator redirection
- Business overview and order statistics
- Product inventory management
- Customer order overview
- Stock quantity validation
- Live data synchronization through API queries
- Server-side session revocation

### Backend Engineering

- RESTful APIs using FastAPI
- SQLAlchemy ORM and PostgreSQL
- Pydantic request validation
- Argon2 password hashing
- Short-lived JWT access tokens
- Rotating refresh tokens
- HttpOnly refresh-token cookies
- Hashed refresh-token storage
- Database-backed authentication sessions
- Role-based authorization
- Origin validation for authentication requests
- Transactional checkout
- Inventory validation and deduction
- Order idempotency keys
- Version-controlled database migrations

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| UI | Tailwind CSS v4, shadcn/ui, Radix UI |
| State Management | Zustand |
| Server State | TanStack Query |
| Routing | React Router |
| API Client | Axios |
| Form Management | React Hook Form, Zod |
| Icons and Animation | Lucide React, Motion |
| Backend | Python 3.12, FastAPI |
| ORM | SQLAlchemy |
| Validation | Pydantic |
| Database | PostgreSQL 16 |
| Migrations | Alembic |
| Authentication | JWT, Argon2, Refresh Tokens |
| Infrastructure | Docker, Docker Compose, Nginx |
| Version Control | Git, GitHub |

## System Architecture

```mermaid
flowchart TD
    U[Customer or Administrator] --> N[Nginx Gateway]
    N --> F[React TypeScript Frontend]
    N --> B[FastAPI Backend]
    F -->|REST API requests| N
    B --> A[Authentication Service]
    B --> P[Product Service]
    B --> O[Checkout and Order Service]
    A --> DB[(PostgreSQL)]
    P --> DB
    O --> DB
    M[Alembic Migrations] --> DB
```

The application uses a containerized architecture with a single Nginx gateway routing frontend and API requests.

## Database Architecture

```mermaid
erDiagram
    USERS ||--o{ ORDERS : places
    USERS ||--o{ AUTH_SESSIONS : owns

    USERS {
        int id PK
        string email UK
        string password
        boolean admin
    }

    PRODUCTS {
        int id PK
        string name
        string category
        string description
        int price
        int stock
        boolean active
    }

    ORDERS {
        int id PK
        int user_id FK
        string key
        int total
        json address
        json items
        string status
    }

    AUTH_SESSIONS {
        string id PK
        int user_id FK
        string token_hash UK
        datetime created_at
        datetime expires_at
        datetime revoked_at
    }
```

Order items are currently stored as JSON snapshots. Product prices and order totals are stored as integer paise to avoid floating-point currency errors.

## Authentication Architecture

FORMA uses a database-backed authentication session system.

1. The user submits login credentials.
2. FastAPI verifies the Argon2 password hash.
3. A database authentication session is created.
4. A JWT access token is returned to the frontend.
5. A refresh token is stored in an HttpOnly cookie.
6. Only the refresh-token hash is stored in PostgreSQL.
7. The frontend renews access tokens through the refresh endpoint.
8. Logout revokes the database session and clears the cookie.

Access tokens expire after 15 minutes. Refresh sessions have an absolute lifetime of seven days.

Administrator permissions are enforced by the backend rather than relying solely on frontend route restrictions.

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/register | Register a customer |
| POST | /api/login | Authenticate a user |
| POST | /api/refresh | Rotate refresh token |
| POST | /api/logout | Revoke authentication session |
| GET | /api/me | Get authenticated user |

### Products

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/products | Search and list products |
| GET | /api/products/{id} | Retrieve product details |

### Orders

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/orders | Place an order |
| GET | /api/orders | Retrieve customer orders |

### Administration

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/admin/products | Retrieve all products |
| POST | /api/admin/products | Create a product |
| PUT | /api/admin/products/{id} | Update a product |
| GET | /api/admin/orders | Retrieve all orders |

### System

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/health | Database and API health check |

## Project Structure

```text
forma-commerce/
├── backend/
│   ├── app/
│   │   ├── auth.py
│   │   ├── catalogue.py
│   │   ├── cookies.py
│   │   ├── db.py
│   │   ├── main.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   ├── security.py
│   │   ├── seed.py
│   │   ├── services.py
│   │   └── session_service.py
│   ├── alembic/
│   │   └── versions/
│   ├── alembic.ini
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── lib/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── stores/
│   │   └── types/
│   ├── package.json
│   ├── package-lock.json
│   └── Dockerfile
├── infrastructure/
│   └── nginx/
├── docs/
│   └── architecture.md
├── .env.example
├── .gitignore
├── compose.yaml
└── README.md
```

## Getting Started

### Prerequisites

- Git
- Docker Desktop or Docker Engine
- Docker Compose
- WSL2 for Windows Docker Desktop installations

### Clone the Repository

```bash
git clone https://github.com/Asshu04/forma-commerce.git
cd forma-commerce
```

### Configure Environment Variables

Windows PowerShell:

```powershell
Copy-Item .env.example .env
notepad .env
```

Linux or macOS:

```bash
cp .env.example .env
```

Replace every placeholder secret with a unique, randomly generated value.

Configure the administrator email and password before startup.

For local HTTP development, COOKIE_SECURE is false.
For public deployment, use HTTPS, enable secure cookies, and configure the permitted origins.

Never commit the actual .env file.

### Start the Application

```bash
docker compose up --build -d
```

### Verify Containers

```bash
docker compose ps
```

### Access the Application

- Storefront: http://localhost:8081
- Customer account: http://localhost:8081/account
- Administrator dashboard: http://localhost:8081/admin
- API health: http://localhost:8081/api/health

The administrator account and product catalogue are initialized during backend startup when required.

## Frontend Development

With the Docker backend and gateway running:

```bash
cd frontend
npm ci
npm run dev
```

Development URL:

http://localhost:5173

The Vite development server proxies API requests to the Docker gateway.

### Production Frontend Build

```bash
npm run build
```

## Database Migrations

Check the current migration revision:

```bash
docker compose exec backend alembic current
```

Check for schema differences:

```bash
docker compose exec backend alembic check
```

Apply pending migrations:

```bash
docker compose exec backend alembic upgrade head
```

Current migration history:

- 0001: Initial commerce database schema
- 0002: Authentication session management

## Testing and Verification

Local verification completed during development:

- TypeScript compilation
- Vite production builds
- Docker container startup
- FastAPI health checks
- PostgreSQL connectivity
- Alembic schema verification
- Customer registration and authentication
- Shopping cart and checkout
- Order persistence
- Inventory deduction
- Administrator dashboard access
- Authentication session creation

Comprehensive automated integration, concurrency, browser, and security tests are planned.

## Security Considerations

- Passwords are hashed using Argon2.
- Refresh tokens are stored as hashes.
- Access tokens are short-lived.
- Administrator permissions are checked server-side.
- Authentication sessions can be revoked.
- Environment credentials and database backups are excluded from Git.

Remaining security work includes rate limiting, refresh-token reuse detection, cross-tab refresh coordination, dependency auditing, and automated authorization testing.

## Development Roadmap

- [x] React storefront
- [x] Product catalogue
- [x] Shopping cart
- [x] Customer authentication
- [x] Cash-on-delivery checkout
- [x] Administrator dashboard
- [x] PostgreSQL database
- [x] Docker containerization
- [x] Alembic migrations
- [x] Database-backed authentication sessions
- [ ] Comprehensive security hardening
- [ ] Advanced product and order management
- [ ] Razorpay test-mode integration
- [ ] Automated backend tests
- [ ] Frontend and browser tests
- [ ] GitHub Actions CI/CD
- [ ] Cloud deployment with HTTPS

## Developer

**Ashish Kumar Behera**

Python Full Stack Developer | B.Tech Computer Science and Engineering

- GitHub: https://github.com/Asshu04
- LinkedIn: https://www.linkedin.com/in/ashishkumarbehera04

## Disclaimer

FORMA is an educational and portfolio e-commerce project, not a live commercial store.

Product images are illustrative. Online payment processing and public production deployment are not currently enabled.

This project is intended to demonstrate full-stack software engineering, database design, authentication, and containerized application development.
