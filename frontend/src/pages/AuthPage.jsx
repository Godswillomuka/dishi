import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { KeyRound, LockKeyhole, LogIn, UserPlus, UserRound } from "lucide-react";
import { useShopping } from "../context/ShoppingContext";

function GoogleIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" width="19" height="19">
      <path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.6c3.9-3.6 6.1-8.8 6.1-15z" />
      <path fill="#34A853" d="M24 44c5.4 0 10-1.8 13.4-4.8l-6.6-5.1c-1.8 1.2-4 1.9-6.8 1.9-5.2 0-9.6-3.5-11.2-8.1H6v5.2C9.4 39.6 16.2 44 24 44z" />
      <path fill="#FBBC05" d="M12.8 27.9a12 12 0 0 1 0-7.8v-5.2H6a20 20 0 0 0 0 18.2l6.8-5.2z" />
      <path fill="#EA4335" d="M24 12c3 0 5.7 1 7.8 3.1l5.8-5.8C34.1 5.9 29.4 4 24 4 16.2 4 9.4 8.4 6 14.9l6.8 5.2C14.4 15.5 18.8 12 24 12z" />
    </svg>
  );
}

export default function AuthPage({ mode = "login" }) {
  const isSignup = mode === "signup";
  const { createDemoAccount, notify, signInDemoAccount } = useShopping();
  const location = useLocation();
  const navigate = useNavigate();
  const [identity, setIdentity] = useState("");

  function submitAuth(event) {
    event.preventDefault();
    const success = isSignup
      ? createDemoAccount(identity)
      : signInDemoAccount(identity);

    if (!success) {
      notify(isSignup
        ? "A demo account with this email or phone already exists in this browser. Log in instead."
        : "No demo account with this email or phone exists in this browser. Sign up first.");
      return;
    }

    notify(isSignup
      ? "Demo account created. No real account or verification message was sent."
      : "Signed in to your local demo account. Passwords are not checked.");
    navigate(location.state?.from?.pathname ?? "/account", { replace: true });
  }

  return (
    <main className="auth-page">
      <video
        aria-hidden="true"
        autoPlay
        className="auth-background-video"
        loop
        muted
        playsInline
        poster="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=85"
        preload="metadata"
      >
        <source
          src="https://videos.pexels.com/video-files/4253262/4253262-hd_1080_1920_25fps.mp4"
          type="video/mp4"
        />
      </video>
      <div className="auth-background-frost" aria-hidden="true" />
      <section className="auth-form-side">
        <div className="auth-form-wrap">
          <Link className="auth-brand" to="/" aria-label="Dishi home">Dishi<span>.</span></Link>
          <span className="auth-welcome-text">{isSignup ? "YOUR NEXT FAVOURITE IS CLOSE" : "WELCOME BACK, FOODIE"}</span>
          <p className="eyebrow">{isSignup ? "JOIN THE TABLE" : "GOOD FOOD, GOOD TO SEE YOU"}</p>
          <h1>{isSignup ? "Create your Dishi account" : "Let’s get you fed"}</h1>
          <p className="auth-intro">
            {isSignup
              ? "Save your favourites and make your next order even quicker."
              : "Sign in to pick up right where your cravings left off."}
          </p>

          <form className="auth-form" onSubmit={submitAuth}>
            <label className="form-field">
              Email or phone number
              <span className="auth-input-wrap">
                <UserRound size={17} aria-hidden="true" />
                <input
                  autoComplete="username"
                  onChange={(event) => setIdentity(event.target.value)}
                  placeholder="you@example.com or +254..."
                  required
                  value={identity}
                />
              </span>
              <small className="form-field-hint">
                Use an email or a phone number with country code. This preview does not send email or SMS verification.
              </small>
            </label>
            <label className="form-field">
              Password
              <span className="auth-input-wrap">
                <LockKeyhole size={17} aria-hidden="true" />
                <input
                  autoComplete={isSignup ? "new-password" : "current-password"}
                  minLength={8}
                  placeholder="At least 8 characters"
                  required
                  type="password"
                />
              </span>
              <small className="form-field-hint">Demo only: passwords are not validated or stored.</small>
            </label>
            {!isSignup && (
              <button
                className="forgot-password"
                type="button"
                onClick={() => notify("Password recovery will be available when accounts are connected")}
              >
                <KeyRound size={13} aria-hidden="true" /> Forgot password?
              </button>
            )}
            <button className="button button-primary auth-submit" type="submit">
              {isSignup ? <UserPlus size={17} aria-hidden="true" /> : <LogIn size={17} aria-hidden="true" />}
              {isSignup ? "Create account" : "Log in"}
            </button>
          </form>

          <div className="auth-divider"><span>or continue with</span></div>
          <div className="auth-quick-actions">
            <button
              className="button button-outline"
              type="button"
              onClick={() => notify("Google sign-in will be available when accounts are connected")}
            >
              <GoogleIcon /> Google
            </button>
            <button
              className="button button-outline"
              type="button"
              onClick={() => notify("Passkey sign-in is coming soon")}
            >
              <KeyRound size={17} /> Passkey
            </button>
          </div>
          <p className="auth-switch">
            {isSignup ? "Already have an account?" : "New to Dishi?"}{" "}
            <Link state={location.state} to={isSignup ? "/login" : "/signup"}>
              {isSignup ? "Log in" : "Create an account"}
            </Link>
          </p>
          <p className="auth-demo-note">
            Demo only · Account, wallet and order data stay in this browser. Passwords and card details are not stored; no real authentication or payments are processed.
          </p>
        </div>
      </section>
    </main>
  );
}
