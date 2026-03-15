import { Toast } from "../types";

type ToastLayerProps = {
  toasts: Toast[];
};

export function ToastLayer({ toasts }: ToastLayerProps) {
  return (
    <div className="toast-layer">
      {toasts.map((toast) => (
        <article key={toast.id} className={`toast ${toast.variant ?? ""}`}>
          <strong>{toast.title}</strong>
          <div>{toast.message}</div>
        </article>
      ))}
    </div>
  );
}
