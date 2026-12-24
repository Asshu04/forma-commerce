
from app.db import Session
from app.models import AuthSession
from sqlalchemy import select


CUSTOMER = {
    "email": "customer@example.com",
    "password": "TestPassword123!",
}


def register_customer(client):
    response = client.post(
        "/api/register",
        json=CUSTOMER,
    )

    assert response.status_code == 201

    return response.json()


def test_customer_registration(client):
    data = register_customer(client)

    assert data["token"]
    assert data["user"]["email"] == CUSTOMER["email"]
    assert data["user"]["admin"] is False


def test_duplicate_registration(client):
    register_customer(client)

    response = client.post(
        "/api/register",
        json=CUSTOMER,
    )

    assert response.status_code == 409


def test_successful_login(client):
    register_customer(client)

    response = client.post(
        "/api/login",
        json=CUSTOMER,
    )

    assert response.status_code == 200
    assert response.json()["token"]


def test_invalid_password(client):
    register_customer(client)

    response = client.post(
        "/api/login",
        json={
            "email": CUSTOMER["email"],
            "password": "WrongPassword123!",
        },
    )

    assert response.status_code == 401


def test_invalid_email(client):
    response = client.post(
        "/api/register",
        json={
            "email": "invalid-email",
            "password": CUSTOMER["password"],
        },
    )

    assert response.status_code == 422


def test_short_password(client):
    response = client.post(
        "/api/register",
        json={
            "email": CUSTOMER["email"],
            "password": "123",
        },
    )

    assert response.status_code == 422


def test_current_user(client):
    data = register_customer(client)

    response = client.get(
        "/api/me",
        headers={
            "Authorization": f"Bearer {data['token']}"
        },
    )

    assert response.status_code == 200
    assert response.json()["email"] == CUSTOMER["email"]


def test_unauthenticated_request(client):
    response = client.get("/api/me")

    assert response.status_code == 401


def test_refresh_token_rotation(client):
    register_customer(client)

    old_cookie = client.cookies.get(
        "forma_refresh_token"
    )

    assert old_cookie is not None

    response = client.post("/api/refresh")

    assert response.status_code == 200
    assert response.json()["token"]

    new_cookie = client.cookies.get(
        "forma_refresh_token"
    )

    assert new_cookie is not None
    assert old_cookie != new_cookie


def test_logout_revokes_session(client):
    data = register_customer(client)

    response = client.post("/api/logout")

    assert response.status_code == 200

    with Session() as session:
        auth_session = session.scalar(
            select(AuthSession)
        )

        assert auth_session is not None
        assert auth_session.revoked_at is not None

    response = client.get(
        "/api/me",
        headers={
            "Authorization": f"Bearer {data['token']}"
        },
    )

    assert response.status_code == 401


def test_refresh_after_logout(client):
    register_customer(client)

    assert client.post("/api/logout").status_code == 200

    response = client.post("/api/refresh")

    assert response.status_code == 401


def test_refresh_without_cookie(client):
    response = client.post("/api/refresh")

    assert response.status_code == 401


def test_untrusted_origin(client):
    response = client.post(
        "/api/register",
        json=CUSTOMER,
        headers={
            "Origin": "https://untrusted.example.com"
        },
    )

    assert response.status_code == 403
