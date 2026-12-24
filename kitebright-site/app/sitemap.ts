import type { MetadataRoute } from "next";
import { LANGS } from "@/lib/lang";
import { SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return LANGS.map((lang) => ({ url: `${SITE.url}/${lang}` }));
}
