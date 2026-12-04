import { FilmIcon, TvIcon, InfoIcon, LucideIcon } from "lucide-react";

export interface NavItem {
   href: string;
   translationKey: string;
   icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
   { href: "/movie", translationKey: "movies", icon: FilmIcon },
   { href: "/tvshow", translationKey: "tvshows", icon: TvIcon },
   { href: "/about", translationKey: "about", icon: InfoIcon },
];
