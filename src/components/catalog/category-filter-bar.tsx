"use client";

import { cn } from "@/lib/utils";

interface CategoryFilterBarProps {
  categories: readonly string[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
}

export function CategoryFilterBar({
  categories,
  selectedCategory,
  onSelectCategory,
}: CategoryFilterBarProps) {
  return (
    <nav aria-label="Filtrar produtos por categoria" className="-mx-4 sm:mx-0">
      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto px-4 py-1 sm:px-0">
        {categories.map((category) => {
          const isSelected = category === selectedCategory;
          return (
            <button
              key={category}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelectCategory(category)}
              className={cn(
                "shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-xs font-bold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-95 sm:text-sm",
                isSelected
                  ? "bg-brand-primary text-primary-foreground shadow-poki-sm"
                  : "border-2 border-brand-cream bg-card text-brand-textMuted hover:border-brand-border hover:text-brand-primary"
              )}
            >
              {category}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
