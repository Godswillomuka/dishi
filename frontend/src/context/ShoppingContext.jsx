import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

const ShoppingContext = createContext(null);

export function ShoppingProvider({ children }) {
  const [items, setItems] = useState([]);
  const [favorites] = useState(() => new Set());
  const [isCartOpen, setCartOpen] = useState(false);
  const [activeMeal, setActiveMeal] = useState(null);
  const [toastMessage, setToastMessage] = useState("");
  const [lastOrder, setLastOrder] = useState(null);
  const toastTimer = useRef(null);

  const notify = useCallback((message) => {
    setToastMessage(message);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMessage(""), 2800);
  }, []);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  const addItem = useCallback((meal, customizations = {}) => {
    const extras = customizations.extras ?? [];
    const spiceLevel = customizations.spiceLevel ?? "Regular";
    const notes = customizations.notes?.trim() ?? "";
    const key = [
      meal.id,
      spiceLevel,
      extras.map((extra) => extra.name).sort().join(","),
      notes,
    ].join(":");

    setItems((currentItems) => {
      const currentItem = currentItems.find((item) => item.key === key);
      if (currentItem) {
        return currentItems.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }

      return [...currentItems, { key, meal, quantity: 1, spiceLevel, extras, notes }];
    });
    notify(`${meal.name} added to your bag`);
  }, [notify]);

  const changeQuantity = useCallback((key, change) => {
    setItems((currentItems) =>
      currentItems
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + change } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }, []);

  const removeItem = useCallback((key) => {
    setItems((currentItems) => currentItems.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);
  const recordOrder = useCallback((order) => setLastOrder(order), []);

  const requestFavoriteAccess = useCallback((meal) => {
    notify(`Favourites need an account. Demo sign-in cannot save ${meal.name} yet.`);
  }, [notify]);

  const itemCount = items.reduce((total, item) => total + item.quantity, 0);

  return (
    <ShoppingContext.Provider
      value={{
        items,
        itemCount,
        favorites,
        isCartOpen,
        activeMeal,
        toastMessage,
        lastOrder,
        addItem,
        changeQuantity,
        removeItem,
        clearCart,
        recordOrder,
        requestFavoriteAccess,
        notify,
        openCart: () => setCartOpen(true),
        closeCart: () => setCartOpen(false),
        openMeal: setActiveMeal,
        closeMeal: () => setActiveMeal(null),
      }}
    >
      {children}
    </ShoppingContext.Provider>
  );
}

export function useShopping() {
  const context = useContext(ShoppingContext);
  if (!context) {
    throw new Error("useShopping must be used within a ShoppingProvider");
  }
  return context;
}
