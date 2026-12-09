import { ShoppingCart } from "lucide-react";
import { useLocation } from "react-router-dom";
import { useShopping } from "../context/useShopping";
import { getDeliveryFee } from "../utils/deliveryFee";
import { formatCurrency } from "../utils/formatCurrency";

export default function FloatingCartButton() {
  const { isCartOpen, itemCount, items, openCart } = useShopping();
  const { pathname } = useLocation();

  if (itemCount === 0 || isCartOpen || pathname === "/checkout") return null;

  const subtotal = items.reduce((total, item) =>
    total + (item.meal.price + item.extras.reduce((extraTotal, extra) =>
      extraTotal + extra.price, 0,
    )) * item.quantity, 0);
  const total = subtotal + getDeliveryFee(subtotal);

  return (
    <button
      aria-label={`View cart, ${itemCount} items, total ${formatCurrency(total)}`}
      className="floating-cart-button"
      onClick={openCart}
      type="button"
    >
      <ShoppingCart aria-hidden="true" size={19} />
      <span>View cart · {itemCount} {itemCount === 1 ? "item" : "items"}</span>
      <strong>{formatCurrency(total)}</strong>
    </button>
  );
}
