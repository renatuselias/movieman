"use server";

import { getMedias } from "./get-medias";
import { MOVIE_GENRES, TV_GENRES } from "@/shared/config/tmdb-genres";
import type { MediaType } from "@/shared/types/media-types";

export interface GenreShowcase {
   id: number;
   backdropPath: string | null;
}

export async function getGenreShowcases(
   mediaType: MediaType,
): Promise<GenreShowcase[]> {
   const genres = mediaType === "movie" ? MOVIE_GENRES : TV_GENRES;
   const candidatesByGenre = await Promise.all(
      Object.keys(genres).map(async (genreId) => {
         const media = await getMedias({
            mediaType,
            genreId: Number(genreId),
            limit: 20,
         });

         return {
            id: Number(genreId),
            backdrops: [
               ...new Set(
                  media
                     .map((item) => item.backdropPath)
                     .filter((path): path is string => Boolean(path)),
               ),
            ],
         };
      }),
   );

   const genreByBackdrop = new Map<string, number>();
   const backdropByGenre = new Map<number, string>();

   function assignBackdrop(genreIndex: number, seen: Set<string>): boolean {
      for (const backdrop of candidatesByGenre[genreIndex].backdrops) {
         if (seen.has(backdrop)) continue;
         seen.add(backdrop);

         const assignedGenre = genreByBackdrop.get(backdrop);
         if (
            assignedGenre === undefined ||
            assignBackdrop(assignedGenre, seen)
         ) {
            genreByBackdrop.set(backdrop, genreIndex);
            backdropByGenre.set(genreIndex, backdrop);
            return true;
         }
      }

      return false;
   }

   candidatesByGenre.forEach((_, genreIndex) => {
      assignBackdrop(genreIndex, new Set());
   });

   return candidatesByGenre.map(({ id }, genreIndex) => ({
      id,
      backdropPath: backdropByGenre.get(genreIndex) ?? null,
   }));
}
