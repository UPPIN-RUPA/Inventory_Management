import { FormEvent } from "react";
import { InventoryOption, ProductOption } from "../types";

type CommandDeckProps = {
  loading: boolean;
  productOptions: ProductOption[];
  inventoryOptions: InventoryOption[];
  createProductForm: { name: string; category: string; price: string };
  createInventoryForm: { productId: string; initialStock: string };
  createSaleForm: { productId: string; quantitySold: string; priceAtSale: string; saleDate: string };
  restockForm: { productId: string; quantity: string; reason: string };
  updateProductForm: { productId: string; name: string; category: string; price: string };
  deleteProductForm: { productId: string };
  deleteInventoryForm: { inventoryId: string };
  onCreateProductChange: (value: { name: string; category: string; price: string }) => void;
  onCreateInventoryChange: (value: { productId: string; initialStock: string }) => void;
  onCreateSaleChange: (value: { productId: string; quantitySold: string; priceAtSale: string; saleDate: string }) => void;
  onRestockChange: (value: { productId: string; quantity: string; reason: string }) => void;
  onUpdateProductChange: (value: { productId: string; name: string; category: string; price: string }) => void;
  onDeleteProductChange: (value: { productId: string }) => void;
  onDeleteInventoryChange: (value: { inventoryId: string }) => void;
  onSubmitCreateProduct: (event: FormEvent) => void;
  onSubmitCreateInventory: (event: FormEvent) => void;
  onSubmitCreateSale: (event: FormEvent) => void;
  onSubmitRestock: (event: FormEvent) => void;
  onSubmitUpdateProduct: (event: FormEvent) => void;
  onSubmitDeleteProduct: (event: FormEvent) => void;
  onSubmitDeleteInventory: (event: FormEvent) => void;
  onSelectSaleProduct: (productId: string) => void;
  onSelectRestockProduct: (productId: string) => void;
  onSelectUpdateProduct: (productId: string) => void;
};

