import { formatCurrency, formatDate, formatDateTime } from "../lib";
import {
  ErrorState,
  Inventory,
  InventoryFilters,
  LoadingState,
  MovementFilters,
  PaginatedResponse,
  Product,
  ProductFilters,
  Sale,
  SalesFilters,
  StockMovement,
} from "../types";
import { PaginationControls } from "./PaginationControls";

type DatasetPanelsProps = {
  loading: LoadingState;
  errors: ErrorState;
  metricsLowStockCount: number;
  products: PaginatedResponse<Product> & { filters: ProductFilters };
  inventories: PaginatedResponse<Inventory> & { filters: InventoryFilters };
  sales: PaginatedResponse<Sale> & { filters: SalesFilters };
  stockMovements: PaginatedResponse<StockMovement> & { filters: MovementFilters };
  visibleRevenue: number;
  onProductsChange: (filters: ProductFilters) => void;
  onInventoriesChange: (filters: InventoryFilters) => void;
  onSalesChange: (filters: SalesFilters) => void;
  onStockMovementsChange: (filters: MovementFilters) => void;
  onProductsApply: () => void;
  onInventoriesApply: () => void;
  onSalesApply: () => void;
  onStockMovementsApply: () => void;
  onProductsPage: (page: number) => void;
  onInventoriesPage: (page: number) => void;
  onSalesPage: (page: number) => void;
  onStockMovementsPage: (page: number) => void;
  onEditProduct: (productId: number) => void;
  onDeleteProduct: (productId: number) => void;
  onRestockProduct: (productId: number) => void;
  onDeleteInventory: (inventoryId: number) => void;
};

