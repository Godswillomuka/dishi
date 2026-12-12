// import React from "react";

function RestaurantHeader({ restaurant }) {
  return (
    <header className="restaurant-header">
      <h1 className="restaurant-name">{restaurant.name}</h1>
      <p className="restaurant-description">{restaurant.description}</p>
    </header>
  );
}

export default RestaurantHeader;