/** Site-wide constants. Update download URLs when App Store / TestFlight changes. */
export const siteConfig = {
  name: "Universe Keyboard",
  /** Public origin until a custom domain is attached. No trailing slash. */
  siteUrl: "https://universe-keyboard-web.761962425.workers.dev",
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