export function DatasetPanels(props: DatasetPanelsProps) {
  const {
    loading,
    errors,
    metricsLowStockCount,
    products,
    inventories,
    sales,
    stockMovements,
    visibleRevenue,
    onProductsChange,
    onInventoriesChange,
    onSalesChange,
    onStockMovementsChange,
    onProductsApply,
    onInventoriesApply,
    onSalesApply,
    onStockMovementsApply,
    onProductsPage,
    onInventoriesPage,
    onSalesPage,
    onStockMovementsPage,
    onEditProduct,
    onDeleteProduct,
    onRestockProduct,
    onDeleteInventory,
  } = props;

  return (
    <section className="dataset-grid">
      <article className="dataset-card">
        <div className="dataset-header">
          <div>
            <h2 className="section-title">Products</h2>
            <p className="section-copy">Filter by name and category. Row actions preload the admin forms.</p>
          </div>
          <div className="status-inline">
            {loading.products ? <span className="chip">Loading…</span> : null}
            <span className="chip">{products.totalItems} total</span>
          </div>
        </div>
        {errors.products ? <div className="inline-alert">{errors.products}</div> : null}
        <div className="filter-row">
          <label>Name<input value={products.filters.name} onChange={(e) => onProductsChange({ ...products.filters, name: e.target.value })} /></label>
          <label>Category<input value={products.filters.category} onChange={(e) => onProductsChange({ ...products.filters, category: e.target.value })} /></label>
          <div className="stack"><span className="note">Public endpoint. No auth required.</span><button className="ghost" onClick={onProductsApply} disabled={loading.products} type="button">Apply filters</button></div>
        </div>
        <div className="table-wrap">{renderProductsTable(products.items, onEditProduct, onDeleteProduct)}</div>
        <PaginationControls dataset={products} disabled={loading.products} onPage={onProductsPage} />
      </article>

      <article className="dataset-card">
        <div className="dataset-header">
          <div>
            <h2 className="section-title">Inventory</h2>
            <p className="section-copy">Switch between all, low-stock, and out-of-stock views.</p>
          </div>
          <div className="status-inline">
            {loading.inventories ? <span className="chip">Loading…</span> : null}
            <span className={`chip ${metricsLowStockCount > 0 ? "alert" : "safe"}`}>{metricsLowStockCount} low-stock visible</span>
          </div>
        </div>
        {errors.inventories ? <div className="inline-alert">{errors.inventories}</div> : null}
        <div className="filter-row">
          <label>View<select value={inventories.filters.mode} onChange={(e) => onInventoriesChange({ ...inventories.filters, mode: e.target.value as InventoryFilters["mode"] })}><option value="all">All inventory</option><option value="low-stock">Low stock</option><option value="out-of-stock">Out of stock</option></select></label>
          <label>Product id<input value={inventories.filters.productId} onChange={(e) => onInventoriesChange({ ...inventories.filters, productId: e.target.value })} /></label>
          <label>Threshold<input type="number" min="0" step="1" value={inventories.filters.threshold} onChange={(e) => onInventoriesChange({ ...inventories.filters, threshold: Number(e.target.value) })} /></label>
          <div className="stack"><span className="note">Threshold is only used for low-stock mode.</span><button className="ghost" onClick={onInventoriesApply} disabled={loading.inventories} type="button">Apply filters</button></div>
        </div>
        <div className="table-wrap">{renderInventoriesTable(inventories.items, onRestockProduct, onDeleteInventory)}</div>
        <PaginationControls dataset={inventories} disabled={loading.inventories} onPage={onInventoriesPage} />
      </article>

      <article className="dataset-card">
        <div className="dataset-header">
          <div>
            <h2 className="section-title">Sales</h2>
            <p className="section-copy">Review recent sales and narrow by product or date window.</p>
          </div>
          <div className="status-inline">
            {loading.sales ? <span className="chip">Loading…</span> : null}
            <span className="chip">{formatCurrency(visibleRevenue)} visible revenue</span>
          </div>
        </div>
        {errors.sales ? <div className="inline-alert">{errors.sales}</div> : null}
        <div className="filter-row">
          <label>Product id<input value={sales.filters.productId} onChange={(e) => onSalesChange({ ...sales.filters, productId: e.target.value })} /></label>
          <label>Sale date from<input type="date" value={sales.filters.saleDateFrom} onChange={(e) => onSalesChange({ ...sales.filters, saleDateFrom: e.target.value })} /></label>
          <label>Sale date to<input type="date" value={sales.filters.saleDateTo} onChange={(e) => onSalesChange({ ...sales.filters, saleDateTo: e.target.value })} /></label>
          <div className="stack"><span className="note">New sales deduct from available stock automatically.</span><button className="ghost" onClick={onSalesApply} disabled={loading.sales} type="button">Apply filters</button></div>
        </div>
        <div className="table-wrap">{renderSalesTable(sales.items)}</div>
        <PaginationControls dataset={sales} disabled={loading.sales} onPage={onSalesPage} />
      </article>

      <article className="dataset-card">
        <div className="dataset-header">
          <div>
            <h2 className="section-title">Stock Movements</h2>
            <p className="section-copy">Track restocks and sales through the generated movement history.</p>
          </div>
          <div className="status-inline">
            {loading.stockMovements ? <span className="chip">Loading…</span> : null}
            <span className="chip">Audit trail</span>
          </div>
        </div>
        {errors.stockMovements ? <div className="inline-alert">{errors.stockMovements}</div> : null}
        <div className="filter-row">
          <label>Product id<input value={stockMovements.filters.productId} onChange={(e) => onStockMovementsChange({ ...stockMovements.filters, productId: e.target.value })} /></label>
          <label>Type<select value={stockMovements.filters.type} onChange={(e) => onStockMovementsChange({ ...stockMovements.filters, type: e.target.value as MovementFilters["type"] })}><option value="">Any type</option><option value="SALE">Sale</option><option value="RESTOCK">Restock</option></select></label>
          <label>Date from<input type="datetime-local" value={stockMovements.filters.dateFrom} onChange={(e) => onStockMovementsChange({ ...stockMovements.filters, dateFrom: e.target.value })} /></label>
          <label>Date to<input type="datetime-local" value={stockMovements.filters.dateTo} onChange={(e) => onStockMovementsChange({ ...stockMovements.filters, dateTo: e.target.value })} /></label>
          <div className="stack"><span className="note">Dates are sent as ISO timestamps to the backend.</span><button className="ghost" onClick={onStockMovementsApply} disabled={loading.stockMovements} type="button">Apply filters</button></div>
        </div>
        <div className="table-wrap">{renderStockMovementsTable(stockMovements.items)}</div>
        <PaginationControls dataset={stockMovements} disabled={loading.stockMovements} onPage={onStockMovementsPage} />
      </article>
    </section>
  );
}

