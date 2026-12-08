import { getTrendingMedia } from "@/entities/media";
import { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { MediasPage } from "@/pages/medias/ui/MediasPage";

interface Props {
   params: Promise<{ locale: string }>;
   searchParams: Promise<{ category?: string; genres?: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
   const { locale } = await params;
   const t = await getTranslations({ locale });

   return {
      title: `${t("menu.movies")} | MovieMan`,
      description: t("meta.mainPageDescription"),
   };
}

export default async function Home({ params, searchParams }: Props) {
   const [{ locale }, { category, genres }] = await Promise.all([
      params,
      searchParams,
   ]);

   const data = await getTrendingMedia({ locale: locale, mediaType: "movie" });

   return (
      <MediasPage
         medias={data}
         mediaType="movie"
         category={category}
         genres={genres}
      />
   );
}
