"use client";

import { useRouter, usePathname } from "@/app/i18n/navigation";
import { useTranslations } from "next-intl";
import type { MediaType } from "@/shared/types/media-types";

type Category = "popular" | "top-rated" | "upcoming" | "genres";

interface MediaCategoryTabsProps {
   mediaType: MediaType;
   category: Category;
}

export function MediaCategoryTabs({
   mediaType,
   category,
}: MediaCategoryTabsProps) {
   const t = useTranslations("catalog");
   const router = useRouter();
   const pathname = usePathname();
   const categories: Category[] =
      mediaType === "movie"
         ? ["popular", "top-rated", "upcoming", "genres"]
         : ["popular", "top-rated", "genres"];

   return (
      <div
         role="tablist"
         className="flex h-auto min-h-0 w-full flex-wrap justify-start gap-2"
      >
         {categories.map((item) => {
            const isActive = category === item;

            return (
               <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  tabIndex={isActive ? 0 : -1}
                  onClick={(event) => {
                     event.preventDefault();
                     if (isActive) return;

                     router.replace(
                        { pathname, query: { category: item } },
                        { scroll: false },
                     );
                  }}
                  className={`flex-none cursor-pointer rounded-xs border px-4 py-1.5 text-xs font-semibold uppercase tracking-widest transition-all ${
                     isActive
                        ? "border-white bg-white text-zinc-950 hover:text-zinc-950"
                        : "border-zinc-800 text-zinc-400 hover:border-zinc-600 hover:text-white"
                  }`}
               >
                  {t(item === "top-rated" ? "topRated" : item)}
               </button>
            );
         })}
      </div>
   );
}
