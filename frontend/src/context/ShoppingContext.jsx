import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { normalizePhoneNumber } from "../utils/normalizePhoneNumber";
import { ShoppingContext } from "./shoppingContext";

const DEMO_ACCOUNTS_KEY = "dishi-demo-accounts";
const DEMO_SESSION_KEY = "dishi-demo-session";
const DEMO_REVIEWS_KEY = "dishi-demo-reviews";
const ORDER_STATUS_FLOW = ["confirmed", "preparing", "picked-up", "delivered"];
const ORDER_STATUS_INTERVAL = 14_000;

function normalizeCountryCode(value = "") {
  const digits = value.replace(/\D/g, "");
  return digits.length > 0 && digits.length <= 4 ? `+${digits}` : null;
}

function getNormalizedPhone(countryCode = "", number = "") {
  if (!number.trim()) return "";

  const normalizedCountryCode = normalizeCountryCode(countryCode);
  const normalizedNumber = normalizePhoneNumber(number);
  if (!normalizedCountryCode || normalizedNumber.length < 6 || normalizedNumber.length > 14) {
    return null;
  }
  if (normalizedCountryCode === "+254" && normalizedNumber.length !== 9) {
    return null;
  }
  return `${normalizedCountryCode}${normalizedNumber}`;
}

function getAccountPhone(account) {
  return getNormalizedPhone(account.phoneCountryCode, account.phoneNumber);
}

function loadDemoAccounts() {
  const savedAccounts = window.localStorage.getItem(DEMO_ACCOUNTS_KEY);
  if (!savedAccounts) return {};

  const parsedAccounts = JSON.parse(savedAccounts);
  return Object.fromEntries(
    Object.entries(parsedAccounts).map(([identity, account]) => [
      identity,
      {
        ...account,
        username: account.username || account.displayName || "Dishi member",
        emailVerified: account.emailVerified ?? true,
        phoneCountryCode: account.phoneCountryCode ?? "+254",
        phoneNumber: normalizePhoneNumber(account.phoneNumber ?? ""),
        avatar: account.avatar ?? "",
        walletTransactions: account.walletTransactions ?? [],
        orders: Array.isArray(account?.orders) ? account.orders : [],
        notifications: account.notifications ?? [],
        notificationsReadAt: account.notificationsReadAt ?? null,
        reviewedOrderIds: account.reviewedOrderIds ?? [],
      },
    ]),
  );
}

function loadDemoState() {
  const accounts = loadDemoAccounts();
  const savedIdentity = window.localStorage.getItem(DEMO_SESSION_KEY) ?? "";
  return {
    accounts,
    activeIdentity: accounts[savedIdentity] ? savedIdentity : "",
  };
}

function persistDemoAccounts(accounts) {
  window.localStorage.setItem(DEMO_ACCOUNTS_KEY, JSON.stringify(accounts));
}

function loadDemoReviews() {
  const savedReviews = window.localStorage.getItem(DEMO_REVIEWS_KEY);
  return savedReviews ? JSON.parse(savedReviews) : [];
}

