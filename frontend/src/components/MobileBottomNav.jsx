import { ClipboardList, House, MapPin, Plus, Settings, ShoppingCart } from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import "./MobileBottomNav.css";

function navClassName({ isActive }) {
  return `mobile-bottom-nav-link${isActive ? " active" : ""}`;
}

export default function MobileBottomNav() {
  return (
    <nav aria-label="Mobile navigation" className="mobile-bottom-nav">
      <NavLink className={navClassName} end to="/">
        <House aria-hidden="true" size={19} />
        <span>Home</span>
      </NavLink>
      <NavLink className={navClassName} to="/restaurants">
        <MapPin aria-hidden="true" size={19} />
        <span>Restaurants</span>
      </NavLink>
      <Link aria-label="Open menu" className="mobile-bottom-nav-menu" to="/menu">
        <span className="mobile-bottom-nav-menu-icon">
          <ShoppingCart aria-hidden="true" size={23} />
          <Plus aria-hidden="true" className="mobile-bottom-nav-plus" size={12} />
        </span>
        <span>Menu</span>
      </Link>
      <NavLink className={navClassName} to="/orders">
        <ClipboardList aria-hidden="true" size={19} />
        <span>Orders</span>
      </NavLink>
      <NavLink className={navClassName} to="/account">
        <Settings aria-hidden="true" size={19} />
        <span>Account</span>
      </NavLink>
    </nav>
  );
}
