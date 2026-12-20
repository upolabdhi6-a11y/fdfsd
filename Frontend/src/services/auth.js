import { API_BASE_URL } from "./apiBaseUrl.js";

const API_URL = API_BASE_URL;
const STORAGE_KEY = "upolabdhi.session";

export const isAuthConfigured = Boolean(API_URL);

async function request(path, body) {
  if (!API_URL) {
    throw new Error(
      "The sign-in service isn't connected yet. Configure VITE_API_BASE_URL with the Load Balancer URL.",
    );
  }
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("We couldn't reach the server. Check your connection and try again.");
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || data.error || "Something went wrong. Please try again.");
  }
  return data;
}

function readStorage(store) {
  try {
    const raw = store.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export const authService = {
  getStoredSession() {
    if (typeof window === "undefined") return null;
    return readStorage(window.sessionStorage) || readStorage(window.localStorage);
  },

  async login({ email, password, remember }) {
    const data = await request("/api/auth/login", { email, password });
    const session = { token: data.token ?? null, user: data.user ?? { email } };
    const store = remember ? window.localStorage : window.sessionStorage;
    store.setItem(STORAGE_KEY, JSON.stringify(session));
    return session;
  },

  async register({ name, email, password }) {
    return request("/api/auth/register", { name, email, password });
  },

  logout() {
    window.sessionStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem(STORAGE_KEY);
  },
};
