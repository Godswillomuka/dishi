import { ChevronRight, Clock, Heart, Plus, Star } from "lucide-react";
import { Link } from "react-router-dom";
import { useShopping } from "../../context/useShopping";
import { formatCurrency } from "../../utils/formatCurrency";
import "./Cards.css";

export function MealCard({ meal }) {
  const { addItem, favorites, isAuthenticated, openMeal, toggleFavorite } = useShopping();
  const isFavorite = favorites.has(meal.id);

  return (
    <article className="meal-card">
      <div className="meal-media">
        <button
          className="meal-preview"
          type="button"
          onClick={() => openMeal(meal)}
          aria-label={`View ${meal.name}`}
        >
          <img src={meal.image} alt={meal.name} />
        </button>
        <span className="rating-pill">
          <Star size={12} className="star-filled" /> {meal.rating}
        </span>
        <button
          className={`fav-btn${isFavorite ? " is-favorite" : ""}`}
          type="button"
          onClick={() => toggleFavorite(meal)}
          aria-pressed={isFavorite}
          aria-label={isFavorite
            ? `Remove ${meal.name} from favourites`
            : isAuthenticated
              ? `Add ${meal.name} to favourites`
              : `Sign in to save ${meal.name} to favourites`}
          title={isFavorite
            ? "Remove from favourites"
            : isAuthenticated
              ? "Save to favourites"
              : "Sign in to save favourites"}
        >
          <Heart size={16} />
        </button>
      </div>

      <div className="meal-body">
        <button
          className="meal-name meal-name-button"
          type="button"
          onClick={() => openMeal(meal)}
        >
          {meal.name}
        </button>
        <p className="meal-restaurant">{meal.restaurant}</p>
        <p className="meal-price">{formatCurrency(meal.price)}</p>

        <div className="meal-foot">
          <span className="meal-time">
            <Clock size={13} /> {meal.time}
          </span>
          <button
            className="add-btn"
            type="button"
            onClick={() => addItem(meal)}
            aria-label={`Add ${meal.name} to bag`}
          >
            <Plus size={16} />
          </button>
        </div>
      </div>
    </article>
  );
}

export function RestaurantCard({ restaurant }) {
  return (
    <Link className="restaurant-card" to={`/restaurants/${restaurant.slug}`}>
      <div className="restaurant-banner">
        <img src={restaurant.image} alt="" />
        <span className="restaurant-logo" aria-hidden="true">{restaurant.logoText}</span>
      </div>
      <div className="restaurant-body">
        <div className="restaurant-info">
          <h3>{restaurant.name}</h3>
          <p className="restaurant-rating">
            <Star size={13} className="star-filled" /> {restaurant.rating}
            <span>({restaurant.reviews})</span>
          </p>
          <p className="restaurant-time">
            <Clock size={13} /> {restaurant.time}
          </p>
        </div>
        <span className="chevron-btn" aria-hidden="true">
          <ChevronRight size={16} />
        </span>
      </div>
    </Link>
  );
}
