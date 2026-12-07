import { readFile, writeFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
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
    route.path.startsWith("/workspace") || route.path === "/404";
  const body = renderToString(<App path={route.path} />);
  const canonical = origin
    ? `${origin}${route.path === "/" ? "/" : route.path}`
    : "";
  const image = origin ? `${origin}/media/hero-poster.jpg` : "";
  const head = `<meta name="robots" content="${privateRoute || !origin ? "noindex, nofollow" : "index, follow"}" />\n<meta property="og:type" content="website" /><meta property="og:site_name" content="Sam Wolves" /><meta property="og:title" content="${escape(route.title)}" /><meta property="og:description" content="${escape(route.description)}" /><meta name="twitter:card" content="summary_large_image" /><meta name="twitter:title" content="${escape(route.title)}" /><meta name="twitter:description" content="${escape(route.description)}" />${canonical ? `<link rel="canonical" href="${escape(canonical)}" /><meta property="og:url" content="${escape(canonical)}" />` : ""}${image ? `<meta property="og:image" content="${escape(image)}" /><meta name="twitter:image" content="${escape(image)}" />` : ""}`;
  const html = template
    .replace(/<title>.*?<\/title>/s, `<title>${escape(route.title)}</title>`)
    .replace(
      /<meta name="description"[^>]*\/>/,
      `<meta name="description" content="${escape(route.description)}" />`,
    )
    .replace("</head>", `${head}</head>`)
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
    ? `User-agent: *\nAllow: /\nDisallow: /workspace\nSitemap: ${origin}/sitemap.xml\n`
    : "User-agent: *\nDisallow: /\n",
);
await writeFile(
  "dist/sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${
    origin
      ? routes
          .filter((r) => !r.path.startsWith("/workspace") && r.path !== "/card")
          .map(
            (r) =>
              `<url><loc>${escape(origin + (r.path === "/" ? "/" : r.path))}</loc></url>`,
          )
          .join("")
      : ""
  }</urlset>\n`,
);
