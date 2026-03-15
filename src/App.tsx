import { FormEvent, useEffect, useState } from "react";
import { CommandDeck } from "./components/CommandDeck";
import { ConfigPanel } from "./components/ConfigPanel";
import { DatasetPanels } from "./components/DatasetPanels";
import { HeroSection } from "./components/HeroSection";
import { MetricsPanel } from "./components/MetricsPanel";
import { ToastLayer } from "./components/ToastLayer";
import { DEFAULT_CONFIG, emptyPage, extractErrorMessage, loadConfig, persistConfig, safeJsonParse, todayDate } from "./lib";
import {
  Config,
  ErrorState,
  HealthState,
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
  Toast,
} from "./types";

const initialLoading: LoadingState = {
  refreshAll: false,
  products: false,
  inventories: false,
  sales: false,
  stockMovements: false,
  action: false,
};

const initialErrors: ErrorState = {
  global: "",
  products: "",
  inventories: "",
  sales: "",
  stockMovements: "",
};

export function App() {
  const [configDraft, setConfigDraft] = useState<Config>(() => loadConfig());
  const [config, setConfig] = useState<Config>(() => loadConfig());
  const [health, setHealth] = useState<HealthState>({ status: "checking", message: "Checking backend health..." });
  const [products, setProducts] = useState<PaginatedResponse<Product> & { filters: ProductFilters }>(
    emptyPage<Product, ProductFilters>({ name: "", category: "" }),
  );
  const [inventories, setInventories] = useState<PaginatedResponse<Inventory> & { filters: InventoryFilters }>(
    emptyPage<Inventory, InventoryFilters>({ productId: "", mode: "all", threshold: 10 }),
  );
  const [sales, setSales] = useState<PaginatedResponse<Sale> & { filters: SalesFilters }>(
    emptyPage<Sale, SalesFilters>({ productId: "", saleDateFrom: "", saleDateTo: "" }),
  );
  const [stockMovements, setStockMovements] = useState<PaginatedResponse<StockMovement> & { filters: MovementFilters }>(
    emptyPage<StockMovement, MovementFilters>({ productId: "", type: "", dateFrom: "", dateTo: "" }),
  );
  const [loading, setLoading] = useState<LoadingState>(initialLoading);
  const [errors, setErrors] = useState<ErrorState>(initialErrors);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [createProductForm, setCreateProductForm] = useState({ name: "", category: "", price: "" });
  const [createInventoryForm, setCreateInventoryForm] = useState({ productId: "", initialStock: "" });
  const [createSaleForm, setCreateSaleForm] = useState({ productId: "", quantitySold: "", priceAtSale: "", saleDate: todayDate() });
  const [restockForm, setRestockForm] = useState({ productId: "", quantity: "", reason: "" });
  const [updateProductForm, setUpdateProductForm] = useState({ productId: "", name: "", category: "", price: "" });
  const [deleteProductForm, setDeleteProductForm] = useState({ productId: "" });
  const [deleteInventoryForm, setDeleteInventoryForm] = useState({ inventoryId: "" });

  useEffect(() => {
    void refreshAll(true);
  }, [config]);

  const productOptions = products.items.map((product) => ({ id: product.id, name: product.name }));
  const inventoryOptions = inventories.items.map((inventory) => ({
    id: inventory.id,
    productId: inventory.product.id,
    productName: inventory.product.name,
  }));

  const metrics = {
    productCount: products.totalItems,
    inventoryCount: inventories.totalItems,
    totalUnitsLeft: inventories.items.reduce((sum, item) => sum + item.itemsLeft, 0),
    lowStockCount: inventories.items.filter((item) => item.itemsLeft <= 10).length,
    visibleRevenue: sales.items.reduce((sum, sale) => sum + sale.quantitySold * sale.priceAtSale, 0),
  };

  async function apiRequest<T>(path: string, options?: { method?: string; auth?: boolean; body?: unknown }): Promise<T> {
    const headers: Record<string, string> = { Accept: "application/json" };
    if (options?.body !== undefined) {
      headers["Content-Type"] = "application/json";
    }
    if (options?.auth) {
      headers.Authorization = `Basic ${btoa(`${config.username}:${config.password}`)}`;
    }

    const response = await fetch(`${config.baseUrl.replace(/\/$/, "")}${path}`, {
      method: options?.method ?? "GET",
      headers,
      body: options?.body !== undefined ? JSON.stringify(options.body) : undefined,
    });

    const text = await response.text();
    const data = text ? safeJsonParse(text) : null;
    if (!response.ok) {
      throw new Error(extractErrorMessage(data) ?? `Request failed with status ${response.status}`);
    }
    return data as T;
  }

  function pushToast(title: string, message: string, variant?: "error") {
    const id = Date.now() + Math.random();
    setToasts((prev) => [{ id, title, message, variant }, ...prev].slice(0, 4));
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 3600);
  }

  async function runWithActionFeedback(action: () => Promise<void>) {
    setLoading((prev) => ({ ...prev, action: true }));
    try {
      await action();
    } catch (error) {
      pushToast("Action failed", (error as Error).message, "error");
    } finally {
      setLoading((prev) => ({ ...prev, action: false }));
    }
  }

  async function refreshAll(resetPage = false) {
    setLoading((prev) => ({ ...prev, refreshAll: true }));
    setErrors((prev) => ({ ...prev, global: "" }));
    setHealth({ status: "checking", message: "Checking backend health..." });

    await Promise.all([
      refreshHealth(),
      refreshProducts(resetPage ? 0 : products.page),
      refreshInventories(resetPage ? 0 : inventories.page),
      refreshSales(resetPage ? 0 : sales.page),
      refreshStockMovements(resetPage ? 0 : stockMovements.page),
    ]).catch((error: Error) => {
      setErrors((prev) => ({ ...prev, global: error.message }));
      pushToast("Refresh failed", error.message, "error");
    });

    setLoading((prev) => ({ ...prev, refreshAll: false }));
  }

  async function refreshHealth() {
    try {
      await apiRequest<{ status: string }>("/api/health");
      setHealth({ status: "ok", message: "Backend responded successfully." });
    } catch (error) {
      setHealth({ status: "error", message: (error as Error).message });
      throw error;
    }
  }

  async function refreshProducts(page = 0) {
    setLoading((prev) => ({ ...prev, products: true }));
    setErrors((prev) => ({ ...prev, products: "" }));
    try {
      const params = new URLSearchParams({ page: String(page), size: "20" });
      if (products.filters.name) params.set("name", products.filters.name);
      if (products.filters.category) params.set("category", products.filters.category);
      const data = await apiRequest<PaginatedResponse<Product>>(`/api/products?${params.toString()}`);
      setProducts((prev) => ({ ...data, filters: prev.filters }));
    } catch (error) {
      setErrors((prev) => ({ ...prev, products: (error as Error).message }));
      throw error;
    } finally {
      setLoading((prev) => ({ ...prev, products: false }));
    }
  }

  async function refreshInventories(page = 0) {
    setLoading((prev) => ({ ...prev, inventories: true }));
    setErrors((prev) => ({ ...prev, inventories: "" }));
    try {
      const params = new URLSearchParams({ page: String(page), size: "20" });
      let path = "/api/inventories";
      if (inventories.filters.mode === "low-stock") {
        path = "/api/inventories/low-stock";
        params.set("threshold", String(inventories.filters.threshold || 10));
      } else if (inventories.filters.mode === "out-of-stock") {
        path = "/api/inventories/out-of-stock";
      }
      if (inventories.filters.productId && inventories.filters.mode === "all") {
        params.set("productId", inventories.filters.productId);
      }
      const data = await apiRequest<PaginatedResponse<Inventory>>(`${path}?${params.toString()}`);
      setInventories((prev) => ({ ...data, filters: prev.filters }));
    } catch (error) {
      setErrors((prev) => ({ ...prev, inventories: (error as Error).message }));
      throw error;
    } finally {
      setLoading((prev) => ({ ...prev, inventories: false }));
    }
  }

  async function refreshSales(page = 0) {
    setLoading((prev) => ({ ...prev, sales: true }));
    setErrors((prev) => ({ ...prev, sales: "" }));
    try {
      const params = new URLSearchParams({ page: String(page), size: "20" });
      if (sales.filters.productId) params.set("productId", sales.filters.productId);
      if (sales.filters.saleDateFrom) params.set("saleDateFrom", sales.filters.saleDateFrom);
      if (sales.filters.saleDateTo) params.set("saleDateTo", sales.filters.saleDateTo);
      const data = await apiRequest<PaginatedResponse<Sale>>(`/api/sales?${params.toString()}`);
      setSales((prev) => ({ ...data, filters: prev.filters }));
    } catch (error) {
      setErrors((prev) => ({ ...prev, sales: (error as Error).message }));
      throw error;
    } finally {
      setLoading((prev) => ({ ...prev, sales: false }));
    }
  }

  async function refreshStockMovements(page = 0) {
    setLoading((prev) => ({ ...prev, stockMovements: true }));
    setErrors((prev) => ({ ...prev, stockMovements: "" }));
    try {
      const params = new URLSearchParams({ page: String(page), size: "20" });
      if (stockMovements.filters.productId) params.set("productId", stockMovements.filters.productId);
      if (stockMovements.filters.type) params.set("type", stockMovements.filters.type);
      if (stockMovements.filters.dateFrom) params.set("dateFrom", new Date(stockMovements.filters.dateFrom).toISOString());
      if (stockMovements.filters.dateTo) params.set("dateTo", new Date(stockMovements.filters.dateTo).toISOString());
      const data = await apiRequest<PaginatedResponse<StockMovement>>(`/api/stock-movements?${params.toString()}`);
      setStockMovements((prev) => ({ ...data, filters: prev.filters }));
    } catch (error) {
      setErrors((prev) => ({ ...prev, stockMovements: (error as Error).message }));
      throw error;
    } finally {
      setLoading((prev) => ({ ...prev, stockMovements: false }));
    }
  }

  function saveConfig() {
    persistConfig(configDraft);
    setConfig(configDraft);
    pushToast("Connection updated", "Frontend settings were updated. Refreshing all datasets.");
  }

  function resetConfig() {
    persistConfig(DEFAULT_CONFIG);
    setConfigDraft(DEFAULT_CONFIG);
    setConfig(DEFAULT_CONFIG);
    pushToast("Defaults restored", "Connection settings were reset to the local backend defaults.");
  }

  function requireCredentials() {
    if (!config.username || !config.password) {
      throw new Error("Username and password are required for write actions.");
    }
  }

  async function submitCreateProduct(event: FormEvent) {
    event.preventDefault();
    await runWithActionFeedback(async () => {
      requireCredentials();
      await apiRequest("/api/products", {
        method: "POST",
        auth: true,
        body: { name: createProductForm.name, category: createProductForm.category, price: Number(createProductForm.price) },
      });
      setCreateProductForm({ name: "", category: "", price: "" });
      pushToast("Product created", "The catalog was updated successfully.");
      await refreshAll();
    });
  }

  async function submitCreateInventory(event: FormEvent) {
    event.preventDefault();
    await runWithActionFeedback(async () => {
      requireCredentials();
      await apiRequest("/api/inventories", {
        method: "POST",
        auth: true,
        body: { productId: Number(createInventoryForm.productId), initialStock: Number(createInventoryForm.initialStock) },
      });
      setCreateInventoryForm({ productId: "", initialStock: "" });
      pushToast("Inventory created", "The inventory record is now available.");
      await refreshAll();
    });
  }

  async function submitCreateSale(event: FormEvent) {
    event.preventDefault();
    await runWithActionFeedback(async () => {
      requireCredentials();
      await apiRequest("/api/sales", {
        method: "POST",
        auth: true,
        body: {
          productId: Number(createSaleForm.productId),
          quantitySold: Number(createSaleForm.quantitySold),
          priceAtSale: Number(createSaleForm.priceAtSale),
          saleDate: createSaleForm.saleDate,
        },
      });
      setCreateSaleForm({ productId: "", quantitySold: "", priceAtSale: "", saleDate: todayDate() });
      pushToast("Sale recorded", "Inventory and movement history were updated.");
      await refreshAll();
    });
  }

  async function submitRestock(event: FormEvent) {
    event.preventDefault();
    await runWithActionFeedback(async () => {
      requireCredentials();
      await apiRequest(`/api/inventories/${Number(restockForm.productId)}/restock`, {
        method: "POST",
        auth: true,
        body: { quantity: Number(restockForm.quantity), reason: restockForm.reason },
      });
      setRestockForm({ productId: "", quantity: "", reason: "" });
      pushToast("Inventory restocked", "The stock level and movement history were updated.");
      await refreshAll();
    });
  }

  async function submitUpdateProduct(event: FormEvent) {
    event.preventDefault();
    await runWithActionFeedback(async () => {
      requireCredentials();
      await apiRequest(`/api/products/${Number(updateProductForm.productId)}`, {
        method: "PUT",
        auth: true,
        body: {
          name: updateProductForm.name,
          category: updateProductForm.category,
          price: Number(updateProductForm.price),
        },
      });
      setUpdateProductForm({ productId: "", name: "", category: "", price: "" });
      pushToast("Product updated", "The product was updated successfully.");
      await refreshAll();
    });
  }

  async function submitDeleteProduct(event: FormEvent) {
    event.preventDefault();
    await runWithActionFeedback(async () => {
      requireCredentials();
      await apiRequest(`/api/products/${Number(deleteProductForm.productId)}`, { method: "DELETE", auth: true });
      setDeleteProductForm({ productId: "" });
      pushToast("Product deleted", "The product was deleted.");
      await refreshAll();
    });
  }

  async function submitDeleteInventory(event: FormEvent) {
    event.preventDefault();
    await runWithActionFeedback(async () => {
      requireCredentials();
      await apiRequest(`/api/inventories/${Number(deleteInventoryForm.inventoryId)}`, { method: "DELETE", auth: true });
      setDeleteInventoryForm({ inventoryId: "" });
      pushToast("Inventory deleted", "The inventory record was deleted.");
      await refreshAll();
    });
  }

  function preloadUpdateProduct(productId: number) {
    const product = products.items.find((item) => item.id === productId);
    if (!product) return;
    setUpdateProductForm({
      productId: String(product.id),
      name: product.name,
      category: product.category,
      price: String(product.price),
    });
    document.getElementById("update-product-form")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function preloadDeleteProduct(productId: number) {
    setDeleteProductForm({ productId: String(productId) });
    document.getElementById("delete-product-form")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function preloadRestock(productId: number) {
    const inventory = inventories.items.find((item) => item.product.id === productId);
    setRestockForm({
      productId: String(productId),
      quantity: "",
      reason: inventory ? `Replenishing ${inventory.product.name} (current stock: ${inventory.itemsLeft})` : "",
    });
    document.getElementById("restock-form")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function preloadDeleteInventory(inventoryId: number) {
    setDeleteInventoryForm({ inventoryId: String(inventoryId) });
    document.getElementById("delete-inventory-form")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function onCreateSaleProductChange(productId: string) {
    const product = products.items.find((item) => item.id === Number(productId));
    setCreateSaleForm((prev) => ({
      ...prev,
      productId,
      priceAtSale: prev.priceAtSale || (product ? String(product.price) : ""),
    }));
  }

  function onSelectRestockProduct(productId: string) {
    const inventory = inventories.items.find((item) => item.product.id === Number(productId));
    setRestockForm({
      productId,
      quantity: restockForm.quantity,
      reason: restockForm.reason || (inventory ? `Replenishing ${inventory.product.name} (current stock: ${inventory.itemsLeft})` : ""),
    });
  }

  if (errors.global && !loading.refreshAll) {
    // Global error stays visible even when per-panel data partially renders.
  }

  return (
    <>
      <main className="shell">
        <HeroSection baseUrl={config.baseUrl} health={health} metrics={metrics} />
        <ConfigPanel
          configDraft={configDraft}
          loading={loading.refreshAll}
          onChange={setConfigDraft}
          onSave={saveConfig}
          onReset={resetConfig}
          onRefresh={() => void refreshAll(true)}
        />
        {errors.global ? <div className="panel inline-banner">{errors.global}</div> : null}
        <MetricsPanel metrics={metrics} />
        <CommandDeck
          loading={loading.action || loading.refreshAll}
          productOptions={productOptions}
          inventoryOptions={inventoryOptions}
          createProductForm={createProductForm}
          createInventoryForm={createInventoryForm}
          createSaleForm={createSaleForm}
          restockForm={restockForm}
          updateProductForm={updateProductForm}
          deleteProductForm={deleteProductForm}
          deleteInventoryForm={deleteInventoryForm}
          onCreateProductChange={setCreateProductForm}
          onCreateInventoryChange={setCreateInventoryForm}
          onCreateSaleChange={setCreateSaleForm}
          onRestockChange={setRestockForm}
          onUpdateProductChange={setUpdateProductForm}
          onDeleteProductChange={setDeleteProductForm}
          onDeleteInventoryChange={setDeleteInventoryForm}
          onSubmitCreateProduct={submitCreateProduct}
          onSubmitCreateInventory={submitCreateInventory}
          onSubmitCreateSale={submitCreateSale}
          onSubmitRestock={submitRestock}
          onSubmitUpdateProduct={submitUpdateProduct}
          onSubmitDeleteProduct={submitDeleteProduct}
          onSubmitDeleteInventory={submitDeleteInventory}
          onSelectSaleProduct={onCreateSaleProductChange}
          onSelectRestockProduct={onSelectRestockProduct}
          onSelectUpdateProduct={(productId) => preloadUpdateProduct(Number(productId))}
        />
        <DatasetPanels
          loading={loading}
          errors={errors}
          metricsLowStockCount={metrics.lowStockCount}
          products={products}
          inventories={inventories}
          sales={sales}
          stockMovements={stockMovements}
          visibleRevenue={metrics.visibleRevenue}
          onProductsChange={(filters) => setProducts((prev) => ({ ...prev, filters }))}
          onInventoriesChange={(filters) => setInventories((prev) => ({ ...prev, filters }))}
          onSalesChange={(filters) => setSales((prev) => ({ ...prev, filters }))}
          onStockMovementsChange={(filters) => setStockMovements((prev) => ({ ...prev, filters }))}
          onProductsApply={() => void refreshProducts(0)}
          onInventoriesApply={() => void refreshInventories(0)}
          onSalesApply={() => void refreshSales(0)}
          onStockMovementsApply={() => void refreshStockMovements(0)}
          onProductsPage={(page) => void refreshProducts(page)}
          onInventoriesPage={(page) => void refreshInventories(page)}
          onSalesPage={(page) => void refreshSales(page)}
          onStockMovementsPage={(page) => void refreshStockMovements(page)}
          onEditProduct={preloadUpdateProduct}
          onDeleteProduct={preloadDeleteProduct}
          onRestockProduct={preloadRestock}
          onDeleteInventory={preloadDeleteInventory}
        />
      </main>
      <ToastLayer toasts={toasts} />
    </>
  );
}
