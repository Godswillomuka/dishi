import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal } from "lucide-react";
import { RestaurantCard } from "../components/cards/Cards";
import { CATEGORIES, RESTAURANTS } from "../data/catalog";

const CUISINES = ["All", ...CATEGORIES.map((category) => category.name)];

export default function RestaurantsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("q") ?? "";
  const [cuisine, setCuisine] = useState("All");
  const [deliveryTime, setDeliveryTime] = useState("any");
  const [rating, setRating] = useState("any");
  const [visibleCount, setVisibleCount] = useState(3);

  const filteredRestaurants = useMemo(() => RESTAURANTS.filter((restaurant) => {
    const matchesQuery = `${restaurant.name} ${restaurant.cuisine}`
      .toLowerCase()
      .includes(query.trim().toLowerCase());
    const matchesCuisine = cuisine === "All" || restaurant.cuisineTags.includes(cuisine);
    const matchesTime = deliveryTime === "any" || restaurant.deliveryMinutes <= Number(deliveryTime);
    const matchesRating = rating === "any" || restaurant.rating >= Number(rating);
    return matchesQuery && matchesCuisine && matchesTime && matchesRating;
  }), [cuisine, deliveryTime, query, rating]);

  useEffect(() => {
    setVisibleCount(3);
  }, [cuisine, deliveryTime, query, rating]);

  return (
    <main className="app-page">
      <section className="page-heading">
        <p className="eyebrow">Good food is close</p>
        <h1>Restaurants near you</h1>
        <p>Find a new favourite from kitchens serving your neighbourhood.</p>
      </section>

      <section className="restaurant-filter-panel" aria-label="Filter restaurants">
        <div className="filter-toolbar">
          <div className="filter-pills" aria-label="Cuisine">
            {CUISINES.map((item) => (
              <button
                className={`filter-pill${cuisine === item ? " selected" : ""}`}
                key={item}
                onClick={() => setCuisine(item)}
                type="button"
              >
                {item}
              </button>
            ))}
          </div>
          <label className="select-filter">
            <SlidersHorizontal size={15} />
            <span className="sr-only">Maximum delivery time</span>
            <select value={deliveryTime} onChange={(event) => setDeliveryTime(event.target.value)}>
              <option value="any">Any delivery time</option>
              <option value="20">Under 20 min</option>
              <option value="25">Under 25 min</option>
              <option value="30">Under 30 min</option>
            </select>
          </label>
          <label className="select-filter">
            <span className="sr-only">Minimum restaurant rating</span>
            <select value={rating} onChange={(event) => setRating(event.target.value)}>
              <option value="any">Any rating</option>
              <option value="4.5">4.5 and up</option>
              <option value="4.8">4.8 and up</option>
            </select>
          </label>
        </div>
      </section>

      <div className="listing-summary">
        <h2>Popular kitchens</h2>
        <span>{filteredRestaurants.length} {filteredRestaurants.length === 1 ? "restaurant" : "restaurants"}</span>
      </div>

      {filteredRestaurants.length > 0 ? (
        <>
          <div className="restaurant-grid">
            {filteredRestaurants.slice(0, visibleCount).map((restaurant) => (
              <RestaurantCard key={restaurant.slug} restaurant={restaurant} />
            ))}
          </div>
          {visibleCount < filteredRestaurants.length && (
            <button
              className="button button-outline restaurant-load-more"
              type="button"
              onClick={() => setVisibleCount((count) => Math.min(count + 3, filteredRestaurants.length))}
            >
              Show {Math.min(3, filteredRestaurants.length - visibleCount)} more restaurants
            </button>
          )}
        </>
      ) : (
        <div className="empty-state">
          <h2>No kitchens found</h2>
          <p>Try a different search or clear one of your filters.</p>
          <button
            className="button button-outline"
            type="button"
            onClick={() => {
              setSearchParams({});
              setCuisine("All");
              setDeliveryTime("any");
              setRating("any");
            }}
          >
            Clear filters
          </button>
        </div>
      )}
    </main>
  );
}
