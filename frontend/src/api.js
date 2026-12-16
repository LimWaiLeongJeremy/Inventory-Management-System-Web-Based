import { clearLogin, getToken } from "./auth/auth.js";

// Call the Flask API. Adds the login token and turns the reply into JSON.
//
//   const result = await apiFetch("/api/products/low_stock");
//   const result = await apiFetch("/api/product/delete", { method: "POST", body: { ... } });
//
// In development Vite forwards /api/... to Flask on port 5000 (see vite.config.js).
export async function apiFetch(path, { method = "GET", body } = {}) {
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";

  const response = await fetch(path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  // Token missing or expired: log out and go back to the login page
  if (response.status === 401 && path !== "/api/user/login") {
    clearLogin();
    window.location.replace("/login");
  }

  const result = await response.json().catch(() => ({}));
  return { ok: response.ok, status: response.status, ...result };
}
