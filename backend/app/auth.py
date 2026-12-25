
import os
import time

import jwt

from datetime import datetime, timezone

from pwdlib import PasswordHash

from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer

from .db import db
from .models import User, AuthSession


passwords = PasswordHash.recommended()

bearer = HTTPBearer(auto_error=False)

ACCESS_TOKEN_SECONDS = 900

JWT_SECRET = os.environ["JWT_SECRET"]

if len(JWT_SECRET.encode("utf-8")) < 32:
    raise RuntimeError(
        "JWT_SECRET must contain at least 32 bytes."
    )

JWT_ALGORITHM = "HS256"


def token(user, session_id):
    now = int(time.time())

    claims = {
        "sub": str(user.id),
        "iat": now,
        "exp": now + ACCESS_TOKEN_SECONDS,
        "type": "access",
        "sid": session_id,
    }

    return jwt.encode(
        claims,
        JWT_SECRET,
        algorithm=JWT_ALGORITHM,
    )


def current(auth=Depends(bearer), s=Depends(db)):

    if auth is None:
        raise HTTPException(
            status_code=401,
            detail="Authentication required",
            headers={"WWW-Authenticate": "Bearer"},
        )

    try:
        claims = jwt.decode(
            auth.credentials,
            JWT_SECRET,
            algorithms=[JWT_ALGORITHM],
            options={
                "require": [
                    "exp",
                    "sub",
                    "iat",
                    "type",
                    "sid",
                ]
            },
        )

        if claims.get("type") != "access":
            raise ValueError("Invalid token type")

        user_id = int(claims["sub"])

        session_id = claims["sid"]

        if not isinstance(session_id, str) or not session_id:
            raise ValueError("Invalid session identifier")

        auth_session = s.get(
            AuthSession,
            session_id,
        )

        if auth_session is None:
            raise ValueError("Session not found")

        if auth_session.user_id != user_id:
            raise ValueError("Session owner mismatch")

        if auth_session.revoked_at is not None:
            raise ValueError("Session revoked")

        if auth_session.expires_at <= datetime.now(
            timezone.utc
        ):
            raise ValueError("Session expired")

        user = s.get(User, user_id)

        if user is None:
            raise ValueError("User not found")

        return user

    except (jwt.PyJWTError, ValueError, TypeError):

        raise HTTPException(
            status_code=401,
            detail="Invalid or expired session",
            headers={"WWW-Authenticate": "Bearer"},
        )


def admin(user=Depends(current)):

    if not user.admin:
        raise HTTPException(
            status_code=403,
            detail="Administrator access required",
        )

    return user