function renderProductsTable(items: Product[], onEdit: (productId: number) => void, onDelete: (productId: number) => void) {
  if (!items.length) return <div className="empty">No products match the current filters.</div>;
  return (
    <table>
      <thead><tr><th>ID</th><th>Name</th><th>Category</th><th>Price</th><th>Updated</th><th>Actions</th></tr></thead>
      <tbody>
        {items.map((product) => (
          <tr key={product.id}>
            <td>#{product.id}</td>
            <td>{product.name}</td>
            <td>{product.category}</td>
            <td>{formatCurrency(product.price)}</td>
            <td>{formatDateTime(product.updatedAt)}</td>
            <td><div className="row-actions"><button className="mini-button" onClick={() => onEdit(product.id)} type="button">Edit</button><button className="mini-button subtle" onClick={() => onDelete(product.id)} type="button">Delete</button></div></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function renderInventoriesTable(items: Inventory[], onRestock: (productId: number) => void, onDelete: (inventoryId: number) => void) {
  if (!items.length) return <div className="empty">No inventory records match the current view.</div>;
  return (
    <table>
      <thead><tr><th>ID</th><th>Product</th><th>Sold</th><th>Left</th><th>Status</th><th>Updated</th><th>Actions</th></tr></thead>
      <tbody>
        {items.map((inventory) => (
          <tr key={inventory.id}>
            <td>#{inventory.id}</td>
            <td>{inventory.product.name} <span className="faded">(#{inventory.product.id})</span></td>
            <td>{inventory.itemsSold}</td>
            <td>{inventory.itemsLeft}</td>
            <td><span className={`chip ${inventory.itemsLeft <= 10 ? "alert" : "safe"}`}>{inventory.itemsLeft === 0 ? "Out of stock" : inventory.itemsLeft <= 10 ? "Low stock" : "Healthy"}</span></td>
            <td>{formatDateTime(inventory.updatedAt)}</td>
            <td><div className="row-actions"><button className="mini-button" onClick={() => onRestock(inventory.product.id)} type="button">Restock</button><button className="mini-button subtle" onClick={() => onDelete(inventory.id)} type="button">Delete</button></div></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function renderSalesTable(items: Sale[]) {
  if (!items.length) return <div className="empty">No sales records match the current filters.</div>;
  return (
    <table>
      <thead><tr><th>ID</th><th>Product</th><th>Quantity</th><th>Price</th><th>Sale Date</th><th>Recorded</th></tr></thead>
      <tbody>
        {items.map((sale) => (
          <tr key={sale.id}>
            <td>#{sale.id}</td>
            <td>{sale.product.name} <span className="faded">(#{sale.product.id})</span></td>
            <td>{sale.quantitySold}</td>
            <td>{formatCurrency(sale.priceAtSale)}</td>
            <td>{formatDate(sale.saleDate)}</td>
            <td>{formatDateTime(sale.createdAt)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function renderStockMovementsTable(items: StockMovement[]) {
  if (!items.length) return <div className="empty">No stock movements match the current filters.</div>;
  return (
    <table>
      <thead><tr><th>ID</th><th>Product</th><th>Type</th><th>Quantity</th><th>Reference</th><th>Occurred</th><th>Note</th></tr></thead>
      <tbody>
        {items.map((movement) => (
          <tr key={movement.id}>
            <td>#{movement.id}</td>
            <td>{movement.product.name} <span className="faded">(#{movement.product.id})</span></td>
            <td><span className={`chip ${movement.type === "SALE" ? "alert" : "safe"}`}>{movement.type}</span></td>
            <td>{movement.quantity}</td>
            <td>{movement.referenceId ? `#${movement.referenceId}` : "—"}</td>
            <td>{formatDateTime(movement.occurredAt)}</td>
            <td>{movement.note ?? "—"}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
