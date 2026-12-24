
from app.db import Session
from app.models import Product


def create_product(
    name="Atlas Test Desk",
    category="Desks",
    price=2499900,
    stock=20,
    active=True,
):
    with Session.begin() as session:
        product = Product(
            name=name,
            category=category,
            description="Automated test product.",
            price=price,
            stock=stock,
            active=active,
        )

        session.add(product)
        session.flush()

        return product.id


def test_product_listing(client):
    create_product()

    response = client.get("/api/products")

    assert response.status_code == 200
    assert response.json()["total"] == 1
    assert len(response.json()["items"]) == 1


def test_product_details(client):
    product_id = create_product()

    response = client.get(
        f"/api/products/{product_id}"
    )

    assert response.status_code == 200
    assert response.json()["name"] == "Atlas Test Desk"


def test_product_not_found(client):
    response = client.get("/api/products/99999")

    assert response.status_code == 404


def test_inactive_product_hidden(client):
    product_id = create_product(active=False)

    response = client.get("/api/products")

    assert response.json()["total"] == 0

    response = client.get(
        f"/api/products/{product_id}"
    )

    assert response.status_code == 404


def test_product_search(client):
    create_product(name="Atlas Desk")
    create_product(name="Orbit Chair", category="Chairs")

    response = client.get(
        "/api/products",
        params={"q": "Atlas"},
    )

    assert response.status_code == 200
    assert response.json()["total"] == 1


def test_category_filter(client):
    create_product(category="Desks")
    create_product(
        name="Orbit Chair",
        category="Chairs",
    )

    response = client.get(
        "/api/products",
        params={"category": "Chairs"},
    )

    assert response.json()["total"] == 1
    assert response.json()["items"][0]["category"] == "Chairs"


def test_price_sorting(client):
    create_product(name="Expensive Desk", price=500000)
    create_product(name="Affordable Desk", price=100000)

    response = client.get(
        "/api/products",
        params={"sort": "price"},
    )

    prices = [
        product["price"]
        for product in response.json()["items"]
    ]

    assert prices == [100000, 500000]


def test_product_pagination(client):
    for index in range(15):
        create_product(name=f"Test Product {index}")

    first_page = client.get(
        "/api/products",
        params={"page": 1},
    ).json()

    second_page = client.get(
        "/api/products",
        params={"page": 2},
    ).json()

    assert first_page["total"] == 15
    assert len(first_page["items"]) == 12
    assert len(second_page["items"]) == 3


def test_invalid_page_number(client):
    response = client.get(
        "/api/products",
        params={"page": 0},
    )

    assert response.status_code == 422
