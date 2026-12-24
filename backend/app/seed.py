
import os
import logging

from sqlalchemy import select

from .db import Session
from .models import Product, User
from .auth import passwords
from .catalogue import CATALOGUE

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


def seed_products(session):
    existing_product = session.scalar(
        select(Product.id).limit(1)
    )

    if existing_product is not None:
        logger.info(
            "Product catalogue already exists. Skipping seed."
        )
        return

    for _, name, category, description, price, stock in CATALOGUE:
        session.add(
            Product(
                name=name,
                category=category,
                description=description,
                price=price,
                stock=stock,
            )
        )

    logger.info(
        "Seeded %s catalogue products.",
        len(CATALOGUE),
    )


def seed_admin(session):
    email = os.getenv("ADMIN_EMAIL")
    password = os.getenv("ADMIN_PASSWORD")

    if not email or not password:
        logger.warning(
            "Administrator credentials not configured."
        )
        return

    if len(password) < 12:
        raise ValueError(
            "Administrator password must contain at least 12 characters."
        )

    email = email.strip().lower()

    existing_user = session.scalar(
        select(User).where(User.email == email)
    )

    if existing_user:
        logger.info("Administrator email already exists.")
        return

    session.add(
        User(
            email=email,
            password=passwords.hash(password),
            admin=True,
        )
    )

    logger.info("Administrator account initialized.")


def main():
    with Session.begin() as session:
        seed_products(session)
        seed_admin(session)


if __name__ == "__main__":
    main()
