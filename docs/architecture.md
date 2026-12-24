
# FORMA Commerce - System Architecture

## 1. Overview

FORMA is a modular full-stack e-commerce application using React, FastAPI, PostgreSQL, and Docker.

The architecture separates presentation, API communication, authentication, business logic, database persistence, and infrastructure configuration.

## 2. Application Architecture

```mermaid
flowchart TD
    Browser --> Gateway[Nginx Gateway]
    Gateway --> Frontend[React Frontend]
    Gateway --> Backend[FastAPI Backend]

    Frontend --> Zustand[Client State]
    Frontend --> Query[TanStack Query]
    Query --> Axios[Axios API Client]
    Axios --> Gateway

    Backend --> Validation[Pydantic Validation]
    Backend --> Auth[Authentication and Authorization]
    Backend --> Commerce[Commerce Business Logic]

    Auth --> ORM[SQLAlchemy ORM]
    Commerce --> ORM
    ORM --> PostgreSQL[(PostgreSQL)]

    Alembic --> PostgreSQL
```

## 3. Frontend Architecture

The frontend uses a component-oriented React architecture.

- Components provide reusable UI elements.
- Pages implement application routes.
- Layouts define shared storefront structure.
- Services manage API communication.
- Hooks encapsulate server-state queries.
- Zustand manages cart and authentication state.
- TanStack Query handles fetching and cache invalidation.
- TypeScript defines application data contracts.
- Zod validates frontend form input.

Route-level lazy loading reduces the initial application bundle.

## 4. Backend Architecture

FastAPI exposes REST endpoints for authentication, product discovery, order processing, and administration.

| Module | Responsibility |
|---|---|
| main.py | API routes and request orchestration |
| auth.py | JWT validation and authorization |
| session_service.py | Refresh-token session lifecycle |
| cookies.py | Refresh-cookie configuration |
| security.py | Authentication origin validation |
| models.py | SQLAlchemy database models |
| schemas.py | Pydantic validation schemas |
| db.py | Database engine and session configuration |
| services.py | Checkout business logic |
| catalogue.py | Initial product catalogue |
| seed.py | Initial application data |

## 5. Authentication Flow

```mermaid
sequenceDiagram
    participant B as Browser
    participant A as FastAPI
    participant D as PostgreSQL

    B->>A: POST /api/login
    A->>D: Retrieve user
    D-->>A: User and password hash
    A->>A: Verify Argon2 password
    A->>D: Create authentication session
    A-->>B: Access JWT and HttpOnly refresh cookie

    B->>A: Protected request with JWT
    A->>D: Validate session and user
    A-->>B: Authorized response

    B->>A: POST /api/refresh
    A->>D: Validate and rotate refresh-token hash
    A-->>B: New JWT and refresh cookie

    B->>A: POST /api/logout
    A->>D: Revoke session
    A-->>B: Clear refresh cookie
```

### Authentication Decisions

- Access JWT lifetime: 15 minutes.
- Refresh session lifetime: seven days.
- Access tokens are held in frontend memory.
- Refresh tokens use HttpOnly cookies.
- Refresh-token hashes are stored in PostgreSQL.
- Backend authorization checks the current database user.
- Revoked sessions invalidate associated access tokens.

Cross-tab refresh coordination and reuse detection remain future improvements.

## 6. Checkout Transaction

```mermaid
flowchart TD
    A[Checkout Request] --> B[Authenticate Customer]
    B --> C[Validate Request]
    C --> D[Lock Customer Row]
    D --> E[Check Idempotency Key]
    E --> F{Existing Order?}
    F -->|Yes| G[Return Existing Order]
    F -->|No| H[Lock Product Rows]
    H --> I[Validate Availability and Stock]
    I --> J{Valid Inventory?}
    J -->|No| K[Reject and Roll Back]
    J -->|Yes| L[Calculate Server-Side Total]
    L --> M[Deduct Inventory]
    M --> N[Create Order]
    N --> O[Commit Transaction]
    O --> P[Return Order Confirmation]
```

Checkout uses server-side pricing rather than trusting totals submitted by the frontend.

Customer and product row locking, together with the unique customer and idempotency-key constraint, are intended to reduce duplicate orders and overselling.

Concurrent transaction behavior requires dedicated integration tests.

## 7. Database Design

The database contains the following application tables:

- users
- products
- orders
- auth_sessions

Alembic maintains the additional alembic_version table.

### Data Integrity

- Unique customer email addresses.
- Positive product prices.
- Non-negative product stock.
- Foreign-key relationships.
- Unique order idempotency keys per customer.
- Unique refresh-token hashes.
- Transactional order creation.

Product prices and order totals use integer paise.

Orders retain JSON snapshots of purchased items and shipping addresses. A normalized order-item schema is a planned enhancement.

## 8. Database Migration Strategy

Alembic is responsible for database schema management.

Migration history:

| Revision | Purpose |
|---|---|
| 0001 | Initial users, products, and orders |
| 0002 | Authentication session table |

The backend currently runs migrations before data seeding and application startup.

For a multi-replica production deployment, migrations should run through a dedicated deployment job.

## 9. Infrastructure

```mermaid
flowchart LR
    Client -->|HTTP or HTTPS| Nginx
    subgraph Docker Compose
        Nginx --> Frontend
        Nginx --> Backend
        Backend --> Database[(PostgreSQL)]
    end
    Database --> Volume[(Persistent Volume)]
```

The database and backend services communicate over the internal Docker network.

The local gateway is bound to 127.0.0.1:8081.

Public deployment requires HTTPS, secure environment management, monitoring, and restricted network access.

## 10. Database Backup

Create a PostgreSQL custom-format backup inside the container:

```bash
docker compose exec -T db pg_dump -U forma -d forma -Fc -f /tmp/forma.dump
```

Copy the backup to a private local directory:

```bash
docker compose cp db:/tmp/forma.dump ./backups/forma.dump
```

Backups must not be committed to Git.

Restore procedures should be tested against an isolated database before relying on backups for disaster recovery.

## 11. Known Limitations

- Order items are stored as JSON rather than normalized rows.
- Inventory updates use a full-product update endpoint.
- Refresh-token reuse detection is pending.
- Cross-tab authentication coordination is pending.
- Login rate limiting is pending.
- Product images are illustrative.
- Online payment integration is pending.
- Automated security and concurrency testing is pending.
- Public cloud deployment is pending.

## 12. Future Architecture

Planned improvements include:

- Dedicated inventory adjustment transactions.
- Normalized order items and product variants.
- Payment records and verified payment webhooks.
- Redis-based rate limiting where appropriate.
- Automated API and browser tests.
- GitHub Actions CI/CD.
- HTTPS deployment.
- Structured logging and application monitoring.
