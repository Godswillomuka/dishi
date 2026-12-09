import { useMemo, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { ArrowLeft, Clock, MapPin, Star } from "lucide-react";
import { MealCard } from "../components/cards/Cards";
import { MEALS, RESTAURANTS } from "../data/catalog";

export default function RestaurantDetailPage() {
  const { slug } = useParams();
  const restaurant = RESTAURANTS.find((item) => item.slug === slug);
  const [activeCategory, setActiveCategory] = useState("All");
  const restaurantMeals = useMemo(
    () => MEALS.filter((meal) => meal.restaurantSlug === slug),
    [slug],
  );
  const categories = ["All", ...new Set(restaurantMeals.map((meal) => meal.category))];

  if (!restaurant) return <Navigate to="/restaurants" replace />;

  const visibleMeals = activeCategory === "All"
    ? restaurantMeals
    : restaurantMeals.filter((meal) => meal.category === activeCategory);

  return (
    <main className="restaurant-detail-page">
      <section className="store-hero">
        <img className="store-cover" src={restaurant.image} alt="" />
        <div className="store-cover-shade" />
        <div className="store-hero-content">
          <Link className="back-link" to="/restaurants"><ArrowLeft size={16} /> All restaurants</Link>
          <span className="store-logo-large">{restaurant.logoText}</span>
          <div className="store-heading">
            <p className="eyebrow">LOCAL FAVOURITE</p>
            <h1>{restaurant.name}</h1>
            <p>{restaurant.description}</p>
            <div className="store-meta">
              <span><Star size={15} className="star-filled" /> {restaurant.rating} <small>{restaurant.reviews}</small></span>
              <span><Clock size={15} /> {restaurant.time}</span>
              <span><MapPin size={15} /> Nairobi</span>
            </div>
          </div>
        </div>
      </section>

      <section className="app-page store-menu-section">
        <div className="store-menu-title">
          <div>
            <p className="eyebrow">ORDER SOMETHING GOOD</p>
            <h2>Our menu</h2>
          </div>
          <span>{restaurantMeals.length} items</span>
        </div>
        <nav className="store-category-tabs" aria-label="Menu categories">
          {categories.map((category) => (
            <button
              className={activeCategory === category ? "selected" : ""}
              key={category}
              onClick={() => setActiveCategory(category)}
              type="button"
            >
              {category}
            </button>
          ))}
        </nav>
        {visibleMeals.length > 0 ? (
          <div className="store-meal-grid">
            {visibleMeals.map((meal) => <MealCard key={meal.id} meal={meal} />)}
          </div>
        ) : (
          <div className="empty-state"><p>No meals are listed in this category yet.</p></div>
        )}
      </section>
    </main>
  );
}
