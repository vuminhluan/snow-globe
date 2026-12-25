// Public files are served from Vite's base, including on GitHub Pages project URLs.
export function publicAsset(path: string, base?: string) {
  const root = base ?? (typeof import.meta.env === "undefined" ? "/" : import.meta.env.BASE_URL);
  return (root.endsWith("/") ? root : root + "/") + path.replace(/^\/+/, "");
}
