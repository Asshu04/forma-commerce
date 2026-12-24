
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

const categories = [
  {
    name: "Desks",
    image: "/images/categories/desks.jpg",
    description: "Room to create",
  },
  {
    name: "Chairs",
    image: "/images/categories/chairs.jpg",
    description: "Comfort in motion",
  },
  {
    name: "Lighting",
    image: "/images/categories/lighting.jpg",
    description: "A brighter perspective",
  },
  {
    name: "Storage",
    image: "/images/categories/storage.jpg",
    description: "Everything in its place",
  },
  {
    name: "Accessories",
    image: "/images/categories/accessories.jpg",
    description: "The finer details",
  },
];

export function CategoryGrid() {
  return (
    <section className="mx-auto max-w-[1600px] px-6 py-16 lg:px-12 lg:py-24">

      <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
        <div>
          <span className="text-xs uppercase tracking-[0.2em] text-[#77736D]">
            Explore by category
          </span>

          <h2 className="mt-3 font-serif text-4xl md:text-5xl">
            Find your form.
          </h2>
        </div>

        <Link
          to="/shop"
          className="flex items-center gap-2 text-sm"
        >
          View all products
          <ArrowUpRight size={16} />
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
        {categories.map((category) => (
          <Link
            key={category.name}
            to={`/shop?category=${category.name}`}
            className="group"
          >
            <div className="aspect-[4/5] overflow-hidden bg-[#E9E4DC]">
              <img
                src={category.image}
                alt={category.name}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                onError={(event) => {
                  event.currentTarget.hidden = true;
                }}
              />
            </div>

            <div className="mt-4 flex items-center justify-between">
              <h3 className="text-base font-medium">
                {category.name}
              </h3>

              <ArrowUpRight size={16} />
            </div>

            <p className="text-xs text-[#77736D]">
              {category.description}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}

