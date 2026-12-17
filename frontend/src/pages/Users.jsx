import Page from "../components/Page.jsx";
import { useEffect, useState } from "react";
import "../styles/users.css";
import { getToken } from "../auth/auth.js";

export default function Users() {
  const [users, setUsers] = useState([]);

  // Fetch users from Flask
  useEffect(() => {
    async function fetchUsers() {
      try {
        const token = getToken();

        if (!token) {
          throw new Error(
            "Authentication token not found. Please log in again."
          );
        }

        const response = await fetch("/api/user/list", {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.status === 401) {
          throw new Error(
            "Your session has expired. Please log in again."
          );
        }

        if (!response.ok) {
          throw new Error("Failed to load users.");
        }

        const data = await response.json();

        if (!Array.isArray(data.data)) {
          throw new Error("Invalid API response.");
        }

        setUsers(data.data);
        console.log(data.data);

      } catch (err) {
        console.error("User management error:", err);
      }
    }

    fetchUsers();
  }, []);


  // Calculate user statistics
  const totalUsers = users.length;

  const activeUsers = users.filter(
    (user) => user.is_active === true
  ).length;

  const inactiveUsers = users.filter(
    (user) => user.is_active === false
  ).length;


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

      {/* User statistics */}
      <div className="um-stats">
        <div className="um-stat">
          <p>Total Users</p>
          <h2>{totalUsers}</h2>
        </div>

        <div className="um-stat">
          <p>Active Users</p>
          <h2>{activeUsers}</h2>
        </div>

        <div className="um-stat">
          <p>Inactive Users</p>
          <h2>{inactiveUsers}</h2>
        </div>
      </div>

      {/* User table */}
      <div className="um-table-wrap">
        <table>
          <thead>
            <tr>
              <th>Full Name</th>
              <th>Username</th>
              <th>Role</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {users.length > 0 ? (
              users.map((user) => (
                <tr key={user.id}>
                  <td>{user.full_name}</td>
                  <td>{user.username}</td>
                  <td>{user.role}</td>
                  <td>
                    {user.is_active ? "Active" : "Inactive"}
                  </td>
                  <td>
                    <button>View</button>
                    <button>Edit</button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5}>No users found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {/* TODO (Figma: User management: stat cards, users table, add / view / edit / delete user.) */}
    </Page>
  );
}