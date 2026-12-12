import { Navigate, Route, Routes } from "react-router";
import { getUser, homePath } from "./auth/auth.js";
import AppLayout from "./components/AppLayout.jsx";
import RequireAuth from "./components/RequireAuth.jsx";
import BinDetails from "./pages/BinDetails.jsx";
import Login from "./pages/Login.jsx";
import Overview from "./pages/Overview.jsx";
import Stocktaking from "./pages/Stocktaking.jsx";
import Transactions from "./pages/Transactions.jsx";
import Transfers from "./pages/Transfers.jsx";
import Users from "./pages/Users.jsx";

// "/" goes to the login page, or to the user's home page if already logged in
function Home() {
  const user = getUser();
  return <Navigate to={user ? homePath(user.role) : "/login"} replace />;
}

// All pages and who can open them.
// Roles: "admin", "supervisor", "user" (worker). Keep these in line with the
// sidebar links in AppLayout.jsx and the role checks in the Flask APIs.
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />

      {/* Pages after login share the sidebar layout */}
      <Route element={<RequireAuth />}>
        <Route element={<AppLayout />}>
          <Route element={<RequireAuth roles={["supervisor", "user"]} />}>
            <Route path="/dashboard" element={<Overview />} />
            <Route path="/transfers" element={<Transfers />} />
            <Route path="/transactions" element={<Transactions />} />
            <Route path="/bins/:binCode" element={<BinDetails />} />
          </Route>

          <Route element={<RequireAuth roles={["supervisor"]} />}>
            <Route path="/stocktaking" element={<Stocktaking />} />
          </Route>

          <Route element={<RequireAuth roles={["admin"]} />}>
            <Route path="/users" element={<Users />} />
          </Route>
        </Route>
      </Route>

      {/* Unknown address */}
      <Route path="*" element={<Home />} />
    </Routes>
  );
}
