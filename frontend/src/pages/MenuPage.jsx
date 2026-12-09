import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { MealCard } from "../components/cards/Cards";
import { CATEGORIES, MEALS } from "../data/catalog";

export default function MenuPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [sort, setSort] = useState("popular");
  const selectedCategory = searchParams.get("category") ?? "All";
  const query = searchParams.get("q") ?? "";

  const meals = useMemo(() => {
    const filteredMeals = MEALS.filter((meal) => {
      const matchesCategory = selectedCategory === "All" || meal.category === selectedCategory;
      const matchesQuery = `${meal.name} ${meal.restaurant} ${meal.category}`
        .toLowerCase()
        .includes(query.toLowerCase());
      return matchesCategory && matchesQuery;
    });

    return filteredMeals.sort((first, second) => {
      if (sort === "fastest") return first.deliveryMinutes - second.deliveryMinutes;
      if (sort === "price-low") return first.price - second.price;
      return second.rating - first.rating;
    });
  }, [query, selectedCategory, sort]);

  function chooseCategory(category) {
    const nextParams = new URLSearchParams(searchParams);
    if (category === "All") nextParams.delete("category");
    else nextParams.set("category", category);
    setSearchParams(nextParams);
  }

  return (
    <main className="app-page">
      <section className="page-heading menu-heading">
        <p className="eyebrow">Made fresh, delivered fast</p>
        <h1>Find your next favourite</h1>
        <p>Browse crowd-pleasing dishes from the best kitchens around you.</p>
      </section>

      <div className="menu-category-strip" aria-label="Filter menu by category">
        <button
          className={`menu-category-chip${selectedCategory === "All" ? " selected" : ""}`}
          onClick={() => chooseCategory("All")}
          type="button"
        >
          All meals
        </button>
        {CATEGORIES.map((category) => (
          <button
            className={`menu-category-chip${selectedCategory === category.name ? " selected" : ""}`}
            key={category.name}
            onClick={() => chooseCategory(category.name)}
            type="button"
          >
            <img src={category.image} alt="" />
            {category.name}
          </button>
        ))}
      </div>

      <div className="menu-toolbar">
        <div>
          <h2>{selectedCategory === "All" ? "Popular meals" : selectedCategory}</h2>
          <p>{meals.length} delicious options to choose from</p>
        </div>
        <label className="sort-control">
          <span>Sort by</span>
          <select value={sort} onChange={(event) => setSort(event.target.value)}>
            <option value="popular">Popular</option>
            <option value="fastest">Fastest</option>
            <option value="price-low">Price: Low to High</option>
          </select>
        </label>
      </div>

      {meals.length > 0 ? (
        <div className="menu-meal-grid">
          {meals.map((meal) => <MealCard key={meal.id} meal={meal} />)}
        </div>
      ) : (
        <div className="empty-state">
          <h2>No meals found</h2>
          <p>Try a different search or pick another category.</p>
          <button className="button button-outline" type="button" onClick={() => chooseCategory("All")}>
            Browse all meals
          </button>
        </div>
      )}
    </main>
  );
}
