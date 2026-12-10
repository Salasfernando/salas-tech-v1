import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { build } from "vite";

const SITE_URL = process.env.VITE_SITE_URL || "https://www.salastech.com.br";
const rootDir = process.cwd();
const clientDir = path.resolve(rootDir, "client");
const distDir = path.resolve(rootDir, "dist");
const ssrOutDir = path.resolve(rootDir, ".prerender-ssr");

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeAttr(value) {
  return escapeHtml(value).replace(/"/g, "&quot;");
}

function setOrReplaceMeta(html, attr, key, content) {
  const escaped = escapeAttr(content);
  const regex = new RegExp(
    `<meta\\s+[^>]*${attr}=["']${key}["'][\\s\\S]*?\\/>`,
    "i",
  );
  const tag = `<meta ${attr}="${key}" content="${escaped}" />`;
  if (regex.test(html)) {
    return html.replace(regex, tag);
  }
  return html.replace("</head>", `  ${tag}\n  </head>`);
}

function setOrReplaceCanonical(html, href) {
  const escaped = escapeAttr(href);
  const regex = /<link\s+rel=["']canonical["'][^>]*\/>/i;
  const tag = `<link rel="canonical" href="${escaped}" />`;
  if (regex.test(html)) {
    return html.replace(regex, tag);
  }
  return html.replace("</head>", `  ${tag}\n  </head>`);
}

function buildHreflangLinks(routePath, canonical) {
  if (routePath === "/" || routePath === "/en") {
    return [
      `<link rel="alternate" hreflang="pt-BR" href="${SITE_URL}/" />`,
      `<link rel="alternate" hreflang="en" href="${SITE_URL}/en" />`,
      `<link rel="alternate" hreflang="x-default" href="${SITE_URL}/" />`,
    ];
  }
  if (routePath === "/curriculo" || routePath === "/en/curriculo") {
    return [
      `<link rel="alternate" hreflang="pt-BR" href="${SITE_URL}/curriculo" />`,
      `<link rel="alternate" hreflang="en" href="${SITE_URL}/en/curriculo" />`,
      `<link rel="alternate" hreflang="x-default" href="${SITE_URL}/curriculo" />`,
    ];
  }
  return [
    `<link rel="alternate" hreflang="pt-BR" href="${escapeAttr(canonical)}" />`,
    `<link rel="alternate" hreflang="x-default" href="${escapeAttr(canonical)}" />`,
  ];
}

function applySeoToTemplate(template, route, html, seo) {
  let out = template;
  const seoPath = seo?.path || route;
  const lang = seoPath.startsWith("/en") ? "en" : "pt-BR";
  const canonical = `${SITE_URL}${seoPath}`;

  out = out.replace(/<html\s+lang=["'][^"']*["']>/i, `<html lang="${lang}">`);
  out = setOrReplaceMeta(out, "http-equiv", "content-language", lang);

  if (seo) {
    out = out.replace(
      /<title>[\s\S]*?<\/title>/i,
      `<title>${escapeHtml(seo.title)}</title>`,
    );
    out = setOrReplaceMeta(out, "name", "description", seo.description);
    out = setOrReplaceMeta(
      out,
      "name",
      "robots",
      seo.noIndex
        ? "noindex, nofollow"
        : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
    );
    out = setOrReplaceMeta(out, "property", "og:type", seo.type || "website");
    out = setOrReplaceMeta(out, "property", "og:url", canonical);
    out = setOrReplaceMeta(out, "property", "og:title", seo.title);
    out = setOrReplaceMeta(out, "property", "og:description", seo.description);
    out = setOrReplaceMeta(out, "property", "og:image", seo.image);
    out = setOrReplaceMeta(out, "property", "og:image:secure_url", seo.image);
    out = setOrReplaceMeta(out, "property", "og:image:alt", seo.imageAlt);
    out = setOrReplaceMeta(
      out,
      "property",
      "og:locale",
      seoPath.startsWith("/en") ? "en_US" : "pt_BR",
    );
    out = setOrReplaceMeta(out, "name", "twitter:title", seo.title);
    out = setOrReplaceMeta(out, "name", "twitter:description", seo.description);
    out = setOrReplaceMeta(out, "name", "twitter:image", seo.image);
    out = setOrReplaceMeta(out, "name", "twitter:image:alt", seo.imageAlt);
    out = setOrReplaceCanonical(out, canonical);

    const hreflangs = buildHreflangLinks(seoPath, canonical);
    // A @graph wrapper is not an entity, so only top-level nodes get the URL.
    const jsonLdPayload = JSON.stringify(
      seo.jsonLd["@graph"] ? seo.jsonLd : { ...seo.jsonLd, url: canonical },
    ).replace(/</g, "\\u003c");
    const headAdditions = [
      ...hreflangs,
      `<script type="application/ld+json" data-seo-jsonld="true">${jsonLdPayload}</script>`,
    ].join("\n    ");
    out = out.replace("</head>", `    ${headAdditions}\n  </head>`);
  }

  // React adds image preloads during SSR. Small brand marks are discovered in
  // the HTML already, and below-the-fold marks should not compete with content.
  html = html.replace(
    /<link\s+rel="preload"\s+as="image"\s+href="\/assets\/salas-tech-mark-(?:192|512)\.png"\s*\/?\s*>/g,
    "",
  );

  out = out.replace(
    /<div id="root"><\/div>/i,
    `<div id="root" data-prerendered="true" data-path="${escapeAttr(route)}">${html}</div>`,
  );

  return out;
}

function stripTagsToText(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

async function run() {
  const templatePath = path.resolve(distDir, "index.html");
  if (!fs.existsSync(templatePath)) {
    throw new Error(
      `Template não encontrado em ${templatePath}. Execute vite build antes.`,
    );
  }
  const template = fs.readFileSync(templatePath, "utf8");

  try {
    await build({
      root: clientDir,
      configFile: false,
      logLevel: "warn",
      plugins: [react(), tailwindcss()],
      resolve: {
        alias: {
          "@": path.resolve(rootDir, "client", "src"),
          "@shared": path.resolve(rootDir, "shared"),
        },
      },
      build: {
        ssr: path.resolve(rootDir, "client", "src", "entry-server.tsx"),
        outDir: ssrOutDir,
        emptyOutDir: true,
        rollupOptions: {
          output: {
            format: "esm",
            entryFileNames: "entry-server.mjs",
          },
        },
      },
      ssr: {
        noExternal: [
          "wouter",
          "framer-motion",
          "lucide-react",
          "gsap",
          "three",
        ],
      },
    });

    const entryUrl = pathToFileURL(
      path.resolve(ssrOutDir, "entry-server.mjs"),
    ).href;
    const { renderRoute, getPrerenderRoutes } = await import(entryUrl);
    const routes = getPrerenderRoutes();

    for (const route of routes) {
      const { html, seo } = renderRoute(route);
      const renderedHtml = applySeoToTemplate(template, route, html, seo);

      if (route === "/") {
        fs.writeFileSync(
          path.resolve(distDir, "index.html"),
          renderedHtml,
          "utf8",
        );
      } else if (route === "/404") {
        fs.writeFileSync(
          path.resolve(distDir, "404.html"),
          renderedHtml,
          "utf8",
        );
        const dir404 = path.resolve(distDir, "404");
        fs.mkdirSync(dir404, { recursive: true });
        fs.writeFileSync(
          path.resolve(dir404, "index.html"),
          renderedHtml,
          "utf8",
        );
      } else {
        const cleanRoute = route.replace(/^\/+/, "");
        const targetDir = path.resolve(distDir, cleanRoute);
        fs.mkdirSync(targetDir, { recursive: true });
        fs.writeFileSync(
          path.resolve(targetDir, "index.html"),
          renderedHtml,
          "utf8",
        );
      }
    }

    const homeHtml = fs.readFileSync(
      path.resolve(distDir, "index.html"),
      "utf8",
    );
    const homeText = stripTagsToText(homeHtml);
    const ratio = ((homeText.length / homeHtml.length) * 100).toFixed(1);
    console.log(
      `[prerender] ${routes.length} rotas geradas. dist/index.html: ${homeHtml.length} bytes, ${homeText.length} chars de texto (${ratio}%).`,
    );
  } finally {
    fs.rmSync(ssrOutDir, { recursive: true, force: true });
  }
}

run().catch((err) => {
  console.error("[prerender] erro:", err);
  process.exit(1);
});
