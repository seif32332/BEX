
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
  { viewId: "deals",   ar: "الفرص",   en: "Opportunities" },
  { viewId: "hiring",  ar: "التعيين",  en: "Hiring" },
  { viewId: "jobs",    ar: "الوظائف",   en: "Jobs" },
  { viewId: "rooms",   ar: "الغرف",     en: "Rooms" },
];

export const adminNavRoute: Route = {
  viewId: 'admin',
  ar: 'الإدارة',
  en: 'Admin',
};