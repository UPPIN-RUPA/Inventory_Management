import { Metrics } from "../types";
import { formatCurrency } from "../lib";

type MetricsPanelProps = {
  metrics: Metrics;
};

export function MetricsPanel({ metrics }: MetricsPanelProps) {
  return (
    <section className="panel metrics-card">
      <div className="metric-grid">
        <article className="metric">
          <div className="metric-label">Products</div>
          <div className="metric-value">{metrics.productCount}</div>
          <div className="metric-subtext">Catalog records currently loaded from the backend.</div>
        </article>
        <article className="metric">
          <div className="metric-label">Inventory Rows</div>
          <div className="metric-value">{metrics.inventoryCount}</div>
          <div className="metric-subtext">Inventory records with tracked units left and sold.</div>
        </article>
        <article className="metric">
          <div className="metric-label">Units on Hand</div>
          <div className="metric-value">{metrics.totalUnitsLeft}</div>
          <div className="metric-subtext">Summed from the visible inventory page.</div>
        </article>
        <article className="metric">
          <div className="metric-label">Visible Revenue</div>
          <div className="metric-value">{formatCurrency(metrics.visibleRevenue)}</div>
          <div className="metric-subtext">Computed from the visible sales page.</div>
        </article>
      </div>
    </section>
  );
}
