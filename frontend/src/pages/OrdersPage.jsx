import { ArrowRight, ClipboardList, Clock, ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";
import { useShopping } from "../context/ShoppingContext";
import { formatCurrency } from "../utils/formatCurrency";

export default function OrdersPage() {
  const { account } = useShopping();

  return (
    <main className="app-page orders-page">
      <section className="page-heading">
        <p className="eyebrow">YOUR ORDERS</p>
        <h1>Order history</h1>
        <p>Review your recent orders and check their demo tracking status.</p>
      </section>

      {account.orders.length > 0 ? (
        <div className="account-order-list orders-history-list">
          {account.orders.map((order) => (
            <article className="account-order-row" key={order.id}>
              <span className="account-order-icon"><ShoppingBag size={18} /></span>
              <div className="account-order-info">
                <strong>{order.id}</strong>
                <span>{order.items.map((item) => `${item.quantity} × ${item.meal.name}`).join(", ")}</span>
                <small><Clock size={12} /> {new Date(order.placedAt).toLocaleDateString()}</small>
              </div>
              <div className="account-order-total">
                <strong>{formatCurrency(order.subtotal + order.deliveryFee)}</strong>
                <Link to={`/orders/${order.id}`}>Track order</Link>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-state orders-empty">
          <span className="orders-empty-icon"><ClipboardList size={27} /></span>
          <h2>No orders yet</h2>
          <p>Once you place an order, its tracking status and order summary will appear here.</p>
          <Link className="button button-primary" to="/restaurants">
            Find a restaurant <ArrowRight size={16} />
          </Link>
        </div>
      )}
    </main>
  );
}
