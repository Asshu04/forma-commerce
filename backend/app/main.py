
from fastapi import (
    FastAPI,
    Depends,
    HTTPException,
    Query,
    Request,
    Response,
)

from sqlalchemy import select, func
from sqlalchemy.exc import IntegrityError

from .db import db
from .models import User, Product, Order
from .schemas import Credentials, Checkout, ProductInput
from .auth import passwords, token, current, admin
from .services import checkout
from .security import validate_origin

from .session_service import (
    create_session,
    rotate_session,
    revoke_session,
)

from .cookies import (
    COOKIE_NAME,
    set_refresh_cookie,
    clear_refresh_cookie,
)


app = FastAPI(title="FORMA Commerce")


def user_response(user):
    return {
        "id": user.id,
        "email": user.email,
        "admin": user.admin,
    }


def authentication_response(user, auth_session):
    return {
        "token": token(user, auth_session.id),
        "user": user_response(user),
    }


# HEALTH CHECK

@app.get("/api/health")
def health(s=Depends(db)):
    s.execute(select(1))
    return {"status": "ok"}


# CUSTOMER REGISTRATION

@app.post(
    "/api/register",
    status_code=201,
    dependencies=[Depends(validate_origin)],
)
def register(
    data: Credentials,
    request: Request,
    response: Response,
    s=Depends(db),
):
    user = User(
        email=data.email.lower(),
        password=passwords.hash(data.password),
        admin=False,
    )

    try:
        s.add(user)
        s.flush()

        previous_token = request.cookies.get(COOKIE_NAME)

        if previous_token:
            revoke_session(s, previous_token)

        auth_session, refresh_token = create_session(
            s, user.id
        )

        s.commit()

    except IntegrityError:
        s.rollback()
        raise HTTPException(
            409, "Unable to register account"
        )

    set_refresh_cookie(
        response,
        refresh_token,
        auth_session.expires_at,
    )

    response.headers["Cache-Control"] = "no-store"

    return authentication_response(user, auth_session)


# CUSTOMER AND ADMIN LOGIN

@app.post(
    "/api/login",
    dependencies=[Depends(validate_origin)],
)
def login(
    data: Credentials,
    request: Request,
    response: Response,
    s=Depends(db),
):
    user = s.scalar(
        select(User).where(
            User.email == data.email.lower()
        )
    )

    if not user or not passwords.verify(
        data.password, user.password
    ):
        raise HTTPException(
            401, "Invalid credentials"
        )

    previous_token = request.cookies.get(COOKIE_NAME)

    if previous_token:
        revoke_session(s, previous_token)

    auth_session, refresh_token = create_session(
        s, user.id
    )

    s.commit()

    set_refresh_cookie(
        response,
        refresh_token,
        auth_session.expires_at,
    )

    response.headers["Cache-Control"] = "no-store"

    return authentication_response(user, auth_session)


# REFRESH ACCESS TOKEN

@app.post(
    "/api/refresh",
    dependencies=[Depends(validate_origin)],
)
def refresh(
    request: Request,
    response: Response,
    s=Depends(db),
):
    raw_token = request.cookies.get(COOKIE_NAME)

    if not raw_token:
        raise HTTPException(
            401, "No active session"
        )

    result = rotate_session(s, raw_token)

    if result is None:
        s.rollback()

        raise HTTPException(
            401, "Invalid or expired session"
        )

    auth_session, new_refresh_token = result

    user = s.get(User, auth_session.user_id)

    if user is None:
        s.rollback()

        raise HTTPException(
            401, "User not found"
        )

    s.commit()

    set_refresh_cookie(
        response,
        new_refresh_token,
        auth_session.expires_at,
    )

    response.headers["Cache-Control"] = "no-store"

    return authentication_response(user, auth_session)


# LOGOUT

@app.post(
    "/api/logout",
    dependencies=[Depends(validate_origin)],
)
def logout(
    request: Request,
    response: Response,
    s=Depends(db),
):
    raw_token = request.cookies.get(COOKIE_NAME)

    if raw_token:
        revoke_session(s, raw_token)

    s.commit()

    clear_refresh_cookie(response)

    response.headers["Cache-Control"] = "no-store"

    return {"message": "Signed out successfully"}


# CURRENT USER

@app.get("/api/me")
def me(response: Response, u=Depends(current)):
    response.headers["Cache-Control"] = "no-store"
    return user_response(u)


# PRODUCT CATALOGUE

@app.get("/api/products")
def products(
    q: str = "",
    category: str = "",
    page: int = Query(1, ge=1),
    sort: str = "new",
    s=Depends(db),
):
    stmt = select(Product).where(
        Product.active == True,
        Product.name.ilike("%" + q + "%"),
    )

    if category:
        stmt = stmt.where(
            Product.category == category
        )

    order = {
        "price": Product.price.asc(),
        "price_desc": Product.price.desc(),
    }.get(sort, Product.id.desc())

    return {
        "items": s.scalars(
            stmt.order_by(order, Product.id)
            .offset((page - 1) * 12)
            .limit(12)
        ).all(),

        "total": s.scalar(
            select(func.count())
            .select_from(stmt.subquery())
        ),
    }


# INDIVIDUAL PRODUCT

@app.get("/api/products/{id}")
def product(id: int, s=Depends(db)):
    p = s.get(Product, id)

    if not p or not p.active:
        raise HTTPException(404, "Not found")

    return p


# CREATE ORDER

@app.post("/api/orders", status_code=201)
def create_order(
    data: Checkout,
    u=Depends(current),
    s=Depends(db),
):
    return checkout(s, u, data)


# CUSTOMER ORDER HISTORY

@app.get("/api/orders")
def orders(u=Depends(current), s=Depends(db)):
    return s.scalars(
        select(Order)
        .where(Order.user_id == u.id)
        .order_by(Order.id.desc())
    ).all()


# ADMIN ORDER MANAGEMENT

@app.get("/api/admin/orders")
def all_orders(u=Depends(admin), s=Depends(db)):
    return s.scalars(
        select(Order).order_by(Order.id.desc())
    ).all()


# ADMIN PRODUCT MANAGEMENT

@app.get("/api/admin/products")
def all_products(u=Depends(admin), s=Depends(db)):
    return s.scalars(select(Product)).all()


@app.post("/api/admin/products", status_code=201)
def add_product(
    data: ProductInput,
    u=Depends(admin),
    s=Depends(db),
):
    p = Product(**data.model_dump())

    s.add(p)
    s.commit()

    return p


@app.put("/api/admin/products/{id}")
def edit_product(
    id: int,
    data: ProductInput,
    u=Depends(admin),
    s=Depends(db),
):
    p = s.scalar(
        select(Product)
        .where(Product.id == id)
        .with_for_update()
    )

    if not p:
        raise HTTPException(404, "Not found")

    for k, v in data.model_dump().items():
        setattr(p, k, v)

    s.commit()

    return p
