import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { languageAlternates, pageSlugs, pageUrl } from "@/lib/routes";

// 静态导出（output: "export"）下路由处理器必须声明为强制静态生成
export const dynamic = "force-static";

/**
 * 为每个语言 × 每个页面生成一条 sitemap 记录，
 * 并附带 hreflang 互指（alternates.languages），方便搜索引擎识别语言版本。
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return routing.locales.flatMap((locale) =>
    pageSlugs.map((slug) => ({
      url: pageUrl(locale, slug),
      alternates: { languages: languageAlternates(slug) },
      changeFrequency: slug === "changelog" ? "weekly" : "monthly",
      priority: slug === "" ? 1 : 0.7,
    })),
  );
}
