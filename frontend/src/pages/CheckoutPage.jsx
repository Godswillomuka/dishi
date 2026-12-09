import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Check, MapPin, Wallet } from "lucide-react";
import { useShopping } from "../context/useShopping";
import { getDeliveryFee } from "../utils/deliveryFee";
import { formatCurrency } from "../utils/formatCurrency";

function itemPrice(item) {
  return item.meal.price + item.extras.reduce((total, extra) => total + extra.price, 0);
}

function createOrderId() {
  return `DSH-${Date.now().toString().slice(-6)}`;
}

export default function CheckoutPage() {
  const navigate = useNavigate();
  const {
    account,
    clearCart,
    debitWallet,
    isAuthenticated,
    items,
    notify,
    recordOrder,
    walletBalance,
  } = useShopping();
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [instructions, setInstructions] = useState("");

  const subtotal = items.reduce((total, item) => total + itemPrice(item) * item.quantity, 0);
  const deliveryFee = getDeliveryFee(subtotal);
  const total = subtotal + deliveryFee;
  const canPayWithWallet = walletBalance >= total;

  function submitOrder(event) {
    event.preventDefault();
    if (items.length === 0) {
      notify("Add a meal to your bag before checking out");
      return;
    }

    if (!isAuthenticated || !account) {
      notify("Log in to your account before placing an order");
      navigate("/login", { state: { from: { pathname: "/checkout" } } });
      return;
    }

    if (!canPayWithWallet) {
      notify("Your wallet balance is too low. Add demo funds in My Account to place this order.");
      return;
    }

    const orderId = createOrderId();
    if (!debitWallet(total, `Order ${orderId}`)) {
      notify("Your wallet balance is too low. Add demo funds in My Account to place this order.");
      return;
    }

    const order = {
      id: orderId,
      items,
      subtotal,
      deliveryFee,
      address,
      phone,
      instructions,
      payment: "wallet",
      placedAt: new Date().toISOString(),
    };
    const trackedOrder = recordOrder(order);
    if (!trackedOrder) {
      notify("Your account is no longer available. Log in again to place this order.");
      navigate("/login", { state: { from: { pathname: "/checkout" } } });
      return;
    }

    clearCart();
    navigate(`/orders/${orderId}`, { state: { order: trackedOrder } });
  }

  if (items.length === 0) {
    return (
      <main className="app-page">
        <div className="empty-state checkout-empty">
          <span className="checkout-empty-icon"><Wallet size={28} /></span>
          <h1>Your bag is empty</h1>
          <p>Pick something delicious before heading to checkout.</p>
          <Link className="button button-primary" to="/menu">Explore the menu</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="app-page checkout-page">
      <section className="page-heading checkout-heading">
        <p className="eyebrow">One last step</p>
        <h1>Checkout</h1>
        <p>Your next great meal is almost at your door.</p>
      </section>

      <form className="checkout-layout" onSubmit={submitOrder}>
        <div className="checkout-form-column">
          <section className="checkout-panel">
            <div className="panel-heading">
              <span className="panel-icon"><MapPin size={18} /></span>
              <div><h2>Delivery details</h2><p>Where should we bring your order?</p></div>
            </div>
            <label className="form-field">
              Delivery address
              <input
                autoComplete="street-address"
                onChange={(event) => setAddress(event.target.value)}
                placeholder="Street, building and apartment"
                required
                value={address}
              />
            </label>
            <label className="form-field">
              Phone number
              <input
                autoComplete="tel"
                onChange={(event) => setPhone(event.target.value)}
                placeholder="+254 7XX XXX XXX"
                required
                type="tel"
                value={phone}
              />
            </label>
            <label className="form-field">
              Delivery instructions <span className="optional-label">Optional</span>
              <textarea
                onChange={(event) => setInstructions(event.target.value)}
                placeholder="Gate code, landmark, or how to find you"
                value={instructions}
              />
            </label>
          </section>

          <section className="checkout-panel">
            <div className="panel-heading">
              <span className="panel-icon"><Wallet size={18} /></span>
              <div><h2>Payment method</h2><p>Pay securely with your Dishi Wallet.</p></div>
            </div>
            <div className="payment-option selected wallet-only">
              <span className="payment-radio" aria-hidden="true" />
              <span>
                <strong>Dishi Wallet</strong>
                <small>
                  {canPayWithWallet
                    ? `Available balance: ${formatCurrency(walletBalance)}`
                    : `Balance ${formatCurrency(walletBalance)} is below this order total.`}
                </small>
              </span>
              <Check size={17} className="payment-check" />
            </div>
            <p className="payment-demo-note">Demo wallet funds only. No real payment is processed.</p>
            {!canPayWithWallet && (
              <Link className="button button-outline wallet-topup-link" to="/account">
                Add demo funds
              </Link>
            )}
          </section>
        </div>

        <aside className="order-summary checkout-panel">
          <div className="panel-heading">
            <span className="panel-icon"><Wallet size={18} /></span>
            <div><h2>Your order</h2><p>{items.reduce((count, item) => count + item.quantity, 0)} items</p></div>
          </div>
          <div className="checkout-order-items">
            {items.map((item) => (
              <div className="checkout-order-line" key={item.key}>
                <img src={item.meal.image} alt="" />
                <div><strong>{item.quantity} × {item.meal.name}</strong><small>{item.meal.restaurant}</small></div>
                <span>{formatCurrency(itemPrice(item) * item.quantity)}</span>
              </div>
            ))}
          </div>
          <div className="summary-totals">
            <p><span>Subtotal</span><strong>{formatCurrency(subtotal)}</strong></p>
            <p><span>Delivery fee</span><strong>{deliveryFee ? formatCurrency(deliveryFee) : "Free"}</strong></p>
            <p className="summary-grand-total"><span>Total</span><strong>{formatCurrency(total)}</strong></p>
          </div>
          <button
            className="button button-primary place-order-button"
            disabled={!canPayWithWallet}
            type="submit"
          >
            Place order · {formatCurrency(total)}
          </button>
          <p className="secure-checkout-note">Demo checkout · No real payment is processed</p>
        </aside>
      </form>
    </main>
  );
}
