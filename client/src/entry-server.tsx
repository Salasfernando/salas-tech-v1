import { renderToString } from "react-dom/server";
import App from "./App";
import {
  SeoCollectorContext,
  type CapturedSeo,
} from "./components/SeoHead";
import { notesContent } from "./data/notesContent";
import { orderedProjectKeys } from "./data/projects";
import { services } from "./lib/services";

export function renderRoute(url: string): {
  html: string;
  seo: CapturedSeo | null;
} {
  let captured: CapturedSeo | null = null;
  const collector = {
    capture: (meta: CapturedSeo) => {
      captured = meta;
    },
  };

  const html = renderToString(
    <SeoCollectorContext.Provider value={collector}>
      <App ssrPath={url} />
    </SeoCollectorContext.Provider>,
  );

  return { html, seo: captured };
}

export function getPrerenderRoutes(): string[] {
  const staticRoutes = [
    "/",
    "/empresa",
    "/en",
    "/curriculo",
    "/en/curriculo",
    "/cartao",
    "/contato",
    "/processo",
    "/marca",
    "/notas",
    "/privacidade",
    "/termos-de-uso",
    "/manutencao",
    "/orcamento",
    "/404",
  ];

  const serviceRoutes = services.map((service) => `/servicos/${service.slug}`);
  const projectRoutes = orderedProjectKeys.map((slug) => `/projetos/${slug}`);
  const noteRoutes = Object.keys(notesContent).map((slug) => `/notas/${slug}`);

  return Array.from(
    new Set([
      ...staticRoutes,
      ...serviceRoutes,
      ...projectRoutes,
      ...noteRoutes,
    ]),
  );
}
