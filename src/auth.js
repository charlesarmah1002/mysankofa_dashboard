export const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL || "http://localhost:8000").replace(/\/$/, "");

const ACCESS_TOKEN_KEY = "mysankofa_access_token";
const USERNAME_KEY = "mysankofa_username";

export const getAccessToken = () =>
  window.localStorage.getItem(ACCESS_TOKEN_KEY);

export const getAuthUsername = () =>
  window.localStorage.getItem(USERNAME_KEY) || "";

export const storeAuth = (accessToken, username) => {
  window.localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  window.localStorage.setItem(USERNAME_KEY, username);
};

export const clearAuth = () => {
  window.localStorage.removeItem(ACCESS_TOKEN_KEY);
  window.localStorage.removeItem(USERNAME_KEY);
};

export const getAuthHeaders = (headers = {}) => {
  const token = getAccessToken();
  return token
    ? { ...headers, Authorization: `Bearer ${token}` }
    : { ...headers };
};
