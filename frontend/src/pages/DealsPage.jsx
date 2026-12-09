import { ArrowRight, Bike, Tag } from "lucide-react";
import { Link } from "react-router-dom";
import { MealCard } from "../components/cards/Cards";
import { MEALS } from "../data/catalog";
import { FREE_DELIVERY_THRESHOLD } from "../utils/deliveryFee";
import { formatCurrency } from "../utils/formatCurrency";

const valueMeals = MEALS.filter((meal) => meal.price < 1000).slice(0, 4);

export default function DealsPage() {
  return (
    <main className="app-page deals-page">
      <section className="page-heading">
        <p className="eyebrow">Good food, better value</p>
        <h1>Deals worth digging into</h1>
        <p>Find wallet-friendly favourites and save on delivery when you order more.</p>
      </section>

      <section className="deal-highlights" aria-label="Current offers">
        <article className="deal-highlight">
          <span className="deal-icon"><Bike size={21} /></span>
          <div>
            <p className="eyebrow">FREE DELIVERY</p>
            <h2>Delivery is on us from {formatCurrency(FREE_DELIVERY_THRESHOLD)}</h2>
            <p>Your delivery fee is waived when your meal subtotal reaches {formatCurrency(FREE_DELIVERY_THRESHOLD)}.</p>
          </div>
          <Link to="/menu" aria-label="Browse meals for free delivery"><ArrowRight size={19} /></Link>
        </article>
        <article className="deal-highlight deal-highlight-value">
          <span className="deal-icon"><Tag size={21} /></span>
          <div>
            <p className="eyebrow">BUDGET-FRIENDLY PICKS</p>
            <h2>Good meals under {formatCurrency(1000)}</h2>
            <p>Explore satisfying dishes at friendly prices from our sample kitchens.</p>
          </div>
          <a href="#value-picks" aria-label="See budget-friendly meals"><ArrowRight size={19} /></a>
        </article>
      </section>

      <section className="deal-meals-section" id="value-picks">
        <div className="section-head">
          <div>
            <h2 className="section-title">Value picks</h2>
            <p className="section-sub">Meals under {formatCurrency(1000)} from the current menu.</p>
          </div>
          <Link className="view-all" to="/menu">Browse full menu <ArrowRight size={15} /></Link>
        </div>
        <div className="menu-meal-grid">
          {valueMeals.map((meal) => <MealCard key={meal.id} meal={meal} />)}
        </div>
      </section>
      <p className="deal-demo-note">Promotions and prices shown here use local demo data; no coupon codes or external offers are connected.</p>
    </main>
  );
}
