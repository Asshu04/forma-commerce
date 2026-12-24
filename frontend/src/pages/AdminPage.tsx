
import { Link, useNavigate } from "react-router-dom";

import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import {
  Package,
  ShoppingCart,
  IndianRupee,
  LogOut,
  ShieldCheck,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import { toast } from "sonner";

import { api } from "@/services/api";
import { useAuthStore } from "@/stores/authStore";
import { formatCurrency } from "@/lib/currency";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import type { Product } from "@/types/product";
import type { Order } from "@/types/order";

export function AdminPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const {
    user,
    isAuthenticated,
    isInitializing,
    isLoading,
    logout,
  } = useAuthStore();

  const isAdmin =
    isAuthenticated && user?.admin === true;

  // LOAD ADMINISTRATOR DASHBOARD

  const dashboard = useQuery({
    queryKey: ["admin-dashboard", user?.id],

    enabled: !isInitializing && isAdmin,

    retry: false,

    queryFn: async ({ signal }) => {
      const [products, orders] = await Promise.all([
        api.get<Product[]>("/admin/products", {
          signal,
        }),

        api.get<Order[]>("/admin/orders", {
          signal,
        }),
      ]);

      return {
        products: products.data,
        orders: orders.data,
      };
    },
  });

  // INVENTORY UPDATE

  const updateStock = useMutation({
    mutationFn: async (product: Product) => {
      const auth = useAuthStore.getState();

      if (
        !auth.isAuthenticated ||
        !auth.user?.admin
      ) {
        throw new Error(
          "Administrator access required."
        );
      }

      await api.put(
        `/admin/products/${product.id}`,
        {
          name: product.name,
          category: product.category,
          description: product.description,
          price: product.price,
          stock: product.stock,
          active: product.active,
        }
      );
    },

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["admin-dashboard"],
        }),

        queryClient.invalidateQueries({
          queryKey: ["products"],
        }),

        queryClient.invalidateQueries({
          queryKey: ["product"],
        }),
      ]);

      toast.success(
        "Inventory updated successfully."
      );
    },

    onError: (error) => {
      toast.error(error.message);
    },
  });

  const busy =
    isLoading || updateStock.isPending;

  // SERVER-SIDE LOGOUT

  async function handleLogout() {
    if (busy) return;

    try {
      await logout();

      await queryClient.cancelQueries();
      queryClient.clear();

      toast.success(
        "Signed out successfully."
      );

      navigate("/account", {
        replace: true,
      });
    } catch {
      toast.error(
        "Unable to sign out. Please try again."
      );
    }
  }

  // SESSION RESTORATION

  if (isInitializing) {
    return (
      <section
        role="status"
        className="flex min-h-screen flex-col items-center justify-center gap-5 bg-[#F5F3EF]"
      >
        <ShieldCheck
          size={48}
          className="text-[#B58A5A]"
        />

        <LoaderCircle className="size-6 animate-spin" />

        <p className="text-sm text-neutral-500">
          Restoring administrator session...
        </p>
      </section>
    );
  }

  // ADMINISTRATOR ACCESS PROTECTION

  if (!isAdmin) {
    return (
      <section className="flex min-h-screen flex-col items-center justify-center bg-[#F5F3EF] px-6 text-center">

        <ShieldCheck
          size={64}
          strokeWidth={1.2}
          className="mb-6 text-[#B58A5A]"
        />

        <h1 className="text-3xl font-medium">
          Administrator access required
        </h1>

        <p className="mt-4 text-sm text-neutral-500">
          This area is restricted to authorized
          FORMA administrators.
        </p>

        {isAuthenticated ? (
          <Button
            className="mt-6"
            disabled={busy}
            onClick={handleLogout}
          >
            {isLoading
              ? "Signing out..."
              : "Sign out and switch account"}
          </Button>
        ) : (
          <Link
            to="/account"
            className="mt-6 bg-[#171717] px-6 py-3 text-white"
          >
            Administrator sign in
          </Link>
        )}

        <Link
          to="/"
          className="mt-5 text-sm underline"
        >
          Return to storefront
        </Link>

      </section>
    );
  }

  // DASHBOARD ERROR

  if (dashboard.isError) {
    return (
      <section className="flex min-h-screen flex-col items-center justify-center px-6 text-center">

        <AlertCircle
          size={48}
          className="mb-5 text-red-600"
        />

        <h1 className="text-3xl font-medium">
          Unable to load dashboard
        </h1>

        <p className="my-5 text-sm text-red-600">
          {dashboard.error.message}
        </p>

        <div className="flex flex-wrap gap-4">

          <Button
            disabled={dashboard.isFetching || busy}
            onClick={() => dashboard.refetch()}
          >
            {dashboard.isFetching
              ? "Loading..."
              : "Try again"}
          </Button>

          <Button
            variant="outline"
            disabled={busy}
            onClick={handleLogout}
          >
            {isLoading
              ? "Signing out..."
              : "Sign in again"}
          </Button>

        </div>

      </section>
    );
  }

  // DASHBOARD LOADING

  if (dashboard.isPending) {
    return (
      <div
        role="status"
        className="flex min-h-screen flex-col items-center justify-center gap-4"
      >
        <LoaderCircle className="size-7 animate-spin text-[#B58A5A]" />

        <p className="text-neutral-500">
          Loading FORMA operations...
        </p>
      </div>
    );
  }

  const { products, orders } = dashboard.data;

  const totalOrderValue = orders.reduce(
    (sum, order) => sum + order.total,
    0
  );

  const metrics = [
    {
      label: "Total products",
      value: products.length,
      icon: Package,
    },
    {
      label: "Total orders",
      value: orders.length,
      icon: ShoppingCart,
    },
    {
      label: "Total order value",
      value: formatCurrency(totalOrderValue),
      icon: IndianRupee,
    },
  ];

  // ADMINISTRATOR DASHBOARD

  return (
    <div className="min-h-screen bg-[#F5F3EF]">

      {/* ADMIN NAVIGATION */}

      <div className="flex flex-wrap items-center justify-between gap-4 bg-[#171717] px-6 py-5 text-white">

        <div>
          <span className="font-bold tracking-widest">
            FORMA / OPERATIONS
          </span>

          <p className="mt-1 text-xs text-neutral-400">
            Administrator dashboard
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5">

          <span className="text-sm text-neutral-300">
            {user?.email}
          </span>

          <Link
            to="/"
            className="text-sm hover:underline"
          >
            View storefront
          </Link>

          <Button
            variant="outline"
            disabled={busy}
            className="border-neutral-600 bg-transparent text-white"
            onClick={handleLogout}
          >
            {isLoading ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <LogOut size={16} />
            )}

            {isLoading
              ? "Signing out..."
              : "Sign out"}
          </Button>

        </div>
      </div>

      <main className="mx-auto max-w-7xl p-6 lg:p-10">

        <div className="mb-8">
          <h1 className="text-3xl font-medium">
            Business overview
          </h1>

          <p className="mt-2 text-sm text-neutral-500">
            Manage your products, inventory and orders.
          </p>
        </div>

        {/* BUSINESS METRICS */}

        <div className="mb-10 grid gap-4 md:grid-cols-3">

          {metrics.map((metric) => (
            <div
              key={metric.label}
              className="rounded-md border bg-white p-6"
            >
              <div className="flex items-center justify-between">

                <p className="text-sm text-neutral-500">
                  {metric.label}
                </p>

                <metric.icon
                  size={22}
                  className="text-[#B58A5A]"
                />

              </div>

              <p className="mt-4 text-3xl font-semibold">
                {metric.value}
              </p>
            </div>
          ))}

        </div>

        {/* INVENTORY MANAGEMENT */}

        <section className="rounded-md border bg-white p-6">

          <h2 className="text-xl font-medium">
            Inventory management
          </h2>

          <p className="mb-6 mt-2 text-sm text-neutral-500">
            Update available stock for catalogue products.
          </p>

          {!products.length && (
            <p className="py-8 text-center text-neutral-500">
              No products found.
            </p>
          )}

          {products.map((product) => (
            <form
              key={product.id}
              className="flex flex-wrap items-center gap-4 border-b py-4"

              onSubmit={(event) => {
                event.preventDefault();

                if (busy) return;

                const rawStock = new FormData(
                  event.currentTarget
                ).get("stock");

                if (
                  typeof rawStock !== "string" ||
                  rawStock.trim() === ""
                ) {
                  toast.error(
                    "Enter a stock quantity."
                  );
                  return;
                }

                const stock = Number(rawStock);

                if (
                  !Number.isSafeInteger(stock) ||
                  stock < 0 ||
                  stock > 100000
                ) {
                  toast.error(
                    "Stock must be a whole number between 0 and 100000."
                  );
                  return;
                }

                if (stock === product.stock) {
                  toast.info(
                    "Stock quantity has not changed."
                  );
                  return;
                }

                updateStock.mutate({
                  ...product,
                  stock,
                });
              }}
            >

              <div className="min-w-[180px] flex-1">

                <p className="font-medium">
                  {product.name}
                </p>

                <p className="mt-1 text-xs text-neutral-500">
                  ID: {product.id} | {product.category}
                </p>

              </div>

              <span className="text-sm">
                {formatCurrency(product.price)}
              </span>

              <span
                className={
                  product.stock <= 5
                    ? "text-sm text-red-600"
                    : "text-sm text-green-700"
                }
              >
                {product.stock} in stock
              </span>

              <Input
                key={`${product.id}-${product.stock}`}
                name="stock"
                aria-label={`Stock for ${product.name}`}
                type="number"
                min={0}
                max={100000}
                step={1}
                required
                defaultValue={product.stock}
                className="w-24"
                disabled={busy}
              />

              <Button
                type="submit"
                disabled={busy}
              >
                {updateStock.isPending &&
                updateStock.variables?.id === product.id
                  ? "Updating..."
                  : "Update stock"}
              </Button>

            </form>
          ))}

        </section>

        {/* CUSTOMER ORDERS */}

        <section className="mt-8 rounded-md border bg-white p-6">

          <h2 className="mb-6 text-xl font-medium">
            Customer orders
          </h2>

          {!orders.length ? (

            <p className="py-8 text-center text-neutral-500">
              No orders have been placed yet.
            </p>

          ) : (

            <div className="overflow-x-auto">

              <table className="w-full text-left text-sm">

                <thead>
                  <tr className="border-b text-neutral-500">
                    <th className="p-4">Order ID</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Order value</th>
                  </tr>
                </thead>

                <tbody>

                  {orders.map((order) => (
                    <tr
                      key={order.id}
                      className="border-b"
                    >

                      <td className="p-4">
                        #{order.id}
                      </td>

                      <td className="p-4">
                        <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs">
                          {order.status}
                        </span>
                      </td>

                      <td className="p-4 font-medium">
                        {formatCurrency(order.total)}
                      </td>

                    </tr>
                  ))}

                </tbody>

              </table>

            </div>

          )}

        </section>

      </main>
    </div>
  );
}
