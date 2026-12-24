
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

import { Hero } from "@/components/storefront/Hero";
import { CategoryGrid } from "@/components/storefront/CategoryGrid";
import { FeaturedProducts } from "@/components/storefront/FeaturedProducts";

export function HomePage() {
  return (
    <>
      <Hero />

      <CategoryGrid />

      <FeaturedProducts />

      <section className="bg-[#171717] px-6 py-24 text-white lg:px-12">
        <div className="mx-auto max-w-3xl text-center">
          <span className="text-xs uppercase tracking-[0.25em] text-[#B58A5A]">
            The FORMA philosophy
          </span>

          <h2 className="mt-6 font-serif text-4xl leading-tight md:text-6xl">
            Good design changes
            the way you work.
          </h2>

          <p className="mx-auto mt-6 max-w-xl leading-relaxed text-neutral-400">
            We believe your surroundings should support
            your ambitions. Every FORMA product brings
            together thoughtful design, everyday function
            and timeless simplicity.
          </p>

          <Link
            to="/shop"
            className="mt-8 inline-flex items-center gap-4 border border-white px-7 py-4 text-sm transition-colors hover:bg-white hover:text-black"
          >
            Discover FORMA
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </section>
    </>
  );
}
