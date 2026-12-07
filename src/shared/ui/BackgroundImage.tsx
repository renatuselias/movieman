"use client";

import {
   useCallback,
   useEffect,
   useRef,
   useState,
   type RefObject,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Volume2, VolumeX } from "lucide-react";

interface BackgroundImageProps {
   src: string | null;
   alt: string;
   trailerId?: string;
   playerRef?: RefObject<HTMLIFrameElement | null>;
   onTrailerReady?: () => void;
   isPortrait?: boolean;
   imageKey?: string | number;
   loadingText?: string;
   aspectRatio?: string;
   isLoading?: boolean;
   isMediaPage?: boolean;
}

export function BackgroundImage({
   src,
   alt,
   trailerId,
   playerRef,
   onTrailerReady,
   isPortrait = false,
   imageKey,
   loadingText = "Loading...",
   aspectRatio,
   isLoading = false,
   isMediaPage = false,
}: BackgroundImageProps) {
   const t = useTranslations();

   const isSrc = Boolean(src && !src.includes("null"));
   const validSrc = isSrc ? (src as string) : null;

   const [isLoaded, setIsLoaded] = useState(false);
   const [startedTrailerKey, setStartedTrailerKey] = useState<string | null>(
      null,
   );
   const [loadedTrailerKey, setLoadedTrailerKey] = useState<string | null>(
      null,
   );
   const [muteSetting, setMuteSetting] = useState<{
      key: string;
      muted: boolean;
   } | null>(null);
   const trailerKey = validSrc && trailerId ? `${validSrc}:${trailerId}` : null;
   const isTrailerStarted =
      trailerKey !== null && startedTrailerKey === trailerKey;
   const isTrailerReady =
      trailerKey !== null && loadedTrailerKey === trailerKey;
   const isMuted =
      trailerKey === null ||
      muteSetting?.key !== trailerKey ||
      muteSetting.muted;
   const internalTrailerRef = useRef<HTMLIFrameElement>(null);
   const sendPlayerCommand = useCallback(
      (func: string, args: unknown[] = []) => {
         const iframe = playerRef?.current ?? internalTrailerRef.current;
         iframe?.contentWindow?.postMessage(
            JSON.stringify({ event: "command", func, args }),
            "https://www.youtube-nocookie.com",
         );
      },
      [playerRef],
   );

   // Track previous src during render to detect changes
   const [prevSrc, setPrevSrc] = useState(validSrc);
   if (prevSrc !== validSrc) {
      setPrevSrc(validSrc);
      setIsLoaded(false); // Valid state update during render (no cascading effect render!)
   }

   const showLoader = isLoading || (Boolean(validSrc) && !isLoaded);
   const imageRef = useRef<HTMLImageElement>(null);

   // Check cached/already completed image on mount or src change
   useEffect(() => {
      if (!validSrc) return;

      const image = imageRef.current;
      if (!image) return;

      const expectedSrc = new URL(validSrc, window.location.href).href;
      const imageSrc = image.currentSrc || image.src;

      if (
         image.complete &&
         image.naturalWidth > 0 &&
         imageSrc === expectedSrc
      ) {
         setIsLoaded(true);
      }
   }, [validSrc]);

   useEffect(() => {
      if (!trailerKey || !isLoaded) return;

      const timeout = window.setTimeout(() => {
         setStartedTrailerKey(trailerKey);
      }, 2000);

      return () => window.clearTimeout(timeout);
   }, [isLoaded, trailerKey]);

   useEffect(() => {
      if (!isTrailerStarted) return;

      const captionRetries = [350, 1200, 2400].map((delay) =>
         window.setTimeout(
            () => sendPlayerCommand("unloadModule", ["captions"]),
            delay,
         ),
      );

      return () => captionRetries.forEach(window.clearTimeout);
   }, [isTrailerStarted, sendPlayerCommand]);

   const handleTrailerFrameLoad = useCallback(() => {
      if (!trailerKey) return;

      setLoadedTrailerKey(trailerKey);
      sendPlayerCommand("unloadModule", ["captions"]);
      onTrailerReady?.();
   }, [onTrailerReady, sendPlayerCommand, trailerKey]);

   const handleImageLoad = useCallback(() => {
      setIsLoaded(true);
   }, []);

   const toggleMute = useCallback(() => {
      const nextMuted = !isMuted;
      sendPlayerCommand(nextMuted ? "mute" : "unMute");
      if (trailerKey) {
         setMuteSetting({ key: trailerKey, muted: nextMuted });
      }
   }, [isMuted, sendPlayerCommand, trailerKey]);

   const containerClasses = aspectRatio
      ? "relative w-full overflow-hidden select-none shrink-0 bg-black"
      : "absolute inset-0 bg-black overflow-hidden pointer-events-none z-0";

   return (
      <div
         className={containerClasses}
         style={aspectRatio ? { aspectRatio } : undefined}
      >
         <div className="relative h-full w-full isolate transform-gpu container-size">
            {/* Top-Right Entrance Animation */}
            <AnimatePresence mode="sync">
               <motion.div
                  key={imageKey || validSrc || "no-src"}
                  style={{ transformOrigin: "top right" }}
                  initial={{
                     opacity: 0,
                     scale: 1.15,
                     x: 40,
                     y: -30,
                     filter: "blur(6px)",
                  }}
                  animate={{
                     opacity: 1,
                     scale: 1,
                     x: 0,
                     y: 0,
                     filter: "blur(0px)",
                  }}
                  exit={{
                     opacity: 0,
                     scale: 1.05,
                     x: 20,
                     y: -15,
                     filter: "blur(4px)",
                  }}
                  transition={{
                     duration: 1.1,
                     ease: [0.16, 1, 0.3, 1],
                  }}
                  className="absolute inset-0 z-0 transform-gpu backface-hidden"
               >
                  {validSrc ? (
                     <>
                        <Image
                           ref={imageRef}
                           src={validSrc}
                           alt={alt}
                           fill
                           priority
                           quality={90}
                           className="object-cover select-none object-top"
                           sizes={
                              aspectRatio
                                 ? "(max-width: 640px) 92vw, 50vw"
                                 : "100vw"
                           }
                           draggable={false}
                           onLoad={handleImageLoad}
                        />
                        {isTrailerStarted && (
                           <div
                              aria-hidden="true"
                              className="absolute inset-0 bg-black"
                           />
                        )}
                        {trailerId && isLoaded && isTrailerStarted && (
                           <motion.iframe
                              key={trailerId}
                              ref={playerRef ?? internalTrailerRef}
                              id={`background-trailer-${imageKey ?? "default"}`}
                              src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(trailerId)}?autoplay=1&mute=1&controls=0&loop=1&playlist=${encodeURIComponent(trailerId)}&playsinline=1&rel=0&modestbranding=1&showinfo=0&cc_load_policy=0&iv_load_policy=3&enablejsapi=1`}
                              title={`${alt} trailer`}
                              allow="autoplay; encrypted-media; picture-in-picture"
                              style={
                                 isPortrait
                                    ? {
                                         width: "100cqw",
                                         height: "56.25cqw",
                                         top: `${isMediaPage ? "38%" : "28%"}`,
                                         left: "50%",
                                         transform: "translate(-50%, -50%)",
                                      }
                                    : {
                                         width: "max(100cqw, 177.78cqh)",
                                         height: "max(100cqh, 56.25cqw)",
                                         top: "50%",
                                         left: "50%",
                                         transform:
                                            "translate(-50%, -50%) scale(1.35)",
                                      }
                              }
                              initial={{ opacity: 0 }}
                              animate={{
                                 opacity: isTrailerReady ? 1 : 0,
                              }}
                              transition={{ duration: 1.2, ease: "easeOut" }}
                              onLoad={handleTrailerFrameLoad}
                              className="absolute border-0"
                           />
                        )}
                     </>
                  ) : !isLoading ? (
                     <div className="absolute inset-0 flex items-center justify-center text-white/60 text-xl tracking-widest select-none font-bold bg-black/70">
                        {t("media.noBackground")}
                     </div>
                  ) : null}
               </motion.div>
            </AnimatePresence>

            {trailerId && isLoaded && !onTrailerReady && (
               <div className="pointer-events-none absolute bottom-5 right-5 z-30">
                  {isTrailerReady ? (
                     <button
                        type="button"
                        onClick={toggleMute}
                        aria-label={t(
                           isMuted
                              ? "media.unmuteTrailer"
                              : "media.muteTrailer",
                        )}
                        aria-pressed={!isMuted}
                        className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white backdrop-blur-sm transition-colors hover:bg-black/75"
                     >
                        {isMuted ? (
                           <VolumeX size={18} />
                        ) : (
                           <Volume2 size={18} />
                        )}
                     </button>
                  ) : (
                     <div
                        role="status"
                        aria-live="polite"
                        aria-label={t("media.loadingTrailer")}
                        className="flex h-10 w-10 items-center justify-center rounded-full bg-black/50 text-white/80 backdrop-blur-sm"
                     >
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                     </div>
                  )}
               </div>
            )}

            {/* Background loader stays mounted until active image finishes loading */}
            <div
               role="status"
               aria-live="polite"
               aria-label={loadingText}
               aria-hidden={!showLoader}
               className={`absolute inset-0 z-50 flex items-center justify-center overflow-hidden bg-black/90 transition-opacity duration-300 ${
                  showLoader ? "opacity-100" : "pointer-events-none opacity-0"
               }`}
            >
               <span className="h-7 w-7 animate-spin rounded-full border-2 border-white/20 border-t-white" />
            </div>

            {/* Gradients Overlay */}
            <div className="absolute inset-0 bg-linear-to-l from-black/60 via-transparent to-transparent z-20 pointer-events-none" />
            <div
               className={`absolute inset-x-0 -bottom-0.5 h-[calc(75%+200px)] bg-linear-to-t from-black via-black/70 via-10% to-transparent z-20 pointer-events-none scale-[1.01] transform-gpu`}
            />
            <div className="absolute inset-0 bg-linear-to-r from-black/60 via-transparent to-transparent z-20 pointer-events-none" />
         </div>
      </div>
   );
}
