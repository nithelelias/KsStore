"use client";

import { useState, useMemo } from "react";
import ProductCard from "./ProductCard";
import { Product } from "@/lib/types";

export default function CatalogGrid({ products }: { products: Product[] }) {
  const [selected, setSelected] = useState<string[]>([]);
  const [input, setInput] = useState("");

  const allTags = useMemo(() => {
    const tags = new Set<string>();
    for (const p of products) {
      if (p.Tags) {
        for (const t of p.Tags.split(",")
          .map((s) => s.trim())
          .filter(Boolean)) {
          tags.add(t);
        }
      }
    }
    return [...tags].sort();
  }, [products]);

  const filtered = useMemo(() => {
    if (selected.length === 0) return products;
    return products.filter((p) => {
      if (!p.Tags) return false;
      const productTags = p.Tags.split(",").map((s) => s.trim().toLowerCase());
      return selected.some((s) => productTags.includes(s.toLowerCase()));
    });
  }, [products, selected]);

  const toggle = (tag: string) => {
    setSelected((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  const addCustom = () => {
    const tag = input.trim();
    if (!tag || selected.includes(tag)) {
      setInput("");
      return;
    }
    setSelected((prev) => [...prev, tag]);
    setInput("");
  };

  const remove = (tag: string) => {
    setSelected((prev) => prev.filter((t) => t !== tag));
  };
  return (
    <>
      {/* Tag filter */}
      {(allTags.length > 0 || selected.length > 0) && (
        <div className="mb-4 space-y-2">
          {/* Selected tags */}
          {selected.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {selected.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-gray-900 text-white"
                >
                  {tag}
                  <button
                    onClick={() => remove(tag)}
                    className="ml-0.5 hover:text-gray-300"
                  >
                    &#10005;
                  </button>
                </span>
              ))}
            </div>
          )}

          {/* Available tags */}
          {allTags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {allTags
                .filter((t) => !selected.includes(t))
                .map((tag) => (
                  <button
                    key={tag}
                    onClick={() => toggle(tag)}
                    className="px-3 py-1 rounded-full text-sm font-medium bg-gray-200 text-gray-700 hover:bg-gray-300 transition-colors"
                  >
                    {tag}
                  </button>
                ))}
            </div>
          )}

          {/* Custom tag input */}
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addCustom()}
              placeholder="Escribir tag..."
              className="px-3 py-1 rounded-full text-sm border border-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-900 w-40"
            />
            {input.trim() && (
              <button
                onClick={addCustom}
                className="px-3 py-1 rounded-full text-sm font-medium bg-gray-900 text-white hover:bg-gray-700 transition-colors"
              >
                + Agregar
              </button>
            )}
          </div>
        </div>
      )}

      {/* Product grid */}
      {filtered.length === 0 ? (
        <p className="text-center text-gray-500 py-12">
          {selected.length > 0
            ? "No hay productos con esos tags"
            : "No hay productos disponibles"}
        </p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {filtered.map((product) => (
            <ProductCard key={product.ID} product={product} />
          ))}
        </div>
      )}
    </>
  );
}
