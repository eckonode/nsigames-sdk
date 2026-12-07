import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];

const TEXT_EXTENSIONS = new Set([
  ".md",
  ".json",
  ".js",
  ".mjs",
  ".ts",
  ".d.ts",
  ".html",
  ".css",
  ".yml",
  ".yaml",
  ".txt",
  ".ps1",
  ".sh",
]);

const SANITARY_RULES = [
  { label: "Windows user path", pattern: /[A-Za-z]:\\Users\\/i },
  { label: "Unix user path", pattern: /\/Users\/[A-Za-z0-9._-]+\// },
  { label: "Projects path", pattern: /[A-Za-z]:\\Projects\\/i },
  { label: "Personal email", pattern: /@(gmail|yahoo|outlook|hotmail|icloud|protonmail|proton)\./i },
  { label: "Private key material", pattern: /BEGIN [A-Z ]*PRIVATE KEY/ },
  { label: "Stripe or GitHub token", pattern: /(?:sk_live_|sk_test_|whsec_|ghp_|github_pat_)[A-Za-z0-9_]+/ },
  { label: "Legacy internal domain", pattern: /\balamr\.(?:gg|games|test)\b/i },
  { label: "Debug console.log", pattern: /\bconsole\.log\(/ },
  { label: "Leftover marker", pattern: /\b(?:TODO|FIXME|HACK|XXX)\b/ },
];

const SANITARY_ALLOW = new Set(["scripts/verify.mjs"]);
const FORBIDDEN_MOD_APIS = /\b(?:fetch|WebSocket|XMLHttpRequest|eval|Function|importScripts)\b/;
const PNG_META_CHUNKS = new Set(["eXIf", "tEXt", "zTXt", "iTXt", "tIME"]);

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === ".git" || entry.name === "node_modules") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

function readJson(relPath) {
  const full = path.join(root, relPath);
  return JSON.parse(readFileSync(full, "utf8"));
}

function assertPngHasNoMetadata(fullPath, relPath) {
  const buf = readFileSync(fullPath);
  const sig = "89504e470d0a1a0a";
  if (buf.length < 24 || buf.subarray(0, 8).toString("hex") !== sig) {
    errors.push(`${relPath}: invalid PNG signature`);
    return;
  }
  let offset = 8;
  while (offset + 12 <= buf.length) {
    const length = buf.readUInt32BE(offset);
    const type = buf.subarray(offset + 4, offset + 8).toString("ascii");
    if (PNG_META_CHUNKS.has(type)) {
      errors.push(`${relPath}: contains forbidden PNG metadata chunk ${type}`);
    }
    offset += 12 + length;
    if (type === "IEND") break;
  }
}

for (const file of walk(root)) {
  const rel = path.relative(root, file).replace(/\\/g, "/");
  const ext = path.extname(file).toLowerCase();
  if (ext === ".png") {
    assertPngHasNoMetadata(file, rel);
    continue;
  }
  if (!TEXT_EXTENSIONS.has(ext) && path.basename(file) !== "LICENSE") continue;
  const content = readFileSync(file, "utf8");
  if (!SANITARY_ALLOW.has(rel)) {
    for (const rule of SANITARY_RULES) {
      if (rule.pattern.test(content)) {
        errors.push(`${rel}: matched sanitary rule (${rule.label})`);
      }
    }
  }
  if (rel.endsWith(".json")) {
    try {
      JSON.parse(content);
    } catch (err) {
      errors.push(`${rel}: invalid JSON (${err.message})`);
    }
  }
}

const pkg = readJson("package.json");
if (pkg.license !== "MIT") {
  errors.push("package.json: license must be MIT");
}

const readme = readFileSync(path.join(root, "README.md"), "utf8");
if (/\bMaintainer:/i.test(readme)) {
  errors.push("README.md: must not include a Maintainer attribution line");
}

const gameManifest = readJson("templates/canvas2d-starter/manifest.json");
if (gameManifest.alamr !== 1 || gameManifest.payments !== false || gameManifest.creatorName !== "NSI Games") {
  errors.push("templates/canvas2d-starter/manifest.json: invalid protocol, payments, or creatorName");
}

const modManifest = readJson("templates/mod-api-4-starter/mod.json");
if (
  modManifest.modApi !== 4 ||
  modManifest.author !== "NSI Games" ||
  modManifest.license?.permissions?.attributionRequired !== true ||
  !modManifest.attribution?.gameCreator ||
  !modManifest.attribution?.modAuthor
) {
  errors.push("templates/mod-api-4-starter/mod.json: missing modApi 4, attribution, or attributionRequired");
}

for (const rel of ["templates/canvas2d-starter/game.js", "templates/mod-api-4-starter/rules.ts"]) {
  const code = readFileSync(path.join(root, rel), "utf8");
  if (FORBIDDEN_MOD_APIS.test(code)) {
    errors.push(`${rel}: contains forbidden network/dynamic-eval API`);
  }
}

const html = readFileSync(path.join(root, "templates/canvas2d-starter/index.html"), "utf8");
if (/<script[^>]*>[^<]+<\/script>/i.test(html) || /\sonclick=/i.test(html)) {
  errors.push("templates/canvas2d-starter/index.html: inline script or event handler violates CSP");
}

const primarySkill = readFileSync(path.join(root, "skill/SKILL.md"), "utf8");
const packagedSkill = readFileSync(path.join(root, "skills/nsigames-creator/SKILL.md"), "utf8");
if (primarySkill !== packagedSkill) {
  errors.push("skills/nsigames-creator/SKILL.md must match skill/SKILL.md byte-for-byte");
}

if (errors.length > 0) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log("nsigames-sdk verification passed (schemas, templates, CSP, PNG metadata, sanitary/PII checks).");
