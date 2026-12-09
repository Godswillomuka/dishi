import { ArrowRight, ClipboardList } from "lucide-react";
import { Link, Navigate } from "react-router-dom";
import { useShopping } from "../context/ShoppingContext";

export default function OrdersPage() {
  const { lastOrder } = useShopping();

  if (lastOrder) {
    return <Navigate to={`/orders/${lastOrder.id}`} replace state={lastOrder} />;
  }

  return (
    <main className="app-page orders-page">
      <div className="empty-state orders-empty">
        <span className="orders-empty-icon"><ClipboardList size={27} /></span>
        <p className="eyebrow">YOUR ORDERS</p>
        <h1>No orders to track yet</h1>
        <p>Once you place an order, its live demo status will be available here.</p>
        <Link className="button button-primary" to="/restaurants">
          Find a restaurant <ArrowRight size={16} />
        </Link>
        <small>Order history and live updates require a connected account and backend.</small>
      </div>
    </main>
  );
}
