import { Navigate, Outlet, useLocation } from "react-router";
import { getUser, homePath } from "../auth/auth.js";

// Wraps routes that need a login, and optionally a role.
//   <Route element={<RequireAuth />}>                        any logged-in user
//   <Route element={<RequireAuth roles={["supervisor"]} />}> supervisors only
//
// Not logged in   -> /login
// Wrong role      -> that user's home page
//
// This only stops the page from showing in the browser. The real protection is
// the role check in each Flask API, because browser code can be changed by the user.
export default function RequireAuth({ roles, children }) {
  useLocation(); // re-check on every page change, not only the first time
  const user = getUser();

  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to={homePath(user.role)} replace />;

  return children ?? <Outlet />;
}
