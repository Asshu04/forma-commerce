
from uuid import uuid4

from sqlalchemy import select, func

from app.db import Session
from app.models import Product, Order


def customer_headers(
    client,
    email="customer@example.com",
):
    response = client.post(
        "/api/register",
        json={
            "email": email,
            "password": "CustomerTest123!",
        },
    )

    assert response.status_code == 201

    return {
        "Authorization":
            f"Bearer {response.json()['token']}"
    }


def create_product(stock=20, active=True):
    with Session.begin() as session:
        product = Product(
            name="Test Workspace Desk",
            category="Desks",
            description="Checkout test product.",
            price=2499900,
            stock=stock,
            active=active,
        )

        session.add(product)
        session.flush()

        return product.id


def order_payload(product_id, quantity=1):
    return {
        "items": [
            {
                "product_id": product_id,
                "quantity": quantity,
            }
        ],
        "address": {
            "name": "Test Customer",
            "street": "123 Example Street",
            "city": "Bhubaneswar",
            "state": "Odisha",
            "pin": "751001",
            "phone": "9876543210",
        },
        "key": str(uuid4()),
    }


def test_successful_checkout(client):
    headers = customer_headers(client)
    product_id = create_product()

    response = client.post(
        "/api/orders",
        headers=headers,
        json=order_payload(product_id, 2),
    )

    assert response.status_code == 201
    assert response.json()["total"] == 4999800
    assert response.json()["status"] == "Confirmed"


def test_inventory_deduction(client):
    headers = customer_headers(client)
    product_id = create_product(stock=20)

    response = client.post(
        "/api/orders",
        headers=headers,
        json=order_payload(product_id, 3),
    )

    assert response.status_code == 201

    with Session() as session:
        product = session.get(Product, product_id)

        assert product.stock == 17


def test_insufficient_stock(client):
    headers = customer_headers(client)
    product_id = create_product(stock=2)

    response = client.post(
        "/api/orders",
        headers=headers,
        json=order_payload(product_id, 5),
    )

    assert response.status_code == 409

    with Session() as session:
        product = session.get(Product, product_id)

        assert product.stock == 2


def test_inactive_product_checkout(client):
    headers = customer_headers(client)
    product_id = create_product(active=False)

    response = client.post(
        "/api/orders",
        headers=headers,
        json=order_payload(product_id),
    )

    assert response.status_code == 409


def test_nonexistent_product_checkout(client):
    headers = customer_headers(client)

    response = client.post(
        "/api/orders",
        headers=headers,
        json=order_payload(99999),
    )

    assert response.status_code == 409


def test_duplicate_order_prevention(client):
    headers = customer_headers(client)
    product_id = create_product(stock=20)

    payload = order_payload(product_id, 2)

    first = client.post(
        "/api/orders",
        headers=headers,
        json=payload,
    )

    second = client.post(
        "/api/orders",
        headers=headers,
        json=payload,
    )

    assert first.status_code == 201
    assert second.status_code == 201

    assert first.json()["id"] == second.json()["id"]

    with Session() as session:
        count = session.scalar(
            select(func.count()).select_from(Order)
        )

        product = session.get(Product, product_id)

        assert count == 1
        assert product.stock == 18


def test_customer_order_history(client):
    headers = customer_headers(client)
    product_id = create_product()

    response = client.post(
        "/api/orders",
        headers=headers,
        json=order_payload(product_id),
    )

    assert response.status_code == 201

    history = client.get(
        "/api/orders",
        headers=headers,
    )

    assert history.status_code == 200
    assert len(history.json()) == 1


def test_unauthenticated_checkout(client):
    product_id = create_product()

    response = client.post(
        "/api/orders",
        json=order_payload(product_id),
    )

    assert response.status_code == 401


def test_invalid_quantity(client):
    headers = customer_headers(client)
    product_id = create_product()

    response = client.post(
        "/api/orders",
        headers=headers,
        json=order_payload(product_id, 21),
    )

    assert response.status_code == 422


def test_combined_quantity_limit(client):
    headers = customer_headers(client)
    product_id = create_product(stock=50)

    payload = order_payload(product_id, 15)

    payload["items"].append({
        "product_id": product_id,
        "quantity": 10,
    })

    response = client.post(
        "/api/orders",
        headers=headers,
        json=payload,
    )

    assert response.status_code == 409


def test_checkout_transaction_rollback(client):
    headers = customer_headers(client)

    first_id = create_product(stock=20)
    second_id = create_product(stock=1)

    payload = order_payload(first_id, 2)

    payload["items"].append({
        "product_id": second_id,
        "quantity": 5,
    })

    response = client.post(
        "/api/orders",
        headers=headers,
        json=payload,
    )

    assert response.status_code == 409

    with Session() as session:
        first = session.get(Product, first_id)
        second = session.get(Product, second_id)

        count = session.scalar(
            select(func.count()).select_from(Order)
        )

        assert first.stock == 20
        assert second.stock == 1
        assert count == 0


def test_customer_order_isolation(client):
    first_headers = customer_headers(
        client,
        email="first@example.com",
    )

    product_id = create_product()

    response = client.post(
        "/api/orders",
        headers=first_headers,
        json=order_payload(product_id),
    )

    assert response.status_code == 201

    second_headers = customer_headers(
        client,
        email="second@example.com",
    )

    response = client.get(
        "/api/orders",
        headers=second_headers,
    )

    assert response.status_code == 200
    assert response.json() == []
