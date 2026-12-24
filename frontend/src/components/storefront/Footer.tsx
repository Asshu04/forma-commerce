
import { Link } from "react-router-dom";
import {
  Truck,
  ShieldCheck,
  Headphones,
} from "lucide-react";

const benefits = [
  {
    icon: Truck,
    title: "Delivery across India",
    description: "Workspace essentials delivered to you.",
  },
  {
    icon: ShieldCheck,
    title: "Considered quality",
    description: "Designed for everyday use.",
  },
  {
    icon: Headphones,
    title: "Customer support",
    description: "Manage your purchases from your account.",
  },
];

export function Footer() {
  return (
    <>
      <section className="border-y bg-[#F5F3EF] px-6 py-12">
        <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-3">
          {benefits.map((benefit) => (
            <div
              key={benefit.title}
              className="flex items-start gap-4"
            >
              <benefit.icon
                className="size-7 shrink-0 text-[#B58A5A]"
                strokeWidth={1.5}
              />

              <div>
                <h3 className="font-semibold">
                  {benefit.title}
                </h3>

                <p className="text-sm text-[#77736D]">
                  {benefit.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <footer className="bg-[#171717] px-6 py-16 text-[#F5F3EF] lg:px-12">
        <div className="mx-auto grid max-w-7xl gap-12 md:grid-cols-4">
          <div>
            <Link
              to="/"
              className="text-3xl font-bold tracking-widest"
            >
              FORMA.
            </Link>

            <p className="mt-5 text-sm text-neutral-400">
              Thoughtfully designed essentials for the
              way you work and live.
            </p>
          </div>

          <div className="flex flex-col gap-3 text-sm">
            <h3 className="mb-2 font-semibold">Shop</h3>

            <Link to="/shop">All products</Link>
            <Link to="/shop?category=Desks">Desks</Link>
            <Link to="/shop?category=Chairs">Chairs</Link>
            <Link to="/shop?category=Lighting">Lighting</Link>
            <Link to="/shop?category=Accessories">
              Accessories
            </Link>
          </div>

          <div className="flex flex-col gap-3 text-sm">
            <h3 className="mb-2 font-semibold">Your account</h3>

            <Link to="/account">My account</Link>
            <Link to="/account">Order history</Link>
            <Link to="/cart">Shopping bag</Link>
          </div>

          <div>
            <h3 className="font-semibold">Our philosophy</h3>

            <p className="mt-4 text-sm leading-relaxed text-neutral-400">
              Better work begins with a better space.
              We believe in simplicity, functionality
              and thoughtful design.
            </p>
          </div>
        </div>

        <div className="mx-auto mt-12 flex max-w-7xl flex-wrap justify-between gap-4 border-t border-neutral-700 pt-6 text-xs text-neutral-400">
          <span>
            © {new Date().getFullYear()} FORMA.
            All rights reserved.
          </span>

          <span>India · INR ₹</span>
        </div>
      </footer>
    </>
  );
}
