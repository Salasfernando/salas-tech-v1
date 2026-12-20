import { homeProjects } from "@/data/projects";
import { buildWhatsAppLink } from "@/hooks/useWhatsAppTracking";
import { articles } from "@/lib/articles";
import {
  CONTACT_EMAIL,
  WHATSAPP_NUMBER,
  WHATSAPP_PHONE,
} from "@/lib/contact";
import { services } from "@/lib/services";

const SITE_URL = "https://www.salastech.com.br";

export interface ModelContextToolResult {
  content: Array<{ type: "text"; text: string }>;
}

export interface ModelContextTool {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  execute: (
    input?: Record<string, unknown>,
  ) => Promise<ModelContextToolResult> | ModelContextToolResult;
}

export interface ModelContext {
  registerTool: (tool: ModelContextTool) => void;
}

export type NavigatorWithModelContext = Navigator & {
  modelContext?: ModelContext;
};

export type DocumentWithModelContext = Document & {
  modelContext?: ModelContext;
};

const registeredContexts = new WeakSet<object>();

function jsonResult(data: unknown): ModelContextToolResult {
  return {
    content: [{ type: "text", text: JSON.stringify(data) }],
  };
}

export function getWebMcpTools(): ModelContextTool[] {
  const serviceSlugs = services.map((service) => service.slug);

  return [
    {
      name: "list_services",
      description:
        "Lista os serviços oferecidos pela Salas Tech (sites institucionais, produtos web, sistemas e operação, automação) com descrições e URLs.",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: () =>
        jsonResult({
          services: services.map((service) => ({
            index: service.index,
            slug: service.slug,
            title: service.title,
            description: service.description,
            url: `${SITE_URL}/servicos/${service.slug}`,
          })),
        }),
    },
    {
      name: "list_projects",
      description:
        "Lista os projetos em produção da Salas Tech, com filtro opcional por palavra-chave no título, segmento, descrição ou stack.",
      inputSchema: {
        type: "object",
        properties: {
          query: {
            type: "string",
            description: "Termo opcional para filtrar projetos por nome ou stack.",
          },
        },
        additionalProperties: false,
      },
      execute: (input = {}) => {
        const query =
          typeof input.query === "string"
            ? input.query.trim().toLowerCase()
            : "";
        const filtered = query
          ? homeProjects.filter((project) =>
              `${project.title} ${project.tag} ${project.type} ${project.description} ${project.stack}`
                .toLowerCase()
                .includes(query),
            )
          : homeProjects;

        return jsonResult({
          total: filtered.length,
          projects: filtered.map((project) => ({
            index: project.index,
            slug: project.slug,
            title: project.title,
            type: project.type,
            tag: project.tag,
            description: project.description,
            stack: project.stack,
            caseUrl: `${SITE_URL}/projetos/${project.slug}`,
            liveUrl: project.href ?? null,
          })),
        });
      },
    },
    {
      name: "get_company_info",
      description:
        "Retorna informações institucionais da Salas Tech: fundador, localização, stack principal, páginas legais e canais oficiais de contato.",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: () =>
        jsonResult({
          name: "Salas Tech",
          tagline: "Full Stack & Automação",
          founder: "Fernando Salas Ferreira",
          location: "Taguatinga, Brasília — DF, Brasil",
          activeSince: "2023-06",
          websiteUrl: `${SITE_URL}/`,
          englishUrl: `${SITE_URL}/en`,
          aboutUrl: `${SITE_URL}/empresa`,
          processUrl: `${SITE_URL}/processo`,
          contactUrl: `${SITE_URL}/contato`,
          privacyUrl: `${SITE_URL}/privacidade`,
          termsUrl: `${SITE_URL}/termos-de-uso`,
          contact: {
            email: CONTACT_EMAIL,
            telephone: `+${WHATSAPP_PHONE}`,
            telephoneFormatted: WHATSAPP_NUMBER,
            whatsappUrl: buildWhatsAppLink(
              WHATSAPP_PHONE,
              "Olá! Gostaria de saber mais sobre as soluções da Salas Tech.",
            ),
          },
          profiles: {
            github: "https://github.com/Salasfernando",
            linkedin: "https://www.linkedin.com/in/salas-fernando",
            instagram: "https://www.instagram.com/salas_tech",
          },
        }),
    },
    {
      name: "search_technical_notes",
      description:
        "Busca notas técnicas publicadas pela Salas Tech por palavra-chave ou categoria.",
      inputSchema: {
        type: "object",
        properties: {
          query: {
            type: "string",
            description: "Termo opcional para buscar no título ou resumo.",
          },
          category: {
            type: "string",
            description: "Categoria opcional (ex: REACT, NEXT.JS, NODE, SEO).",
          },
        },
        additionalProperties: false,
      },
      execute: (input = {}) => {
        const query =
          typeof input.query === "string"
            ? input.query.trim().toLowerCase()
            : "";
        const category =
          typeof input.category === "string"
            ? input.category.trim().toLowerCase()
            : "";

        const matched = articles.filter((article) => {
          const matchesQuery =
            !query ||
            `${article.title} ${article.excerpt} ${article.category}`
              .toLowerCase()
              .includes(query);
          const matchesCategory =
            !category || article.category.toLowerCase().includes(category);
          return matchesQuery && matchesCategory;
        });

        return jsonResult({
          total: matched.length,
          notes: matched.map((article) => ({
            index: article.index,
            slug: article.slug,
            category: article.category,
            title: article.title,
            excerpt: article.excerpt,
            readTime: article.read,
            url: `${SITE_URL}/notas/${article.slug}`,
          })),
        });
      },
    },
    {
      name: "build_project_inquiry",
      description:
        "Gera links diretos de contato (WhatsApp e mailto) preenchidos com o tipo de projeto e um resumo opcional da necessidade.",
      inputSchema: {
        type: "object",
        properties: {
          projectType: {
            type: "string",
            enum: [...serviceSlugs, "outro"],
            description: "Tipo de serviço ou projeto desejado.",
          },
          summary: {
            type: "string",
            description: "Resumo opcional do contexto ou objetivo do projeto.",
          },
        },
        required: ["projectType"],
        additionalProperties: false,
      },
      execute: (input = {}) => {
        const projectType =
          typeof input.projectType === "string" ? input.projectType : "outro";
        const summary =
          typeof input.summary === "string" ? input.summary.trim() : "";

        const matchedService = services.find((s) => s.slug === projectType);
        const label = matchedService ? matchedService.title : "Outro projeto";
        const message = summary
          ? `Olá! Gostaria de conversar sobre ${label}: ${summary}`
          : `Olá! Gostaria de conversar sobre ${label} com a Salas Tech.`;

        const whatsappUrl = buildWhatsAppLink(WHATSAPP_PHONE, message);
        const mailtoUrl = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Contato Salas Tech — ${label}`)}&body=${encodeURIComponent(message)}`;

        return jsonResult({
          projectType,
          serviceTitle: label,
          whatsappUrl,
          mailtoUrl,
          contactPageUrl: `${SITE_URL}/contato`,
        });
      },
    },
  ];
}

export function registerWebMcpTools(): number {
  if (typeof window === "undefined") {
    return 0;
  }

  const candidates: ModelContext[] = [];
  const navCtx = (navigator as NavigatorWithModelContext).modelContext;
  const docCtx = (document as DocumentWithModelContext).modelContext;

  if (navCtx && typeof navCtx.registerTool === "function") {
    candidates.push(navCtx);
  }
  if (
    docCtx &&
    typeof docCtx.registerTool === "function" &&
    !candidates.includes(docCtx)
  ) {
    candidates.push(docCtx);
  }

  if (candidates.length === 0) {
    return 0;
  }

  const tools = getWebMcpTools();
  let registeredCount = 0;

  for (const ctx of candidates) {
    if (registeredContexts.has(ctx)) {
      continue;
    }
    registeredContexts.add(ctx);
    for (const tool of tools) {
      try {
        ctx.registerTool(tool);
        registeredCount += 1;
      } catch {
        // Ignora caso o navegador já tenha registrado a ferramenta ou rejeite duplicatas
      }
    }
  }

  return registeredCount;
}
