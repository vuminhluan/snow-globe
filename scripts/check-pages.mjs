import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const dist = resolve("dist");

function checkReference(reference, source) {
  if (/^(?:data:|https?:|#|mailto:)/i.test(reference)) return;
  if (reference.startsWith("/")) {
    throw new Error(`Root-relative asset in ${source}: ${reference}`);
  }
  const url = new URL(reference, pathToFileURL(source));
  const target = fileURLToPath(url);
  const location = relative(dist, target);
  if (location === ".." || location.startsWith(`..${sep}`) || !existsSync(target)) {
    throw new Error(`Missing or out-of-site asset in ${source}: ${reference}`);
  }
}

const htmlPath = join(dist, "index.html");
const html = readFileSync(htmlPath, "utf8");
for (const match of html.matchAll(/\b(?:src|href)=["']([^"']+)["']/g)) {
  checkReference(match[1], htmlPath);
}

// Social crawlers read the static HTML and fetch the absolute image URL.
const metadata = new Map();
for (const [tag] of html.matchAll(/<meta\b[^>]*>/gi)) {
  const attrs = Object.fromEntries(
    [...tag.matchAll(/([\w:-]+)=["']([^"']*)["']/g)].map((m) => [m[1], m[2]]),
  );
  if (attrs.property || attrs.name) metadata.set(attrs.property ?? attrs.name, attrs.content);
}
for (const key of ["og:title", "og:description", "og:url", "og:image", "og:image:alt", "twitter:title", "twitter:description", "twitter:image:alt"]) {
  if (!metadata.get(key)) throw new Error(`Missing social metadata: ${key}`);
}
const pageUrl = new URL(metadata.get("og:url"));
const imageUrl = new URL(metadata.get("og:image"));
if (pageUrl.protocol !== "https:" || !pageUrl.pathname.endsWith("/") ||
    imageUrl.origin !== pageUrl.origin || !imageUrl.pathname.startsWith(pageUrl.pathname) ||
    metadata.get("twitter:image") !== imageUrl.href || metadata.get("twitter:card") !== "summary_large_image") {
  throw new Error("Social metadata must use the HTTPS Pages URL and a shared large image.");
}
const imagePath = resolve(dist, decodeURIComponent(imageUrl.pathname.slice(pageUrl.pathname.length)));
if (!imagePath.startsWith(dist + sep) || !existsSync(imagePath)) throw new Error("Social image missing from build.");
const image = readFileSync(imagePath);
if (image.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a" ||
    image.readUInt32BE(16) !== 1200 || image.readUInt32BE(20) !== 630 || image.length > 5 * 1024 * 1024 ||
    metadata.get("og:image:width") !== "1200" || metadata.get("og:image:height") !== "630") {
  throw new Error("Social image must be a 1200 × 630 PNG under 5 MB.");
}

function checkDirectory(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) checkDirectory(path);
    else if (entry.name.endsWith(".css")) {
      const css = readFileSync(path, "utf8");
      for (const match of css.matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)\s]+))\s*\)/g)) {
        checkReference(match[1] ?? match[2] ?? match[3], path);
      }
    }
  }
}
checkDirectory(dist);

// Vite copies public files verbatim; check the runtime-loaded files too.
function checkPublic(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) checkPublic(path);
    else if (!existsSync(join(dist, relative(resolve("public"), path)))) {
      throw new Error(`Public file missing from build: ${path}`);
    }
  }
}
checkPublic(resolve("public"));
console.log("GitHub Pages asset checks passed.");
