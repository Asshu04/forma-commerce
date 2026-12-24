# Architecture of the initial implementation

```mermaid
flowchart LR
 Browser --> Nginx
 Nginx --> React
 Nginx --> FastAPI
 FastAPI --> Auth
 FastAPI --> Checkout
 Auth --> PostgreSQL
 Checkout --> PostgreSQL
```

Checkout locks the customer row to serialize duplicate requests, checks the idempotency key, locks product rows in ID order, validates stock, decrements inventory and writes the order in one transaction. This design requires PostgreSQL integration tests before relying on its concurrency guarantees. The current order stores immutable item snapshots in JSON rather than normalized order-item rows.

Backup: `docker compose exec -T db pg_dump -U forma -d forma -Fc > backup.dump` (use a binary-safe shell, such as WSL bash). Restore to a separate empty database and verify before replacing any live database.
