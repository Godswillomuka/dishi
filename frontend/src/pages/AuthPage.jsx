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
  X,
} from "lucide-react";
import { useShopping } from "../context/useShopping";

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
    const destination = isSignup
      ? "/account"
      : location.state?.from?.pathname ?? "/account";
    navigate(destination, { replace: true });
  }

  function checkPasswordReset(event) {
    event.preventDefault();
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
    <main className={`auth-page${isSignup ? " auth-page-signup" : ""}`}>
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
        <div className={`auth-form-wrap${isSignup ? " auth-form-wrap-signup" : ""}`}>
          <button
            aria-label="Close and continue browsing"
            className="auth-close-button"
            onClick={() => navigate("/", { replace: true })}
            title="Continue browsing"
            type="button"
          >
            <X size={18} />
          </button>
          <Link className="auth-brand" to="/" aria-label="Dishi home">Dishi<span>.</span></Link>
          <p className="eyebrow">
            {showPasswordReset ? "ACCOUNT RECOVERY" : isSignup ? "JOIN THE TABLE" : "WELCOME BACK"}
          </p>
          <h1>
            {showPasswordReset
              ? "Find your account"
              : isSignup
                ? "Create your account"
                : "Good food is waiting"}
          </h1>
          <p className="auth-intro">
            {showPasswordReset
              ? "Check whether your email has a Dishi demo account."
              : isSignup
                ? "Order faster, save favourites, and track your meals."
                : "Log in to continue to your Dishi account."}
          </p>

          {showPasswordReset ? (
            <form className="auth-form auth-reset-form" onSubmit={checkPasswordReset}>
              <label className="form-field">
                Email address
                <input
                  autoComplete="email"
                  onChange={(event) => setResetEmail(event.target.value)}
                  placeholder="you@example.com"
                  required
                  type="email"
                  value={resetEmail}
                />
              </label>
              <button className="button button-primary auth-submit" type="submit">
                Check account
              </button>
              {resetMessage && <p className="auth-reset-message" role="status">{resetMessage}</p>}
              <button
                className="forgot-password auth-back-to-login"
                onClick={() => {
                  setShowPasswordReset(false);
                  setResetMessage("");
                }}
                type="button"
              >
                Back to login
              </button>
            </form>
          ) : (
          <form className={`auth-form${isSignup ? " auth-form-signup" : ""}`} onSubmit={submitAuth}>
            {isSignup && (
              <label className="form-field auth-field-username">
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
                    placeholder="Choose a username"
                    required
                    value={username}
                  />
                </span>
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
              <label className="form-field auth-field-email">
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
                    placeholder="Email address"
                    required
                    type="email"
                    value={identity}
                  />
                </span>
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
              <div className="form-field auth-field-phone">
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
              </div>
            )}
            <div className="form-field auth-field-password">
              <label htmlFor="auth-password">Password</label>
              <span className="auth-input-wrap">
                <LockKeyhole size={17} aria-hidden="true" />
                <span className="auth-input-divider" aria-hidden="true" />
                <input
                  autoComplete={isSignup ? "new-password" : "current-password"}
                  id="auth-password"
                  minLength={8}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Password"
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
            </div>
            {isSignup && (
              <div className="form-field auth-field-confirm-password">
                <label htmlFor="auth-confirm-password">Confirm password</label>
                <span className="auth-input-wrap">
                  <LockKeyhole size={17} aria-hidden="true" />
                  <span className="auth-input-divider" aria-hidden="true" />
                  <input
                    autoComplete="new-password"
                    id="auth-confirm-password"
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    placeholder="Re-enter password"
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
              <button
                aria-expanded={showPasswordReset}
                className="forgot-password"
                type="button"
                onClick={() => {
                  setShowPasswordReset(true);
                  setResetEmail(identity);
                  setResetMessage("");
                }}
              >
                <KeyRound size={13} aria-hidden="true" /> Forgot password?
              </button>
            )}
            <button className="button button-primary auth-submit" type="submit">
              {isSignup ? <UserPlus size={17} aria-hidden="true" /> : <LogIn size={17} aria-hidden="true" />}
              {isSignup ? "Create account" : "Log in"}
            </button>
          </form>
          )}

          {!showPasswordReset && (
            <p className="auth-switch">
              {isSignup ? "Already have an account?" : "New to Dishi?"}{" "}
              <Link state={location.state} to={isSignup ? "/login" : "/signup"}>
                {isSignup ? "Log in" : "Create an account"}
              </Link>
            </p>
          )}
          <p className="auth-demo-note">
            {showPasswordReset
              ? "Demo only · No reset email is sent."
              : "Demo account · Passwords are not stored or verified."}
          </p>
        </div>
      </section>
    </main>
  );
}
