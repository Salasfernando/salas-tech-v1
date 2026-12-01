import { homeProjects, englishProjects } from "@/data/projects";
import { CONTACT_EMAIL, WHATSAPP_PHONE } from "@/lib/contact";
import { services } from "@/lib/services";
import { englishServices } from "@/data/servicesDetail";

const SOCIAL_PROFILES = [
  "https://github.com/Salasfernando",
  "https://www.linkedin.com/in/salas-fernando",
  "https://www.instagram.com/salas_tech",
];

const TELEPHONE_E164 = `+${WHATSAPP_PHONE.slice(0, 2)}-${WHATSAPP_PHONE.slice(2, 4)}-${WHATSAPP_PHONE.slice(4, 9)}-${WHATSAPP_PHONE.slice(9)}`;

function buildOrganizationGraph(siteUrl: string, locale: "pt" | "en") {
  const isEn = locale === "en";
  const orgId = `${siteUrl}/#organization`;
  const founderId = `${siteUrl}/#founder`;
  const websiteId = `${siteUrl}/#website`;
  const logoUrl = `${siteUrl}/assets/logo%2Bsalastech.png`;

  return {
    orgId,
    founderId,
    websiteId,
    organization: {
      "@type": ["Organization", "ProfessionalService"],
      "@id": orgId,
      name: "Salas Tech",
      alternateName: "Salas Tech — Full Stack & Automação",
      url: siteUrl,
      logo: {
        "@type": "ImageObject",
        url: logoUrl,
        width: 2000,
        height: 2000,
      },
      image: logoUrl,
      description: isEn
        ? "Full Stack software engineering and automation for websites, web products, systems and operations."
        : "Engenharia de software Full Stack e automação para sites, produtos web, sistemas e operações.",
      email: CONTACT_EMAIL,
      telephone: TELEPHONE_E164,
      foundingDate: "2023-06",
      founder: { "@id": founderId },
      address: {
        "@type": "PostalAddress",
        addressLocality: "Taguatinga, Brasília",
        addressRegion: "DF",
        addressCountry: "BR",
      },
      areaServed: ["BR", "Worldwide"],
      sameAs: SOCIAL_PROFILES,
      contactPoint: [
        {
          "@type": "ContactPoint",
          contactType: "sales",
          email: CONTACT_EMAIL,
          telephone: TELEPHONE_E164,
          availableLanguage: ["Portuguese", "English"],
          url: `${siteUrl}/contato`,
        },
      ],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: isEn ? "Salas Tech Services" : "Serviços Salas Tech",
        itemListElement: (isEn ? englishServices : services).map(
          (service, index) => ({
            "@type": "Offer",
            position: index + 1,
            itemOffered: {
              "@type": "Service",
              name: service.title,
              description: "description" in service ? service.description : service.copy,
              url: `${siteUrl}/servicos/${service.slug}`,
            },
          }),
        ),
      },
    },
    founder: {
      "@type": "Person",
      "@id": founderId,
      name: "Fernando Salas Ferreira",
      jobTitle: isEn
        ? "Founder & Full Stack Software Engineer"
        : "Fundador e Engenheiro Full Stack",
      worksFor: { "@id": orgId },
      email: CONTACT_EMAIL,
      sameAs: SOCIAL_PROFILES,
    },
    website: {
      "@type": "WebSite",
      "@id": websiteId,
      name: "Salas Tech",
      url: siteUrl,
      inLanguage: isEn ? "en" : "pt-BR",
      publisher: { "@id": orgId },
    },
  };
}

export function buildHomeJsonLd(siteUrl: string): Record<string, unknown> {
  const base = buildOrganizationGraph(siteUrl, "pt");
  return {
    "@context": "https://schema.org",
    "@graph": [
      base.organization,
      base.founder,
      base.website,
      {
        "@type": "WebPage",
        "@id": `${siteUrl}/#webpage`,
        url: `${siteUrl}/`,
        name: "Salas Tech — Full Stack & Automação",
        description:
          "Sites institucionais, produtos web, sistemas e automações para empresas. Conheça os serviços e projetos da Salas Tech.",
        inLanguage: "pt-BR",
        isPartOf: { "@id": base.websiteId },
        about: { "@id": base.orgId },
      },
      {
        "@type": "ItemList",
        "@id": `${siteUrl}/#projects`,
        name: "Projetos em produção — Salas Tech",
        itemListElement: homeProjects.map((project, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: project.title,
          url: `${siteUrl}/projetos/${project.slug}`,
        })),
      },
    ],
  };
}

export function buildEnglishHomeJsonLd(
  siteUrl: string,
): Record<string, unknown> {
  const base = buildOrganizationGraph(siteUrl, "en");
  return {
    "@context": "https://schema.org",
    "@graph": [
      base.organization,
      base.founder,
      base.website,
      {
        "@type": "WebPage",
        "@id": `${siteUrl}/en#webpage`,
        url: `${siteUrl}/en`,
        name: "Salas Tech — Full Stack & Automation",
        description:
          "Institutional websites, web products, systems and automation for businesses. Explore Salas Tech services and selected work.",
        inLanguage: "en",
        isPartOf: { "@id": base.websiteId },
        about: { "@id": base.orgId },
      },
      {
        "@type": "ItemList",
        "@id": `${siteUrl}/en#projects`,
        name: "Selected work — Salas Tech",
        itemListElement: englishProjects.map((project, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: project.title,
          url: `${siteUrl}/projetos/${project.slug}`,
        })),
      },
    ],
  };
}
