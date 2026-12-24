
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  ShoppingBag,
  UserRound,
  Menu,
  ArrowRight,
} from "lucide-react";

import { useCartStore } from "@/stores/cartStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const navigation = [
  { label: "Shop All", href: "/shop" },
  { label: "Desks", href: "/shop?category=Desks" },
  { label: "Chairs", href: "/shop?category=Chairs" },
  { label: "Lighting", href: "/shop?category=Lighting" },
  { label: "Storage", href: "/shop?category=Storage" },
  { label: "Accessories", href: "/shop?category=Accessories" },
];

export function Header() {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const cartCount = useCartStore((state) =>
    state.items.reduce(
      (total, item) => total + item.quantity,
      0
    )
  );

  function handleSearch(event: React.FormEvent) {
    event.preventDefault();

    if (!search.trim()) return;

    navigate(
      `/shop?q=${encodeURIComponent(search.trim())}`
    );

    setSearchOpen(false);
  }

  return (
    <div className="sticky top-0 z-50 bg-white">
      <div className="bg-[#171717] px-4 py-2 text-center text-xs tracking-wide text-white">
        Considered design. Delivered across India.
      </div>

      <div className="border-b border-[#e8e5df]">
        <div className="mx-auto flex h-20 max-w-[1600px] items-center justify-between px-5 lg:px-12">

          <div className="lg:hidden">
            <Sheet
              open={mobileOpen}
              onOpenChange={setMobileOpen}
            >
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Open navigation"
                >
                  <Menu className="size-6" />
                </Button>
              </SheetTrigger>

              <SheetContent side="left">
                <SheetHeader>
                  <SheetTitle>FORMA.</SheetTitle>
                </SheetHeader>

                <div className="flex flex-col gap-5 p-6">
                  {navigation.map((item) => (
                    <Link
                      key={item.label}
                      to={item.href}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center justify-between text-base"
                    >
                      {item.label}
                      <ArrowRight className="size-4" />
                    </Link>
                  ))}
                </div>
              </SheetContent>
            </Sheet>
          </div>

          <Link
            to="/"
            className="text-3xl font-bold tracking-[0.18em] text-[#171717]"
          >
            FORMA
            <span className="text-[#B58A5A]">.</span>
          </Link>

          <div className="hidden items-center gap-7 lg:flex">
            {navigation.map((item) => (
              <Link
                key={item.label}
                to={item.href}
                className="text-sm font-medium transition-colors hover:text-[#B58A5A]"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Search products"
              onClick={() => setSearchOpen(!searchOpen)}
            >
              <Search className="size-5" />
            </Button>

            <Link
              to="/account"
              aria-label="My account"
              className="hidden p-2 sm:block"
            >
              <UserRound className="size-5" />
            </Link>

            <Link
              to="/cart"
              aria-label={`Shopping bag, ${cartCount} items`}
              className="relative p-2"
            >
              <ShoppingBag className="size-5" />

              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-[#171717] text-[10px] text-white">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </div>

      {searchOpen && (
        <div className="border-b bg-[#F5F3EF] p-5">
          <form
            onSubmit={handleSearch}
            className="mx-auto flex max-w-2xl gap-3"
          >
            <Input
              autoFocus
              aria-label="Search products"
              placeholder="What are you looking for?"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />

            <Button type="submit">Search</Button>
          </form>
        </div>
      )}
    </div>
  );
}
