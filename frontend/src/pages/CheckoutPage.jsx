import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Check, MapPin, Wallet } from "lucide-react";
import { useShopping } from "../context/useShopping";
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
  const [payment, setPayment] = useState("");
  const [cardholder, setCardholder] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardSecurityCode, setCardSecurityCode] = useState("");

  const subtotal = items.reduce((total, item) => total + itemPrice(item) * item.quantity, 0);
  const deliveryFee = subtotal === 0 || subtotal >= 1500 ? 0 : 150;
  const total = subtotal + deliveryFee;
  const canPayWithWallet = walletBalance >= total;
  const selectedPayment = payment === "wallet" && !canPayWithWallet
    ? "card"
    : payment || (walletBalance > 0 && canPayWithWallet ? "wallet" : "card");

  const paymentOptions = [
    ...(walletBalance > 0
      ? [{
        id: "wallet",
        title: "Dishi Wallet",
        description: canPayWithWallet
          ? `Available balance: ${formatCurrency(walletBalance)}`
          : `Balance ${formatCurrency(walletBalance)} is below this order total.`,
        disabled: !canPayWithWallet,
      }]
      : []),
    {
      id: "card",
      title: "Card",
      description: "Enter test card details to simulate checkout. No real charge is made.",
    },
    {
      id: "cash",
      title: "Cash on Delivery",
      description: "Pay your rider when your order arrives.",
    },
  ];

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

    const orderId = createOrderId();
    if (selectedPayment === "wallet" && !debitWallet(total, `Order ${orderId}`)) {
      notify("Your wallet balance is too low. Choose card or cash, or add demo funds in My Account.");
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
      payment: selectedPayment,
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
              <div><h2>Payment method</h2><p>Choose your wallet, card, or cash option.</p></div>
            </div>
            <div className="payment-options">
              {paymentOptions.map((option) => (
                <label
                  className={`payment-option${selectedPayment === option.id ? " selected" : ""}${option.disabled ? " disabled" : ""}`}
                  key={option.id}
                >
                  <input
                    checked={selectedPayment === option.id}
                    disabled={option.disabled}
                    name="payment"
                    onChange={() => {
                      setPayment(option.id);
                      if (option.id !== "card") {
                        setCardholder("");
                        setCardNumber("");
                        setCardExpiry("");
                        setCardSecurityCode("");
                      }
                    }}
                    type="radio"
                    value={option.id}
                  />
                  <span className="payment-radio" />
                  <span><strong>{option.title}</strong><small>{option.description}</small></span>
                  {selectedPayment === option.id && <Check size={17} className="payment-check" />}
                </label>
              ))}
            </div>
            <p className="payment-demo-note">
              {selectedPayment === "card"
                ? "Demo only: use mock values, never real card details. Nothing is charged or saved; real payments need a secure provider."
                : selectedPayment === "wallet"
                  ? "Wallet top-ups use demo funds. Real payments require a secure payment provider."
                  : "Pay your rider when the order arrives."}
            </p>
            {selectedPayment === "card" && (
              <div className="card-payment-fields">
                <label className="form-field">
                cardholder name
                  <input
                    autoComplete="off"
                    maxLength={60}
                    onChange={(event) => setCardholder(event.target.value)}
                    required
                    value={cardholder}
                  />
                </label>
                <label className="form-field">
                card number
                  <input
                    autoComplete="off"
                    inputMode="numeric"
                    maxLength={19}
                    onChange={(event) => {
                      const digits = event.target.value.replace(/\D/g, "").slice(0, 16);
                      setCardNumber(digits.replace(/(.{4})/g, "$1 ").trim());
                    }}
                    pattern="[0-9]{4} [0-9]{4} [0-9]{4} [0-9]{4}"
                    placeholder="0000 0000 0000 0000"
                    required
                    title="Enter a 16-digit mock card number"
                    value={cardNumber}
                  />
                </label>
                <div className="card-payment-details">
                  <label className="form-field">
                    Expiry
                    <input
                      autoComplete="off"
                      min={new Date().toISOString().slice(0, 7)}
                      onChange={(event) => setCardExpiry(event.target.value)}
                      required
                      type="month"
                      value={cardExpiry}
                    />
                  </label>
                  <label className="form-field">
                    Security code
                    <input
                      autoComplete="off"
                      inputMode="numeric"
                      maxLength={4}
                      onChange={(event) => setCardSecurityCode(event.target.value.replace(/\D/g, "").slice(0, 4))}
                      pattern="[0-9]{3,4}"
                      required
                      title="Enter a 3- or 4-digit mock security code"
                      value={cardSecurityCode}
                    />
                  </label>
                </div>
              </div>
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
          <button className="button button-primary place-order-button" type="submit">
            Place order · {formatCurrency(total)}
          </button>
          <p className="secure-checkout-note">Demo checkout · No real payment is processed</p>
        </aside>
      </form>
    </main>
  );
}
