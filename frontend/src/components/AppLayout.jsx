import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router";
import { clearLogin, getUser } from "../auth/auth.js";
import Icon from "./Icon.jsx";
import "../styles/layout.css";

// Sidebar links. "roles" = who sees the link; the same roles are used on the
// routes in App.jsx. "also" = other paths that keep the link highlighted.
const WORKSPACE_LINKS = [
  { to: "/dashboard", label: "Overview", icon: "layout-grid", roles: ["supervisor", "user"], also: ["/bins"] },
  { to: "/stocktaking", label: "Stocktaking", icon: "package", roles: ["supervisor"] },
  { to: "/transfers", label: "Transfers", icon: "arrow-left-right", roles: ["supervisor", "user"] },
  { to: "/transactions", label: "Transaction log", icon: "history", roles: ["supervisor", "user"] },
];

const ADMIN_LINKS = [
  { to: "/users", label: "User management", icon: "users", roles: ["admin"] },
];

function Logo() {
  return (
    <Link to="/" className="logo">
      <span className="logo-mark"><img src="/icons/logo-mark.svg" alt="" /></span>
      <span className="logo-text">Company</span>
    </Link>
  );
}

function NavSection({ label, links, role, pathname }) {
  const visible = links.filter((link) => link.roles.includes(role));
  if (visible.length === 0) return null;

  return (
    <>
      <p className="nav-label">{label}</p>
      <ul className="nav-list">
        {visible.map((link) => {
          const alsoActive = link.also?.some((path) => pathname.startsWith(path));
          return (
            <li key={link.to}>
              <NavLink
                to={link.to}
                className={({ isActive }) => `nav-link${isActive || alsoActive ? " active" : ""}`}
              >
                <Icon name={link.icon} />
                {link.label}
              </NavLink>
            </li>
          );
        })}
      </ul>
    </>
  );
}

// Layout for every page after login: sidebar, mobile top bar, user menu.
// The page itself (with its breadcrumb) is shown where <Outlet /> is.
export default function AppLayout() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const user = getUser();

  const [navOpen, setNavOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const navToggleRef = useRef(null);
  const userBtnRef = useRef(null);
  const userMenuRef = useRef(null);
  const logoutBtnRef = useRef(null);

  // Close the mobile sidebar after moving to another page
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setNavOpen(false);
    setMenuOpen(false);
  }

  // Escape closes the user menu first, then the sidebar.
  // Clicking outside the user menu closes it.
  useEffect(() => {
    function onKeyDown(e) {
      if (e.key !== "Escape") return;
      if (menuOpen) {
        setMenuOpen(false);
        userBtnRef.current?.focus();
      } else if (navOpen) {
        setNavOpen(false);
        navToggleRef.current?.focus();
      }
    }

    function onClick(e) {
      if (menuOpen && !userMenuRef.current?.contains(e.target) && !userBtnRef.current?.contains(e.target)) {
        setMenuOpen(false);
      }
    }

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("click", onClick);
    };
  }, [menuOpen, navOpen]);

  // Move focus to "Log out" when the menu opens
  useEffect(() => {
    if (menuOpen) logoutBtnRef.current?.focus();
  }, [menuOpen]);

  // Log out: end the server session, forget the token, go back to login
  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/user/logout", { method: "POST" });
    } catch (err) {
      console.error(err); // still log out in the browser
    }
    clearLogin();
    navigate("/login", { replace: true }); // back button won't return here
  }

  return (
    <div className="app">
      {/* Top bar (small screens only) */}
      <header className="topbar">
        <button
          type="button"
          className="icon-btn"
          ref={navToggleRef}
          aria-label={navOpen ? "Close navigation" : "Open navigation"}
          aria-controls="sidebar"
          aria-expanded={navOpen}
          onClick={() => setNavOpen(!navOpen)}
        >
          <Icon name="menu" />
        </button>
        <Logo />
      </header>

      {/* Sidebar navigation */}
      <aside className={`sidebar${navOpen ? " open" : ""}`} id="sidebar" aria-label="Main navigation">
        <Logo />

        <nav className="nav-section">
          <NavSection label="Workspace" links={WORKSPACE_LINKS} role={user.role} pathname={pathname} />
          <NavSection label="Administration" links={ADMIN_LINKS} role={user.role} pathname={pathname} />
        </nav>

        {/* Signed-in user and the log out menu */}
        <div className="user-area">
          <ul className="user-menu" id="userMenu" role="menu" aria-label="Account" ref={userMenuRef} hidden={!menuOpen}>
            <li role="none">
              <button
                type="button"
                className="user-menu-item"
                role="menuitem"
                ref={logoutBtnRef}
                disabled={loggingOut}
                onClick={handleLogout}
              >
                <Icon name="log-out" />
                Log out
              </button>
            </li>
          </ul>

          <button
            type="button"
            className="user"
            ref={userBtnRef}
            aria-haspopup="menu"
            aria-controls="userMenu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <span className="avatar">{user.username.slice(0, 2).toUpperCase()}</span>
            <span className="user-text">
              <span className="user-name">{user.username}</span>
              <span className="user-role">{user.role.charAt(0).toUpperCase() + user.role.slice(1)}</span>
            </span>
            <Icon name="chevrons-up-down" small />
          </button>
        </div>
      </aside>

      {/* Dim background behind the open sidebar on small screens */}
      <div className="backdrop" hidden={!navOpen} onClick={() => setNavOpen(false)} />

      <div className="main">
        <Outlet />
      </div>
    </div>
  );
}
