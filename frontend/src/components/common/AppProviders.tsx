
import { useEffect, type ReactNode } from "react";

import {
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";

import { LoaderCircle } from "lucide-react";

import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import { useAuthStore } from "@/stores/authStore";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: false,
    },
  },
});

function AuthInitializer({
  children,
}: {
  children: ReactNode;
}) {
  const initialize = useAuthStore(
    (state) => state.initialize
  );

  const isInitializing = useAuthStore(
    (state) => state.isInitializing
  );

  useEffect(() => {
    void initialize();
  }, [initialize]);

  useEffect(() => {
    return useAuthStore.subscribe((state, previous) => {
      if (
        previous.isAuthenticated &&
        !state.isAuthenticated
      ) {
        void queryClient.cancelQueries();
        queryClient.clear();
      }
    });
  }, []);

  if (isInitializing) {
    return (
      <div
        role="status"
        className="flex min-h-screen flex-col items-center justify-center gap-5 bg-[#F5F3EF]"
      >
        <span className="text-4xl font-bold tracking-widest">
          FORMA.
        </span>

        <LoaderCircle className="size-6 animate-spin text-[#B58A5A]" />

        <p className="text-sm text-neutral-500">
          Loading your workspace...
        </p>
      </div>
    );
  }

  return <>{children}</>;
}

export function AppProviders({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthInitializer>
          {children}
        </AuthInitializer>

        <Toaster position="top-right" richColors />
      </TooltipProvider>
    </QueryClientProvider>
  );
}
