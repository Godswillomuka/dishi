
const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:5000/api"
).replace(/\/+$/, "");

async function request(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));


  if (!response.ok) {
    throw new Error(data.message || "Something went wrong.");
  }

  return data;
}

export function registerUser({ username, email, phone, password }) {
  return request("/auth/register", {
    method: "POST",
    body: JSON.stringify({
      username,
      email,
      phone,
      password,
    }),
  });
}

export function loginUser({ identity, password }) {
  return request("/auth/login", {
    method: "POST",
    body: JSON.stringify({
      identity,
      password,
    }),
  });
}

export function getCurrentUser(token) {
  return request("/auth/me", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}
