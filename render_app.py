
from pathlib import Path
from collections import OrderedDict, deque
from threading import Lock
from time import monotonic

from fastapi import HTTPException, Request
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

from app.main import app


STATIC_DIR = Path(__file__).resolve().parent / "static"

RATE_LIMITS = {
    "/api/login": 10,
    "/api/register": 5,
    "/api/refresh": 30,
}

WINDOW_SECONDS = 60
MAX_TRACKED_KEYS = 10000

requests_log = OrderedDict()
rate_lock = Lock()


@app.middleware("http")
async def security_middleware(request: Request, call_next):

    path = request.url.path.rstrip("/")

    if request.method == "POST" and path in RATE_LIMITS:

        ip = request.client.host if request.client else "unknown"

        key = (ip, path)
        now = monotonic()

        with rate_lock:
            if key not in requests_log:
                if len(requests_log) >= MAX_TRACKED_KEYS:
                    requests_log.popitem(last=False)

                requests_log[key] = deque()

            history = requests_log[key]
            requests_log.move_to_end(key)

            while history and now - history[0] >= WINDOW_SECONDS:
                history.popleft()

            blocked = len(history) >= RATE_LIMITS[path]

            if not blocked:
                history.append(now)

        if blocked:
            response = JSONResponse(
                status_code=429,
                content={
                    "detail": "Too many requests. Try again later."
                },
                headers={"Retry-After": "60"},
            )
        else:
            response = await call_next(request)

    else:
        response = await call_next(request)

    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"

    response.headers["Referrer-Policy"] = (
        "strict-origin-when-cross-origin"
    )

    response.headers["Permissions-Policy"] = (
        "camera=(), microphone=(), geolocation=()"
    )

    if path.startswith("/api/"):
        response.headers["Cache-Control"] = "no-store"

    return response


app.mount(
    "/assets",
    StaticFiles(directory=STATIC_DIR / "assets"),
    name="assets",
)

app.mount(
    "/images",
    StaticFiles(directory=STATIC_DIR / "images"),
    name="images",
)


@app.get("/{full_path:path}", include_in_schema=False)
def serve_frontend(full_path: str):

    if full_path == "api" or full_path.startswith("api/"):
        raise HTTPException(
            status_code=404,
            detail="API endpoint not found",
        )

    requested_file = (STATIC_DIR / full_path).resolve()

    if (
        requested_file.is_relative_to(STATIC_DIR)
        and requested_file.is_file()
    ):
        return FileResponse(requested_file)

    return FileResponse(
        STATIC_DIR / "index.html",
        headers={"Cache-Control": "no-cache"},
    )
