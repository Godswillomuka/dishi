import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { normalizePhoneNumber } from "../utils/normalizePhoneNumber";
import { ShoppingContext } from "./shoppingContext";
import { registerUser, loginUser, getCurrentUser } from "../services/api";

const DEMO_ACCOUNTS_KEY = "dishi-demo-accounts";
const DEMO_SESSION_KEY = "dishi-demo-session";
const DEMO_REVIEWS_KEY = "dishi-demo-reviews";
const DEMO_CART_KEY = "dishi-cart";
const ORDER_STATUS_FLOW = ["confirmed", "preparing", "picked-up", "delivered"];
const ORDER_STATUS_INTERVAL = 14_000;
const STORAGE_WARNING = "Some saved Dishi data on this device could not be read. The page loaded, but affected account, review, or cart data may be unavailable.";

function readDemoStorage(key) {
  try {
    return { value: window.localStorage.getItem(key), warning: "" };
  } catch (error) {
    console.error(`Unable to access saved Dishi data (${key}).`, error);
    return { value: null, warning: STORAGE_WARNING };
  }
}

function parseDemoStorage(key, fallback, isValid) {
  const stored = readDemoStorage(key);
  if (stored.warning) return { value: fallback, warning: stored.warning };
  if (!stored.value) return { value: fallback, warning: "" };

  let value;
  try {
    value = JSON.parse(stored.value);
  } catch (error) {
    console.error(`Unable to parse saved Dishi data (${key}).`, error);
    return { value: fallback, warning: STORAGE_WARNING };
  }
  if (!isValid(value)) {
    console.error(`Saved Dishi data (${key}) has an unexpected format.`);
    return { value: fallback, warning: STORAGE_WARNING };
  }
  return { value, warning: "" };
}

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
  const stored = parseDemoStorage(
    DEMO_ACCOUNTS_KEY,
    {},
    (value) => value && typeof value === "object" && !Array.isArray(value),
  );
  const flattenedAccount = stored.value;
  const flattenedIdentity = typeof flattenedAccount.identity === "string"
    ? flattenedAccount.identity.trim().toLowerCase()
    : "";
  const isFlattenedAccount = Boolean(flattenedIdentity)
    && typeof flattenedAccount.username === "string"
    && Number.isFinite(flattenedAccount.walletBalance)
    && Array.isArray(flattenedAccount.walletTransactions)
    && Array.isArray(flattenedAccount.orders);
  const accountEntries = isFlattenedAccount
    ? [[flattenedIdentity, flattenedAccount]]
    : Object.entries(stored.value);
  let invalidAccountFound = false;
  const accounts = Object.fromEntries(
    accountEntries.flatMap(([identity, account]) => {
      if (!account || typeof account !== "object" || Array.isArray(account)) {
        invalidAccountFound = true;
        return [];
      }

      const username = typeof account.username === "string" && account.username
        ? account.username
        : typeof account.displayName === "string" && account.displayName
          ? account.displayName
          : "Dishi member";
      const orders = Array.isArray(account.orders)
        ? account.orders.filter((order) => order && typeof order === "object"
          && !Array.isArray(order) && Array.isArray(order.items))
        : [];
      const notifications = Array.isArray(account.notifications)
        ? account.notifications.filter((notification) => notification
          && typeof notification === "object" && !Array.isArray(notification))
        : [];

      return [[identity, {
        ...account,
        username,
        emailVerified: account.emailVerified ?? true,
        phoneCountryCode: typeof account.phoneCountryCode === "string"
          ? account.phoneCountryCode
          : "+254",
        phoneNumber: normalizePhoneNumber(
          typeof account.phoneNumber === "string" ? account.phoneNumber : "",
        ),
        avatar: typeof account.avatar === "string" ? account.avatar : "",
        favorites: Array.isArray(account.favorites)
          ? [...new Set(account.favorites.filter((mealId) => typeof mealId === "string"))]
          : [],
        walletBalance: Number.isFinite(account.walletBalance) ? account.walletBalance : 0,
        walletTransactions: Array.isArray(account.walletTransactions)
          ? account.walletTransactions.filter((transaction) => transaction
            && typeof transaction === "object" && !Array.isArray(transaction))
          : [],
        orders,
        notifications,
        notificationsReadAt: typeof account.notificationsReadAt === "string"
          ? account.notificationsReadAt
          : null,
        reviewedOrderIds: Array.isArray(account.reviewedOrderIds)
          ? account.reviewedOrderIds
          : [],
      }]];
    }),
  );

  if (invalidAccountFound) {
    console.error("One or more saved Dishi accounts had an unexpected format.");
  }
  return {
    accounts,
    warning: stored.warning || (invalidAccountFound ? STORAGE_WARNING : ""),
    loadFailed: Boolean(stored.warning || invalidAccountFound),
    migrated: isFlattenedAccount,
  };
}

