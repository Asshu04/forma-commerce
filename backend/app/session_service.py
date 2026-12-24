
import hashlib
import secrets
import uuid

from datetime import datetime, timedelta, timezone

from sqlalchemy import select

from .models import AuthSession


SESSION_DAYS = 7


def utc_now():
    return datetime.now(timezone.utc)


def generate_refresh_token():
    return secrets.token_urlsafe(48)


def hash_refresh_token(raw_token):
    return hashlib.sha256(
        raw_token.encode("utf-8")
    ).hexdigest()


def create_session(session, user_id):
    raw_token = generate_refresh_token()

    auth_session = AuthSession(
        id=str(uuid.uuid4()),
        user_id=user_id,
        token_hash=hash_refresh_token(raw_token),
        expires_at=utc_now() + timedelta(days=SESSION_DAYS),
    )

    session.add(auth_session)
    session.flush()

    return auth_session, raw_token


def find_session(session, raw_token):
    if not raw_token:
        return None

    return session.scalar(
        select(AuthSession)
        .where(
            AuthSession.token_hash
            == hash_refresh_token(raw_token)
        )
        .with_for_update()
    )


def rotate_session(session, raw_token):
    auth_session = find_session(session, raw_token)

    if auth_session is None:
        return None

    if auth_session.revoked_at is not None:
        return None

    if auth_session.expires_at <= utc_now():
        return None

    new_token = generate_refresh_token()

    auth_session.token_hash = hash_refresh_token(
        new_token
    )

    session.flush()

    return auth_session, new_token


def revoke_session(session, raw_token):
    auth_session = find_session(session, raw_token)

    if auth_session is None:
        return False

    if auth_session.revoked_at is None:
        auth_session.revoked_at = utc_now()

    session.flush()

    return True
