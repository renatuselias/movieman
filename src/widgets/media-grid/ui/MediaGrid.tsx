"use client";

import {
   memo,
   useState,
   useCallback,
   useEffect,
   useRef,
} from "react";
import { BaseMedia, MediaCard } from "@/entities/media";
import { ContentTitle } from "@/shared/ui/ContentTitle";
import { MediaModal } from "@/widgets/media-modal";
import { useGetMedias } from "@/entities/media/model/use-get-medias";
import { useInfiniteMedias } from "@/entities/media/model/use-infinite-medias";
import { Skeleton } from "@/shared/ui/skeleton";
import { useTmdbImagePath } from "@/shared/lib/hooks/useTmdbImagePath";
import {
   MediaParams,
   MediaTypeWithAll,
   TmdbSize,
} from "@/shared/types/media-types";
import { Button } from "@/shared/ui/button";
import { useTranslations } from "next-intl";

interface MediaGridCardProps {
   media: BaseMedia;
   tmdbSize: TmdbSize;
   onSelect: (media: BaseMedia) => void;
}

const MediaGridCard = memo(function MediaGridCard({
   media,
   tmdbSize,
   onSelect,
}: MediaGridCardProps) {
   const handleClick = useCallback(() => onSelect(media), [media, onSelect]);

   return (
      <div className="media-grid-card min-w-0">
         <MediaCard
            tmdbSize={tmdbSize}
            genreIds={media.genreIds}
            overview={media.overview}
            rating={media.rating}
            title={media.title}
            posterPath={media.posterPath}
            mediaType={media.mediaType}
            releaseDate={media.releaseDate}
            onClick={handleClick}
         />
      </div>
   );
});

interface MediaGridPageProps extends Omit<MediaGridCardProps, "media"> {
   medias: BaseMedia[];
}

const MediaGridPage = memo(function MediaGridPage({
   medias,
   tmdbSize,
   onSelect,
}: MediaGridPageProps) {
   return (
      <div className="contents">
         {medias.map((media) => (
            <MediaGridCard
               key={`${media.mediaType}-${media.id}`}
               media={media}
               tmdbSize={tmdbSize}
               onSelect={onSelect}
            />
         ))}
      </div>
   );
});

function MediaCardSkeleton({ index }: { index: number }) {
   return (
      <div
         key={index}
         className="flex flex-col gap-2"
      >
         <Skeleton className="aspect-2/3 border border-zinc-800/30 w-full rounded-none" />
         <div className="flex justify-between">
            <Skeleton className="w-20 h-3" />
            <Skeleton className="w-7 h-4" />
         </div>
         <Skeleton className="w-full h-5" />
         <Skeleton className="hidden sm:block w-full h-4" />
      </div>
   );
}

interface MediaGridProps {
   title: string;
   subtitle: string;
   mediaType?: MediaTypeWithAll;
   mediaCount?: number;
   params?: MediaParams;
   recommendations?: BaseMedia[];
   recommendationsLoading?: boolean;
   infiniteScroll?: boolean;
}

export function MediaGrid({
   title,
   subtitle,
   mediaType,
   mediaCount = 12,
   params,
   recommendations = [],
   recommendationsLoading = false,
   infiniteScroll = false,
}: MediaGridProps) {
   const [selectedItem, setSelectedItem] = useState<BaseMedia | null>(null);
   const posterUrl = useTmdbImagePath("poster");
   const tmdbSize: TmdbSize = posterUrl.includes("w300") ? "w300" : "w780";
   const t = useTranslations("catalog");
   const loadMoreRef = useRef<HTMLDivElement>(null);

   const handleCloseModal = useCallback(() => {
      setSelectedItem(null);
   }, []);
   const handleSelect = useCallback((media: BaseMedia) => {
      setSelectedItem(media);
   }, []);

   const shouldFetch = Boolean(params) && recommendations.length < 1;
   const useInfinite = infiniteScroll && shouldFetch;

   const { data: fetchMedias = [], isLoading } = useGetMedias({
      ...params,
      mediaType,
      limit: mediaCount,
      enabled: shouldFetch && !useInfinite,
   });
   const {
      data: infiniteData,
      isLoading: isInfiniteLoading,
      isFetchingNextPage,
      hasNextPage,
      fetchNextPage,
   } = useInfiniteMedias(
      { ...params, mediaType, limit: mediaCount },
      useInfinite,
   );

   const infinitePages = infiniteData?.pages ?? [];
   const loadedMediaCount = infinitePages.reduce(
      (count, page) => count + page.medias.length,
      0,
   );
   const showSkeleton = recommendationsLoading || (
      useInfinite
         ? isInfiniteLoading && loadedMediaCount === 0
         : isLoading && fetchMedias.length === 0
   );

   const medias = recommendations.length > 0 ? recommendations : fetchMedias;

   useEffect(() => {
      const target = loadMoreRef.current;
      if (
         !useInfinite ||
         !hasNextPage ||
         isFetchingNextPage ||
         !target ||
         !("IntersectionObserver" in window)
      ) {
         return;
      }

      const observer = new IntersectionObserver(
         ([entry]) => {
            if (entry.isIntersecting) {
               void fetchNextPage({ cancelRefetch: false });
            }
         },
         { rootMargin: "1000px 0px" },
      );

      observer.observe(target);
      return () => observer.disconnect();
   }, [
      fetchNextPage,
      hasNextPage,
      isFetchingNextPage,
      useInfinite,
   ]);

   return (
      <section
         id="more"
         className="w-full flex flex-col gap-5 sm:gap-10"
      >
         <ContentTitle
            title={title}
            subtitle={subtitle}
         />

         <div className="grid gap-3 grid-cols-2 md:grid-cols-4 md:gap-4 lg:grid-cols-6">
            {showSkeleton
               ? Array.from({ length: mediaCount }, (_, index) => (
                    <MediaCardSkeleton key={index} index={index} />
                 ))
               : useInfinite
                 ? infinitePages.map((page) => (
                      <MediaGridPage
                         key={page.page}
                         medias={page.medias}
                         tmdbSize={tmdbSize}
                         onSelect={handleSelect}
                      />
                   ))
                 : medias.slice(0, mediaCount).map((media) => (
                      <MediaGridCard
                         key={`${media.mediaType}-${media.id}`}
                         media={media}
                         tmdbSize={tmdbSize}
                         onSelect={handleSelect}
                      />
                   ))}
            {useInfinite && isFetchingNextPage &&
               Array.from({ length: 6 }, (_, index) => (
                  <MediaCardSkeleton key={`loading-${index}`} index={index} />
               ))}
         </div>

         {useInfinite && hasNextPage && (
            <div
               ref={loadMoreRef}
               className="flex min-h-16 items-center justify-center"
            >
               <Button
                  type="button"
                  variant="ghost"
                  disabled={isFetchingNextPage}
                  onClick={() =>
                     void fetchNextPage({ cancelRefetch: false })
                  }
               >
                  {isFetchingNextPage ? t("loadingMore") : t("loadMore")}
               </Button>
            </div>
         )}

         {selectedItem && (
            <MediaModal
               mediaId={selectedItem.id}
               mediaType={selectedItem.mediaType}
               onClose={handleCloseModal}
            />
         )}
      </section>
   );
}