function loadDemoState() {
  const accountResult = loadDemoAccounts();
  const reviewsResult = loadDemoReviews();
  const cartResult = loadDemoCart();
  const sessionResult = readDemoStorage(DEMO_SESSION_KEY);
  const savedIdentity = sessionResult.value ?? "";
  return {
    accounts: accountResult.accounts,
    reviews: reviewsResult.reviews,
    cart: cartResult.items,
    activeIdentity: accountResult.accounts[savedIdentity] ? savedIdentity : "",
    accountLoadFailed: accountResult.loadFailed,
    accountsMigrated: accountResult.migrated,
    reviewsLoadFailed: Boolean(reviewsResult.warning),
    cartLoadFailed: Boolean(cartResult.warning),
    sessionLoadFailed: Boolean(sessionResult.warning),
    storageWarning: [
      accountResult.warning,
      reviewsResult.warning,
      cartResult.warning,
      sessionResult.warning,
    ].filter(Boolean).join(" "),
  };
}

function persistDemoAccounts(accounts) {
  window.localStorage.setItem(DEMO_ACCOUNTS_KEY, JSON.stringify(accounts));
}

function loadDemoReviews() {
  const stored = parseDemoStorage(
    DEMO_REVIEWS_KEY,
    [],
    Array.isArray,
  );
  return { reviews: stored.value, warning: stored.warning };
}

