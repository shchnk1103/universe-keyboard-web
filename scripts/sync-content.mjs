#!/usr/bin/env node
/**
 * Copy the privacy policy from the Universe Keyboard main repo
 * into content/synced/ for the marketing site build.
 *
 * Default main repo path: ../Universe Keyboard (sibling of UniverseWeb)
 * Override: MAIN_REPO_PATH=/path/to/Universe Keyboard npm run sync:content
 *
 * Missing source behaviour (T1.4):
 * - Never leave a stale copy behind: if the source file is missing, any
 *   previously synced copy of that file is deleted so the build falls back
 *   to the committed file in content/fallback/.
 * - Always print a prominent warning (GitHub Actions annotation when running
 *   in CI). Set SYNC_REQUIRE_SOURCE=1 to turn a missing source into a hard
 *   failure instead of a warning.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const outDir = path.join(root, "content", "synced");

const mainRepo =
  process.env.MAIN_REPO_PATH ||
  path.resolve(root, "..", "Universe Keyboard");
const requireSource = process.env.SYNC_REQUIRE_SOURCE === "1";

const files = [
  {
    from: path.join(mainRepo, "docs", "PRIVACY_POLICY.md"),
    to: path.join(outDir, "PRIVACY_POLICY.md"),
    transform: (s) => toPublicPrivacyMarkdown(s),
  },
  // The main repo CHANGELOG is an internal engineering log; the public changelog
  // is maintained only in content/fallback/CHANGELOG*.md.
];

/** Remove a file left over from an earlier sync so stale content is never bundled. */
function removeStaleCopy(file) {
  if (fs.existsSync(file.to)) {
    fs.rmSync(file.to);
    console.warn(`[sync] removed stale copy: ${path.relative(root, file.to)}`);
  }
}

function warn(message) {
  // GitHub Actions turns this line into a workflow warning annotation.
  if (process.env.GITHUB_ACTIONS === "true") {
    console.warn(`::warning title=content sync::${message}`);
  }
  console.warn(`[sync] WARNING: ${message}`);
}

function toPublicPrivacyMarkdown(markdown) {
  let text = markdown.replace(/\r\n/g, "\n");
  text = text.replace(/^>\s*\*\*Status:\*\*.+\n?/gim, "");
  text = text.replace(
    /follow their corresponding in-app controls and repository product contracts\./g,
    "follow the corresponding in-app controls.",
  );
  text = text.replace(
    /## App Privacy Disclosure\n[\s\S]*?(?=\n## )/,
    [
      "## App Store Privacy Labels",
      "",
      "Processing that stays on the device and is never sent off the device is not treated as developer collection in App Store privacy labels. Optional encrypted transfer to a storage destination you choose is directed by you and is separate from developer collection.",
      "",
    ].join("\n"),
  );
  return text.replace(/\n{3,}/g, "\n\n").trim() + "\n";
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

ensureDir(outDir);

// Remove files that used to be synced but are no longer part of the sync list
// (the old engineering CHANGELOG copy).
for (const staleName of ["CHANGELOG.md", "CHANGELOG.zh.md"]) {
  removeStaleCopy({ to: path.join(outDir, staleName) });
}

let ok = 0;
let missing = 0;

for (const file of files) {
  if (!fs.existsSync(file.from)) {
    removeStaleCopy(file);
    warn(
      `source not found: ${file.from} — build will use content/fallback/ instead. ` +
        "Set MAIN_REPO_PATH, or SYNC_REQUIRE_SOURCE=1 to fail the build.",
    );
    missing += 1;
    continue;
  }
  const raw = fs.readFileSync(file.from, "utf8");
  const body = file.transform(raw);
  fs.writeFileSync(file.to, body, "utf8");
  console.log(`[sync] wrote ${path.relative(root, file.to)}`);
  ok += 1;

  // Local builds (where the product repo exists) regenerate content/synced/,
  // while CI has no product repo and publishes the committed fallback instead.
  // Report drift so the fallback stays a faithful snapshot of the product policy.
  const fallbackPath = path.join(root, "content", "fallback", path.basename(file.to));
  if (fs.existsSync(fallbackPath)) {
    const fallbackBody = fs.readFileSync(fallbackPath, "utf8");
    if (fallbackBody.trim() !== body.trim()) {
      warn(
        `${path.relative(root, fallbackPath)} differs from the product privacy policy ` +
          "— copy the synced English policy into content/fallback/ and update the Chinese translation.",
      );
    }
  }
}

// Guard the files CI depends on: content/fallback/PRIVACY_POLICY*.md must exist
// and agree on the effective date, otherwise the published policy is incomplete
// or bilingual versions have drifted apart.
function readEffectiveDate(text, pattern) {
  const match = text.match(pattern);
  return match ? match[1] : null;
}

const fallbackPrivacy = [
  {
    path: path.join(root, "content", "fallback", "PRIVACY_POLICY.md"),
    datePattern: /\*\*Effective date:\*\*\s*([0-9-]+)/,
  },
  {
    path: path.join(root, "content", "fallback", "PRIVACY_POLICY.zh.md"),
    datePattern: /\*\*生效日期：\*\*\s*([0-9-]+)/,
  },
];

const fallbackDates = [];
for (const item of fallbackPrivacy) {
  if (!fs.existsSync(item.path)) {
    console.error(`[sync] missing committed fallback privacy policy: ${path.relative(root, item.path)}`);
    process.exitCode = 1;
    continue;
  }
  const text = fs.readFileSync(item.path, "utf8");
  const date = readEffectiveDate(text, item.datePattern);
  if (!date) {
    console.error(
      `[sync] no effective date found in ${path.relative(root, item.path)}`,
    );
    process.exitCode = 1;
    continue;
  }
  fallbackDates.push({ file: path.relative(root, item.path), date });
}

if (fallbackDates.length === 2 && fallbackDates[0].date !== fallbackDates[1].date) {
  console.error(
    `[sync] fallback privacy policies disagree on effective date: ` +
      `${fallbackDates[0].file}=${fallbackDates[0].date}, ${fallbackDates[1].file}=${fallbackDates[1].date}`,
  );
  process.exitCode = 1;
} else if (fallbackDates.length === 2) {
  console.log(
    `[sync] committed fallback privacy policy effective date: ${fallbackDates[0].date}`,
  );
}

const meta = {
  syncedAt: new Date().toISOString(),
  mainRepo,
  filesWritten: ok,
  filesMissing: missing,
};
fs.writeFileSync(
  path.join(outDir, "sync-meta.json"),
  JSON.stringify(meta, null, 2) + "\n",
  "utf8",
);

if (missing > 0) {
  warn(
    `${missing} source file(s) missing — site will use content/fallback/. ` +
      "Set MAIN_REPO_PATH if needed.",
  );
  if (requireSource) {
    console.error("[sync] SYNC_REQUIRE_SOURCE=1 — failing because source is missing.");
    process.exitCode = 1;
  }
} else {
  console.log(`[sync] done (${ok} file(s))`);
}
