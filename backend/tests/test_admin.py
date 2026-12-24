
from app.db import Session
from app.models import User, Product
from app.auth import passwords


ADMIN = {
    "email": "admin@example.com",
    "password": "AdminTestPassword123!",
}


def create_admin():
    with Session.begin() as session:
        session.add(
            User(
                email=ADMIN["email"],
                password=passwords.hash(
                    ADMIN["password"]
                ),
                admin=True,
            )
        )


def admin_headers(client):
    create_admin()

    response = client.post(
        "/api/login",
        json=ADMIN,
    )

    assert response.status_code == 200
    assert response.json()["user"]["admin"] is True

    return {
        "Authorization":
            f"Bearer {response.json()['token']}"
    }


def test_admin_access_without_login(client):
    response = client.get("/api/admin/products")

    assert response.status_code == 401


def test_customer_cannot_access_admin(client):
    response = client.post(
        "/api/register",
        json={
            "email": "customer@example.com",
            "password": "CustomerPassword123!",
        },
    )

    assert response.status_code == 201

    headers = {
        "Authorization":
            f"Bearer {response.json()['token']}"
    }

    response = client.get(
        "/api/admin/products",
        headers=headers,
    )

    assert response.status_code == 403

    response = client.get(
        "/api/admin/orders",
        headers=headers,
    )

    assert response.status_code == 403


def test_admin_can_access_products(client):
    headers = admin_headers(client)

    response = client.get(
        "/api/admin/products",
        headers=headers,
    )

    assert response.status_code == 200


def test_admin_can_access_orders(client):
    headers = admin_headers(client)

    response = client.get(
        "/api/admin/orders",
        headers=headers,
    )

    assert response.status_code == 200


def test_admin_can_create_product(client):
    headers = admin_headers(client)

    response = client.post(
        "/api/admin/products",
        headers=headers,
        json={
            "name": "Test Workspace Desk",
            "category": "Desks",
            "description": "Automated test product.",
            "price": 2499900,
            "stock": 20,
            "active": True,
        },
    )

    assert response.status_code == 201
    assert response.json()["stock"] == 20


def test_admin_can_update_stock(client):
    headers = admin_headers(client)

    with Session.begin() as session:
        product = Product(
            name="Test Desk",
            category="Desks",
            description="Test product.",
            price=2499900,
            stock=20,
            active=True,
        )

        session.add(product)
        session.flush()

        product_id = product.id

    response = client.put(
        f"/api/admin/products/{product_id}",
        headers=headers,
        json={
            "name": "Test Desk",
            "category": "Desks",
            "description": "Test product.",
            "price": 2499900,
            "stock": 50,
            "active": True,
        },
    )

    assert response.status_code == 200

    with Session() as session:
        product = session.get(Product, product_id)

        assert product.stock == 50
