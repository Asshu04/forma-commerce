
import { lazy, Suspense } from "react";
import { Routes, Route, Link } from "react-router-dom";

import { StoreLayout } from "@/layouts/StoreLayout";
import { Skeleton } from "@/components/ui/skeleton";

const HomePage = lazy(() =>
  import("@/pages/HomePage").then((module) => ({
    default: module.HomePage,
  }))
);

const ShopPage = lazy(() =>
  import("@/pages/ShopPage").then((module) => ({
    default: module.ShopPage,
  }))
);

const ProductPage = lazy(() =>
  import("@/pages/ProductPage").then((module) => ({
    default: module.ProductPage,
  }))
);

const CartPage = lazy(() =>
  import("@/pages/CartPage").then((module) => ({
    default: module.CartPage,
  }))
);

const CheckoutPage = lazy(() =>
  import("@/pages/CheckoutPage").then((module) => ({
    default: module.CheckoutPage,
  }))
);

const AccountPage = lazy(() =>
  import("@/pages/AccountPage").then((module) => ({
    default: module.AccountPage,
  }))
);

const AdminPage = lazy(() =>
  import("@/pages/AdminPage").then((module) => ({
    default: module.AdminPage,
  }))
);

function PageLoader() {
  return (
    <div
      role="status"
      aria-label="Loading page"
      className="mx-auto max-w-7xl space-y-6 px-6 py-16"
    >
      <Skeleton className="h-10 w-1/3" />
      <Skeleton className="h-5 w-1/2" />

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton
            key={index}
            className="aspect-[4/5] w-full"
          />
        ))}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route element={<StoreLayout />}>
          <Route index element={<HomePage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/product/:id" element={<ProductPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/account" element={<AccountPage />} />

          <Route
            path="*"
            element={
              <section className="px-6 py-24 text-center">
                <h1 className="font-serif text-5xl">
                  Page not found.
                </h1>

                <Link
                  to="/"
                  className="mt-6 inline-block underline"
                >
                  Return home
                </Link>
              </section>
            }
          />
        </Route>

        <Route path="/admin" element={<AdminPage />} />
      </Routes>
    </Suspense>
  );
}
