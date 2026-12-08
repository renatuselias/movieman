"use client";

import { CacheConfig } from "@/shared/config/cache";
import { MEDIAS_QUERY_KEY } from "@/shared/config/query-keys";
import type { FetchMediaParams } from "@/shared/types/media-types";
import { useInfiniteQuery } from "@tanstack/react-query";
import { getMediasPage } from "../api/get-medias";

const TMDB_MAX_PAGE = 500;

export function useInfiniteMedias(
   params: FetchMediaParams,
   enabled = true,
) {
   const queryParams = { ...params };
   delete queryParams.page;

   return useInfiniteQuery({
      queryKey: [...MEDIAS_QUERY_KEY, "infinite", queryParams],
      queryFn: ({ pageParam }) =>
         getMediasPage({ ...queryParams, page: pageParam }),
      initialPageParam: 1,
      getNextPageParam: (lastPage) => {
         const lastAvailablePage = Math.min(
            lastPage.totalPages,
            TMDB_MAX_PAGE,
         );

         return lastPage.medias.length > 0 && lastPage.page < lastAvailablePage
            ? lastPage.page + 1
            : undefined;
      },
      staleTime: CacheConfig.DETAILS,
      enabled,
   });
}
