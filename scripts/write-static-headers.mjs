// Writes public/_headers so static files (the HTML guide, icons, model, wasm) get the same
// security headers as app pages. The guide's inline <script> and <style> are allowed by hash,
// so editing the guide and rebuilding keeps the policy correct.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";

const guide = readFileSync(new URL("../public/readme.html", import.meta.url), "utf8");
const hashes = (tag) =>
  [...guide.matchAll(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, "g"))]
    .map((m) => `'sha256-${createHash("sha256").update(m[1]).digest("base64")}'`)
    .join(" ");

const common = [
  "  X-Content-Type-Options: nosniff",
  "  Referrer-Policy: no-referrer",
  "  Cross-Origin-Resource-Policy: same-origin",
  "  Strict-Transport-Security: max-age=63072000; includeSubDomains",
  "  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()",
].join("\n");

const guideCsp = [
  "default-src 'none'",
  `script-src ${hashes("script")}`.trim(),
  `style-src ${hashes("style")}`.trim(),
  "img-src 'self' data:",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
].join("; ");

writeFileSync(
  new URL("../public/_headers", import.meta.url),
  `/*\n${common}\n\n/readme\n  Content-Security-Policy: ${guideCsp}\n\n/readme.html\n  Content-Security-Policy: ${guideCsp}\n`,
);
