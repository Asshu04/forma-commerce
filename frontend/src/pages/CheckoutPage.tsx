
import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { CheckCircle2, Truck } from "lucide-react";

import { useCartStore } from "@/stores/cartStore";
import { useAuthStore } from "@/stores/authStore";
import { orderService } from "@/services/orderService";
import { formatCurrency } from "@/lib/currency";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Order } from "@/types/order";

const schema = z.object({
  name: z.string().trim().min(2, "Enter your full name."),
  street: z.string().trim().min(5, "Enter your address."),
  city: z.string().trim().min(2, "Enter your city."),
  state: z.string().trim().min(2, "Enter your state."),
  pin: z.string().regex(/^[1-9][0-9]{5}$/, "Invalid PIN code."),
  phone: z.string().regex(/^[6-9][0-9]{9}$/, "Invalid mobile number."),
});

type Address = z.infer<typeof schema>;

const fields = [
  { name: "name", label: "Full name" },
  { name: "street", label: "Street address" },
  { name: "city", label: "City" },
  { name: "state", label: "State" },
  { name: "pin", label: "PIN code" },
  { name: "phone", label: "Mobile number" },
] as const;

export function CheckoutPage() {
  const queryClient = useQueryClient();
  const items = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clearCart);

  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated
  );

  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");
  const [key] = useState(() => crypto.randomUUID());

  const form = useForm<Address>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      street: "",
      city: "",
      state: "",
      pin: "",
      phone: "",
    },
  });

  const subtotal = items.reduce(
    (total, item) =>
      total + item.product.price * item.quantity,
    0
  );

  async function placeOrder(address: Address) {
    if (!items.length || !isAuthenticated) return;

    setError("");

    try {
      const result = await orderService.createOrder({
        address,
        key,
        items: items.map((item) => ({
          product_id: item.product.id,
          quantity: item.quantity,
        })),
      });

      setOrder(result);
      clearCart();

      void queryClient.invalidateQueries({
        queryKey: ["products"],
      });

      void queryClient.invalidateQueries({
        queryKey: ["product"],
      });

      void queryClient.invalidateQueries({
        queryKey: ["customer-orders"],
      });
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to place order."
      );
    }
  }

  if (order) {
    return (
      <section className="px-6 py-24 text-center">
        <CheckCircle2
          size={64}
          className="mx-auto mb-6 text-green-700"
        />

        <h1 className="font-serif text-5xl">
          Order confirmed.
        </h1>

        <p className="mt-6">
          Your order #{order.id} has been placed.
        </p>

        <p className="my-4">
          Cash on delivery · {formatCurrency(order.total)}
        </p>

        <Link to="/account" className="underline">
          View your orders
        </Link>
      </section>
    );
  }

  if (!isAuthenticated) {
    return (
      <section className="px-6 py-24 text-center">
        <h1 className="font-serif text-4xl">
          Sign in to continue.
        </h1>

        <Link
          to="/account"
          className="mt-6 inline-block bg-[#171717] px-8 py-4 text-white"
        >
          Sign in
        </Link>
      </section>
    );
  }

  if (!items.length) {
    return (
      <section className="px-6 py-24 text-center">
        <h1 className="font-serif text-4xl">
          Your shopping bag is empty.
        </h1>

        <Link to="/shop" className="mt-6 inline-block underline">
          Continue shopping
        </Link>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-6 py-16">
      <h1 className="mb-10 font-serif text-5xl">
        Checkout.
      </h1>

      <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
        <form
          onSubmit={form.handleSubmit(placeOrder)}
          className="space-y-6"
        >
          <h2 className="text-xl font-medium">
            Shipping information
          </h2>

          <div className="grid gap-5 sm:grid-cols-2">
            {fields.map((field) => (
              <div key={field.name} className="space-y-2">
                <Label htmlFor={field.name}>
                  {field.label}
                </Label>

                <Input
                  id={field.name}
                  {...form.register(field.name)}
                />

                <p className="text-xs text-red-600">
                  {form.formState.errors[field.name]?.message}
                </p>
              </div>
            ))}
          </div>

          <div className="border p-6">
            <h2 className="mb-4 text-xl font-medium">
              Payment method
            </h2>

            <div className="flex items-center gap-3">
              <Truck size={22} />
              Cash on delivery
            </div>

            <p className="mt-3 text-sm text-[#77736D]">
              Pay when your order is delivered.
            </p>
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}

          <Button
            type="submit"
            disabled={form.formState.isSubmitting}
            className="h-14 w-full rounded-none"
          >
            {form.formState.isSubmitting
              ? "Placing order..."
              : "Place order"}
          </Button>
        </form>

        <aside className="h-fit bg-[#F5F3EF] p-7">
          <h2 className="mb-6 font-serif text-3xl">
            Order summary
          </h2>

          {items.map(({ product, quantity }) => (
            <div
              key={product.id}
              className="flex justify-between gap-4 border-b py-4 text-sm"
            >
              <span>
                {product.name} × {quantity}
              </span>

              <span>
                {formatCurrency(product.price * quantity)}
              </span>
            </div>
          ))}

          <div className="flex justify-between py-6 font-medium">
            <span>Estimated total</span>
            <span>{formatCurrency(subtotal)}</span>
          </div>

          <p className="text-xs text-[#77736D]">
            Final prices and stock availability are
            validated by the server.
          </p>
        </aside>
      </div>
    </section>
  );
}
