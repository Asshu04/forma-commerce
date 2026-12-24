
import { useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal } from "lucide-react";

import { useProducts } from "@/hooks/useProducts";
import { ProductCard } from "@/components/storefront/ProductCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import type { ProductFilters } from "@/types/product";

const categories = [
  "Desks",
  "Chairs",
  "Lighting",
  "Storage",
  "Accessories",
];

export function ShopPage() {
  const [params, setParams] = useSearchParams();

  const q = params.get("q") || "";
  const category = params.get("category") || "";
  const rawSort = params.get("sort");

  const sort: ProductFilters["sort"] =
    rawSort === "price" || rawSort === "price_desc"
      ? rawSort
      : "new";

  const rawPage = Number(params.get("page") || 1);

  const page =
    Number.isSafeInteger(rawPage) && rawPage > 0
      ? rawPage
      : 1;

  const { data, isPending, isError, refetch } =
    useProducts({ q, category, sort, page });

  function updateFilter(key: string, value: string) {
    setParams((previous) => {
      const next = new URLSearchParams(previous);

      if (value) {
        next.set(key, value);
      } else {
        next.delete(key);
      }

      if (key !== "page") {
        next.delete("page");
      }

      return next;
    });
  }

  const totalPages = Math.max(
    1,
    Math.ceil((data?.total ?? 0) / 12)
  );

  return (
    <div>
      <section className="bg-[#F5F3EF] px-6 py-16 lg:px-12">
        <div className="mx-auto max-w-[1500px]">
          <span className="text-xs uppercase tracking-[0.25em] text-[#77736D]">
            The FORMA collection
          </span>

          <h1 className="mt-4 font-serif text-5xl md:text-6xl">
            {category || "Workspace essentials"}
          </h1>

          <p className="mt-4 max-w-xl text-[#77736D]">
            Thoughtful design. Everyday functionality.
            Discover a better way to work.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1500px] px-6 py-12 lg:px-12">
        <div className="grid gap-10 lg:grid-cols-[220px_1fr]">

          <aside>
            <div className="mb-6 flex items-center gap-3">
              <SlidersHorizontal size={18} />
              <span className="font-medium">Filters</span>
            </div>

            <div className="border-b pb-6">
              <h3 className="mb-4 font-semibold">
                Categories
              </h3>

              <div className="flex flex-col gap-2">
                {["", ...categories].map((item) => (
                  <Button
                    key={item}
                    variant={
                      category === item
                        ? "default"
                        : "ghost"
                    }
                    className="justify-start rounded-none"
                    onClick={() =>
                      updateFilter("category", item)
                    }
                  >
                    {item || "All products"}
                  </Button>
                ))}
              </div>
            </div>

            <Button
              variant="outline"
              className="mt-6 w-full rounded-none"
              onClick={() => setParams({})}
            >
              Clear filters
            </Button>
          </aside>

          <div className="min-w-0">
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

              <div className="relative w-full sm:max-w-xs">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-500" />

                <Input
                  className="rounded-none pl-10"
                  placeholder="Search products..."
                  aria-label="Search products"
                  value={q}
                  onChange={(event) =>
                    updateFilter("q", event.target.value)
                  }
                />
              </div>

              <select
                aria-label="Sort products"
                value={sort}
                onChange={(event) =>
                  updateFilter("sort", event.target.value)
                }
                className="border bg-white px-4 py-2 text-sm"
              >
                <option value="new">Newest arrivals</option>
                <option value="price">Price: Low to high</option>
                <option value="price_desc">Price: High to low</option>
              </select>
            </div>

            {!isPending && !isError && (
              <p className="mb-6 text-sm text-[#77736D]">
                {data?.total ?? 0} products
              </p>
            )}

            {isPending ? (
              <div className="grid grid-cols-2 gap-5 xl:grid-cols-3">
                {Array.from({ length: 6 }, (_, index) => (
                  <div key={index} className="space-y-3">
                    <Skeleton className="aspect-[4/5] rounded-none" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-1/3" />
                  </div>
                ))}
              </div>
            ) : isError ? (
              <div className="py-20 text-center">
                <h3>Unable to load products.</h3>

                <Button onClick={() => refetch()}>
                  Try again
                </Button>
              </div>
            ) : !data?.items.length ? (
              <div className="py-20 text-center">
                <h3>No products found.</h3>

                <Button
                  variant="outline"
                  onClick={() => setParams({})}
                >
                  Clear filters
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-x-5 gap-y-10 xl:grid-cols-3">
                {data.items.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                  />
                ))}
              </div>
            )}

            {!isPending && !isError && totalPages > 1 && (
              <div className="mt-12 flex items-center justify-center gap-5">
                <Button
                  variant="outline"
                  disabled={page <= 1}
                  onClick={() =>
                    updateFilter("page", String(page - 1))
                  }
                >
                  Previous
                </Button>

                <span className="text-sm">
                  {page} of {totalPages}
                </span>

                <Button
                  variant="outline"
                  disabled={page >= totalPages}
                  onClick={() =>
                    updateFilter("page", String(page + 1))
                  }
                >
                  Next
                </Button>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
