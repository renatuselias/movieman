// widgets/hero-carousel/ui/HeroSlideContent.tsx
"use client";

import { useLocale, useTranslations } from "next-intl";
import { InfoIcon } from "lucide-react";

import { BackgroundImage } from "@/shared/ui/BackgroundImage";
import { useTmdbImagePath } from "@/shared/lib/hooks/useTmdbImagePath";
import { useIsPortrait } from "@/shared/lib/hooks/useIsPortrait";

import {
   BaseMedia,
   getFaviconUrl,
   MediaHeader,
   useGetMediaDetails,
} from "@/entities/media";
import { MediaModal } from "@/widgets/media-modal";
import { Button } from "@/shared/ui/button";
import Image from "next/image";
import { Link } from "@/app/i18n/navigation";
import { useImageLuminance } from "@/shared/lib/hooks/useImageLuminance";

interface HeroSlideContentProps {
   media: BaseMedia;
   isModalOpen: boolean;
   onModalOpenChange: (isOpen: boolean) => void;
   children?: React.ReactNode; // For CarouselNavigation slot
}

export function HeroSlideContent({
   media,
   isModalOpen,
   onModalOpenChange,
   children,
}: HeroSlideContentProps) {
   const t = useTranslations();
   const locale = useLocale();

   const isPortrait = useIsPortrait();
   const imageBaseUrl = useTmdbImagePath(isPortrait ? "poster" : "backdrop");

   const { id: mediaId, title, backdropPath, posterPath, mediaType } = media;

   // Pure Hook call without optional chaining
   const { data: extraMedia, isLoading } = useGetMediaDetails(
      mediaId,
      mediaType,
      locale,
   );

   const rawPath = isPortrait ? posterPath : backdropPath;
   const backdrop = rawPath ? `${imageBaseUrl}${rawPath}` : null;

   const path = extraMedia?.homePage
      ? getFaviconUrl(extraMedia.homePage)
      : null;
   const isDarkLogo = useImageLuminance(path);

   return (
      <>
         <BackgroundImage
            src={backdrop}
            alt={title}
            imageKey={mediaId}
            loadingText={t("loaders.loadingPoster")}
         />

         <div
            className="relative z-30 w-full
            custom-container pt-20 lg:pt-24 pb-4 sm:pb-6
               flex flex-col-reverse sm:flex-row items-start sm:items-end justify-end sm:justify-between gap-4 sm:gap-10 
               mt-auto bg-linear-to-t from-black via-black/90 to-transparent sm:bg-none overflow-hidden"
         >
            <div className="flex flex-col w-full">
               <MediaHeader
                  id={mediaId}
                  mediaType={mediaType}
                  media={extraMedia}
                  isLoading={isLoading}
               >
                  <div className="flex gap-3 sm:gap-5 flex-wrap-reverse items-center mt-2">
                     {extraMedia?.homePage && (
                        <Link
                           href={extraMedia.homePage}
                           target="_blank"
                           rel="noopener noreferrer"
                           className="inline-flex items-center gap-2 hover:opacity-80 transition-opacity"
                        >
                           <Image
                              src={path ?? ""}
                              alt="Official site"
                              width={20}
                              height={20}
                              className={`w-7 h-7 object-cover ${isDarkLogo ? "brightness-200 invert" : ""}`}
                           />
                        </Link>
                     )}
                     <Button
                        onClick={() => onModalOpenChange(true)}
                        className="rounded-none px-0 py-0 w-fit h-fit cursor-pointer flex transition-all duration-700 bg-transparent items-center gap-1 text-xs text-zinc-400 hover:bg-transparent hover:text-zinc-300"
                     >
                        <span className="select-none uppercase tracking-widest">
                           {t("media.mediaDetails.details")}
                        </span>
                        <InfoIcon
                           strokeWidth={1.5}
                           size={17}
                        />
                     </Button>
                  </div>
               </MediaHeader>
            </div>
            {isModalOpen && (
               <MediaModal
                  mediaId={mediaId}
                  mediaType={mediaType}
                  onClose={() => onModalOpenChange(false)}
               />
            )}
            {/* CarouselNavigation */}
            {children}
         </div>
      </>
   );
}
