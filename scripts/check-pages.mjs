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
