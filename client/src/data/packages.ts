/**
 * Pacotes de sites institucionais aprovados em 20/12/2026.
 * Os valores e prazos abaixo são a fonte única para a home, a página de
 * serviço e os dados estruturados. Não acrescente itens sem aprovação.
 */
export type SitePackage = {
  slug: string;
  name: string;
  /** Valores em reais, usados no texto e no schema (AggregateOffer). */
  lowPrice: number;
  highPrice: number;
  pages: string;
  extras: readonly string[];
  deadline: string;
};

export const sitePackages: readonly SitePackage[] = [
  {
    slug: "pagina-unica",
    name: "Página Única",
    lowPrice: 500,
    highPrice: 900,
    pages: "1 página",
    extras: [],
    deadline: "5 a 7 dias úteis",
  },
  {
    slug: "essencial",
    name: "Essencial",
    lowPrice: 1290,
    highPrice: 1890,
    pages: "Até 5 páginas",
    extras: [],
    deadline: "7 a 12 dias úteis",
  },
  {
    slug: "profissional",
    name: "Profissional",
    lowPrice: 2490,
    highPrice: 3900,
    pages: "6 a 10 páginas",
    extras: ["SEO local"],
    deadline: "15 a 20 dias úteis",
  },
];

export const maintenancePlans = [
  { slug: "basica", name: "Básica", monthlyPrice: 150 },
  { slug: "completa", name: "Completa", monthlyPrice: 250 },
] as const;

export const packageConditions: readonly string[] = [
  "Textos e fotos fornecidos pelo cliente.",
  "2 rodadas de ajustes incluídas.",
  "Domínio e hospedagem ficam na conta do cliente.",
  "Pedidos fora do pacote são orçados à parte.",
];

export const packagesFaq: readonly { question: string; answer: string }[] = [
  {
    question: "Quanto tempo leva para o site ficar pronto?",
    answer:
      "Depende do pacote: Página Única em 5 a 7 dias úteis, Essencial em 7 a 12 dias úteis e Profissional em 15 a 20 dias úteis.",
  },
  {
    question: "O que está incluído em cada pacote?",
    answer:
      "A Página Única tem 1 página; o Essencial, até 5 páginas; e o Profissional, de 6 a 10 páginas, com SEO local. Todos incluem 2 rodadas de ajustes. Os textos e as fotos são fornecidos por você.",
  },
  {
    question: "Onde ficam o domínio e a hospedagem?",
    answer:
      "Na conta do cliente. O domínio e a hospedagem do site ficam na sua conta, não na da Salas Tech.",
  },
  {
    question: "Posso pedir ajustes depois de ver o site?",
    answer:
      "Sim. Cada pacote inclui 2 rodadas de ajustes. Pedidos que ficam fora do pacote são orçados à parte.",
  },
  {
    question: "Como funciona a manutenção mensal?",
    answer:
      "Há duas opções: a básica, por R$ 150/mês, e a completa, por R$ 250/mês.",
  },
  {
    question: "Como eu começo?",
    answer:
      "Escolha o pacote e use o botão de WhatsApp dele. A conversa abre com uma mensagem pronta, e a partir dela combinamos os próximos passos.",
  },
];

const brl = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

/** Formata um valor inteiro em reais, ex.: 1290 → "R$ 1.290". */
export function formatBRL(value: number): string {
  // Intl usa espaço não separável entre "R$" e o número; padronizamos.
  return brl.format(value).replace(/\u00a0/g, " ");
}

export function packageWhatsAppMessage(packageName: string): string {
  return `Olá! Tenho interesse no pacote ${packageName}.`;
}

export const MAINTENANCE_WHATSAPP_MESSAGE =
  "Olá! Tenho interesse na manutenção mensal do site.";
