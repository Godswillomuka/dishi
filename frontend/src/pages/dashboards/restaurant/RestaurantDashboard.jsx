import { useMemo, useState } from "react";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Bell,
  CalendarDays,
  Check,
  ChevronDown,
  Download,
  ExternalLink,
  LayoutDashboard,
  MapPin,
  Minus,
  MoreHorizontal,
  Package,
  Plus,
  Search,
  Settings,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Store,
  Table2,
  TrendingUp,
  UserRound,
  Users,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";
import { MEALS } from "../../../data/catalog";
import { formatCurrency } from "../../../utils/formatCurrency";
import RestaurantHeader from "./RestaurantHeader";
import "./RestaurantDashboard.css";

const navigation = [
  { label: "Dashboard", target: "restaurant-overview", icon: LayoutDashboard },
  { label: "Orders", target: "restaurant-orders", icon: ShoppingBag, count: "6" },
  { label: "Tables", target: "restaurant-tables", icon: Table2 },
  { label: "Menu", target: "restaurant-menu", icon: UtensilsCrossed },
  { label: "Inventory", target: "restaurant-inventory", icon: Package },
  { label: "Reservations", target: "restaurant-reservations", icon: CalendarDays },
  { label: "Customers", target: "restaurant-customers", icon: Users },
  { label: "Staff", target: "restaurant-staff", icon: UserRound },
  { label: "Reports", target: "restaurant-reports", icon: BarChart3 },
  { label: "Settings", target: "restaurant-settings", icon: Settings },
];

const initialOrders = [
  { id: "OE 69820", customer: "Amina Hassan", items: "Grilled chicken bowl · 2 items", type: "Delivery", amount: 1240, status: "Ready" },
  { id: "OE 69819", customer: "Kevin Otieno", items: "Avocado garden salad · 1 item", type: "Dine-in", amount: 850, status: "Preparing" },
  { id: "OE 69818", customer: "Mary Kamau", items: "Chicken bowl · 3 items", type: "Takeaway", amount: 1780, status: "Pending" },
];

const initialReservations = [
  { id: "RS 2048", customer: "Michael Chen", guests: 4, date: "Today, 12:30 PM", table: "Table 5", status: "Confirmed" },
  { id: "RS 2047", customer: "Njeri Wanjiku", guests: 2, date: "Today, 1:00 PM", table: "Unassigned", status: "Pending" },
  { id: "RS 2046", customer: "David Ouma", guests: 6, date: "Today, 2:15 PM", table: "Table 2", status: "Confirmed" },
];

const popularItems = [
  { name: "Grilled chicken bowl", category: "Bowls", orders: 87, change: 3.5, image: MEALS.find((meal) => meal.id === "grilled-chicken-bowl")?.image },
  { name: "Avocado garden salad", category: "Salads", orders: 65, change: 1.5, image: MEALS.find((meal) => meal.id === "avocado-salad")?.image },
  { name: "Swahili coconut fish", category: "Seafood", orders: 42, change: -0.5, image: MEALS.find((meal) => meal.id === "swahili-coconut-fish")?.image },
  { name: "Mango smoothie", category: "Drinks", orders: 32, change: 0.3, image: MEALS.find((meal) => meal.id === "mango-smoothie")?.image },
];

const categories = ["All menu", ...new Set(MEALS
  .filter((meal) => meal.restaurantSlug === "green-kitchen")
  .map((meal) => meal.category))];

function RestaurantStat({ label, value, note, icon: Icon, tone, target, direction = "up" }) {
  const TrendIcon = direction === "down" ? ArrowDownRight : ArrowUpRight;

  return (
    <article className="rd-stat-card">
      <div className="rd-stat-heading">
        <span>{label}</span>
        <span className={`rd-stat-icon rd-tone-${tone}`}><Icon size={16} aria-hidden="true" /></span>
      </div>
      <strong className="rd-stat-value">{value}</strong>
      <p className="rd-stat-note">{note && <><TrendIcon size={13} aria-hidden="true" /> {note}</>}</p>
      <a aria-label={`View ${label.toLowerCase()} details`} className="rd-stat-link" href={`#${target}`}><ExternalLink size={13} /></a>
    </article>
  );
}

