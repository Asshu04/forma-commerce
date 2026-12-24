
import { Link } from "react-router-dom";
import {
  ShoppingBag,
  Minus,
  Plus,
  Trash2,
  ArrowRight,
} from "lucide-react";

import { ProductImage } from "@/components/storefront/ProductImage";
import { useCartStore } from "@/stores/cartStore";
import { formatCurrency } from "@/lib/currency";
import { Button } from "@/components/ui/button";

export function CartPage() {
  const items = useCartStore((state) => state.items);
  const removeItem = useCartStore((state) => state.removeItem);
  const updateQuantity = useCartStore(
    (state) => state.updateQuantity
  );

  const subtotal = items.reduce(
    (total, item) =>
      total + item.product.price * item.quantity,
    0
  );

  if (!items.length) {
    return (
      <section className="flex flex-col items-center px-6 py-24 text-center">
        <ShoppingBag
          size={64}
          strokeWidth={1}
          className="mb-6 text-[#B58A5A]"
        />

        <h1 className="font-serif text-4xl">
          Your bag is empty.
        </h1>

        <p className="my-6 text-[#77736D]">
          Discover something thoughtfully designed.
        </p>

        <Link
          to="/shop"
          className="bg-[#171717] px-8 py-4 text-sm text-white"
        >
          Explore collection
        </Link>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-6 py-16">

      <h1 className="mb-10 font-serif text-5xl">
        Your shopping bag.
      </h1>

      <div className="grid gap-10 lg:grid-cols-[1fr_360px]">

        <div>
          {items.map(({ product, quantity }) => (
            <div
              key={product.id}
              className="flex flex-wrap gap-5 border-b py-6 sm:flex-nowrap"
            >
              <Link
                to={`/product/${product.id}`}
                className="size-28 shrink-0 overflow-hidden bg-[#F5F3EF]"
              >
                <ProductImage
                  key={product.id}
                  product={product}
                  className="h-full w-full object-cover"
                />
              </Link>

              <div className="flex-1">
                <span className="text-xs uppercase tracking-widest text-[#77736D]">
                  {product.category}
                </span>

                <Link to={`/product/${product.id}`}>
                  <h3 className="mt-2 font-medium">
                    {product.name}
                  </h3>
                </Link>

                <p className="text-sm">
                  {formatCurrency(product.price)}
                </p>

                <div className="mt-4 inline-flex items-center border">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Decrease quantity"
                    disabled={quantity <= 1}
                    onClick={() =>
                      updateQuantity(product.id, quantity - 1)
                    }
                  >
                    <Minus size={15} />
                  </Button>

                  <span className="px-3 text-sm">
                    {quantity}
                  </span>

                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Increase quantity"
                    disabled={
                      quantity >= Math.min(product.stock, 20)
                    }
                    onClick={() =>
                      updateQuantity(product.id, quantity + 1)
                    }
                  >
                    <Plus size={15} />
                  </Button>
                </div>
              </div>

              <div className="flex flex-col items-end justify-between">
                <span className="font-medium">
                  {formatCurrency(product.price * quantity)}
                </span>

                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Remove ${product.name}`}
                  onClick={() => removeItem(product.id)}
                >
                  <Trash2 size={17} />
                </Button>
              </div>
            </div>
          ))}
        </div>

        <aside className="h-fit bg-[#F5F3EF] p-7">
          <h2 className="mb-6 font-serif text-3xl">
            Order summary
          </h2>

          <div className="flex justify-between border-b py-4 text-sm">
            <span>Subtotal</span>
            <span>{formatCurrency(subtotal)}</span>
          </div>

          <p className="my-4 text-xs leading-relaxed text-[#77736D]">
            Final pricing and availability will be
            validated by the server at checkout.
          </p>

          <div className="flex justify-between py-4 font-medium">
            <span>Estimated total</span>
            <span>{formatCurrency(subtotal)}</span>
          </div>

          <Link
            to="/checkout"
            className="mt-4 flex items-center justify-between bg-[#171717] px-5 py-4 text-sm text-white"
          >
            Proceed to checkout
            <ArrowRight size={18} />
          </Link>

          <Link
            to="/shop"
            className="mt-5 block text-center text-sm underline"
          >
            Continue shopping
          </Link>
        </aside>
      </div>
    </section>
  );
}
