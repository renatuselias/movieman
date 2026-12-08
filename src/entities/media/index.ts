export { getFaviconUrl } from "./lib/getFaviconUrl";

export { Info } from "./ui/Info";
export { Tagline } from "./ui/Tagline";
export { getMainCreators } from "./lib/getMainCreators";

export {
   useGetMediaDetails,
   useGetMediaFullInfo,
} from "./model/use-get-extras";

export { MediaHeader } from "./ui/MediaHeader";
export { GenresList } from "./ui/GenresList";
export { MediaCard } from "./ui/MediaCard";
export { MediaCarousel } from "./ui/MediaCarousel";

export { mapToBaseMedia } from "./lib/mappers/media.mapper";

export { getTrendingMedia } from "./api/get-trending-media";
export { getGenreShowcases } from "./api/get-genre-showcases";
export type { GenreShowcase } from "./api/get-genre-showcases";
export type * from "./model/types";
