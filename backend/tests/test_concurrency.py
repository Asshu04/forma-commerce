
from concurrent.futures import ThreadPoolExecutor
from threading import Barrier

from fastapi.testclient import TestClient
from sqlalchemy import select, func

from app.main import app
from app.db import Session
from app.models import Product, Order

from test_orders import (
    customer_headers,
    create_product,
    order_payload,
)


def new_client():
    return TestClient(
        app,
        base_url="http://testserver",
        headers={"Origin": "http://testserver"},
    )


def concurrent_checkout(requests):
    barrier = Barrier(len(requests))

    def submit(request):
        headers, payload = request

        with new_client() as client:
            identity = client.get(
                "/api/me",
                headers=headers,
            )

            assert identity.status_code == 200, (
                f"Authentication failed before checkout: "
                f"{identity.status_code} {identity.text}"
            )

            barrier.wait(timeout=10)

            return client.post(
                "/api/orders",
                headers=headers,
                json=payload,
            )

    with ThreadPoolExecutor(
        max_workers=len(requests)
    ) as executor:
        return list(executor.map(submit, requests))


def test_concurrent_checkout_prevents_overselling(client):

    with new_client() as first_client:
        first_headers = customer_headers(
            first_client,
            email="first@example.com",
        )

    with new_client() as second_client:
        second_headers = customer_headers(
            second_client,
            email="second@example.com",
        )

    product_id = create_product(stock=1)

    responses = concurrent_checkout([
        (
            first_headers,
            order_payload(product_id, 1),
        ),
        (
            second_headers,
            order_payload(product_id, 1),
        ),
    ])

    statuses = sorted(
        response.status_code
        for response in responses
    )

    assert statuses == [201, 409], [
        (response.status_code, response.text)
        for response in responses
    ]

    with Session() as session:
        product = session.get(Product, product_id)

        count = session.scalar(
            select(func.count()).select_from(Order)
        )

        assert product.stock == 0
        assert count == 1


def test_concurrent_duplicate_order_prevention(client):

    headers = customer_headers(client)

    product_id = create_product(stock=10)

    payload = order_payload(product_id, 2)

    responses = concurrent_checkout([
        (headers, payload),
        (headers, payload),
    ])

    assert all(
        response.status_code == 201
        for response in responses
    ), [
        (response.status_code, response.text)
        for response in responses
    ]

    assert (
        responses[0].json()["id"]
        == responses[1].json()["id"]
    )

    with Session() as session:
        product = session.get(Product, product_id)

        count = session.scalar(
            select(func.count()).select_from(Order)
        )

        assert product.stock == 8
        assert count == 1
