
import os

import pytest

from sqlalchemy import text
from sqlalchemy.engine import make_url
from fastapi.testclient import TestClient


database_url = os.environ.get("DATABASE_URL")

if not database_url:
    raise RuntimeError("Test database URL is required.")

url = make_url(database_url)

if url.database != "forma_test":
    raise RuntimeError(
        "Tests must use the isolated forma_test database."
    )


from app.db import engine
from app.main import app


@pytest.fixture(autouse=True)
def clean_database():
    def reset():
        with engine.begin() as connection:
            connection.execute(
                text(
                    "TRUNCATE TABLE auth_sessions, orders, "
                    "products, users RESTART IDENTITY CASCADE"
                )
            )

    reset()

    yield

    reset()


@pytest.fixture
def client():
    with TestClient(
        app,
        base_url="http://testserver",
        headers={"Origin": "http://testserver"},
    ) as test_client:
        yield test_client
