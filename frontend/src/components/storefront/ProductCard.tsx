
import { Link } from "react-router-dom";
import { ShoppingBag } from "lucide-react";
import { toast } from "sonner";

import { ProductImage } from "@/components/storefront/ProductImage";
import type { Product } from "@/types/product";
import { formatCurrency } from "@/lib/currency";
import { useCartStore } from "@/stores/cartStore";
import { Button } from "@/components/ui/button";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({
  product,
}: ProductCardProps) {
  const addItem = useCartStore((state) => state.addItem);

  const quantity = useCartStore((state) =>
    state.items.find(
      (item) => item.product.id === product.id
    )?.quantity ?? 0
  );

  const available = product.active && product.stock > 0;

  const limitReached =
    quantity >= Math.min(product.stock, 20);

  function handleAdd() {
    if (!available || limitReached) return;

    addItem(product);
    toast.success("Added to your shopping bag");
  }

  return (
    <article className="group min-w-0">

      <Link
        to={`/product/${product.id}`}
        className="relative block aspect-[4/5] overflow-hidden bg-[#F0EDE7]"
      >
        <ProductImage
          key={product.id}
          product={product}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {!available && (
          <span className="absolute left-3 top-3 bg-white px-3 py-1 text-xs">
            Sold out
          </span>
        )}

        {available && product.stock <= 5 && (
          <span className="absolute left-3 top-3 bg-[#171717] px-3 py-1 text-xs text-white">
            Limited stock
          </span>
        )}
      </Link>

      <div className="space-y-2 pt-4">

        <p className="text-[11px] uppercase tracking-widest text-[#77736D]">
          {product.category}
        </p>

        <Link to={`/product/${product.id}`}>
          <h3 className="text-base font-medium text-[#171717]">
            {product.name}
          </h3>
        </Link>

        <p className="text-sm font-medium">
          {formatCurrency(product.price)}
        </p>

        <Button
          variant="outline"
          className="mt-3 w-full rounded-none"
          disabled={!available || limitReached}
          onClick={handleAdd}
        >
          <ShoppingBag className="size-4" />

          {!available
            ? "Sold out"
            : limitReached
              ? "Quantity limit reached"
              : "Add to bag"}
        </Button>

      </div>
    </article>
  );
}
