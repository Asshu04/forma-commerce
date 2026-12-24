
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

import { useProducts } from "@/hooks/useProducts";
import { ProductCard } from "@/components/storefront/ProductCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

export function FeaturedProducts() {
  const {
    data,
    isPending,
    isError,
    refetch,
  } = useProducts({
    sort: "new",
    page: 1,
  });

  return (
    <section className="bg-[#F5F3EF] px-6 py-16 lg:px-12 lg:py-24">
      <div className="mx-auto max-w-[1500px]">

        <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
          <div>
            <span className="text-xs uppercase tracking-[0.2em] text-[#77736D]">
              Discover the collection
            </span>

            <h2 className="mt-3 font-serif text-4xl md:text-5xl">
              Latest arrivals.
            </h2>
          </div>

          <Link
            to="/shop"
            className="flex items-center gap-2 text-sm"
          >
            Shop the collection
            <ArrowUpRight size={16} />
          </Link>
        </div>

        {isPending ? (
          <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} className="space-y-3">
                <Skeleton className="aspect-[4/5] w-full rounded-none" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/3" />
              </div>
            ))}
          </div>
        ) : isError ? (
          <div className="py-12 text-center">
            <p className="mb-4">
              Unable to load the collection.
            </p>

            <Button onClick={() => refetch()}>
              Try again
            </Button>
          </div>
        ) : !data?.items.length ? (
          <p className="py-12 text-center">
            No products are currently available.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
            {data.items.slice(0, 4).map((product) => (
              <ProductCard
                key={product.id}
                product={product}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
