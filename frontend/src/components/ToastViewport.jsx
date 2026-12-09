import { Check } from "lucide-react";
import { useShopping } from "../context/ShoppingContext";

export default function ToastViewport() {
  const { toastMessage } = useShopping();
  if (!toastMessage) return null;

  return (
    <div className="toast-viewport" aria-live="polite" aria-atomic="true">
      <div className="app-toast">
        <span className="toast-check"><Check size={15} /></span>
        <span>{toastMessage}</span>
      </div>
    </div>
  );
}
