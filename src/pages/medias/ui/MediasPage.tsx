import { BaseMedia } from "@/entities/media";
import {
   getGenreShowcases,
   type GenreShowcase,
} from "@/entities/media/api/get-genre-showcases";
import {
   ALL_GENRES,
   MOVIE_GENRES,
   TV_GENRES,
} from "@/shared/config/tmdb-genres";
import { Link } from "@/app/i18n/navigation";
import { getTranslations } from "next-intl/server";
import { ContentTitle } from "@/shared/ui/ContentTitle";
import { HeroCarousel } from "@/widgets/hero-carousel";
import { MediaGrid } from "@/widgets/media-grid";
import type { MediaType } from "@/shared/types/media-types";
import { GenreGrid } from "./GenreGrid";
import { MediaCategoryTabs } from "./MediaCategoryTabs";

type Category = "popular" | "top-rated" | "upcoming" | "genres";

const categoryEndpoints = {
   popular: { movie: "/movie/popular", tv: "/tv/popular" },
   "top-rated": { movie: "/movie/top_rated", tv: "/tv/top_rated" },
} as const satisfies Record<
   Exclude<Category, "genres" | "upcoming">,
   Record<MediaType, string>
>;

interface MediasPageProps {
   medias: BaseMedia[];
   mediaType: MediaType;
   category?: string;
   genres?: string;
}

export async function MediasPage({
   medias,
   mediaType,
   category: categoryParam,
   genres: genresParam,
}: MediasPageProps) {
   const [t, tAll] = await Promise.all([
      getTranslations("catalog"),
      getTranslations(),
   ]);
   const categories: Category[] =
      mediaType === "movie"
         ? ["popular", "top-rated", "upcoming", "genres"]
         : ["popular", "top-rated", "genres"];
   const category = genresParam
      ? "genres"
      : (categories.find((item) => item === categoryParam) ?? "popular");
   const genreMap = mediaType === "movie" ? MOVIE_GENRES : TV_GENRES;
   const parsedGenreId =
      genresParam && /^\d+$/.test(genresParam) ? Number(genresParam) : null;
   const genreId =
      category === "genres" &&
      parsedGenreId !== null &&
      Object.hasOwn(genreMap, parsedGenreId)
         ? parsedGenreId
         : null;
   const genreName = genreId === null ? null : ALL_GENRES[genreId];
   const isGenrePicker = category === "genres" && genreId === null;
   const routePath = mediaType === "movie" ? "/movie" : "/tvshow";
   const genreShowcases: GenreShowcase[] = isGenrePicker
      ? await getGenreShowcases(mediaType)
      : [];
   const endpoint =
      category === "upcoming"
         ? "/movie/upcoming"
         : categoryEndpoints[
              category === "top-rated" ? "top-rated" : "popular"
           ][mediaType];
   const params =
      genreId !== null
         ? { genreId }
         : category === "upcoming"
           ? {
                releaseDateGte: new Date().toISOString().slice(0, 10),
                sortBy: "popularity.desc" as const,
             }
           : { endpoint };

   return (
      <>
         <HeroCarousel media={medias} />

         <div className="custom-container mt-30 w-full space-y-10 sm:space-y-16">
            <MediaCategoryTabs
               mediaType={mediaType}
               category={category}
            />

            {isGenrePicker ? (
               <section className="flex flex-col gap-6 sm:gap-8">
                  <ContentTitle
                     title={t("browseByGenre")}
                     subtitle={
                        mediaType === "movie"
                           ? t("discoverMovies")
                           : t("discoverTvShows")
                     }
                  />
                  <GenreGrid
                     mediaType={mediaType}
                     genres={genreShowcases}
                  />
               </section>
            ) : (
               <>
                  {genreName && (
                     <Link
                        href={{
                           pathname: routePath,
                           query: { category: "genres" },
                        }}
                        scroll={false}
                        className="inline-flex text-sm text-zinc-400 underline underline-offset-4 transition-colors hover:text-white"
                     >
                        {t("allGenres")}
                     </Link>
                  )}
                  <MediaGrid
                     title={
                        genreName
                           ? tAll(`genres.${genreName}`)
                           : t(category === "top-rated" ? "topRated" : category)
                     }
                     subtitle={
                        mediaType === "movie"
                           ? t("discoverMovies")
                           : t("discoverTvShows")
                     }
                     mediaType={mediaType}
                     mediaCount={20}
                     infiniteScroll
                     params={params}
                  />
               </>
            )}
         </div>
      </>
   );
}
