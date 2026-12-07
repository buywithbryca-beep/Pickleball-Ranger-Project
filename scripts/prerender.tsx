import { readFile, writeFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { renderToString } from "react-dom/server";
import { loadEnv } from "vite";
const env = { ...loadEnv("production", process.cwd(), ""), ...process.env };
Object.assign(process.env, env);
const { App } = await import("../src/App");
const { routes } = await import("../src/routes");
const template = await readFile("dist/index.html", "utf8");
const escape = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );
let origin = "";
try {
  const url = new URL(env.VITE_PUBLIC_SITE_URL || "");
  if (url.protocol === "https:" || url.protocol === "http:")
    origin = url.origin;
} catch {
  /* Do not invent a public canonical domain. */
}
for (const route of [
  ...routes,
  {
    path: "/404",
    title: "Page Not Found | Sam Wolves",
    description: "This page is not available.",
  },
]) {
  const privateRoute =
    route.path.startsWith("/design/") ||
    route.path.startsWith("/workspace") ||
    route.path === "/intelligence" ||
    route.path === "/card" ||
    route.path === "/404";
  const body = renderToString(<App path={route.path} />);
  const canonical = origin
    ? `${origin}${route.path === "/" ? "/" : route.path}`
    : "";
  const image = origin ? `${origin}/media/hero-poster.jpg` : "";
  const head = `<meta name="robots" content="${privateRoute || !origin ? "noindex, nofollow" : "index, follow"}" />\n<meta property="og:type" content="website" /><meta property="og:site_name" content="Sam Wolves" /><meta property="og:title" content="${escape(route.title)}" /><meta property="og:description" content="${escape(route.description)}" /><meta name="twitter:card" content="summary_large_image" /><meta name="twitter:title" content="${escape(route.title)}" /><meta name="twitter:description" content="${escape(route.description)}" />${canonical ? `<link rel="canonical" href="${escape(canonical)}" /><meta property="og:url" content="${escape(canonical)}" />` : ""}${image ? `<meta property="og:image" content="${escape(image)}" /><meta name="twitter:image" content="${escape(image)}" />` : ""}`;
  const cardHead =
    route.path === "/card"
      ? `<link rel="manifest" href="/card.webmanifest" /><meta name="apple-mobile-web-app-capable" content="yes" /><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" /><meta name="apple-mobile-web-app-title" content="Sam Wolves" /><meta name="mobile-web-app-capable" content="yes" /><link rel="apple-touch-icon" href="/card-icon-192.png" />`
      : "";
  const routeTemplate =
    route.path === "/card"
      ? template.replace(
          "width=device-width, initial-scale=1.0",
          "width=device-width, initial-scale=1.0, viewport-fit=cover",
        )
      : template;
  const html = routeTemplate
    .replace(/<title>.*?<\/title>/s, `<title>${escape(route.title)}</title>`)
    .replace(
      /<meta name="description"[^>]*\/>/,
      `<meta name="description" content="${escape(route.description)}" />`,
    )
    .replace("</head>", `${head}${cardHead}</head>`)
    .replace('<div id="root"></div>', `<div id="root">${body}</div>`);
  const directory =
    route.path === "/" ? "dist" : join("dist", route.path.slice(1));
  await mkdir(directory, { recursive: true });
  await writeFile(join(directory, "index.html"), html);
  if (route.path === "/404") await writeFile("dist/404.html", html);
  console.log(`Prerendered ${route.path}`);
}
await writeFile(
  "dist/robots.txt",
  origin
    ? `User-agent: *\nAllow: /\nDisallow: /design/\nDisallow: /workspace\nDisallow: /intelligence\nDisallow: /card\nSitemap: ${origin}/sitemap.xml\n`
    : "User-agent: *\nDisallow: /\n",
);
await writeFile(
  "dist/sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${
    origin
      ? routes
          .filter(
            (r) =>
              !r.path.startsWith("/design/") &&
              !r.path.startsWith("/workspace") &&
              r.path !== "/card" &&
              r.path !== "/intelligence",
          )
          .map(
            (r) =>
              `<url><loc>${escape(origin + (r.path === "/" ? "/" : r.path))}</loc></url>`,
          )
          .join("")
      : ""
  }</urlset>\n`,
);

// Include the actual emitted entry bundles so the very first installation works offline.
const cardAssets = [
  ...template.matchAll(/(?:src|href)="(\/assets\/[^" ]+)"/g),
].map((match) => match[1]);
const workerSource = await readFile("public/card-sw.js", "utf8");
const buildId = createHash("sha256")
  .update(cardAssets.join("|") + workerSource)
  .digest("hex")
  .slice(0, 12);
const worker = workerSource
  .replace("__BUILD_ID__", buildId)
  .replace(
    "/* BUILD_ASSETS */",
    cardAssets.map((asset) => JSON.stringify(asset)).join(", ") + ",",
  );
await writeFile("dist/card-sw.js", worker);
