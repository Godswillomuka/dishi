import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { Search, ShoppingBag } from "lucide-react";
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
  const navigate = useNavigate();
  const { itemCount, openCart } = useShopping();

  function submitSearch(event) {
    event.preventDefault();
    navigate(`/menu?q=${encodeURIComponent(query.trim())}`);
  }

  return (
    <header className="site-header">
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

        <div className="site-header-actions">
          <form className="site-search" onSubmit={submitSearch} role="search">
            <Search size={16} aria-hidden="true" />
            <input
              aria-label="Search meals and restaurants"
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search meals or restaurants"
              value={query}
            />
          </form>

          <button
            className="site-cart-button"
            type="button"
            onClick={openCart}
            aria-label={`Open bag, ${itemCount} items`}
          >
            <ShoppingBag size={20} />
            {itemCount > 0 && <span className="site-cart-count">{itemCount}</span>}
          </button>
          <NavLink className="site-login-link" to="/login">Log in</NavLink>
          <NavLink className="site-signup-link" to="/signup">Sign up</NavLink>
        </div>
      </div>
    </header>
  );
}
