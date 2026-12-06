import { useState } from "react";
import { Navigate, useNavigate } from "react-router";
import { apiFetch } from "../api.js";
import { getUser, homePath, saveLogin } from "../auth/auth.js";
import "../styles/login.css";

export default function Login() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState(null); // { text, type: "error" | "info" }
  const [invalidField, setInvalidField] = useState(null); // "username" | "password"
  const [loading, setLoading] = useState(false);

  // Already logged in: skip the login page
  const user = getUser();
  if (user) return <Navigate to={homePath(user.role)} replace />;

  function showHelp(text) {
    setMessage({ text, type: "info" });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage(null);
    setInvalidField(null);

    const name = username.trim();

    // validate input (same rules as the API)
    if (!name) {
      setInvalidField("username");
      document.getElementById("username").focus();
      return setMessage({ text: "Username cannot be empty", type: "error" });
    }
    if (!password) {
      setInvalidField("password");
      document.getElementById("password").focus();
      return setMessage({ text: "Password cannot be empty", type: "error" });
    }

    setLoading(true);
    try {
      // remember = true keeps the login after the browser closes
      const result = await apiFetch("/api/user/login", {
        method: "POST",
        body: { username: name, password, remember },
      });

      if (!result.ok || result.status !== "success") {
        setPassword("");
        document.getElementById("password").focus();
        setMessage({ text: result.data || "Login failed. Please try again.", type: "error" });
        setLoading(false);
        return;
      }

      saveLogin(result.data, remember);

      // replace so the back button does not return to the login form
      // (the button stays on "Logging in…" until the next page shows)
      navigate(homePath(result.data.role), { replace: true });
    } catch (err) {
      console.error(err);
      setMessage({ text: "Cannot reach the server. Please check that the backend is running.", type: "error" });
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <title>Log in · Company name.</title>

      <section className="card">
        {/* Header */}
        <header className="card-header">
          <div className="brand">
            <div className="brand-logo">COMPANY</div>
            <div>
              <p className="brand-name">Company name.</p>
              <p className="brand-sub">Inventory management</p>
            </div>
          </div>
          <span className="badge">Employee access</span>
        </header>

        {/* Login form */}
        <div className="card-body">
          <h1>Welcome back</h1>
          <p className="subtitle">Log in to your workspace to manage your inventory.</p>

          <form onSubmit={handleSubmit} noValidate>
            <label htmlFor="username">Username</label>
            <div className="input-wrap">
              <img className="input-icon" src="/icons/mail.svg" alt="" />
              <input
                id="username"
                type="text"
                placeholder="Enter your username"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                aria-invalid={invalidField === "username" || undefined}
              />
            </div>

            <label htmlFor="password">Password</label>
            <div className="input-wrap">
              <img className="input-icon" src="/icons/lock.svg" alt="" />
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-invalid={invalidField === "password" || undefined}
              />
              <button
                type="button"
                className="toggle-password"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword(!showPassword)}
              >
                <img src={showPassword ? "/icons/eye-off.svg" : "/icons/eye.svg"} alt="" />
              </button>
            </div>

            <div className="row">
              <label className="checkbox">
                <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
                Remember me
              </label>
              <button
                type="button"
                className="link"
                onClick={() => showHelp("Please contact your workspace administrator to reset your password.")}
              >
                Forgot password?
              </button>
            </div>

            {/* Error / info messages */}
            {message && (
              <p className={`message ${message.type === "info" ? "info" : ""}`} role="alert">
                {message.text}
              </p>
            )}

            <button type="submit" className="btn-primary" disabled={loading}>
              <span>{loading ? "Logging in…" : "Log in"}</span>
              <img src="/icons/arrow-right.svg" alt="" />
            </button>
          </form>

          <p className="notice">
            <img src="/icons/lock.svg" alt="" />
            For authorized employees only. Use the credentials provided by your workspace administrator.
          </p>
        </div>
      </section>

      <p className="help">
        Having trouble logging in?{" "}
        <button
          type="button"
          className="link"
          onClick={() => showHelp("Please contact your workspace administrator for help logging in.")}
        >
          Contact your administrator
        </button>
      </p>
    </main>
  );
}