export function CommandDeck(props: CommandDeckProps) {
  const {
    loading,
    productOptions,
    inventoryOptions,
    createProductForm,
    createInventoryForm,
    createSaleForm,
    restockForm,
    updateProductForm,
    deleteProductForm,
    deleteInventoryForm,
    onCreateProductChange,
    onCreateInventoryChange,
    onCreateSaleChange,
    onRestockChange,
    onUpdateProductChange,
    onDeleteProductChange,
    onDeleteInventoryChange,
    onSubmitCreateProduct,
    onSubmitCreateInventory,
    onSubmitCreateSale,
    onSubmitRestock,
    onSubmitUpdateProduct,
    onSubmitDeleteProduct,
    onSubmitDeleteInventory,
    onSelectSaleProduct,
    onSelectRestockProduct,
    onSelectUpdateProduct,
  } = props;

  return (
    <section id="workspace" className="panel workspace-card">
      <div className="dataset-header">
        <div>
          <h2 className="section-title">Command Deck</h2>
          <p className="section-copy">Create products, seed inventory, record sales, restock, and delete from one workflow.</p>
        </div>
        {loading ? <span className="chip">Saving or refreshing…</span> : null}
      </div>
      <div className="workspace-layout">
        <div className="stack">
          <form className="form-card stack" onSubmit={onSubmitCreateProduct}>
            <h3>Create Product</h3>
            <div className="form-grid">
              <label>Name<input value={createProductForm.name} onChange={(e) => onCreateProductChange({ ...createProductForm, name: e.target.value })} required /></label>
              <label>Category<input value={createProductForm.category} onChange={(e) => onCreateProductChange({ ...createProductForm, category: e.target.value })} required /></label>
              <label>Price<input type="number" min="0.01" step="0.01" value={createProductForm.price} onChange={(e) => onCreateProductChange({ ...createProductForm, price: e.target.value })} required /></label>
            </div>
            <button className="primary" type="submit" disabled={loading}>Create product</button>
          </form>

          <form className="form-card stack" onSubmit={onSubmitCreateInventory}>
            <h3>Create Inventory</h3>
            <div className="form-grid">
              <label>Product<select value={createInventoryForm.productId} onChange={(e) => onCreateInventoryChange({ ...createInventoryForm, productId: e.target.value })} required>{renderProductOptions(productOptions)}</select></label>
              <label>Initial stock<input type="number" min="0" step="1" value={createInventoryForm.initialStock} onChange={(e) => onCreateInventoryChange({ ...createInventoryForm, initialStock: e.target.value })} required /></label>
            </div>
            <button className="primary" type="submit" disabled={loading}>Create inventory record</button>
          </form>

          <form id="delete-inventory-form" className="form-card stack" onSubmit={onSubmitDeleteInventory}>
            <h3>Delete Inventory</h3>
            <div className="form-grid single">
              <label>Inventory record<select value={deleteInventoryForm.inventoryId} onChange={(e) => onDeleteInventoryChange({ inventoryId: e.target.value })} required>{renderInventoryOptions(inventoryOptions)}</select></label>
            </div>
            <button className="ghost" type="submit" disabled={loading}>Delete inventory</button>
          </form>
        </div>

        <div className="stack">
          <form className="form-card stack" onSubmit={onSubmitCreateSale}>
            <h3>Record Sale</h3>
            <div className="form-grid">
              <label>Product<select value={createSaleForm.productId} onChange={(e) => onSelectSaleProduct(e.target.value)} required>{renderProductOptions(productOptions)}</select></label>
              <label>Quantity sold<input type="number" min="1" step="1" value={createSaleForm.quantitySold} onChange={(e) => onCreateSaleChange({ ...createSaleForm, quantitySold: e.target.value })} required /></label>
              <label>Price at sale<input type="number" min="0.01" step="0.01" value={createSaleForm.priceAtSale} onChange={(e) => onCreateSaleChange({ ...createSaleForm, priceAtSale: e.target.value })} required /></label>
              <label>Sale date<input type="date" value={createSaleForm.saleDate} onChange={(e) => onCreateSaleChange({ ...createSaleForm, saleDate: e.target.value })} required /></label>
            </div>
            <button className="primary" type="submit" disabled={loading}>Create sale</button>
          </form>

          <form id="restock-form" className="form-card stack" onSubmit={onSubmitRestock}>
            <h3>Restock Inventory</h3>
            <div className="form-grid">
              <label>Product<select value={restockForm.productId} onChange={(e) => onSelectRestockProduct(e.target.value)} required>{renderProductOptions(productOptions)}</select></label>
              <label>Quantity<input type="number" min="1" step="1" value={restockForm.quantity} onChange={(e) => onRestockChange({ ...restockForm, quantity: e.target.value })} required /></label>
            </div>
            <div className="form-grid single">
              <label>Reason<textarea value={restockForm.reason} onChange={(e) => onRestockChange({ ...restockForm, reason: e.target.value })} required></textarea></label>
            </div>
            <button className="primary" type="submit" disabled={loading}>Restock</button>
          </form>

          <form id="update-product-form" className="form-card stack" onSubmit={onSubmitUpdateProduct}>
            <h3>Update Product</h3>
            <div className="form-grid">
              <label>Product<select value={updateProductForm.productId} onChange={(e) => onSelectUpdateProduct(e.target.value)} required>{renderProductOptions(productOptions)}</select></label>
              <label>Name<input value={updateProductForm.name} onChange={(e) => onUpdateProductChange({ ...updateProductForm, name: e.target.value })} required /></label>
              <label>Category<input value={updateProductForm.category} onChange={(e) => onUpdateProductChange({ ...updateProductForm, category: e.target.value })} required /></label>
              <label>Price<input type="number" min="0.01" step="0.01" value={updateProductForm.price} onChange={(e) => onUpdateProductChange({ ...updateProductForm, price: e.target.value })} required /></label>
            </div>
            <button className="primary" type="submit" disabled={loading}>Update product</button>
          </form>

          <form id="delete-product-form" className="form-card stack" onSubmit={onSubmitDeleteProduct}>
            <h3>Delete Product</h3>
            <div className="form-grid single">
              <label>Product<select value={deleteProductForm.productId} onChange={(e) => onDeleteProductChange({ productId: e.target.value })} required>{renderProductOptions(productOptions)}</select></label>
            </div>
            <button className="ghost" type="submit" disabled={loading}>Delete product</button>
          </form>
        </div>
      </div>
    </section>
  );
}

function renderProductOptions(options: ProductOption[]) {
  return (
    <>
      <option value="">Select a product</option>
      {options.map((product) => (
        <option key={product.id} value={product.id}>
          {product.name} (#{product.id})
        </option>
      ))}
    </>
  );
}

function renderInventoryOptions(options: InventoryOption[]) {
  return (
    <>
      <option value="">Select an inventory record</option>
      {options.map((inventory) => (
        <option key={inventory.id} value={inventory.id}>
          #{inventory.id} · {inventory.productName} (#{inventory.productId})
        </option>
      ))}
    </>
  );
}
