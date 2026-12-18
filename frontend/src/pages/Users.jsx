import Page from "../components/Page.jsx";
import { useEffect, useState } from "react";
import "../styles/users.css";
import { getToken } from "../auth/auth.js";


export default function Users() {
  const [users, setUsers] = useState([]);   // State variables
  const [search, setSearch] = useState(""); // ""
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("asc");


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


  // Search users by full name or username
  // const filteredUsers = users.filter((user) =>
  //   (user.full_name || "").toLowerCase().includes(search.toLowerCase()) ||
  //   (user.username || "").toLowerCase().includes(search.toLowerCase())
  // );


  // Search and filter users
  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      (user.full_name || "").toLowerCase().includes(search.toLowerCase()) ||
      (user.username || "").toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && user.is_active === true) ||
      (statusFilter === "inactive" && user.is_active === false);

    return matchesSearch && matchesStatus;
  });

  // Sort users alphabetically
  filteredUsers.sort((a, b) => {
    const nameA = a.full_name || "";
    const nameB = b.full_name || "";

    if (sortOrder === "asc") {
      return nameA.localeCompare(nameB);
    }

    return nameB.localeCompare(nameA);
  });


// {/* Page heading */}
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

      {/* Filter users by status */}
      <div className="um-tabs">
        <button
          type="button"
          className={statusFilter === "all" ? "active" : ""}
          onClick={() => setStatusFilter("all")}
        >
          All Users
        </button>

        <button
          type="button"
          className={statusFilter === "active" ? "active" : ""}
          onClick={() => setStatusFilter("active")}
        >
          Active
        </button>

        <button
          type="button"
          className={statusFilter === "inactive" ? "active" : ""}
          onClick={() => setStatusFilter("inactive")}
        >
          Inactive
        </button>
      </div>

      {/* Search users */}
      <div className="um-search">
        <input
          type="text"
          placeholder="Search users..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Sort users */}
      <div className="um-sort">
        <select
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
        >
          <option value="asc">Name (A-Z)</option>
          <option value="desc">Name (Z-A)</option>
        </select>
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
            {filteredUsers.length > 0 ? (
              filteredUsers.map((user) => (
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
                  <td colSpan={5}>No matching users found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {/* TODO (Figma: User management: stat cards, users table, add / view / edit / delete user.) */}
    </Page>
  );
}