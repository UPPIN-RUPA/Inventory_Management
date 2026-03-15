export type Config = {
  baseUrl: string;
  username: string;
  password: string;
};

export type HealthState = {
  status: "checking" | "ok" | "error";
  message: string;
};

export type PaginatedResponse<T> = {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
};

export type Product = {
  id: number;
  name: string;
  category: string;
  price: number;
  createdAt: string;
  updatedAt: string;
};

export type ProductSummary = {
  id: number;
  name: string;
};

export type Inventory = {
  id: number;
  product: ProductSummary;
  itemsSold: number;
  itemsLeft: number;
  createdAt: string;
  updatedAt: string;
};

export type Sale = {
  id: number;
  product: ProductSummary;
  quantitySold: number;
  priceAtSale: number;
  saleDate: string;
  createdAt: string;
};

export type StockMovement = {
  id: number;
  product: ProductSummary;
  type: "SALE" | "RESTOCK";
  quantity: number;
  occurredAt: string;
  createdAt: string;
  note: string | null;
  referenceId: number | null;
};

export type Toast = {
  id: number;
  title: string;
  message: string;
  variant?: "error";
};

export type ProductFilters = {
  name: string;
  category: string;
};

export type InventoryFilters = {
  productId: string;
  mode: "all" | "low-stock" | "out-of-stock";
  threshold: number;
};

export type SalesFilters = {
  productId: string;
  saleDateFrom: string;
  saleDateTo: string;
};

export type MovementFilters = {
  productId: string;
  type: "" | "SALE" | "RESTOCK";
  dateFrom: string;
  dateTo: string;
};

export type Metrics = {
  productCount: number;
  inventoryCount: number;
  totalUnitsLeft: number;
  lowStockCount: number;
  visibleRevenue: number;
};

export type ProductOption = {
  id: number;
  name: string;
};

export type InventoryOption = {
  id: number;
  productId: number;
  productName: string;
};

export type LoadingState = {
  refreshAll: boolean;
  products: boolean;
  inventories: boolean;
  sales: boolean;
  stockMovements: boolean;
  action: boolean;
};

export type ErrorState = {
  global: string;
  products: string;
  inventories: string;
  sales: string;
  stockMovements: string;
};
