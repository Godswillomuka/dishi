import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  KeyRound,
  LockKeyhole,
  LogIn,
  Mail,
  Phone,
  UserPlus,
  UserRound,
} from "lucide-react";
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
  const {
    createDemoAccount,
    hasDemoAccountForEmail,
    notify,
    signInDemoAccount,
  } = useShopping();
  const location = useLocation();
  const navigate = useNavigate();
  const [identity, setIdentity] = useState("");
  const [username, setUsername] = useState("");
  const [loginMethod, setLoginMethod] = useState("email");
  const [phoneCountryCode, setPhoneCountryCode] = useState("+254");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formError, setFormError] = useState("");
  const [showPasswordReset, setShowPasswordReset] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetMessage, setResetMessage] = useState("");

  function submitAuth(event) {
    event.preventDefault();
    if (isSignup && password !== confirmPassword) {
      setFormError("Your passwords do not match.");
      return;
    }

    if (!isSignup && loginMethod === "phone") {
      const countryDigits = phoneCountryCode.replace(/\D/g, "");
      const enteredDigits = phoneNumber.replace(/\D/g, "");
      const numberDigits = enteredDigits.startsWith("0") ? enteredDigits.slice(1) : enteredDigits;
      if (
        !countryDigits
        || countryDigits.length > 4
        || numberDigits.length < 6
        || numberDigits.length > 14
        || (countryDigits === "254" && numberDigits.length !== 9)
      ) {
        setFormError("Enter a valid country code and phone number.");
        return;
      }
    }

    const result = isSignup
      ? createDemoAccount(identity, username, phoneCountryCode, phoneNumber)
      : {
        success: loginMethod === "email"
          ? signInDemoAccount(identity)
          : signInDemoAccount("", phoneCountryCode, phoneNumber),
        reason: "account-not-found",
      };

    if (!result.success) {
      const errorMessages = {
        "invalid-email": "Enter a valid email address.",
        "invalid-username": "Use 3–24 letters, numbers, dots, underscores or hyphens for your username.",
        "invalid-phone": "Enter a valid country code and phone number. Kenyan numbers need 9 digits after +254.",
        "email-taken": "An account with this email already exists in this browser. Log in instead.",
        "username-taken": "That username is already in use.",
        "phone-taken": "That phone number belongs to another demo account.",
        "account-not-found": "No demo account with this email or phone exists in this browser. Sign up first.",
      };
      setFormError(errorMessages[result.reason] ?? "We could not continue. Check your details and try again.");
      return;
    }

    setFormError("");
    notify(isSignup
      ? "Demo account created. No verification email was sent; confirm your email from the dashboard."
      : "Signed in to your local demo account. Passwords are not checked.");
    navigate(location.state?.from?.pathname ?? "/account", { replace: true });
  }

  function checkPasswordReset() {
    const normalizedEmail = resetEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setResetMessage("Enter a valid email address.");
      return;
    }

    setResetMessage(hasDemoAccountForEmail(normalizedEmail)
      ? "Demo account found. This preview cannot email a reset link, and passwords are not stored."
      : "No demo account is registered with that email address.");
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
            {isSignup && (
              <label className="form-field">
                Username
                <span className="auth-input-wrap">
                  <UserRound size={17} aria-hidden="true" />
                  <span className="auth-input-divider" aria-hidden="true" />
                  <input
                    autoComplete="nickname"
                    maxLength={24}
                    minLength={3}
                    onChange={(event) => {
                      setUsername(event.target.value);
                      setFormError("");
                    }}
                    placeholder="e.g. hungryfoodie"
                    required
                    value={username}
                  />
                </span>
                <small className="form-field-hint">3–24 letters, numbers, dots, underscores or hyphens.</small>
              </label>
            )}
            {!isSignup && (
              <div className="auth-login-method" aria-label="Choose sign-in method">
                <button
                  aria-pressed={loginMethod === "email"}
                  className={loginMethod === "email" ? "selected" : ""}
                  onClick={() => setLoginMethod("email")}
                  type="button"
                >
                  Email
                </button>
                <button
                  aria-pressed={loginMethod === "phone"}
                  className={loginMethod === "phone" ? "selected" : ""}
                  onClick={() => setLoginMethod("phone")}
                  type="button"
                >
                  Phone
                </button>
              </div>
            )}
            {(isSignup || loginMethod === "email") ? (
              <label className="form-field">
                Email address
                <span className="auth-input-wrap">
                  <Mail size={17} aria-hidden="true" />
                  <span className="auth-input-divider" aria-hidden="true" />
                  <input
                    autoComplete="username"
                    onChange={(event) => {
                      setIdentity(event.target.value);
                      setFormError("");
                    }}
                    placeholder="you@example.com"
                    required
                    type="email"
                    value={identity}
                  />
                </span>
                {isSignup && (
                  <small className="form-field-hint">
                    Email verification is a demo step; this preview does not send email.
                  </small>
                )}
              </label>
            ) : (
              <div className="form-field">
                <label htmlFor="auth-phone-number">Phone number</label>
                <span className="auth-input-wrap auth-phone-input">
                  <Phone size={17} aria-hidden="true" />
                  <span className="auth-input-divider" aria-hidden="true" />
                  <input
                    aria-label="Country calling code"
                    autoComplete="tel-country-code"
                    className="auth-country-code"
                    inputMode="tel"
                    onChange={(event) => setPhoneCountryCode(event.target.value)}
                    required
                    value={phoneCountryCode}
                  />
                  <span className="auth-input-divider" aria-hidden="true" />
                  <input
                    autoComplete="tel-national"
                    id="auth-phone-number"
                    inputMode="tel"
                    onChange={(event) => {
                      setPhoneNumber(event.target.value);
                      setFormError("");
                    }}
                    placeholder="712 345 678"
                    required
                    type="tel"
                    value={phoneNumber}
                  />
                </span>
              </div>
            )}
            {isSignup && (
              <div className="form-field">
                <label htmlFor="signup-phone-number">Phone number</label>
                <span className="auth-input-wrap auth-phone-input">
                  <Phone size={17} aria-hidden="true" />
                  <span className="auth-input-divider" aria-hidden="true" />
                  <input
                    aria-label="Country calling code"
                    autoComplete="tel-country-code"
                    className="auth-country-code"
                    inputMode="tel"
                    onChange={(event) => setPhoneCountryCode(event.target.value)}
                    required
                    value={phoneCountryCode}
                  />
                  <span className="auth-input-divider" aria-hidden="true" />
                  <input
                    autoComplete="tel-national"
                    id="signup-phone-number"
                    inputMode="tel"
                    onChange={(event) => {
                      setPhoneNumber(event.target.value);
                      setFormError("");
                    }}
                    placeholder="712 345 678"
                    required
                    type="tel"
                    value={phoneNumber}
                  />
                </span>
                <small className="form-field-hint">Required. Enter your country code and number separately.</small>
              </div>
            )}
            <div className="form-field">
              <label htmlFor="auth-password">Password</label>
              <span className="auth-input-wrap">
                <LockKeyhole size={17} aria-hidden="true" />
                <span className="auth-input-divider" aria-hidden="true" />
                <input
                  autoComplete={isSignup ? "new-password" : "current-password"}
                  id="auth-password"
                  minLength={8}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="At least 8 characters"
                  required
                  type={showPassword ? "text" : "password"}
                  value={password}
                />
                <button
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="auth-password-toggle"
                  onClick={() => setShowPassword((visible) => !visible)}
                  type="button"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </span>
              <small className="form-field-hint">Demo only: passwords are not validated or stored.</small>
            </div>
            {isSignup && (
              <div className="form-field">
                <label htmlFor="auth-confirm-password">Confirm password</label>
                <span className="auth-input-wrap">
                  <LockKeyhole size={17} aria-hidden="true" />
                  <span className="auth-input-divider" aria-hidden="true" />
                  <input
                    autoComplete="new-password"
                    id="auth-confirm-password"
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    placeholder="Enter your password again"
                    required
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                  />
                  <button
                    aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                    className="auth-password-toggle"
                    onClick={() => setShowConfirmPassword((visible) => !visible)}
                    type="button"
                  >
                    {showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </span>
              </div>
            )}
            {formError && <p className="auth-form-error" role="alert">{formError}</p>}
            {!isSignup && (
              <>
                <button
                  aria-expanded={showPasswordReset}
                  className="forgot-password"
                  type="button"
                  onClick={() => {
                    setShowPasswordReset((visible) => !visible);
                    setResetEmail(identity);
                    setResetMessage("");
                  }}
                >
                  <KeyRound size={13} aria-hidden="true" /> Forgot password?
                </button>
                {showPasswordReset && (
                  <div className="auth-reset-panel">
                    <label className="form-field">
                      Email address
                      <input
                        autoComplete="email"
                        onChange={(event) => setResetEmail(event.target.value)}
                        placeholder="you@example.com"
                        type="email"
                        value={resetEmail}
                      />
                    </label>
                    <button className="button button-outline" onClick={checkPasswordReset} type="button">
                      Check account
                    </button>
                    {resetMessage && <p role="status">{resetMessage}</p>}
                  </div>
                )}
              </>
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
