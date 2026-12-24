
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { motion } from "motion/react";

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-[#F5F3EF]">
      <div className="mx-auto grid min-h-[620px] max-w-[1600px] lg:grid-cols-2">

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex flex-col items-start justify-center px-6 py-16 md:px-12 lg:px-20"
        >
          <span className="mb-8 text-xs font-medium uppercase tracking-[0.25em] text-[#77736D]">
            The Workspace Edit — 01
          </span>

          <h1 className="mb-6 font-serif text-5xl font-normal leading-[1.05] tracking-tight text-[#171717] md:text-7xl">
            Make room
            <br />
            for better
            <br />
            <span className="italic text-[#92704C]">
              work.
            </span>
          </h1>

          <p className="mb-8 max-w-md text-base leading-relaxed text-[#77736D]">
            Thoughtfully designed furniture and everyday
            essentials for spaces that inspire your best work.
          </p>

          <Link
            to="/shop"
            className="inline-flex items-center gap-8 bg-[#171717] px-7 py-4 text-sm font-medium text-white transition-colors hover:bg-[#383838]"
          >
            Explore the collection
            <ArrowUpRight size={18} />
          </Link>

          <div className="mt-12 border-l-2 border-[#B58A5A] pl-4">
            <p className="text-xs uppercase tracking-widest text-[#77736D]">
              Designed with intention
            </p>
          </div>
        </motion.div>

        <div className="relative min-h-[380px] overflow-hidden bg-[#DDD5C8]">
          <img
            src="/images/hero-workspace.webp"
            alt="Thoughtfully designed modern workspace"
            className="absolute inset-0 h-full w-full object-cover"
            fetchPriority="high"
            onError={(event) => {
              event.currentTarget.hidden = true;
            }}
          />

          <div className="absolute bottom-6 left-6 bg-white/90 px-5 py-4 backdrop-blur-sm">
            <span className="text-xs uppercase tracking-widest text-[#77736D]">
              The FORMA collection
            </span>
            <p className="mt-1 text-sm font-medium">
              A space to do your best work.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
