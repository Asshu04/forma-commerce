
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


def concurrent_checkout(requests):
    barrier = Barrier(len(requests))

    def submit(request):
        headers, payload = request

        with TestClient(
            app,
            base_url="http://testserver",
            headers={"Origin": "http://testserver"},
        ) as client:
            barrier.wait(timeout=10)

            response = client.post(
                "/api/orders",
                headers=headers,
                json=payload,
            )

            return response

    with ThreadPoolExecutor(
        max_workers=len(requests)
    ) as executor:
        return list(executor.map(submit, requests))


def test_concurrent_checkout_prevents_overselling(client):
    first_headers = customer_headers(
        client,
        email="first@example.com",
    )

    second_headers = customer_headers(
        client,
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

    assert statuses == [201, 409]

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
    )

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
