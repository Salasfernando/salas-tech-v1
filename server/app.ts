import express from "express";
import path from "path";
import fs from "node:fs";

const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self' https://www.googletagmanager.com",
  "script-src-attr 'none'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  "img-src 'self' data: blob: https://*.google-analytics.com https://*.googletagmanager.com",
  "worker-src 'self' blob:",
  "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com",
  "frame-src https://app.salastech.com.br https://etron-energy.vercel.app https://etron-monitoramento.vercel.app https://noc-odontologia.vercel.app https://www.loungeodontologia.com.br https://loungeodontologia.com.br https://www.unovitta.com.br https://unovitta.com.br",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  "manifest-src 'self'",
  "upgrade-insecure-requests",
].join("; ");

export function createApp(staticPath = path.resolve(process.cwd(), "dist")) {
  const app = express();

  app.disable("x-powered-by");
  app.use((_req, res, next) => {
    res.setHeader("Content-Security-Policy", contentSecurityPolicy);
    res.setHeader(
      "Strict-Transport-Security",
      "max-age=31536000; includeSubDomains; preload",
    );
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader(
      "Permissions-Policy",
      "camera=(), microphone=(), geolocation=()",
    );
    res.setHeader("Cross-Origin-Opener-Policy", "same-origin-allow-popups");
    res.setHeader("X-Permitted-Cross-Domain-Policies", "none");
    next();
  });

  app.use((req, res, next) => {
    if (req.hostname.toLowerCase() === "salastech.com.br") {
      return res.redirect(
        301,
        `https://www.salastech.com.br${req.originalUrl}`,
      );
    }
    next();
  });
  app.get(["/contato", "/contato/"], (_req, res) =>
    res.redirect(301, "/cartao"),
  );

  const notFound = (_req: express.Request, res: express.Response) => {
    const errorPage = path.join(staticPath, "404.html");
    if (fs.existsSync(errorPage)) return res.status(404).sendFile(errorPage);
    return res.status(404).send("Not Found");
  };
  app.get(["/404", "/404/", "/404.html"], notFound);
  app.use(express.static(staticPath, { redirect: false }));

  // Only serve generated routes; unknown URLs must retain their 404 status.
  app.get("/{*splat}", (req, res) => {
    let decodedPath: string;
    try {
      decodedPath = decodeURIComponent(req.path);
    } catch {
      return notFound(req, res);
    }
    const root = path.resolve(staticPath);
    const routeFile = path.resolve(root, `.${decodedPath}`, "index.html");
    if (routeFile.startsWith(root + path.sep) && fs.existsSync(routeFile)) {
      return res.sendFile(routeFile);
    }
    return notFound(req, res);
  });

  return app;
}
