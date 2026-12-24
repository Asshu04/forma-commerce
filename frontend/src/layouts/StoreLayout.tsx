
import { Outlet } from "react-router-dom";

import { Header } from "@/components/storefront/Header";
import { Footer } from "@/components/storefront/Footer";

export function StoreLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Header />

      <main className="flex-1">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
}
