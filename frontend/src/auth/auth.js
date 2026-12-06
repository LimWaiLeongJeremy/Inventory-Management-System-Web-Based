// Saves who is logged in, so every page knows the username and role.
//
// "Remember me" ticked   -> localStorage   (kept after the browser closes)
// "Remember me" unticked -> sessionStorage (cleared when the browser closes)
//
// The role here only decides what the browser SHOWS. Anyone can change it in
// DevTools, so every API must still check the role from the JWT on the server.

const TOKEN_KEY = "access_token";
const USER_KEY = "user";

export function saveLogin({ access_token, user_id, username, role }, remember) {
  clearLogin();
  const storage = remember ? localStorage : sessionStorage;
  storage.setItem(TOKEN_KEY, access_token);
  storage.setItem(USER_KEY, JSON.stringify({ user_id, username, role }));
}

export function clearLogin() {
  for (const storage of [localStorage, sessionStorage]) {
    storage.removeItem(TOKEN_KEY);
    storage.removeItem(USER_KEY);
  }
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
}

// { user_id, username, role } or null when not logged in
export function getUser() {
  const saved = localStorage.getItem(USER_KEY) || sessionStorage.getItem(USER_KEY);
  if (!saved || !getToken()) return null;

  try {
    return JSON.parse(saved);
  } catch {
    return null;
  }
}

// First page after login for each role
export function homePath(role) {
  return role === "admin" ? "/users" : "/dashboard";
}