function loadDemoCart() {
  const stored = parseDemoStorage(
    DEMO_CART_KEY,
    [],
    (value) => Array.isArray(value) && value.every((item) =>
      item && typeof item === "object"
      && typeof item.key === "string"
      && item.meal && typeof item.meal === "object"
      && typeof item.meal.name === "string"
      && Number.isFinite(item.meal.price)
      && Number.isInteger(item.quantity) && item.quantity > 0
      && Array.isArray(item.extras) && item.extras.every((extra) =>
        extra && typeof extra.name === "string" && Number.isFinite(extra.price),
      )
      && typeof item.spiceLevel === "string"
      && typeof item.notes === "string",
    ),
  );
  return { items: stored.value, warning: stored.warning };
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

function mapBackendUser(user, existingAccount = {}) {
  const phone = user.phone || "";
  const isKenyanPhone = phone.startsWith("+254");

  return {
    ...existingAccount,
    identity: user.email,
    username: user.username,
    displayName: user.username,
    email: user.email,
    phoneCountryCode: isKenyanPhone ? "+254" : "",
    phoneNumber: isKenyanPhone ? phone.slice(4) : phone,
    role: user.role,
    emailVerified: false,
    avatar: existingAccount.avatar || "",
    favorites: existingAccount.favorites || [],
    walletBalance: existingAccount.walletBalance || 0,
    walletTransactions: existingAccount.walletTransactions || [],
    orders: existingAccount.orders || [],
    notifications: existingAccount.notifications || [],
    notificationsReadAt: existingAccount.notificationsReadAt || null,
    reviewedOrderIds: existingAccount.reviewedOrderIds || [],
  };
}

export function ShoppingProvider({ children }) {
  const [initialDemoState] = useState(loadDemoState);
  const [items, setItems] = useState(initialDemoState.cart);
  const [accounts, setAccounts] = useState(initialDemoState.accounts);
  const accountsRef = useRef(initialDemoState.accounts);
  const [reviews, setReviews] = useState(initialDemoState.reviews);
  const reviewsLoadFailed = useRef(initialDemoState.reviewsLoadFailed);
  const cartLoadFailed = useRef(initialDemoState.cartLoadFailed);
  const [activeIdentity, setActiveIdentity] = useState(initialDemoState.activeIdentity);
  const [authToken, setAuthToken] = useState(() => window.sessionStorage.getItem("dishi-access-token") || "");
  const [backendUser, setBackendUser] = useState(null);
  const [signOutRedirectPending, setSignOutRedirectPending] = useState(false);
  const [isCartOpen, setCartOpen] = useState(false);
  const [activeMeal, setActiveMeal] = useState(null);
  const [toastMessage, setToastMessage] = useState(initialDemoState.storageWarning);
  const [lastOrder, setLastOrder] = useState(null);
  const toastTimer = useRef(null);
  const account = backendUser
  ? mapBackendUser(
      backendUser,
      accounts[backendUser.email?.toLowerCase()] ?? {},
    )
  : accounts[activeIdentity] ?? null;

  const isAuthenticated = Boolean(backendUser || account);
  const favorites = useMemo(
    () => new Set(account?.favorites ?? []),
    [account?.favorites],
  );
  const unreadNotifications = account
    ? account.notifications.filter((notification) =>
      !account.notificationsReadAt
      || new Date(notification.createdAt) > new Date(account.notificationsReadAt),
    ).length
    : 0;
  const updateAccounts = useCallback((updater) => {
    const currentAccounts = accountsRef.current;
    const nextAccounts = typeof updater === "function"
      ? updater(currentAccounts)
      : updater;
    if (nextAccounts === currentAccounts) return currentAccounts;

    persistDemoAccounts(nextAccounts);
    accountsRef.current = nextAccounts;
    setAccounts(nextAccounts);
    return nextAccounts;
  }, []);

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
          updateAccounts((currentAccounts) => {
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

            const nextAccount = nextStatus === "delivered"
              ? withNotification(
                updatedAccount,
                `Order ${order.id} has been delivered. Enjoy your meal, and we hope to serve you again soon!`,
              )
              : updatedAccount;
            return {
              ...currentAccounts,
              [identity]: nextAccount,
            };
          });
        }, delay);
        timers.push(timer);
      });
    });

    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [accounts, updateAccounts]);

  const notify = useCallback((message) => {
    setToastMessage(message);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMessage(""), 2800);
  }, []);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  useEffect(() => {
    if (reviewsLoadFailed.current) return;
    window.localStorage.setItem(DEMO_REVIEWS_KEY, JSON.stringify(reviews));
  }, [reviews]);

  useEffect(() => {
    if (cartLoadFailed.current) return;
    let notificationTimer;
    try {
      window.localStorage.setItem(DEMO_CART_KEY, JSON.stringify(items));
    } catch (error) {
      console.error("Unable to save the Dishi cart.", error);
      notificationTimer = window.setTimeout(() => {
        notify("Your cart could not be saved on this device.");
      }, 0);
    }
    return () => window.clearTimeout(notificationTimer);
  }, [items, notify]);

  useEffect(() => {
    if (initialDemoState.accountsMigrated) {
      persistDemoAccounts(accountsRef.current);
    }
  }, [initialDemoState.accountsMigrated]);

  useEffect(() => {
    if (!activeIdentity && !initialDemoState.accountLoadFailed && !initialDemoState.sessionLoadFailed) {
      window.localStorage.removeItem(DEMO_SESSION_KEY);
    }
  }, [activeIdentity, initialDemoState.accountLoadFailed, initialDemoState.sessionLoadFailed]);

  useEffect(() => {
    if (!initialDemoState.storageWarning) return undefined;
    const timer = window.setTimeout(() => {
      setToastMessage((message) => message === initialDemoState.storageWarning ? "" : message);
    }, 6000);
    return () => window.clearTimeout(timer);
  }, [initialDemoState.storageWarning]);

  const setActiveSession = useCallback((identity) => {
    if (identity) {
      window.localStorage.setItem(DEMO_SESSION_KEY, identity);
      setSignOutRedirectPending(false);
    } else {
      window.localStorage.removeItem(DEMO_SESSION_KEY);
    }
    setActiveIdentity(identity);
  }, []);

  const activateBackendSession = useCallback((user, token) => {
  const identity = user.email.trim().toLowerCase();
  const existingAccount = accountsRef.current[identity] ?? {};
  const mappedAccount = mapBackendUser(user, existingAccount);

  updateAccounts((currentAccounts) => ({
    ...currentAccounts,
    [identity]: mappedAccount,
  }));

  window.sessionStorage.setItem("dishi-access-token", token);
  setAuthToken(token);
  setBackendUser(user);
  setActiveSession(identity);

  }, [setActiveSession, updateAccounts]);


  useEffect(() => {
  if (!authToken) return undefined;

  let cancelled = false;

  getCurrentUser(authToken)
    .then(({ user }) => {
      if (!cancelled) {
        activateBackendSession(user, authToken);
      }
    })
    .catch(() => {
      if (cancelled) return;

      window.sessionStorage.removeItem("dishi-access-token");
      setAuthToken("");
      setBackendUser(null);
      setActiveSession("");
    });

  return () => {
    cancelled = true;
  };
}, [authToken, activateBackendSession, setActiveSession]);

  const registerWithBackend = useCallback(async ({
  username,
  email,
  phone,
  password,
}) => {
  try {
    const response = await registerUser({
      username,
      email,
      phone,
      password,
    });

    activateBackendSession(response.user, response.access_token);

    return { success: true };
  } catch (error) {
    return {
      success: false,
      message: error.message || "Registration failed.",
    };
  }
}, [activateBackendSession]);

