import { useEffect, useRef, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { Bell, LogIn, Search, ShoppingBag, UserPlus } from "lucide-react";
import { useShopping } from "../context/ShoppingContext";
import "./SiteHeader.css";

const links = [
  { label: "Home", to: "/" },
  { label: "Restaurants", to: "/restaurants" },
  { label: "Menu", to: "/menu" },
  { label: "Deals", to: "/deals" },
  { label: "Track Order", to: "/orders" },
];

export default function SiteHeader() {
  const [query, setQuery] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const searchInputRef = useRef(null);
  const notificationsRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  const {
    account,
    isAuthenticated,
    itemCount,
    markNotificationsRead,
    openCart,
    unreadNotifications,
  } = useShopping();
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  useEffect(() => {
    setQuery(new URLSearchParams(location.search).get("q") ?? "");
    setIsSearchOpen(false);
    setNotificationsOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const updateScrollState = () => setIsScrolled(window.scrollY > 8);
    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => window.removeEventListener("scroll", updateScrollState);
  }, []);

  useEffect(() => {
    if (!notificationsOpen) return undefined;

    function closeOnOutsideClick(event) {
      if (!notificationsRef.current?.contains(event.target)) {
        setNotificationsOpen(false);
      }
    }

    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, [notificationsOpen]);

  function submitSearch(event) {
    event.preventDefault();
    if (window.matchMedia("(max-width: 700px)").matches && !isSearchOpen) {
      setIsSearchOpen(true);
      window.requestAnimationFrame(() => searchInputRef.current?.focus());
      return;
    }

    const destination = location.pathname === "/restaurants" ? "/restaurants" : "/menu";
    const normalizedQuery = query.trim();
    setIsSearchOpen(false);
    navigate(normalizedQuery
      ? `${destination}?q=${encodeURIComponent(normalizedQuery)}`
      : destination);
  }

  return (
    <header className={`site-header${isScrolled ? " is-scrolled" : ""}`}>
      <div className="site-header-inner">
        <NavLink className="site-brand" to="/" aria-label="Dishi home">
          Dishi<span>.</span>
        </NavLink>

        <nav className="site-nav" aria-label="Main navigation">
          {links.map((link) => (
            <NavLink
              className={({ isActive }) => `site-nav-link${isActive ? " active" : ""}`}
              end={link.to === "/"}
              key={link.to}
              to={link.to}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <form className={`site-search${isSearchOpen ? " is-open" : ""}`} onSubmit={submitSearch} role="search">
          <input
            aria-label="Search meals and restaurants"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search meals or restaurants"
            ref={searchInputRef}
            value={query}
          />
          <button className="site-search-submit" type="submit" aria-label="Search">
            <Search size={16} aria-hidden="true" />
          </button>
        </form>

        <div className="site-header-actions">
          <button
            className="site-cart-button"
            type="button"
            onClick={openCart}
            aria-label={`Open bag, ${itemCount} items`}
          >
            <ShoppingBag size={20} />
            {itemCount > 0 && <span className="site-cart-count">{itemCount}</span>}
          </button>
          {isAuthenticated ? (
            <>
              <div className="site-notifications" ref={notificationsRef}>
                <button
                  aria-expanded={notificationsOpen}
                  aria-label={`Notifications${unreadNotifications ? `, ${unreadNotifications} unread` : ""}`}
                  className="site-notification-button"
                  onClick={() => {
                    const willOpen = !notificationsOpen;
                    setNotificationsOpen(willOpen);
                    if (willOpen) markNotificationsRead();
                  }}
                  type="button"
                >
                  <Bell size={19} aria-hidden="true" />
                  {unreadNotifications > 0 && (
                    <span className="site-notification-count">
                      {unreadNotifications > 9 ? "9+" : unreadNotifications}
                    </span>
                  )}
                </button>
                {notificationsOpen && (
                  <section aria-label="Account notifications" className="site-notification-panel">
                    <header>
                      <strong>Notifications</strong>
                      <span>Recent account activity</span>
                    </header>
                    {account.notifications.length > 0 ? (
                      <ul>
                        {account.notifications.slice(0, 6).map((notification) => (
                          <li key={notification.id}>
                            <span className="site-notification-marker" />
                            <div>
                              <p>{notification.message}</p>
                              <time dateTime={notification.createdAt}>
                                {new Date(notification.createdAt).toLocaleString()}
                              </time>
                            </div>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="site-notification-empty">You’re all caught up.</p>
                    )}
                  </section>
                )}
              </div>
              <NavLink
                aria-label={`My account, ${account.username}`}
                className="site-account-link"
                to="/account"
              >
                <img alt="" src={account.avatar || "/profile-avatar.svg"} />
                <span>{account.username}</span>
              </NavLink>
            </>
          ) : (
            <>
              <NavLink aria-label="Log in" className="site-login-link" to="/login">
                <LogIn size={15} aria-hidden="true" />
                <span>Log in</span>
              </NavLink>
              <NavLink aria-label="Sign up" className="site-signup-link" to="/signup">
                <UserPlus size={15} aria-hidden="true" />
                <span>Sign up</span>
              </NavLink>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
