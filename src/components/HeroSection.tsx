import { HealthState, Metrics } from "../types";

type HeroSectionProps = {
  baseUrl: string;
  health: HealthState;
  metrics: Metrics;
};

export function HeroSection({ baseUrl, health, metrics }: HeroSectionProps) {
  const healthLabel =
    health.status === "ok" ? "API online" : health.status === "error" ? "Connection issue" : "Checking";

  return (
    <section className="hero">
      <article className="panel hero-card">
        <div>
          <div className="eyebrow">Inventory Command Center</div>
          <h1>Run products, stock, sales, and movement history from one surface.</h1>
          <p className="hero-copy">
            This React frontend talks directly to the Spring Boot inventory backend. Public reads stay open,
            while write actions use the configured HTTP Basic credentials.
          </p>
        </div>
        <div className="hero-actions">
          <a className="cta" href="#workspace">
            Open workspace
          </a>
          <a className="secondary" href={`${baseUrl}/swagger-ui.html`} target="_blank" rel="noreferrer">
            Swagger UI
          </a>
        </div>
      </article>
      <aside className="panel status-card">
        <div className="status-pill">
          <span className={`status-dot ${health.status === "ok" ? "ok" : health.status === "error" ? "error" : ""}`}></span>
          <span>{healthLabel}</span>
        </div>
        <div className="status-meta">
          <div>
            <strong>Backend</strong>
            <span className="faded">{baseUrl}</span>
          </div>
          <div>
            <strong>Connection</strong>
            <span className="faded">{health.message}</span>
          </div>
          <div>
            <strong>Write auth</strong>
            <span className="faded">Configured in API settings for mutating endpoints</span>
          </div>
        </div>
        <div className="stat-strip">
          <span className="chip">Products {metrics.productCount}</span>
          <span className="chip">Units {metrics.totalUnitsLeft}</span>
          <span className="chip">Low stock {metrics.lowStockCount}</span>
        </div>
      </aside>
    </section>
  );
}
