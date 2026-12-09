import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, KeyRound, Sparkles } from "lucide-react";
import { useShopping } from "../context/ShoppingContext";

export default function AuthPage({ mode = "login" }) {
  const isSignup = mode === "signup";
  const { notify } = useShopping();
  const [identity, setIdentity] = useState("");
  const [password, setPassword] = useState("");

  function submitAuth(event) {
    event.preventDefault();
    notify(isSignup
      ? "Demo only: no account was created and no verification message was sent"
      : "Demo only: sign-in is not connected, so credentials were not checked");
  }

  return (
    <main className="auth-page">
      <section className="auth-form-side">
        <div className="auth-form-wrap">
          <p className="eyebrow">{isSignup ? "JOIN THE TABLE" : "WELCOME BACK"}</p>
          <h1>{isSignup ? "Create your Dishi account" : "Good food, good to see you"}</h1>
          <p className="auth-intro">
            {isSignup
              ? "Save your favourites and make your next order even quicker."
              : "Sign in to pick up right where your cravings left off."}
          </p>

          <form className="auth-form" onSubmit={submitAuth}>
            <label className="form-field">
              Email or phone number
              <input
                autoComplete="username"
                onChange={(event) => setIdentity(event.target.value)}
                placeholder="you@example.com or +254..."
                required
                value={identity}
              />
              <small className="form-field-hint">
                Enter either an email address or a phone number with country code. This demo does not send email or SMS verification.
              </small>
            </label>
            <label className="form-field">
              Password
              <input
                autoComplete={isSignup ? "new-password" : "current-password"}
                minLength={8}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="At least 8 characters"
                required
                type="password"
                value={password}
              />
            </label>
            {!isSignup && <button className="forgot-password" type="button" onClick={() => notify("Password recovery will be available when accounts are connected")}>Forgot password?</button>}
            <button className="button button-primary auth-submit" type="submit">
              {isSignup ? "Create account" : "Log in"} <ArrowRight size={17} />
            </button>
          </form>

          <div className="auth-divider"><span>or continue with</span></div>
          <div className="auth-quick-actions">
            <button className="button button-outline" type="button" onClick={() => notify("Google sign-in will be available when accounts are connected")}>
              <span className="google-mark">G</span> Google
            </button>
            <button className="button button-outline" type="button" onClick={() => notify("Passkey sign-in is coming soon")}>
              <KeyRound size={17} /> Passkey
            </button>
          </div>
          <p className="auth-switch">
            {isSignup ? "Already have an account?" : "New to Dishi?"}{" "}
            <Link to={isSignup ? "/login" : "/signup"}>{isSignup ? "Log in" : "Create an account"}</Link>
          </p>
          <p className="auth-demo-note">Demo interface · Sign-in is not connected to a live account service.</p>
        </div>
      </section>

      <aside className="auth-visual">
        <div className="auth-visual-image" />
        <div className="auth-visual-content">
          <span className="auth-sparkle"><Sparkles size={18} /></span>
          <p className="eyebrow">GOOD FOOD, GOOD MOOD</p>
          <h2>Make room for something delicious.</h2>
          <p>Discover neighbourhood kitchens and the meals people can’t stop talking about.</p>
        </div>
      </aside>
    </main>
  );
}
