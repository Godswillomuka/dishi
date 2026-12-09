import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Clock, LogOut, Plus, ShoppingBag, Wallet } from "lucide-react";
import { useShopping } from "../context/ShoppingContext";
import { formatCurrency } from "../utils/formatCurrency";

const TOP_UP_AMOUNTS = [500, 1000, 2000];

export default function AccountPage() {
  const {
    account,
    addWalletFunds,
    notify,
    signOutDemoAccount,
  } = useShopping();
  const navigate = useNavigate();
  const [selectedAmount, setSelectedAmount] = useState(TOP_UP_AMOUNTS[1]);

  function addFunds() {
    if (addWalletFunds(selectedAmount)) {
      notify(`${formatCurrency(selectedAmount)} demo funds added to your wallet`);
    }
  }

  function signOut() {
    signOutDemoAccount();
    notify("Signed out of your local demo account");
    navigate("/");
  }

  return (
    <main className="app-page account-page">
      <header className="account-page-heading">
        <div>
          <p className="eyebrow">MEMBER DASHBOARD</p>
          <h1>Welcome, {account.displayName}</h1>
          <p>Your orders and demo wallet, together in one place.</p>
        </div>
        <button className="button button-outline account-signout" onClick={signOut} type="button">
          <LogOut size={16} /> Sign out
        </button>
      </header>

      <div className="account-dashboard-grid">
        <section className="account-wallet-panel">
          <div className="account-wallet-heading">
            <span className="account-wallet-icon"><Wallet size={19} /></span>
            <span>Wallet balance</span>
          </div>
          <strong className="account-wallet-balance">{formatCurrency(account.walletBalance)}</strong>
          <p>Use your wallet at checkout when the balance covers your order.</p>
          <div className="account-topup-options" aria-label="Choose demo top-up amount">
            {TOP_UP_AMOUNTS.map((amount) => (
              <button
                aria-pressed={selectedAmount === amount}
                className={selectedAmount === amount ? "selected" : ""}
                key={amount}
                onClick={() => setSelectedAmount(amount)}
                type="button"
              >
                {formatCurrency(amount)}
              </button>
            ))}
          </div>
          <button className="button button-primary account-topup-button" onClick={addFunds} type="button">
            <Plus size={17} /> Add demo money
          </button>
          <small className="account-demo-note">Demo funds only. No real money is added or charged.</small>
        </section>

        <section className="account-profile-panel">
          <div className="account-section-heading">
            <div>
              <p className="eyebrow">YOUR PROFILE</p>
              <h2>Account details</h2>
            </div>
          </div>
          <p className="account-profile-label">Email or phone</p>
          <strong className="account-profile-identity">{account.identity}</strong>
          <p className="account-profile-note">This local demo account is available in this browser only.</p>
          <Link className="account-inline-link" to="/orders">
            View order history <ArrowRight size={15} />
          </Link>
        </section>
      </div>

      <section className="account-orders-section">
        <div className="account-section-heading">
          <div>
            <p className="eyebrow">YOUR ACTIVITY</p>
            <h2>Recent orders</h2>
          </div>
          {account.orders.length > 0 && (
            <Link className="account-inline-link" to="/orders">View all <ArrowRight size={15} /></Link>
          )}
        </div>
        {account.orders.length > 0 ? (
          <div className="account-order-list">
            {account.orders.slice(0, 3).map((order) => (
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
          <div className="account-empty-orders">
            <ShoppingBag size={22} />
            <div>
              <strong>No orders yet</strong>
              <p>Your completed demo orders will appear here.</p>
            </div>
            <Link className="button button-outline" to="/restaurants">Browse restaurants</Link>
          </div>
        )}
      </section>

      <section className="account-wallet-activity">
        <div className="account-section-heading">
          <div>
            <p className="eyebrow">WALLET</p>
            <h2>Recent wallet activity</h2>
          </div>
        </div>
        {account.walletTransactions.length > 0 ? (
          <div className="account-wallet-list">
            {account.walletTransactions.slice(0, 5).map((transaction) => (
              <div className="account-wallet-row" key={transaction.id}>
                <span>{transaction.description}</span>
                <small>{new Date(transaction.createdAt).toLocaleDateString()}</small>
                <strong className={transaction.type === "credit" ? "credit" : "debit"}>
                  {transaction.type === "credit" ? "+" : "−"}{formatCurrency(transaction.amount)}
                </strong>
              </div>
            ))}
          </div>
        ) : (
          <p className="account-empty-wallet">Your wallet activity will appear here.</p>
        )}
      </section>
    </main>
  );
}
