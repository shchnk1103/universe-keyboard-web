/**
 * 正式域名（全站唯一来源，不要在其他文件里散落写死域名）。
 * 备案与 DNS 切流完成前，线上实际可达的是下面的过渡域名。
 */
export const SITE_DOMAIN = "unknownuniverse.cn";

/** 正式域名对应的 origin（无尾斜杠） */
export const CUSTOM_DOMAIN_ORIGIN = `https://${SITE_DOMAIN}`;

/** 过渡期当前可达的 origin（Cloudflare Workers）。切流后把默认值换成 CUSTOM_DOMAIN_ORIGIN 即可。 */
const TRANSITION_ORIGIN = "https://universe-keyboard-web.761962425.workers.dev";

/**
 * 站点当前对外声明的 origin，用于 canonical / hreflang / sitemap / robots。
 *
 * 切流前保持过渡域名，避免 canonical 指向尚未可达的正式域名；
 * 切流时可通过构建环境变量 NEXT_PUBLIC_SITE_URL=https://unknownuniverse.cn 覆盖，或直接改 TRANSITION_ORIGIN 的默认值。
 */
const activeSiteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || TRANSITION_ORIGIN
).replace(/\/+$/, "");

/** Site-wide constants. Update download URLs when App Store / TestFlight changes. */
export const siteConfig = {
  name: "Universe Keyboard",
  /** 当前对外声明的 origin（无尾斜杠） */
  siteUrl: activeSiteUrl,
  /** 正式域名（备案切流后启用） */
  domain: SITE_DOMAIN,
  /** 正式域名的完整 origin */
  customSiteUrl: CUSTOM_DOMAIN_ORIGIN,
  supportEmail: "doubleshy0n@gmail.com",
  icpNumber: null as string | null,
  githubUrl: "https://github.com/shchnk1103/Universe-Keyboard",
  /** Official App Store listing. Universe Keyboard 1.0.7 went live on 2026-12-11. */
  appStoreUrl: "https://apps.apple.com/us/app/universe-keyboard/id6804236252",
  testFlightUrl: null as string | null,
  /** Sibling main repo path used by sync script (not used at runtime in browser) */
  mainRepoRelative: "../Universe Keyboard",
} as const;

/**
 * Single source of truth for every download entry on the site.
 * Header, home page, and get-started all call this instead of hardcoding a URL.
 */
export function downloadHref(): string {
  return siteConfig.appStoreUrl;
}
