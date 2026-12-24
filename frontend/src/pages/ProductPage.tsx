
import { Link, useParams } from "react-router-dom";
import {
  ShoppingBag,
  ArrowLeft,
  Truck,
  PackageCheck,
} from "lucide-react";
import { toast } from "sonner";

import { ProductImage } from "@/components/storefront/ProductImage";
import { useProduct } from "@/hooks/useProducts";
import { useCartStore } from "@/stores/cartStore";
import { formatCurrency } from "@/lib/currency";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export function ProductPage() {
  const { id } = useParams();

  const productId = Number(id);
  const validId =
    Number.isSafeInteger(productId) && productId > 0;

  const { data: product, isPending, isError } =
    useProduct(productId);

  const addItem = useCartStore((state) => state.addItem);

  const quantity = useCartStore((state) =>
    state.items.find(
      (item) => item.product.id === productId
    )?.quantity ?? 0
  );

  if (!validId || isError) {
    return (
      <div className="px-6 py-24 text-center">
        <h2>Product unavailable.</h2>
        <Link to="/shop">Return to collection</Link>
      </div>
    );
  }

  if (isPending) {
    return (
      <div className="mx-auto grid max-w-7xl gap-10 p-10 md:grid-cols-2">
        <Skeleton className="aspect-square" />

        <div className="space-y-5">
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    );
  }

  if (!product) return null;

  const available =
    product.active && product.stock > 0;

  const limitReached =
    quantity >= Math.min(product.stock, 20);

  return (
    <section className="mx-auto max-w-[1500px] px-6 py-12 lg:px-12">

      <Link
        to="/shop"
        className="mb-8 inline-flex items-center gap-2 text-sm"
      >
        <ArrowLeft size={16} />
        Back to collection
      </Link>

      <div className="grid gap-12 lg:grid-cols-2">

        {/* Product photograph */}
        <div className="aspect-square overflow-hidden bg-[#F5F3EF]">
          <ProductImage
            key={product.id}
            product={product}
            className="h-full w-full object-cover"
          />
        </div>

        {/* Product information */}
        <div className="flex flex-col justify-center">

          <span className="text-xs uppercase tracking-[0.2em] text-[#77736D]">
            {product.category}
          </span>

          <h1 className="mt-4 font-serif text-4xl md:text-5xl">
            {product.name}
          </h1>

          <p className="mt-5 text-2xl font-medium">
            {formatCurrency(product.price)}
          </p>

          <p className="mt-6 leading-relaxed text-[#77736D]">
            {product.description}
          </p>

          <div className="my-6 border-y py-4">
            <span
              className={
                available
                  ? "text-sm text-green-700"
                  : "text-sm text-red-700"
              }
            >
              {available
                ? `${product.stock} available`
                : "Currently out of stock"}
            </span>
          </div>

          <Button
            className="h-14 w-full rounded-none"
            disabled={!available || limitReached}
            onClick={() => {
              addItem(product);
              toast.success("Added to your shopping bag");
            }}
          >
            <ShoppingBag size={18} />

            {!available
              ? "Sold out"
              : limitReached
                ? "Quantity limit reached"
                : "Add to shopping bag"}
          </Button>

          <Link
            to="/cart"
            className="mt-4 border px-6 py-4 text-center text-sm"
          >
            View shopping bag
          </Link>

          <div className="mt-8 space-y-4 border-t pt-6">
            <div className="flex items-center gap-3 text-sm">
              <Truck size={19} />
              Delivery across India
            </div>

            <div className="flex items-center gap-3 text-sm">
              <PackageCheck size={19} />
              Cash on delivery available
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
