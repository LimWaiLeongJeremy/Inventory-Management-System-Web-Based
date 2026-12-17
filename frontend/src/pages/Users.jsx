import Page from "../components/Page.jsx";
import { useEffect, useState } from "react";
import "../styles/users.css";
import { getToken } from "../auth/auth.js";

export default function Users() {
  const [users, setUsers] = useState([]);
  return (
    <Page title="User management" crumbs={["Administration", "User management"]}>
      <div className="um">
        <div className="um-heading">
          <div>
            <h1>User management</h1>
            <p>Manage your team's details and control access.</p>
          </div>
        </div>
      </div>
      {/* TODO (Figma: User management: stat cards, users table, add / view / edit / delete user.) */}
    </Page>
  );
}