function SectionTitle({ title, description, action }) {
  return (
    <div className="rd-section-title">
      <div>
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {action}
    </div>
  );
}

function RestaurantDashboard() {
  const [activeNavigation, setActiveNavigation] = useState("Dashboard");
  const [selectedPeriod, setSelectedPeriod] = useState("1W");
  const [search, setSearch] = useState("");
  const [orders, setOrders] = useState(initialOrders);
  const [reservations, setReservations] = useState(initialReservations);
  const [selectedCategory, setSelectedCategory] = useState("All menu");
  const [cart, setCart] = useState([]);
  const [showInsight, setShowInsight] = useState(false);
  const [notice, setNotice] = useState("");

  const menuItems = useMemo(() => MEALS.filter((meal) =>
    meal.restaurantSlug === "green-kitchen"
    && (selectedCategory === "All menu" || meal.category === selectedCategory)
    && `${meal.name} ${meal.category}`.toLowerCase().includes(search.toLowerCase()),
  ), [search, selectedCategory]);

  const filteredOrders = orders.filter((order) =>
    `${order.id} ${order.customer} ${order.type}`.toLowerCase().includes(search.toLowerCase()),
  );
  const cartTotal = cart.reduce((total, item) => total + item.meal.price * item.quantity, 0);
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  function advanceOrder(orderId) {
    setOrders((current) => current.map((order) => {
      if (order.id !== orderId) return order;
      const nextStatus = { Pending: "Preparing", Preparing: "Ready", Ready: "Completed" }[order.status];
      return { ...order, status: nextStatus ?? order.status };
    }));
  }

  function updateReservation(reservationId, status) {
    setReservations((current) => current.map((reservation) =>
      reservation.id === reservationId ? { ...reservation, status } : reservation,
    ));
  }

  function changeQuantity(meal, change) {
    setCart((current) => {
      const existing = current.find((item) => item.meal.id === meal.id);
      if (!existing && change > 0) return [...current, { meal, quantity: 1 }];
      return current.flatMap((item) => {
        if (item.meal.id !== meal.id) return [item];
        const quantity = item.quantity + change;
        return quantity > 0 ? [{ ...item, quantity }] : [];
      });
    });
  }

  function exportOrders() {
    const csvRows = [
      ["Order", "Customer", "Type", "Amount", "Status"],
      ...orders.map((order) => [order.id, order.customer, order.type, order.amount, order.status]),
    ];
    const csv = csvRows.map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\n");
    const file = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const fileUrl = URL.createObjectURL(file);
    const downloadLink = document.createElement("a");
    downloadLink.href = fileUrl;
    downloadLink.download = "green-kitchen-orders.csv";
    downloadLink.click();
    URL.revokeObjectURL(fileUrl);
  }

  function sendOrderToKitchen() {
    if (cart.length === 0) return;
    setNotice(`${cartCount} item${cartCount === 1 ? "" : "s"} sent to the kitchen.`);
    setCart([]);
    window.setTimeout(() => setNotice(""), 3200);
  }

  return (
    <div className="restaurant-dashboard">
      <aside className="rd-sidebar">
        <Link aria-label="Dishi home" className="rd-brand" to="/">
          Dishi<span>.</span>
        </Link>
        <div className="rd-restaurant-switcher">
          <span className="rd-restaurant-mark"><img alt="" src={popularItems[0].image} /></span>
          <span><strong>Green Kitchen</strong><small>Restaurant workspace</small></span>
          <ChevronDown size={15} aria-hidden="true" />
        </div>
        <nav aria-label="Restaurant dashboard navigation" className="rd-navigation">
          {navigation.map(({ label, target, icon: Icon, count }) => (
            <a
              aria-current={activeNavigation === label ? "page" : undefined}
              className={activeNavigation === label ? "active" : ""}
              href={`#${target}`}
              key={label}
              onClick={() => setActiveNavigation(label)}
            >
              <Icon size={16} aria-hidden="true" />
              <span>{label}</span>
              {count && <span className="rd-nav-count">{count}</span>}
            </a>
          ))}
        </nav>
        <div className="rd-sidebar-support">
          <img alt="" className="rd-support-image" src={popularItems[1].image} />
          <span className="rd-support-kicker">SUPPORT</span>
          <strong>Need a hand?</strong>
          <p>Our restaurant partner team is here to help.</p>
          <a href="mailto:hello@dishi.com?subject=Restaurant%20dashboard%20support">Contact support <ArrowRight size={13} /></a>
        </div>
        <Link className="rd-back-link" to="/">← Back to Dishi</Link>
      </aside>

      <div className="rd-main">
        <header className="rd-topbar">
          <p>Welcome back, Amina! Here’s what’s happening today.</p>
          <div className="rd-topbar-actions">
            <label className="rd-search">
              <Search size={15} aria-hidden="true" />
              <input
                aria-label="Search orders and menu"
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search"
                value={search}
              />
              <kbd>⌘ K</kbd>
            </label>
            <button aria-label="Notifications" className="rd-icon-button" type="button">
              <Bell size={17} />
              <span />
            </button>
            <div className="rd-profile">
              <span className="rd-profile-avatar">AW</span>
              <span><strong>Amina Wanjiku</strong><small>Restaurant owner</small></span>
              <ChevronDown size={14} aria-hidden="true" />
            </div>
          </div>
        </header>

        <main className="rd-content">
          <section className="rd-dashboard-heading" id="restaurant-overview">
            <RestaurantHeader restaurant={{ name: "Dashboard", description: "Green Kitchen · Nairobi, Kenya" }} />
            <div className="rd-heading-actions">
              <label className="rd-period-select">
                <span className="sr-only">Revenue period</span>
                <select onChange={(event) => setSelectedPeriod(event.target.value)} value={selectedPeriod}>
                  <option value="1D">Today</option>
                  <option value="1W">This week</option>
                  <option value="1M">This month</option>
                  <option value="6M">Last 6 months</option>
                </select>
                <ChevronDown size={14} aria-hidden="true" />
              </label>
              <button className="rd-button rd-button-light" onClick={exportOrders} type="button"><Download size={15} /> Export</button>
              <button className="rd-button rd-button-dark" onClick={() => setShowInsight((current) => !current)} type="button"><Sparkles size={15} /> Generate insights</button>
            </div>
          </section>

          {showInsight && (
            <section className="rd-insight-banner" aria-live="polite">
              <Sparkles size={17} />
              <p><strong>Today’s insight:</strong> Lunch orders are trending up. Keep your grilled chicken bowl and avocado salad stocked for the midday rush.</p>
              <button aria-label="Dismiss insight" onClick={() => setShowInsight(false)} type="button"><X size={15} /></button>
            </section>
          )}

          <section aria-label="Today's restaurant statistics" className="rd-stats-grid">
            <RestaurantStat label="Today's revenue" value={formatCurrency(12304)} note="3.5% vs. yesterday" icon={TrendingUp} tone="green" target="restaurant-reports" />
            <RestaurantStat label="Active orders" value="24" note="16 Delivery · 7 Dine-in · 1 Takeaway" icon={ShoppingBag} tone="orange" target="restaurant-orders" />
            <RestaurantStat label="Tables occupied" value="4 / 12" note="8 tables available" icon={Table2} tone="blue" target="restaurant-tables" direction="down" />
            <RestaurantStat label="Reservations today" value="2" note="12 upcoming guests" icon={CalendarDays} tone="purple" target="restaurant-reservations" />
          </section>

          <section className="rd-panel rd-menu-workspace" id="restaurant-menu">
            <SectionTitle
              title="Menu & quick order"
              description="Pick a guest favourite to start an in-house order"
              action={<button className="rd-button rd-button-light" onClick={() => { setSelectedCategory("All menu"); setSearch(""); }} type="button"><SlidersHorizontal size={14} /> Reset filters</button>}
            />
            <div className="rd-menu-categories" aria-label="Menu categories">
              {categories.map((category) => (
                <button aria-pressed={selectedCategory === category} className={selectedCategory === category ? "selected" : ""} key={category} onClick={() => setSelectedCategory(category)} type="button">
                  {category}<small>{category === "All menu" ? MEALS.filter((meal) => meal.restaurantSlug === "green-kitchen").length : MEALS.filter((meal) => meal.restaurantSlug === "green-kitchen" && meal.category === category).length}</small>
                </button>
              ))}
            </div>
            <div className="rd-menu-layout">
              <div className="rd-menu-grid">
                {menuItems.map((meal) => {
                  const inCart = cart.find((item) => item.meal.id === meal.id)?.quantity ?? 0;
                  return (
                    <article className="rd-menu-item" key={meal.id}>
                      <div className="rd-menu-image"><img alt={meal.name} loading="lazy" src={meal.image} /><span>{meal.category}</span></div>
                      <div className="rd-menu-item-content">
                        <div><h3>{meal.name}</h3><p>{meal.description}</p></div>
                        <div className="rd-menu-item-bottom"><strong>{formatCurrency(meal.price)}</strong><button aria-label={`Add ${meal.name} to order`} onClick={() => changeQuantity(meal, 1)} type="button"><Plus size={15} /> Add</button></div>
                        {inCart > 0 && <span className="rd-menu-in-cart">{inCart} in current order</span>}
                      </div>
                    </article>
                  );
                })}
                {menuItems.length === 0 && <p className="rd-empty-menu">No menu items match this category or search.</p>}
              </div>
              <aside aria-label="Current order" className="rd-current-order">
                <div className="rd-current-order-heading"><div><span className="rd-current-order-icon"><ShoppingBag size={15} /></span><span><strong>Current order</strong><small>{cartCount} items</small></span></div><button aria-label="Clear order" onClick={() => setCart([])} type="button"><X size={14} /></button></div>
                {cart.length > 0 ? (
                  <div className="rd-current-order-items">
                    {cart.map(({ meal, quantity }) => (
                      <div className="rd-current-order-item" key={meal.id}>
                        <span><strong>{meal.name}</strong><small>{formatCurrency(meal.price)} each</small></span>
                        <div><button aria-label={`Remove one ${meal.name}`} onClick={() => changeQuantity(meal, -1)} type="button"><Minus size={12} /></button><b>{quantity}</b><button aria-label={`Add one ${meal.name}`} onClick={() => changeQuantity(meal, 1)} type="button"><Plus size={12} /></button></div>
                      </div>
                    ))}
                  </div>
                ) : <p className="rd-order-empty">Choose menu items to start an order.</p>}
                <div className="rd-order-total"><span>Subtotal</span><strong>{formatCurrency(cartTotal)}</strong></div>
                <button className="rd-send-order" disabled={cart.length === 0} onClick={sendOrderToKitchen} type="button"><Check size={15} /> Send to kitchen</button>
                <p className="rd-order-footnote">In-house order preview · No payment is processed</p>
              </aside>
            </div>
          </section>

          <div className="rd-main-grid">
            <section className="rd-panel rd-revenue-panel" id="restaurant-reports">
              <SectionTitle
                title="Revenue overview"
                description="Track your restaurant's sales performance"
                action={<div aria-label="Chart range" className="rd-segmented-control">{["1D", "1W", "1M", "6M"].map((period) => <button aria-pressed={selectedPeriod === period} className={selectedPeriod === period ? "selected" : ""} key={period} onClick={() => setSelectedPeriod(period)} type="button">{period}</button>)}</div>}
              />
              <div className="rd-chart-legend"><span><i /> This week</span><span><i /> Last week</span></div>
              <div aria-label={`Revenue chart for ${selectedPeriod}`} className="rd-chart">
                <div className="rd-chart-y-labels"><span>80K</span><span>60K</span><span>40K</span><span>20K</span><span>0</span></div>
                <svg aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 700 210">
                  <defs><linearGradient id="rd-chart-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#287cf3" stopOpacity=".17" /><stop offset="1" stopColor="#287cf3" stopOpacity="0" /></linearGradient></defs>
                  <path className="rd-chart-gridline" d="M0 15H700 M0 58H700 M0 101H700 M0 144H700 M0 187H700" />
                  <path className="rd-chart-area" d="M0 135 L35 111 L70 126 L105 78 L140 96 L175 72 L210 106 L245 66 L280 83 L315 48 L350 87 L385 62 L420 95 L455 52 L490 75 L525 42 L560 69 L595 33 L630 58 L665 25 L700 47 V187 H0 Z" />
                  <path className="rd-chart-line rd-chart-line-previous" d="M0 154 L35 143 L70 148 L105 135 L140 139 L175 126 L210 141 L245 130 L280 137 L315 119 L350 133 L385 125 L420 140 L455 126 L490 131 L525 116 L560 128 L595 108 L630 120 L665 102 L700 111" />
                  <path className="rd-chart-line rd-chart-line-current" d="M0 135 L35 111 L70 126 L105 78 L140 96 L175 72 L210 106 L245 66 L280 83 L315 48 L350 87 L385 62 L420 95 L455 52 L490 75 L525 42 L560 69 L595 33 L630 58 L665 25 L700 47" />
                  <path className="rd-chart-today-line" d="M360 0V187" />
                </svg>
                <div className="rd-chart-x-labels"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span></div>
              </div>
            </section>

            <section className="rd-panel rd-orders-panel" id="restaurant-orders">
              <SectionTitle
                title="Orders"
                description="Orders being prepared today"
                action={<div aria-label="Order time range" className="rd-segmented-control">{["1D", "1W", "1M", "6M"].map((period) => <button aria-pressed={selectedPeriod === period} className={selectedPeriod === period ? "selected" : ""} key={period} onClick={() => setSelectedPeriod(period)} type="button">{period}</button>)}</div>}
              />
              <div className="rd-orders-total"><strong>24</strong><span>orders today</span></div>
              <div className="rd-order-channels">
                <div><span>Delivery</span><strong>16 <small>65%</small></strong><i><b style={{ width: "65%" }} /></i></div>
                <div><span>Dine-in</span><strong>7 <small>30%</small></strong><i><b style={{ width: "30%" }} /></i></div>
                <div><span>Takeaway</span><strong>1 <small>5%</small></strong><i><b style={{ width: "5%" }} /></i></div>
              </div>
              <div className="rd-recent-orders-heading"><h3>Recent orders</h3><a href="#restaurant-orders">View all <ArrowRight size={12} /></a></div>
              <div className="rd-orders-table-wrap">
                <table className="rd-table rd-orders-table">
                  <thead><tr><th>Order</th><th>Qty</th><th>Type</th><th>Price</th><th>Status</th></tr></thead>
                  <tbody>
                    {filteredOrders.map((order) => (
                      <tr key={order.id}>
                        <td><span className="rd-order-customer">{order.customer}</span><small>{order.id}</small></td>
                        <td>{order.items.split("·").at(-1)?.trim()}</td>
                        <td>{order.type}</td>
                        <td>{formatCurrency(order.amount)}</td>
                        <td><button className={`rd-status status-${order.status.toLowerCase()}`} onClick={() => advanceOrder(order.id)} title="Advance order status" type="button">{order.status}</button></td>
                      </tr>
                    ))}
                    {filteredOrders.length === 0 && <tr><td className="rd-empty-row" colSpan="5">No orders match your search.</td></tr>}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          <div className="rd-lower-grid">
            <section className="rd-panel rd-reservations-panel" id="restaurant-reservations">
              <SectionTitle
                title="Today's reservations"
                description="Manage your upcoming guests"
                action={<button className="rd-button rd-button-dark rd-add-reservation" onClick={() => setNotice("Reservation creation will be available when restaurant services are connected.")} type="button"><Plus size={14} /> Add reservation</button>}
              />
              <div className="rd-table-wrap">
                <table className="rd-table">
                  <thead><tr><th>Booking ID</th><th>Guest</th><th>Date & time</th><th>Table</th><th>Status</th><th aria-label="Actions" /></tr></thead>
                  <tbody>
                    {reservations.map((reservation) => (
                      <tr key={reservation.id}>
                        <td className="rd-booking-id">{reservation.id}</td>
                        <td><strong>{reservation.customer}</strong><small><Users size={11} /> {reservation.guests} guests</small></td>
                        <td>{reservation.date}</td>
                        <td>{reservation.table}</td>
                        <td><span className={`rd-reservation-status reservation-${reservation.status.toLowerCase()}`}>{reservation.status}</span></td>
                        <td><button aria-label={`More actions for ${reservation.customer}`} className="rd-more-button" onClick={() => updateReservation(reservation.id, reservation.status === "Confirmed" ? "Completed" : "Confirmed")} title="Toggle reservation status" type="button"><MoreHorizontal size={16} /></button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="rd-panel rd-popular-panel">
              <SectionTitle title="Popular items" description="Your best-selling menu items"               action={<div aria-label="Popular items range" className="rd-segmented-control">{["1D", "1W"].map((period) => <button aria-pressed={selectedPeriod === period} className={selectedPeriod === period ? "selected" : ""} key={period} onClick={() => setSelectedPeriod(period)} type="button">{period}</button>)}</div>} />
              <div className="rd-popular-list">
                {popularItems.map((item) => (
                  <div className="rd-popular-item" key={item.name}>
                    <img alt={item.name} loading="lazy" src={item.image} />
                    <span><strong>{item.name}</strong><small>{item.orders} orders</small></span>
                    <b className={item.change < 0 ? "negative" : ""}>{item.change < 0 ? <ArrowDownRight size={13} /> : <ArrowUpRight size={13} />}{Math.abs(item.change)}%</b>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <div className="rd-support-grid">
            <section className="rd-panel rd-table-occupancy" id="restaurant-tables">
              <SectionTitle title="Table occupancy" description="Floor status · 4 of 12 tables occupied" action={<a href="#restaurant-tables">Floor plan <ArrowRight size={13} /></a>} />
              <div className="rd-tables-grid">
                {Array.from({ length: 12 }, (_, index) => {
                  const tableNumber = index + 1;
                  const occupied = [2, 4, 7, 9].includes(tableNumber);
                  return <div className={occupied ? "occupied" : ""} key={tableNumber}><Table2 size={16} /><span>Table {tableNumber}</span><small>{occupied ? "Occupied" : "Available"}</small></div>;
                })}
              </div>
            </section>
            <section className="rd-panel rd-staff-panel" id="restaurant-staff">
              <SectionTitle title="On shift today" description="Your restaurant team" action={<a href="#restaurant-staff">Manage staff <ArrowRight size={13} /></a>} />
              <div className="rd-staff-list">
                {[["AW", "Amina Wanjiku", "Restaurant manager", "On shift"], ["JM", "James Mwangi", "Head chef", "On shift"], ["FN", "Faith Njeri", "Cashier", "Break"]].map(([initials, name, job, status]) => (
                  <div className="rd-staff-row" key={name}><span className="rd-staff-avatar">{initials}</span><span><strong>{name}</strong><small>{job}</small></span><i className={status === "Break" ? "on-break" : ""}>{status}</i></div>
                ))}
              </div>
            </section>
          </div>

          <div className="rd-lower-grid rd-final-panels">
            <section className="rd-panel rd-inventory-panel" id="restaurant-inventory">
              <SectionTitle title="Inventory watch" description="Items that need your attention" action={<a href="#restaurant-inventory">View inventory <ArrowRight size={13} /></a>} />
              <div className="rd-inventory-list">
                {[["Avocados", "4 units left", "Low stock", "low"], ["Chicken breast", "18 portions", "In stock", "good"], ["Mangoes", "2 units left", "Reorder soon", "low"]].map(([item, quantity, status, tone]) => (
                  <div className="rd-inventory-row" key={item}><span className={`rd-inventory-mark ${tone}`}><Package size={15} /></span><span><strong>{item}</strong><small>{quantity}</small></span><b className={tone}>{status}</b></div>
                ))}
              </div>
            </section>
            <section className="rd-panel rd-customer-panel" id="restaurant-customers">
              <SectionTitle title="Customer activity" description="Your guests are coming back" />
              <div className="rd-customer-metrics"><span><strong>1,248</strong><small>Returning customers</small></span><span><strong>68%</strong><small>Repeat order rate</small></span></div>
              <p><TrendingUp size={14} /> Returning visits are up <strong>8.2%</strong> this month</p>
            </section>
          </div>

          <section className="rd-panel rd-settings-panel" id="restaurant-settings">
            <div><span className="rd-settings-mark"><Store size={17} /></span><span><strong>Green Kitchen</strong><small><MapPin size={11} /> Westlands, Nairobi · Open until 10:00 PM</small></span></div>
            <span className="rd-open-status"><i /> Open</span>
            <a href="mailto:hello@dishi.com?subject=Restaurant%20profile%20update"><Settings size={14} /> Restaurant settings</a>
          </section>
          <div id="restaurant-reports-end" />
        </main>
      </div>
      {notice && <div className="rd-toast" role="status">{notice}</div>}
    </div>
  );
}

export default RestaurantDashboard;
