import { useEffect } from "react";
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import CartDrawer from "./components/CartDrawer";
import FloatingCartButton from "./components/FloatingCartButton";
import Footer from "./components/Footer";
import MobileBottomNav from "./components/MobileBottomNav";
import MealDetailModal from "./components/MealDetailModal";
import SiteHeader from "./components/SiteHeader";
import ToastViewport from "./components/ToastViewport";
import { ShoppingProvider } from "./context/ShoppingContext";
import { useShopping } from "./context/useShopping";
import Home from "./pages/Home";
import AuthPage from "./pages/AuthPage";
import CheckoutPage from "./pages/CheckoutPage";
import DealsPage from "./pages/DealsPage";
import CustomerDashboard from "./pages/dashboards/customer/CustomerDashboard";
import RestaurantDashboard from "./pages/dashboards/restaurant/RestaurantDashboard";
import MenuPage from "./pages/MenuPage";
import NotFoundPage from "./pages/NotFoundPage";
import OrdersPage from "./pages/OrdersPage";
import OrderTrackingPage from "./pages/OrderTrackingPage";
import RestaurantDetailPage from "./pages/RestaurantDetailPage";
import RestaurantsPage from "./pages/RestaurantsPage";
import "./App.css";

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (target) {
        target.scrollIntoView();
        return;
      }
    }

    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [pathname, hash]);

  return null;
}

function RequireAccount() {
  const { isAuthenticated, signOutRedirectPending } = useShopping();
  const location = useLocation();

  return isAuthenticated
    ? <Outlet />
    : signOutRedirectPending
      ? <Navigate to="/" replace />
    : <Navigate
      to="/login"
      replace
      state={{ from: location }}
    />;
}

function RequireVerifiedEmail() {
  const { account } = useShopping();
  const location = useLocation();

  return account?.emailVerified
    ? <Outlet />
    : <Navigate to="/account" replace state={{ from: location, verifyEmail: true }} />;
}

function AppLayout() {
  const { clearSignOutRedirect, signOutRedirectPending } = useShopping();
  const { pathname } = useLocation();

  useEffect(() => {
    if (pathname === "/" && signOutRedirectPending) {
      clearSignOutRedirect();
    }
  }, [clearSignOutRedirect, pathname, signOutRedirectPending]);

  return (
    <div className="app-shell">
      <SiteHeader />
      <Outlet />
      <Footer />
      <MobileBottomNav />
      <FloatingCartButton />
      <CartDrawer />
      <MealDetailModal />
      <ToastViewport />
    </div>
  );
}

function AuthLayout() {
  useEffect(() => {
    document.documentElement.classList.add("auth-route");
    return () => document.documentElement.classList.remove("auth-route");
  }, []);

  return (
    <>
      <div className="auth-layout"><Outlet /></div>
      <ToastViewport />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <ShoppingProvider>
        <Routes>
          <Route element={<AuthLayout />}>
            <Route path="login" element={<AuthPage />} />
            <Route path="signup" element={<AuthPage mode="signup" />} />
          </Route>
          <Route path="restaurant-dashboard" element={<RestaurantDashboard />} />
          <Route element={<AppLayout />}>
            <Route index element={<Home />} />
            <Route path="restaurants" element={<RestaurantsPage />} />
            <Route path="restaurants/:slug" element={<RestaurantDetailPage />} />
            <Route path="menu" element={<MenuPage />} />
            <Route path="deals" element={<DealsPage />} />
            <Route element={<RequireAccount />}>
              <Route path="account" element={<CustomerDashboard />} />
              <Route element={<RequireVerifiedEmail />}>
                <Route path="orders" element={<OrdersPage />} />
                <Route path="orders/:id" element={<OrderTrackingPage />} />
                <Route path="checkout" element={<CheckoutPage />} />
              </Route>
            </Route>
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </ShoppingProvider>
    </BrowserRouter>
  );
}
