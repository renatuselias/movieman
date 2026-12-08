"use client";

import { Link } from "@/app/i18n/navigation";
import { ALL_GENRES } from "@/shared/config/tmdb-genres";
import { TmdbImage } from "@/shared/ui/TmdbImage";
import type { MediaType } from "@/shared/types/media-types";
import { useTranslations } from "next-intl";
import type { GenreShowcase } from "@/entities/media/api/get-genre-showcases";

interface GenreGridProps {
   mediaType: MediaType;
   genres: GenreShowcase[];
}

export function GenreGrid({ mediaType, genres }: GenreGridProps) {
   const t = useTranslations();
   const pathname = mediaType === "movie" ? "/movie" : "/tvshow";

   return (
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
         {genres.map(({ id, backdropPath }) => {
            const name = ALL_GENRES[id];
            if (!name) return null;

            return (
               <Link
                  key={id}
                  href={{
                     pathname,
                     query: { genres: String(id) },
                  }}
                  scroll={false}
                  className="group relative flex aspect-[16/9] items-end overflow-hidden border border-white/10 bg-zinc-900 p-4 transition-colors hover:border-white/40 sm:p-5"
               >
                  {backdropPath && (
                     <TmdbImage
                        src={backdropPath}
                        alt={t(`genres.${name}`)}
                        tmdbSize="w780"
                        fill
                        sizes="(max-width: 640px) 50vw, 25vw"
                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                     />
                  )}
                  <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/25 to-transparent" />
                  <span className="relative z-10 text-base font-semibold uppercase tracking-wide text-white sm:text-lg">
                     {t(`genres.${name}`)}
                  </span>
               </Link>
            );
         })}
      </div>
   );
}