const loginWithBackend = useCallback(async ({
  identity,
  password,
}) => {
  try {
    const response = await loginUser({
      identity,
      password,
    });

    activateBackendSession(response.user, response.access_token);

    return { success: true };
  } catch (error) {
    return {
      success: false,
      message: error.message || "Login failed.",
    };
  }
}, [activateBackendSession]);

  const createDemoAccount = useCallback((identity, username, phoneCountryCode, phoneNumber) => {
    const currentAccounts = accountsRef.current;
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
    if (currentAccounts[normalizedIdentity]) {
      return { success: false, reason: "email-taken" };
    }
    if (Object.values(currentAccounts).some(
      (savedAccount) => savedAccount.username.toLowerCase() === normalizedUsername.toLowerCase(),
    )) {
      return { success: false, reason: "username-taken" };
    }
    if (Object.values(currentAccounts).some(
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
      favorites: [],
      walletBalance: 0,
      walletTransactions: [],
      orders: [],
      notifications: [],
      notificationsReadAt: null,
      reviewedOrderIds: [],
    }, "Welcome to Dishi. Verify your email to unlock ordering.");
    const nextAccounts = {
      ...currentAccounts,
      [normalizedIdentity]: newAccount,
    };
    updateAccounts(nextAccounts);
    setActiveSession(normalizedIdentity);
    return { success: true };
  }, [setActiveSession, updateAccounts]);

  const signInDemoAccount = useCallback((identity, phoneCountryCode, phoneNumber) => {
    const currentAccounts = accountsRef.current;
    const normalizedIdentity = identity.trim().toLowerCase().replace(/\s+/g, "");
    const normalizedPhone = getNormalizedPhone(phoneCountryCode, phoneNumber);
    const matchedIdentity = currentAccounts[normalizedIdentity]
      ? normalizedIdentity
      : normalizedPhone && normalizedPhone !== null
        ? Object.entries(currentAccounts).find(([, savedAccount]) =>
          getAccountPhone(savedAccount) === normalizedPhone,
        )?.[0]
        : "";
    if (!matchedIdentity) return false;
    updateAccounts((latestAccounts) => {
      const currentAccount = latestAccounts[matchedIdentity];
      if (!currentAccount) return latestAccounts;
      return {
        ...latestAccounts,
        [matchedIdentity]: withNotification(currentAccount, "You signed in to your Dishi account."),
      };
    });
    setActiveSession(matchedIdentity);
    return true;
  }, [setActiveSession, updateAccounts]);

