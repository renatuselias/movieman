import { MainPage } from "@/pages/main";
import { getTrendingMedia } from "@/entities/media";
import { Metadata } from "next";
import { getTranslations } from "next-intl/server";

interface Props {
   params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
   const { locale } = await params;
   const t = await getTranslations({ locale });

   return {
      title: `${t("menu.movies")} | MovieMan`,
      description: t("meta.mainPageDescription"),
   };
}

export default async function Home({ params }: Props) {
   const { locale } = await params;

   const data = await getTrendingMedia({ locale: locale, mediaType: "movie" });

   return <MainPage media={data} />;
}
