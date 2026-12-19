import type { Metadata } from "next";
import { routing, type AppLocale } from "@/i18n/routing";
import { siteConfig } from "@/lib/site";

/**
 * 站点所有公开页面（不含首页的 slug 用空字符串表示）。
 * 新增页面时在这里登记，sitemap 与 hreflang 会自动覆盖。
 */
export const pageSlugs = [
  "",
  "features",
  "get-started",
  "privacy",
  "about",
  "changelog",
  "support",
] as const;

export type PageSlug = (typeof pageSlugs)[number];

/** 每种站点语言对应的 hreflang 代码 */
const hreflangByLocale: Record<AppLocale, string> = {
  zh: "zh-CN",
  en: "en",
};

/** 生成某个语言、某个页面的绝对 URL（静态导出开启了 trailingSlash，统一带尾斜杠） */
export function pageUrl(locale: string, slug: PageSlug): string {
  const path = slug ? `/${locale}/${slug}/` : `/${locale}/`;
  return `${siteConfig.siteUrl}${path}`;
}

/** 某页面所有语言版本的 hreflang 映射，含指向默认语言（中文）的 x-default */
export function languageAlternates(slug: PageSlug): Record<string, string> {
  const languages: Record<string, string> = {};
  for (const locale of routing.locales) {
    languages[hreflangByLocale[locale]] = pageUrl(locale, slug);
  }
  languages["x-default"] = pageUrl(routing.defaultLocale, slug);
  return languages;
}

/** 页面 metadata 里的 canonical + 双向 hreflang */
export function pageAlternates(
  locale: string,
  slug: PageSlug,
): NonNullable<Metadata["alternates"]> {
  return {
    canonical: pageUrl(locale, slug),
    languages: languageAlternates(slug),
  };
}
