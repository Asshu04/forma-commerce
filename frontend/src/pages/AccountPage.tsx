
import { useState } from "react";
import { Link, useNavigate, Navigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import {
  Eye,
  EyeOff,
  LogOut,
  Package,
  LoaderCircle,
} from "lucide-react";

import { toast } from "sonner";

import { useAuthStore } from "@/stores/authStore";
import { orderService } from "@/services/orderService";
import { formatCurrency } from "@/lib/currency";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const schema = z.object({
  email: z
    .string()
    .trim()
    .email("Enter a valid email address.")
    .max(254, "Email address is too long."),

  password: z
    .string()
    .min(12, "Minimum 12 characters.")
    .max(128, "Maximum 128 characters."),
});

type FormValues = z.infer<typeof schema>;

export function AccountPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [registerMode, setRegisterMode] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    user,
    isAuthenticated,
    isLoading,
    isInitializing,
    error,
    login,
    register: createAccount,
    logout,
    clearError,
  } = useAuthStore();

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),

    defaultValues: {
      email: "",
      password: "",
    },
  });

  const busy = isLoading || form.formState.isSubmitting;

  const orders = useQuery({
    queryKey: ["customer-orders", user?.id],

    queryFn: orderService.getOrders,

    enabled:
      !isInitializing &&
      isAuthenticated &&
      !!user &&
      !user.admin,
  });

  // LOGIN AND REGISTRATION

  async function onSubmit(values: FormValues) {
    if (isLoading) return;

    try {
      await queryClient.cancelQueries();
      queryClient.clear();

      if (registerMode) {
        await createAccount(values);

        toast.success(
          "Account created successfully."
        );
      } else {
        await login(values);

        toast.success("Welcome back.");
      }

      const currentUser =
        useAuthStore.getState().user;

      form.reset();
      setShowPassword(false);

      if (currentUser?.admin === true) {
        navigate("/admin", {
          replace: true,
        });
      } else {
        navigate("/account", {
          replace: true,
        });
      }
    } catch {
      // Authentication errors are displayed
      // using the authentication store.
    }
  }

  // SERVER-SIDE LOGOUT

  async function handleLogout() {
    if (isLoading) return;

    try {
      await logout();

      await queryClient.cancelQueries();
      queryClient.clear();

      form.reset();
      setShowPassword(false);
      setRegisterMode(false);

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
        className="flex min-h-[400px] flex-col items-center justify-center gap-4 px-6"
      >
        <LoaderCircle className="size-7 animate-spin text-[#B58A5A]" />

        <p className="text-sm text-[#77736D]">
          Restoring your session...
        </p>
      </section>
    );
  }

  // ADMINISTRATOR REDIRECTION

  if (isAuthenticated && user?.admin === true) {
    return <Navigate to="/admin" replace />;
  }

  // CUSTOMER ACCOUNT

  if (isAuthenticated && user) {
    return (
      <section className="mx-auto max-w-6xl px-6 py-16">

        <div className="mb-10 flex flex-wrap items-center justify-between gap-5">

          <div>
            <span className="text-xs uppercase tracking-widest text-[#77736D]">
              Your FORMA account
            </span>

            <h1 className="mt-3 font-serif text-5xl">
              Welcome back.
            </h1>

            <p className="mt-3 text-sm text-[#77736D]">
              {user.email}
            </p>
          </div>

          <Button
            variant="outline"
            disabled={isLoading}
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

        {error && (
          <p
            role="alert"
            className="mb-6 border border-red-200 bg-red-50 p-4 text-sm text-red-600"
          >
            {error}
          </p>
        )}

        {/* CUSTOMER ORDER HISTORY */}

        <div className="border bg-[#F5F3EF] p-8">

          <div className="mb-6 flex items-center gap-3">

            <Package size={22} />

            <h2 className="text-xl font-medium">
              Order history
            </h2>

          </div>

          {orders.isPending ? (

            <div
              role="status"
              className="flex items-center gap-3 py-6"
            >
              <LoaderCircle className="size-5 animate-spin" />

              <p>Loading your orders...</p>
            </div>

          ) : orders.isError ? (

            <div>
              <p>Unable to load orders.</p>

              <p className="my-3 text-sm text-red-600">
                {orders.error.message}
              </p>

              <Button
                disabled={orders.isFetching}
                onClick={() => orders.refetch()}
              >
                {orders.isFetching
                  ? "Loading..."
                  : "Retry"}
              </Button>
            </div>

          ) : !orders.data?.length ? (

            <div className="py-10 text-center">

              <p>
                You haven't placed any orders yet.
              </p>

              <Link
                to="/shop"
                className="mt-5 inline-block underline"
              >
                Explore the collection
              </Link>

            </div>

          ) : (

            orders.data.map((order) => (

              <div
                key={order.id}
                className="flex flex-wrap items-center justify-between gap-4 border-b py-5"
              >

                <span className="font-medium">
                  Order #{order.id}
                </span>

                <span className="rounded-full bg-white px-3 py-1 text-xs capitalize">
                  {order.status}
                </span>

                <span className="font-medium">
                  {formatCurrency(order.total)}
                </span>

              </div>

            ))

          )}

        </div>

      </section>
    );
  }

  // LOGIN AND REGISTRATION FORM

  return (
    <section className="bg-[#F5F3EF] px-6 py-20">

      <div className="mx-auto max-w-md border bg-white p-8 md:p-10">

        <span className="text-xs uppercase tracking-widest text-[#77736D]">
          Your FORMA account
        </span>

        <h1 className="my-5 font-serif text-4xl">
          {registerMode
            ? "Create account."
            : "Welcome back."}
        </h1>

        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="space-y-5"
        >

          {/* EMAIL */}

          <div className="space-y-2">

            <Label htmlFor="email">
              Email address
            </Label>

            <Input
              id="email"
              type="email"
              autoComplete="email"
              disabled={busy}
              aria-invalid={
                !!form.formState.errors.email
              }
              {...form.register("email")}
            />

            <p className="text-xs text-red-600">
              {form.formState.errors.email?.message}
            </p>

          </div>

          {/* PASSWORD */}

          <div className="space-y-2">

            <Label htmlFor="password">
              Password
            </Label>

            <div className="relative">

              <Input
                id="password"
                type={
                  showPassword
                    ? "text"
                    : "password"
                }
                autoComplete={
                  registerMode
                    ? "new-password"
                    : "current-password"
                }
                disabled={busy}
                aria-invalid={
                  !!form.formState.errors.password
                }
                className="pr-12"
                {...form.register("password")}
              />

              <button
                type="button"
                disabled={busy}
                aria-label={
                  showPassword
                    ? "Hide password"
                    : "Show password"
                }
                className="absolute right-3 top-1/2 -translate-y-1/2"
                onClick={() =>
                  setShowPassword(!showPassword)
                }
              >
                {showPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>

            </div>

            <p className="text-xs text-red-600">
              {form.formState.errors.password?.message}
            </p>

          </div>

          {/* AUTHENTICATION ERROR */}

          {error && (
            <p
              role="alert"
              className="border border-red-200 bg-red-50 p-3 text-sm text-red-600"
            >
              {error}
            </p>
          )}

          {/* SUBMIT BUTTON */}

          <Button
            type="submit"
            disabled={busy}
            className="h-12 w-full rounded-none"
          >

            {busy && (
              <LoaderCircle className="size-4 animate-spin" />
            )}

            {busy
              ? "Please wait..."
              : registerMode
                ? "Create account"
                : "Sign in"}

          </Button>

        </form>

        {/* SWITCH BETWEEN LOGIN AND REGISTRATION */}

        <button
          type="button"
          disabled={busy}
          className="mt-6 text-sm underline"
          onClick={() => {
            clearError();
            form.clearErrors();
            form.resetField("password");
            setShowPassword(false);
            setRegisterMode(!registerMode);
          }}
        >
          {registerMode
            ? "Already have an account? Sign in"
            : "New to FORMA? Create an account"}
        </button>

      </div>

    </section>
  );
}
