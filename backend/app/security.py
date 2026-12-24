
import os

from fastapi import Request, HTTPException


ALLOWED_ORIGINS = {
    origin.strip().rstrip("/")
    for origin in os.getenv(
        "ALLOWED_ORIGINS",
        "http://localhost:5173,http://localhost:8081",
    ).split(",")
    if origin.strip()
}


def validate_origin(request: Request):

    origin = request.headers.get("origin")

    if not origin:
        raise HTTPException(
            status_code=403,
            detail="Request origin required",
        )

    if origin not in ALLOWED_ORIGINS:
        raise HTTPException(
            status_code=403,
            detail="Request origin not allowed",
        )
