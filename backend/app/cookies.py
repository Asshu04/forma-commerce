
import os

from datetime import datetime, timezone

from fastapi import Response


COOKIE_NAME = "forma_refresh_token"

COOKIE_SECURE = (
    os.getenv("COOKIE_SECURE", "true").lower() == "true"
)


def set_refresh_cookie(
    response: Response,
    refresh_token: str,
    expires_at: datetime,
):
    remaining_seconds = max(
        0,
        int(
            (
                expires_at
                - datetime.now(timezone.utc)
            ).total_seconds()
        ),
    )

    response.set_cookie(
        key=COOKIE_NAME,
        value=refresh_token,
        httponly=True,
        secure=COOKIE_SECURE,
        samesite="strict",
        max_age=remaining_seconds,
        path="/api",
    )


def clear_refresh_cookie(response: Response):
    response.delete_cookie(
        key=COOKIE_NAME,
        path="/api",
        httponly=True,
        secure=COOKIE_SECURE,
        samesite="strict",
    )
