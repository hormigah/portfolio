import type { MetadataRoute } from "next";
import { locales } from "@/i18n/config";
import { projectIndex } from "@/lib/career";
import { siteUrl } from "@/lib/site";

/** Cada página en los dos idiomas, enlazadas entre sí con hreflang. */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", ...projectIndex().map(({ project }) => `/projects/${project.id}`)];
  return paths.flatMap((path) =>
    locales.map((lang) => ({
      url: `${siteUrl}/${lang}${path}`,
      changeFrequency: "monthly" as const,
      priority: path ? 0.6 : 1,
      alternates: {
        languages: Object.fromEntries(locales.map((l) => [l, `${siteUrl}/${l}${path}`])),
      },
    })),
  );
}
