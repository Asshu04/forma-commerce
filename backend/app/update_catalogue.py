
import logging

from .db import Session
from .models import Product
from .catalogue import CATALOGUE

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


def update_catalogue():
    updated = 0

    with Session.begin() as session:
        for product_id, name, category, description, _, _ in CATALOGUE:

            product = session.get(Product, product_id)

            if product is None:
                raise RuntimeError(
                    f"Product ID {product_id} was not found."
                )

            if product.category != category:
                raise RuntimeError(
                    f"Category mismatch for product {product_id}."
                )

            expected_prefix = name.split()[0]

            if product.name.split()[0] != expected_prefix:
                raise RuntimeError(
                    f"Product identity mismatch for ID {product_id}."
                )

            product.name = name
            product.description = description

            updated += 1

    logger.info(
        "Successfully updated %s products.",
        updated,
    )


if __name__ == "__main__":
    update_catalogue()
