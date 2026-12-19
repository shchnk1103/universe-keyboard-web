import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site";

// 静态导出（output: "export"）下路由处理器必须声明为强制静态生成
export const dynamic = "force-static";

/** 允许全站抓取，并声明当前生效域名下的 sitemap */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `${siteConfig.siteUrl}/sitemap.xml`,
    host: siteConfig.siteUrl,
  };
}
