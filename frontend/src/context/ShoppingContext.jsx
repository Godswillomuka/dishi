import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

const DEMO_ACCOUNTS_KEY = "dishi-demo-accounts";
const DEMO_SESSION_KEY = "dishi-demo-session";
const ShoppingContext = createContext(null);

export function ShoppingProvider({ children }) {
  const [items, setItems] = useState([]);
  const [accounts, setAccounts] = useState(() => {
    const savedAccounts = window.localStorage.getItem(DEMO_ACCOUNTS_KEY);
    return savedAccounts ? JSON.parse(savedAccounts) : {};
  });
  const [activeIdentity, setActiveIdentity] = useState(
    () => window.localStorage.getItem(DEMO_SESSION_KEY) ?? "",
  );
  const [favorites] = useState(() => new Set());
  const [isCartOpen, setCartOpen] = useState(false);
  const [activeMeal, setActiveMeal] = useState(null);
  const [toastMessage, setToastMessage] = useState("");
  const [lastOrder, setLastOrder] = useState(null);
  const toastTimer = useRef(null);
  const account = accounts[activeIdentity] ?? null;
  const isAuthenticated = Boolean(account);

  const notify = useCallback((message) => {
    setToastMessage(message);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMessage(""), 2800);
  }, []);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  useEffect(() => {
    window.localStorage.setItem(DEMO_ACCOUNTS_KEY, JSON.stringify(accounts));
  }, [accounts]);

  useEffect(() => {
    if (activeIdentity && accounts[activeIdentity]) {
      window.localStorage.setItem(DEMO_SESSION_KEY, activeIdentity);
    } else {
      window.localStorage.removeItem(DEMO_SESSION_KEY);
      if (activeIdentity) setActiveIdentity("");
    }
  }, [activeIdentity, accounts]);

  const createDemoAccount = useCallback((identity) => {
    const normalizedIdentity = identity.trim().toLowerCase().replace(/\s+/g, "");
    if (!normalizedIdentity || accounts[normalizedIdentity]) return false;

    const displayName = normalizedIdentity.includes("@")
      ? normalizedIdentity.split("@")[0]
      : "Dishi member";
    setAccounts((currentAccounts) => ({
      ...currentAccounts,
      [normalizedIdentity]: {
        identity: normalizedIdentity,
        displayName,
        walletBalance: 0,
        walletTransactions: [],
        orders: [],
      },
    }));
    setActiveIdentity(normalizedIdentity);
    return true;
  }, [accounts]);

  const signInDemoAccount = useCallback((identity) => {
    const normalizedIdentity = identity.trim().toLowerCase().replace(/\s+/g, "");
    if (!accounts[normalizedIdentity]) return false;
    setActiveIdentity(normalizedIdentity);
    return true;
  }, [accounts]);

  const signOutDemoAccount = useCallback(() => setActiveIdentity(""), []);

  const addWalletFunds = useCallback((amount) => {
    if (!account || !Number.isFinite(amount) || amount <= 0) return false;
    setAccounts((currentAccounts) => {
      const currentAccount = currentAccounts[activeIdentity];
      if (!currentAccount) return currentAccounts;
      return {
        ...currentAccounts,
        [activeIdentity]: {
          ...currentAccount,
          walletBalance: currentAccount.walletBalance + amount,
          walletTransactions: [
            {
              id: `wallet-${Date.now()}`,
              type: "credit",
              amount,
              description: "Demo wallet top-up",
              createdAt: new Date().toISOString(),
            },
            ...currentAccount.walletTransactions,
          ],
        },
      };
    });
    return true;
  }, [account, activeIdentity]);

  const debitWallet = useCallback((amount, reference) => {
    if (!account || !Number.isFinite(amount) || amount <= 0 || account.walletBalance < amount) {
      return false;
    }
    setAccounts((currentAccounts) => {
      const currentAccount = currentAccounts[activeIdentity];
      if (!currentAccount || currentAccount.walletBalance < amount) return currentAccounts;
      return {
        ...currentAccounts,
        [activeIdentity]: {
          ...currentAccount,
          walletBalance: currentAccount.walletBalance - amount,
          walletTransactions: [
            {
              id: `wallet-${Date.now()}`,
              type: "debit",
              amount,
              description: reference,
              createdAt: new Date().toISOString(),
            },
            ...currentAccount.walletTransactions,
          ],
        },
      };
    });
    return true;
  }, [account, activeIdentity]);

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
  const recordOrder = useCallback((order) => {
    setLastOrder(order);
    const historyOrder = {
      id: order.id,
      items: order.items.map((item, index) => ({
        key: `${order.id}-${index}`,
        meal: {
          id: item.meal.id,
          name: item.meal.name,
          price: item.meal.price,
          restaurant: item.meal.restaurant,
        },
        quantity: item.quantity,
        extras: item.extras.map(({ name, price }) => ({ name, price })),
      })),
      subtotal: order.subtotal,
      deliveryFee: order.deliveryFee,
      payment: order.payment,
      placedAt: order.placedAt,
    };
    setAccounts((currentAccounts) => {
      const currentAccount = currentAccounts[activeIdentity];
      if (!currentAccount) return currentAccounts;
      return {
        ...currentAccounts,
        [activeIdentity]: {
          ...currentAccount,
          orders: [historyOrder, ...currentAccount.orders],
        },
      };
    });
  }, [activeIdentity]);

  const requestFavoriteAccess = useCallback((meal) => {
    notify(`Favourites need an account. Demo sign-in cannot save ${meal.name} yet.`);
  }, [notify]);

  const itemCount = items.reduce((total, item) => total + item.quantity, 0);

  return (
    <ShoppingContext.Provider
      value={{
        items,
        itemCount,
        account,
        isAuthenticated,
        walletBalance: account?.walletBalance ?? 0,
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
        createDemoAccount,
        signInDemoAccount,
        signOutDemoAccount,
        addWalletFunds,
        debitWallet,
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
