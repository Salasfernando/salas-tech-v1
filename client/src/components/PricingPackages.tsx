import { Check, MessageCircle } from "lucide-react";
import {
  formatBRL,
  maintenancePlans,
  MAINTENANCE_WHATSAPP_MESSAGE,
  packageConditions,
  packagesFaq,
  packageWhatsAppMessage,
  sitePackages,
  type SitePackage,
} from "@/data/packages";
import { useWhatsAppTracking } from "@/hooks/useWhatsAppTracking";
import { trackEvent } from "@/lib/analytics";

type PricingPackagesProps = {
  /** Texto da esquerda do kicker, ex.: "03 / PACOTES". */
  kicker: string;
  /** Identifica a origem do clique no analytics, ex.: "home". */
  source: string;
  id?: string;
};

function PackageCard({ pkg, source }: { pkg: SitePackage; source: string }) {
  const waLink = useWhatsAppTracking(
    undefined,
    packageWhatsAppMessage(pkg.name),
  );
  return (
    <article className="pricing-card">
      <h3>{pkg.name}</h3>
      <p className="pricing-price">
        {formatBRL(pkg.lowPrice)} <span>a</span> {formatBRL(pkg.highPrice)}
      </p>
      <ul className="pricing-features">
        <li>
          <Check size={15} aria-hidden="true" /> {pkg.pages}
        </li>
        {pkg.extras.map((extra) => (
          <li key={extra}>
            <Check size={15} aria-hidden="true" /> {extra}
          </li>
        ))}
        <li>
          <Check size={15} aria-hidden="true" /> Prazo: {pkg.deadline}
        </li>
      </ul>
      <a
        className="button button--primary pricing-cta"
        href={waLink}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Falar sobre o pacote ${pkg.name} pelo WhatsApp`}
        onClick={() =>
          trackEvent("whatsapp_clicked", {
            source: `${source}_pacote_${pkg.slug}`,
          })
        }
      >
        Falar sobre o pacote <MessageCircle size={16} aria-hidden="true" />
      </a>
    </article>
  );
}

function MaintenanceCard({ source }: { source: string }) {
  const waLink = useWhatsAppTracking(undefined, MAINTENANCE_WHATSAPP_MESSAGE);
  return (
    <article className="pricing-maintenance">
      <div>
        <h3>Manutenção mensal</h3>
        <dl>
          {maintenancePlans.map((plan) => (
            <div key={plan.slug}>
              <dt>{plan.name}</dt>
              <dd>{formatBRL(plan.monthlyPrice)}/mês</dd>
            </div>
          ))}
        </dl>
      </div>
      <a
        className="text-link"
        href={waLink}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Falar sobre a manutenção mensal pelo WhatsApp"
        onClick={() =>
          trackEvent("whatsapp_clicked", {
            source: `${source}_manutencao`,
          })
        }
      >
        Falar sobre a manutenção <MessageCircle size={15} aria-hidden="true" />
      </a>
    </article>
  );
}

/**
 * Seção de pacotes de sites institucionais com condições e FAQ.
 * Usada na home e na página /servicos/sites-institucionais.
 */
export default function PricingPackages({
  kicker,
  source,
  id = "pacotes",
}: PricingPackagesProps) {
  const headingId = `${id}-titulo`;
  return (
    <section
      id={id}
      className="pricing-section section-pad"
      aria-labelledby={headingId}
    >
      <div className="section-kicker">
        <span>{kicker}</span>
        <span>
          SITES INSTITUCIONAIS <b>↗</b>
        </span>
      </div>
      <div className="stack-intro pricing-intro">
        <h2 id={headingId}>
          Pacotes com
          <br />
          <span>preço claro.</span>
        </h2>
        <p>
          Faixas de valor para sites institucionais. O valor final dentro da
          faixa é definido depois de entender o seu projeto.
        </p>
      </div>
      <div className="pricing-grid">
        {sitePackages.map((pkg) => (
          <PackageCard key={pkg.slug} pkg={pkg} source={source} />
        ))}
      </div>
      <div className="pricing-extra">
        <MaintenanceCard source={source} />
        <div className="pricing-conditions">
          <h3>Condições</h3>
          <ul>
            {packageConditions.map((condition) => (
              <li key={condition}>
                <Check size={15} aria-hidden="true" /> {condition}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="pricing-faq">
        <h3>Perguntas frequentes</h3>
        {packagesFaq.map((item) => (
          <details key={item.question}>
            <summary>{item.question}</summary>
            <p>{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