function withNotification(account, message) {
  const readAt = account.notificationsReadAt ? Date.parse(account.notificationsReadAt) : 0;
  const createdAt = new Date(Math.max(Date.now(), Number.isFinite(readAt) ? readAt + 1 : 0)).toISOString();

  return {
    ...account,
    notifications: [
      {
        id: `notification-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        message,
        createdAt,
      },
      ...(account.notifications ?? []),
    ].slice(0, 20),
  };
}

export function ShoppingProvider({ children }) {
  const [initialDemoState] = useState(loadDemoState);
  const [items, setItems] = useState([]);
  const [accounts, setAccounts] = useState(initialDemoState.accounts);
  const [reviews, setReviews] = useState(loadDemoReviews);
  const [activeIdentity, setActiveIdentity] = useState(initialDemoState.activeIdentity);
  const [favorites] = useState(() => new Set());
  const [isCartOpen, setCartOpen] = useState(false);
  const [activeMeal, setActiveMeal] = useState(null);
  const [toastMessage, setToastMessage] = useState("");
  const [lastOrder, setLastOrder] = useState(null);
  const toastTimer = useRef(null);
  const account = accounts[activeIdentity] ?? null;
  const isAuthenticated = Boolean(account);
  const unreadNotifications = account
    ? account.notifications.filter((notification) =>
      !account.notificationsReadAt
      || new Date(notification.createdAt) > new Date(account.notificationsReadAt),
    ).length
    : 0;

  useEffect(() => {
    const timers = [];

    Object.entries(accounts).forEach(([identity, savedAccount]) => {
      if (!Array.isArray(savedAccount?.orders)) return;
      savedAccount.orders.forEach((order) => {
        const statusIndex = ORDER_STATUS_FLOW.indexOf(order.status ?? "confirmed");
        if (statusIndex < 0 || statusIndex >= ORDER_STATUS_FLOW.length - 1) return;

        const statusUpdatedAt = Date.parse(order.statusUpdatedAt ?? order.placedAt);
        const delay = Math.max(0, statusUpdatedAt + ORDER_STATUS_INTERVAL - Date.now());
        const timer = window.setTimeout(() => {
          setAccounts((currentAccounts) => {
            const currentAccount = currentAccounts[identity];
            const currentOrder = currentAccount?.orders.find((savedOrder) => savedOrder.id === order.id);
            if (!currentAccount || !currentOrder) return currentAccounts;

            const currentStatusIndex = ORDER_STATUS_FLOW.indexOf(currentOrder.status ?? "confirmed");
            if (currentStatusIndex < 0 || currentStatusIndex >= ORDER_STATUS_FLOW.length - 1) {
              return currentAccounts;
            }

            const nextStatus = ORDER_STATUS_FLOW[currentStatusIndex + 1];
            const updatedAt = new Date().toISOString();
            const updatedAccount = {
              ...currentAccount,
              orders: currentAccount.orders.map((savedOrder) => savedOrder.id === order.id
                ? {
                  ...savedOrder,
                  status: nextStatus,
                  statusUpdatedAt: updatedAt,
                  ...(nextStatus === "delivered" ? { deliveredAt: updatedAt } : {}),
                }
                : savedOrder),
            };

            return nextStatus === "delivered"
              ? withNotification(
                updatedAccount,
                `Order ${order.id} has been delivered. Enjoy your meal, and we hope to serve you again soon!`,
              )
              : updatedAccount;
          });
        }, delay);
        timers.push(timer);
      });
    });

    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [accounts]);

  const notify = useCallback((message) => {
    setToastMessage(message);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMessage(""), 2800);
  }, []);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  useEffect(() => {
    persistDemoAccounts(accounts);
  }, [accounts]);

  useEffect(() => {
    window.localStorage.setItem(DEMO_REVIEWS_KEY, JSON.stringify(reviews));
  }, [reviews]);

  useEffect(() => {
    if (!activeIdentity) window.localStorage.removeItem(DEMO_SESSION_KEY);
  }, [activeIdentity]);

  const setActiveSession = useCallback((identity) => {
    if (identity) {
      window.localStorage.setItem(DEMO_SESSION_KEY, identity);
    } else {
      window.localStorage.removeItem(DEMO_SESSION_KEY);
    }
    setActiveIdentity(identity);
  }, []);

  const createDemoAccount = useCallback((identity, username, phoneCountryCode, phoneNumber) => {
    const normalizedIdentity = identity.trim().toLowerCase().replace(/\s+/g, "");
    const normalizedUsername = username.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedIdentity)) {
      return { success: false, reason: "invalid-email" };
    }
    if (!/^[a-zA-Z0-9._-]{3,24}$/.test(normalizedUsername)) {
      return { success: false, reason: "invalid-username" };
    }
    const normalizedPhone = getNormalizedPhone(phoneCountryCode, phoneNumber);
    if (!phoneNumber.trim() || normalizedPhone === null) {
      return { success: false, reason: "invalid-phone" };
    }
    if (accounts[normalizedIdentity]) {
      return { success: false, reason: "email-taken" };
    }
    if (Object.values(accounts).some(
      (savedAccount) => savedAccount.username.toLowerCase() === normalizedUsername.toLowerCase(),
    )) {
      return { success: false, reason: "username-taken" };
    }
    if (Object.values(accounts).some(
      (savedAccount) => getAccountPhone(savedAccount) === normalizedPhone,
    )) {
      return { success: false, reason: "phone-taken" };
    }

    const newAccount = withNotification({
      identity: normalizedIdentity,
      username: normalizedUsername,
      displayName: normalizedUsername,
      emailVerified: false,
      phoneCountryCode: normalizeCountryCode(phoneCountryCode) ?? "+254",
      phoneNumber: normalizePhoneNumber(phoneNumber),
      avatar: "",
      walletBalance: 0,
      walletTransactions: [],
      orders: [],
      notifications: [],
      notificationsReadAt: null,
      reviewedOrderIds: [],
    }, "Welcome to Dishi. Verify your email to unlock ordering.");
    const nextAccounts = {
      ...accounts,
      [normalizedIdentity]: newAccount,
    };
    persistDemoAccounts(nextAccounts);
    setAccounts(nextAccounts);
    setActiveSession(normalizedIdentity);
    return { success: true };
  }, [accounts, setActiveSession]);

  const signInDemoAccount = useCallback((identity, phoneCountryCode, phoneNumber) => {
    const normalizedIdentity = identity.trim().toLowerCase().replace(/\s+/g, "");
    const normalizedPhone = getNormalizedPhone(phoneCountryCode, phoneNumber);
    const matchedIdentity = accounts[normalizedIdentity]
      ? normalizedIdentity
      : normalizedPhone && normalizedPhone !== null
        ? Object.entries(accounts).find(([, savedAccount]) =>
          getAccountPhone(savedAccount) === normalizedPhone,
        )?.[0]
        : "";
    if (!matchedIdentity) return false;
    setAccounts((currentAccounts) => {
      const currentAccount = currentAccounts[matchedIdentity];
      if (!currentAccount) return currentAccounts;
      return {
        ...currentAccounts,
        [matchedIdentity]: withNotification(currentAccount, "You signed in to your Dishi account."),
      };
    });
    setActiveSession(matchedIdentity);
    return true;
  }, [accounts, setActiveSession]);

  const signOutDemoAccount = useCallback(() => setActiveSession(""), [setActiveSession]);

  const updateDemoProfile = useCallback(({
    identity,
    username,
    phoneCountryCode,
    phoneNumber,
    avatar,
  }) => {
    if (!account) return { success: false, reason: "not-signed-in" };

    const normalizedIdentity = identity.trim().toLowerCase().replace(/\s+/g, "");
    const normalizedUsername = username.trim();
    const normalizedPhone = getNormalizedPhone(phoneCountryCode, phoneNumber);
    if (!/^[a-zA-Z0-9._-]{3,24}$/.test(normalizedUsername)) {
      return { success: false, reason: "invalid-username" };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedIdentity)) {
      return { success: false, reason: "invalid-email" };
    }
    if (!phoneNumber.trim() || normalizedPhone === null) {
      return { success: false, reason: "invalid-phone" };
    }
    if (Object.entries(accounts).some(([savedIdentity, savedAccount]) =>
      savedIdentity !== activeIdentity
      && savedAccount.username.toLowerCase() === normalizedUsername.toLowerCase(),
    )) {
      return { success: false, reason: "username-taken" };
    }
    if (normalizedIdentity !== activeIdentity && accounts[normalizedIdentity]) {
      return { success: false, reason: "email-taken" };
    }
    if (Object.entries(accounts).some(([savedIdentity, savedAccount]) =>
      savedIdentity !== activeIdentity && getAccountPhone(savedAccount) === normalizedPhone,
    )) {
      return { success: false, reason: "phone-taken" };
    }

    const emailChangeRequested = normalizedIdentity !== activeIdentity;
    const updatedAccount = withNotification({
      ...account,
      username: normalizedUsername,
      displayName: normalizedUsername,
      phoneCountryCode: normalizeCountryCode(phoneCountryCode) ?? "+254",
      phoneNumber: normalizePhoneNumber(phoneNumber),
      avatar,
      ...(emailChangeRequested ? { pendingIdentity: normalizedIdentity } : {}),
    }, emailChangeRequested
      ? "Profile name updated. Confirm your new email to apply the address change."
      : "Your profile details were updated.");

    const nextAccounts = {
      ...accounts,
      [activeIdentity]: updatedAccount,
    };
    persistDemoAccounts(nextAccounts);
    setAccounts(nextAccounts);
    return { success: true, emailChangeRequested };
  }, [account, accounts, activeIdentity]);

  const hasDemoAccountForEmail = useCallback((identity) => {
    const normalizedIdentity = identity.trim().toLowerCase().replace(/\s+/g, "");
    return Boolean(accounts[normalizedIdentity]);
  }, [accounts]);

  const verifyDemoEmail = useCallback(() => {
    if (!account || account.emailVerified) return false;
    const nextAccounts = {
      ...accounts,
      [activeIdentity]: withNotification({
        ...account,
        emailVerified: true,
      }, "Your email was marked verified in this demo."),
    };
    persistDemoAccounts(nextAccounts);
    setAccounts(nextAccounts);
    return true;
  }, [account, accounts, activeIdentity]);

  const confirmDemoEmailChange = useCallback(() => {
    if (!account?.pendingIdentity || accounts[account.pendingIdentity]) return false;

    const nextIdentity = account.pendingIdentity;
    const { pendingIdentity, ...savedAccount } = account;
    const updatedAccount = withNotification({
      ...savedAccount,
      identity: pendingIdentity,
      emailVerified: true,
    }, "Your email address was changed in this demo.");
    const nextAccounts = { ...accounts };
    delete nextAccounts[activeIdentity];
    nextAccounts[pendingIdentity] = updatedAccount;
    persistDemoAccounts(nextAccounts);
    setAccounts(nextAccounts);
    setActiveSession(nextIdentity);
    return true;
  }, [account, accounts, activeIdentity, setActiveSession]);

  const markNotificationsRead = useCallback(() => {
    if (!account || unreadNotifications === 0) return;
    setAccounts((currentAccounts) => ({
      ...currentAccounts,
      [activeIdentity]: {
        ...currentAccounts[activeIdentity],
        notificationsReadAt: new Date().toISOString(),
      },
    }));
  }, [account, activeIdentity, unreadNotifications]);

  const addWalletFunds = useCallback((amount) => {
    if (!account || !Number.isFinite(amount) || amount <= 0) return false;
    setAccounts((currentAccounts) => {
      const currentAccount = currentAccounts[activeIdentity];
      if (!currentAccount) return currentAccounts;
      return {
        ...currentAccounts,
        [activeIdentity]: withNotification({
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
        }, `Demo wallet topped up by KSh ${amount.toLocaleString()}.`),
      };
    });
    return true;
  }, [account, activeIdentity]);

  const debitWallet = useCallback((amount, reference) => {
    if (!account || !Number.isFinite(amount) || amount <= 0) {
      return false;
    }
    const storedAccount = loadDemoAccounts()[activeIdentity];
    const currentAccount = storedAccount ?? account;
    if (currentAccount.walletBalance < amount) return false;

    const updatedAccount = withNotification({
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
    }, `Wallet payment of KSh ${amount.toLocaleString()} recorded in this demo.`);
    const nextAccounts = {
      ...accounts,
      [activeIdentity]: updatedAccount,
    };
    persistDemoAccounts(nextAccounts);
    setAccounts(nextAccounts);
    return true;
  }, [account, accounts, activeIdentity]);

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
  const addReview = useCallback(({ orderId, rating, comment = "" }) => {
    if (!account) return { success: false, reason: "not-signed-in" };
    if (!account.orders.some((order) => order.id === orderId)) {
      return { success: false, reason: "order-not-found" };
    }
    if ((account.reviewedOrderIds ?? []).includes(orderId)) {
      return { success: false, reason: "review-already-submitted" };
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return { success: false, reason: "invalid-rating" };
    }

    const review = {
      id: `review-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      orderId,
      identity: activeIdentity,
      name: account.username,
      quote: comment.trim().slice(0, 500),
      rating,
      avatar: account.avatar || "/profile-avatar.svg",
      createdAt: new Date().toISOString(),
    };
    setReviews((currentReviews) => [review, ...currentReviews].slice(0, 100));
    setAccounts((currentAccounts) => {
      const currentAccount = currentAccounts[activeIdentity];
      if (!currentAccount) return currentAccounts;
      return {
        ...currentAccounts,
        [activeIdentity]: withNotification({
          ...currentAccount,
          reviewedOrderIds: [...(currentAccount.reviewedOrderIds ?? []), orderId],
        }, "Thanks for rating your recent order."),
      };
    });
    return { success: true };
  }, [account, activeIdentity]);

  const dismissOrderReview = useCallback((orderId) => {
    if (!account) return;
    setAccounts((currentAccounts) => {
      const currentAccount = currentAccounts[activeIdentity];
      if (!currentAccount) return currentAccounts;
      return {
        ...currentAccounts,
        [activeIdentity]: {
          ...currentAccount,
          orders: currentAccount.orders.map((order) => order.id === orderId
            ? { ...order, reviewPromptDismissed: true }
            : order),
        },
      };
    });
  }, [account, activeIdentity]);

  const recordOrder = useCallback((order) => {
    const storedAccount = loadDemoAccounts()[activeIdentity];
    const currentAccount = storedAccount ?? accounts[activeIdentity];
    if (!currentAccount) return null;

    const trackedOrder = {
      ...order,
      status: "confirmed",
      statusUpdatedAt: order.placedAt,
    };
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
      status: trackedOrder.status,
      statusUpdatedAt: trackedOrder.statusUpdatedAt,
    };
    const nextAccounts = {
      ...accounts,
      [activeIdentity]: withNotification({
        ...currentAccount,
        orders: [historyOrder, ...currentAccount.orders],
      }, `Order ${order.id} was placed.`),
    };
    persistDemoAccounts(nextAccounts);
    window.localStorage.setItem(DEMO_SESSION_KEY, activeIdentity);
    setAccounts(nextAccounts);
    setLastOrder(trackedOrder);
    return trackedOrder;
  }, [accounts, activeIdentity]);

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
        unreadNotifications,
        favorites,
        isCartOpen,
        activeMeal,
        toastMessage,
        lastOrder,
        reviews,
        addItem,
        changeQuantity,
        removeItem,
        clearCart,
        recordOrder,
        addReview,
        dismissOrderReview,
        createDemoAccount,
        signInDemoAccount,
        hasDemoAccountForEmail,
        signOutDemoAccount,
        updateDemoProfile,
        verifyDemoEmail,
        confirmDemoEmailChange,
        markNotificationsRead,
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

