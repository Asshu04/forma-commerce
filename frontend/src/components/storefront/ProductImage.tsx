
import { useState } from "react";
import { ImageOff } from "lucide-react";

interface ProductImageProps {
  product: {
    id: number;
    name: string;
    category: string;
  };
  className?: string;
}

export function ProductImage({
  product,
  className,
}: ProductImageProps) {
  const category = product.category.toLowerCase();

  const [stage, setStage] = useState(0);

  const sources = [
    `/images/products/${product.id}.webp`,
    `/images/products/${product.id}.jpg`,
    `/images/categories/${category}.jpg`,
  ];

  if (stage >= sources.length) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#F5F3EF] text-[#77736D]">
        <ImageOff size={32} />
        <span className="text-xs">Image unavailable</span>
      </div>
    );
  }

  return (
    <img
      src={sources[stage]}
      alt={
        stage < 2
          ? product.name
          : `${product.category} collection - illustrative image`
      }
      className={className}
      loading="lazy"
      onError={() => setStage((current) => current + 1)}
    />
  );
}
