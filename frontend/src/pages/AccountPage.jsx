import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Check,
  Clock,
  Landmark,
  LogOut,
  MailCheck,
  Pencil,
  Plus,
  ShoppingBag,
  Smartphone,
  Wallet,
} from "lucide-react";
import { useShopping } from "../context/ShoppingContext";
import { formatCurrency } from "../utils/formatCurrency";

const TOP_UP_AMOUNTS = [500, 1000, 2000];

export default function AccountPage() {
  const {
    account,
    addWalletFunds,
    confirmDemoEmailChange,
    notify,
    signOutDemoAccount,
    updateDemoProfile,
    verifyDemoEmail,
  } = useShopping();
  const navigate = useNavigate();
  const location = useLocation();
  const [selectedAmount, setSelectedAmount] = useState(TOP_UP_AMOUNTS[1]);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileUsername, setProfileUsername] = useState(account.username);
  const [profileIdentity, setProfileIdentity] = useState(account.identity);
  const [profileError, setProfileError] = useState("");

  useEffect(() => {
    setProfileUsername(account.username);
    setProfileIdentity(account.identity);
  }, [account.identity, account.username]);

  function addFunds() {
    if (addWalletFunds(selectedAmount)) {
      notify(`${formatCurrency(selectedAmount)} demo funds added to your wallet`);
    }
  }

  function saveProfile(event) {
    event.preventDefault();
    const result = updateDemoProfile({ identity: profileIdentity, username: profileUsername });
    if (!result.success) {
      const errorMessages = {
        "invalid-email": "Enter a valid email address.",
        "invalid-username": "Use 3–24 letters, numbers, dots, underscores or hyphens.",
        "username-taken": "That username is already in use.",
        "email-taken": "That email belongs to another demo account.",
      };
      setProfileError(errorMessages[result.reason] ?? "We could not save these details.");
      return;
    }

    setProfileError("");
    setIsEditingProfile(false);
    notify(result.emailChangeRequested
      ? "Username saved. Confirm the email change below; no email was sent."
      : "Your profile details were updated.");
  }

  function verifyEmail() {
    if (!verifyDemoEmail()) return;
    notify("Email marked verified in this demo. No email was sent.");
    const destination = location.state?.from?.pathname;
    if (destination) navigate(destination, { replace: true });
  }

  function confirmEmailChange() {
    if (confirmDemoEmailChange()) {
      notify("Email change confirmed in this demo. No email was sent.");
    } else {
      notify("This demo could not confirm the email change. Check that the address is not already in use.");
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
          <img className="account-profile-avatar" src="/profile-avatar.svg" alt="" />
          <div className="account-page-title">
            <p className="eyebrow">MEMBER DASHBOARD</p>
            <h1>Welcome, {account.username}</h1>
            <p>Your orders and demo wallet, together in one place.</p>
          </div>
        </div>
        <button className="button button-outline account-signout" onClick={signOut} type="button">
          <LogOut size={16} /> Sign out
        </button>
      </header>

      {account.pendingIdentity ? (
        <section className="account-verification-banner" aria-live="polite">
          <MailCheck size={21} />
          <div>
            <strong>Confirm your new email</strong>
            <p>Confirming {account.pendingIdentity} will change your email in this demo. No email was sent.</p>
          </div>
          <button className="button button-primary" onClick={confirmEmailChange} type="button">
            <Check size={16} /> Confirm change (demo)
          </button>
        </section>
      ) : !account.emailVerified && (
        <section className="account-verification-banner" aria-live="polite">
          <MailCheck size={21} />
          <div>
            <strong>Verify your email address</strong>
            <p>This frontend demo cannot send email. You can mark the address verified for this preview.</p>
          </div>
          <button className="button button-primary" onClick={verifyEmail} type="button">
            <Check size={16} /> Verify email (demo)
          </button>
        </section>
      )}

      <div className="account-dashboard-grid">
        <section className="account-wallet-panel">
          <div className="account-wallet-heading">
            <span className="account-wallet-icon"><Wallet size={19} /></span>
            <span>Wallet balance</span>
          </div>
          <strong className="account-wallet-balance">{formatCurrency(account.walletBalance)}</strong>
          <p>Use your wallet at checkout when the balance covers your order.</p>
          <div className="account-topup-methods" aria-label="Wallet top-up options">
            <button className="account-topup-method unavailable" disabled type="button">
              <Smartphone size={17} />
              <span><strong>M-Pesa STK Push</strong><small>Coming soon</small></span>
            </button>
            <button className="account-topup-method unavailable" disabled type="button">
              <Landmark size={17} />
              <span><strong>Bank push</strong><small>Coming soon</small></span>
            </button>
          </div>
          <div className="account-demo-topup">
            <strong>Demo top-up</strong>
            <small>Only this option adds funds in the preview.</small>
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
          </div>
          <small className="account-demo-note">Demo funds only. No real money is added or charged.</small>
        </section>

        <section className="account-profile-panel">
          <div className="account-section-heading">
            <div>
              <p className="eyebrow">YOUR PROFILE</p>
              <h2>Account details</h2>
            </div>
            {!isEditingProfile && (
              <button
                className="account-edit-button"
                onClick={() => setIsEditingProfile(true)}
                type="button"
              >
                <Pencil size={14} /> Edit
              </button>
            )}
          </div>
          {isEditingProfile ? (
            <form className="account-profile-form" onSubmit={saveProfile}>
              <label>
                Username
                <input
                  autoComplete="nickname"
                  maxLength={24}
                  minLength={3}
                  onChange={(event) => setProfileUsername(event.target.value)}
                  required
                  value={profileUsername}
                />
              </label>
              <label>
                Email address
                <input
                  autoComplete="email"
                  onChange={(event) => setProfileIdentity(event.target.value)}
                  required
                  type="email"
                  value={profileIdentity}
                />
              </label>
              {profileError && <p className="account-profile-error" role="alert">{profileError}</p>}
              <small>Email changes require confirmation. This demo does not send an email.</small>
              <div className="account-profile-actions">
                <button
                  className="button button-outline"
                  onClick={() => {
                    setIsEditingProfile(false);
                    setProfileError("");
                    setProfileUsername(account.username);
                    setProfileIdentity(account.identity);
                  }}
                  type="button"
                >
                  Cancel
                </button>
                <button className="button button-primary" type="submit">Save details</button>
              </div>
            </form>
          ) : (
            <>
              <p className="account-profile-label">Username</p>
              <strong className="account-profile-identity">{account.username}</strong>
              <p className="account-profile-label">Email address</p>
              <strong className="account-profile-identity">{account.identity}</strong>
              <span className={`account-email-status${account.emailVerified ? " verified" : ""}`}>
                {account.emailVerified ? "Email verified (demo)" : "Email not verified"}
              </span>
              <p className="account-profile-note">
                Profile changes are stored in this browser. Email confirmation is simulated for this demo.
              </p>
            </>
          )}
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
