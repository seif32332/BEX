
import type { ViewType } from '../types';

export interface Route {
  viewId: ViewType;
  ar: string;
  en: string;
}

export const mainRoutes: Route[] = [
  { viewId: "home",    ar: "الرئيسية", en: "Home" },
  { viewId: "feed",    ar: "المنشورات", en: "Feed" },
  { viewId: "chat",    ar: "الدردشة",   en: "Chat" },
  { viewId: "deals",   ar: "الصفقات",   en: "Deals" },
  { viewId: "jobs",    ar: "الوظائف",   en: "Jobs" },
  { viewId: "rooms",   ar: "الغرف",     en: "Rooms" },
];