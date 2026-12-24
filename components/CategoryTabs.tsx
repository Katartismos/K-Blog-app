/**
 * Category Tabs Component
 *
 * Client component island providing URL-driven category filtering.
 * Updates searchParams using React 19 startTransition to preserve scroll
 * and enable seamless Server Component streaming.
 */

"use client";

import { useTransition } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";

interface CategoryTabsProps {
  categories: string[];
  activeCategory?: string;
  variant?: "pill" | "tag-cloud";
}

export default function CategoryTabs({
  categories,
  activeCategory = "All",
  variant = "pill",
}: CategoryTabsProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const handleSelect = (category: string) => {
    startTransition(() => {
      const params = new URLSearchParams(searchParams.toString());
      if (!category || category.toLowerCase() === "all") {
        params.delete("category");
      } else {
        params.set("category", category.toLowerCase());
      }
      const newQuery = params.toString();
      const newUrl = newQuery ? `${pathname}?${newQuery}` : pathname;
      router.push(newUrl, { scroll: false });
    });
  };

  const isCurrent = (cat: string) =>
    activeCategory.toLowerCase() === cat.toLowerCase();

  if (variant === "tag-cloud") {
    return (
      <div
        className={`flex flex-wrap gap-2 transition-opacity duration-200 ${
          isPending ? "opacity-60 pointer-events-none" : "opacity-100"
        }`}
      >
        {["All", ...categories].map((tag) => {
          const active = isCurrent(tag);
          return (
            <button
              key={tag}
              type="button"
              onClick={() => handleSelect(tag)}
              className={`text-xs font-medium px-3 py-1 rounded-full border transition-all cursor-pointer ${
                active
                  ? "bg-amber-700 text-white border-amber-600 dark:bg-amber-600 dark:border-amber-500 shadow-sm"
                  : "border-gray-300 dark:border-slate-700 text-gray-600 dark:text-gray-300 hover:bg-amber-50 dark:hover:bg-slate-800 dark:hover:text-amber-500"
              }`}
            >
              {tag}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      className={`flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none transition-opacity duration-200 ${
        isPending ? "opacity-60" : "opacity-100"
      }`}
    >
      {["All", ...categories].map((cat) => {
        const active = isCurrent(cat);
        return (
          <button
            key={cat}
            type="button"
            onClick={() => handleSelect(cat)}
            className={`text-xs font-semibold px-4 py-1.5 rounded-full whitespace-nowrap transition-all duration-200 cursor-pointer ${
              active
                ? "bg-amber-700 text-white dark:bg-amber-600 shadow-sm"
                : "bg-gray-100 dark:bg-slate-850 text-gray-600 dark:text-gray-300 hover:bg-amber-100/60 dark:hover:bg-slate-800 hover:text-amber-700 dark:hover:text-amber-400"
            }`}
          >
            {cat.toUpperCase()}
          </button>
        );
      })}
    </div>
  );
}