const signOutDemoAccount = useCallback(() => {
  setSignOutRedirectPending(true);

  window.sessionStorage.removeItem("dishi-access-token");

  setAuthToken("");
  setBackendUser(null);
  setActiveSession("");
}, [setActiveSession]);
  const clearSignOutRedirect = useCallback(() => setSignOutRedirectPending(false), []);

  const updateDemoProfile = useCallback(({
    identity,
    username,
    phoneCountryCode,
    phoneNumber,
    avatar,
  }) => {
    const currentAccounts = accountsRef.current;
    const currentAccount = currentAccounts[activeIdentity];
    if (!currentAccount) return { success: false, reason: "not-signed-in" };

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
    if (Object.entries(currentAccounts).some(([savedIdentity, savedAccount]) =>
      savedIdentity !== activeIdentity
      && savedAccount.username.toLowerCase() === normalizedUsername.toLowerCase(),
    )) {
      return { success: false, reason: "username-taken" };
    }
    if (normalizedIdentity !== activeIdentity && currentAccounts[normalizedIdentity]) {
      return { success: false, reason: "email-taken" };
    }
    if (Object.entries(currentAccounts).some(([savedIdentity, savedAccount]) =>
      savedIdentity !== activeIdentity && getAccountPhone(savedAccount) === normalizedPhone,
    )) {
      return { success: false, reason: "phone-taken" };
    }

    const emailChangeRequested = normalizedIdentity !== activeIdentity;
    const updatedAccount = withNotification({
      ...currentAccount,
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
      ...currentAccounts,
      [activeIdentity]: updatedAccount,
    };
    updateAccounts(nextAccounts);
    if (avatar !== currentAccount.avatar || normalizedUsername !== currentAccount.username) {
      setReviews((currentReviews) => currentReviews.map((review) =>
        review.identity === activeIdentity
        || (!review.identity && review.name === currentAccount.username)
          ? {
            ...review,
            name: normalizedUsername,
            avatar: avatar || "/profile-avatar.svg",
          }
          : review,
      ));
    }
    return { success: true, emailChangeRequested };
  }, [activeIdentity, updateAccounts]);

  const hasDemoAccountForEmail = useCallback((identity) => {
    const normalizedIdentity = identity.trim().toLowerCase().replace(/\s+/g, "");
    return Boolean(accountsRef.current[normalizedIdentity]);
  }, []);

  const verifyDemoEmail = useCallback(() => {
    const currentAccounts = accountsRef.current;
    const currentAccount = currentAccounts[activeIdentity];
    if (!currentAccount || currentAccount.emailVerified) return false;
    const nextAccounts = {
      ...currentAccounts,
      [activeIdentity]: withNotification({
        ...currentAccount,
        emailVerified: true,
      }, "Your email was marked verified in this demo."),
    };
    updateAccounts(nextAccounts);
    return true;
  }, [activeIdentity, updateAccounts]);

  const confirmDemoEmailChange = useCallback(() => {
    const currentAccounts = accountsRef.current;
    const currentAccount = currentAccounts[activeIdentity];
    if (!currentAccount?.pendingIdentity || currentAccounts[currentAccount.pendingIdentity]) {
      return false;
    }

    const nextIdentity = currentAccount.pendingIdentity;
    const { pendingIdentity, ...savedAccount } = currentAccount;
    const updatedAccount = withNotification({
      ...savedAccount,
      identity: pendingIdentity,
      emailVerified: true,
    }, "Your email address was changed in this demo.");
    const nextAccounts = { ...currentAccounts };
    delete nextAccounts[activeIdentity];
    nextAccounts[pendingIdentity] = updatedAccount;
    updateAccounts(nextAccounts);
    setReviews((currentReviews) => currentReviews.map((review) =>
      review.identity === activeIdentity
        ? { ...review, identity: pendingIdentity }
        : review,
    ));
    setActiveSession(nextIdentity);
    return true;
  }, [activeIdentity, setActiveSession, updateAccounts]);

  const markNotificationsRead = useCallback(() => {
    const currentAccount = accountsRef.current[activeIdentity];
    if (!currentAccount) return;
    const readAt = currentAccount.notificationsReadAt
      ? Date.parse(currentAccount.notificationsReadAt)
      : 0;
    const hasUnreadNotifications = currentAccount.notifications.some((notification) =>
      !readAt || Date.parse(notification.createdAt) > readAt,
    );
    if (!hasUnreadNotifications) return;

    updateAccounts((currentAccounts) => {
      const latestAccount = currentAccounts[activeIdentity];
      if (!latestAccount) return currentAccounts;
      return {
        ...currentAccounts,
        [activeIdentity]: {
          ...latestAccount,
          notificationsReadAt: new Date().toISOString(),
        },
      };
    });
  }, [activeIdentity, updateAccounts]);

  const addWalletFunds = useCallback((amount) => {
    if (!Number.isFinite(amount) || amount <= 0) return false;
    const currentAccount = accountsRef.current[activeIdentity];
    if (!currentAccount) return false;

    updateAccounts((currentAccounts) => {
      const latestAccount = currentAccounts[activeIdentity];
      if (!latestAccount) return currentAccounts;
      return {
        ...currentAccounts,
        [activeIdentity]: withNotification({
          ...latestAccount,
          walletBalance: latestAccount.walletBalance + amount,
          walletTransactions: [
            {
              id: `wallet-${Date.now()}`,
              type: "credit",
              amount,
              description: "Demo wallet top-up",
              createdAt: new Date().toISOString(),
            },
            ...latestAccount.walletTransactions,
          ],
        }, `Demo wallet topped up by KSh ${amount.toLocaleString()}.`),
      };
    });
    return true;
  }, [activeIdentity, updateAccounts]);

  const debitWallet = useCallback((amount, reference) => {
    if (!Number.isFinite(amount) || amount <= 0) {
      return false;
    }
    const currentAccounts = accountsRef.current;
    const currentAccount = currentAccounts[activeIdentity];
    if (!currentAccount || currentAccount.walletBalance < amount) return false;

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
      ...currentAccounts,
      [activeIdentity]: updatedAccount,
    };
    updateAccounts(nextAccounts);
    return true;
  }, [activeIdentity, updateAccounts]);

  const addItem = useCallback((meal, customizations = {}) => {
    const extras = customizations.extras ?? [];
    const spiceLevel = customizations.spiceLevel ?? "Regular";
    const notes = customizations.notes?.trim() ?? "";
    cartLoadFailed.current = false;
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
    cartLoadFailed.current = false;
    setItems((currentItems) =>
      currentItems
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + change } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }, []);

  const removeItem = useCallback((key) => {
    cartLoadFailed.current = false;
    setItems((currentItems) => currentItems.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    cartLoadFailed.current = false;
    setItems([]);
  }, []);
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
    reviewsLoadFailed.current = false;
    setReviews((currentReviews) => [review, ...currentReviews].slice(0, 100));
    updateAccounts((currentAccounts) => {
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
  }, [account, activeIdentity, updateAccounts]);

  const dismissOrderReview = useCallback((orderId) => {
    if (!accountsRef.current[activeIdentity]) return;
    updateAccounts((currentAccounts) => {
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
  }, [activeIdentity, updateAccounts]);

  const recordOrder = useCallback((order) => {
    const currentAccounts = accountsRef.current;
    const currentAccount = currentAccounts[activeIdentity];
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
      ...currentAccounts,
      [activeIdentity]: withNotification({
        ...currentAccount,
        orders: [historyOrder, ...currentAccount.orders],
      }, `Order ${order.id} was placed.`),
    };
    updateAccounts(nextAccounts);
    window.localStorage.setItem(DEMO_SESSION_KEY, activeIdentity);
    setLastOrder(trackedOrder);
    return trackedOrder;
  }, [activeIdentity, updateAccounts]);

  const requestFavoriteAccess = useCallback((meal) => {
    notify(`Favourites need an account. Demo sign-in cannot save ${meal.name} yet.`);
  }, [notify]);

  const toggleFavorite = useCallback((meal) => {
    const currentAccount = accountsRef.current[activeIdentity];
    if (!currentAccount) {
      requestFavoriteAccess(meal);
      return;
    }

    const wasSaved = (currentAccount.favorites ?? []).includes(meal.id);
    updateAccounts((currentAccounts) => {
      const latestAccount = currentAccounts[activeIdentity];
      if (!latestAccount) return currentAccounts;
      const latestFavorites = latestAccount.favorites ?? [];
      return {
        ...currentAccounts,
        [activeIdentity]: {
          ...latestAccount,
          favorites: latestFavorites.includes(meal.id)
            ? latestFavorites.filter((mealId) => mealId !== meal.id)
            : [...latestFavorites, meal.id],
        },
      };
    });
    notify(wasSaved
      ? `${meal.name} removed from your favourites`
      : `${meal.name} added to your favourites`);
  }, [activeIdentity, notify, requestFavoriteAccess, updateAccounts]);

  const itemCount = items.reduce((total, item) => total + item.quantity, 0);

  return (
    <ShoppingContext.Provider
      value={{
        items,
        itemCount,
        account,
        isAuthenticated,
        signOutRedirectPending,
        clearSignOutRedirect,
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
        registerWithBackend,
        loginWithBackend,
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
        toggleFavorite,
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

