import Page from "../components/Page.jsx";
import { useEffect, useState } from "react";
import "../styles/users.css";
import { getToken, getUser } from "../auth/auth.js";


export default function Users() {
  const [users, setUsers] = useState([]);   // State variables
  const [search, setSearch] = useState(""); // ""
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("asc");
  const [showAddForm, setShowAddForm] = useState(false);

  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("user");

  const [error, setError] = useState("");
  const [showViewForm, setShowViewForm] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showEditForm, setShowEditForm] = useState(false);
  const [confirmUser, setConfirmUser] = useState(null);
  const [notification, setNotification] = useState("");
  const [notificationType, setNotificationType] = useState("success");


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


  // Automatically close notification
  useEffect(() => {
    if (!notification) {
      return;
    }

    const timer = setTimeout(() => {
      setNotification("");
    }, 3000);

    return () => clearTimeout(timer);
  }, [notification]);


  // Calculate user statistics
  const totalUsers = users.length;

  const activeUsers = users.filter(
    (user) => user.is_active === true
  ).length;

  const inactiveUsers = users.filter(
    (user) => user.is_active === false
  ).length;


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


  // CREATE a new user
  async function addUser(e) {
    e.preventDefault();
    setError("");

    try {
      const token = getToken();

      if (!token) {
        throw new Error("Please log in again.");
      }

      const response = await fetch("/api/user/create", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullname: fullName,
          username: username,
          password: password,
          role: role,
        }),
      });

      const data = await response.json();

      if (!response.ok || data.status !== "success") {
        throw new Error(data.message || "Failed to create user.");
      }


      // Fetch the updated user list
      const userResponse = await fetch("/api/user/list", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const userData = await userResponse.json();

      if (userResponse.ok && Array.isArray(userData.data)) {
        setUsers(userData.data);
      } else {
        alert("User created, but the list could not refresh. Please refresh manually.");
      }

      // Clear and close the form
      setFullName("");
      setUsername("");
      setPassword("");
      setRole("user");
      setShowAddForm(false);

      // Display success notification
      showNotification("User created successfully.");

    } catch (err) {
      setError(err.message);
    }
  }


  // READ view selected user details
  function viewUser(user) {
    setSelectedUser(user);
    setShowAddForm(false);
    setPassword("");
    setShowViewForm(true);
    setShowEditForm(false);
  }


  // Open edit user form
  function editUser(user) {
    setSelectedUser(user);
    setFullName(user.full_name);
    setUsername(user.username);
    setRole(user.role);
    setPassword("");
    setError("");

    setShowAddForm(false);
    setShowViewForm(false);
    setShowEditForm(true);
  }


  // UPDATE existing user
  async function updateUser(e) {
    e.preventDefault();
    setError("");

    try {
      const token = getToken();

      if (!token) {
        throw new Error("Please log in again.");
      }

      const response = await fetch("/api/user/update", {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_id: selectedUser.id,
          full_name: fullName,
          username: username,
          role: role,
          is_active: selectedUser.is_active,
          must_change_password: selectedUser.must_change_password,
        }),
      });

      const data = await response.json();

      if (!response.ok || data.status !== "success") {
        throw new Error(data.message || "Failed to update user.");
      }


      // Update the user details on the page
      setUsers((previousUsers) =>
        previousUsers.map((item) =>
          item.id === selectedUser.id
            ? {
              ...item,
              full_name: fullName,
              username: username,
              role: role,
            }
            : item
        )
      );

      // Close the edit form
      setShowEditForm(false);
      setSelectedUser(null);

      // Display success notification
      showNotification("User updated successfully.");

    } catch (err) {
      setError(err.message);
    }
  }


  // Activate or deactivate user account
  async function toggleUserStatus(user) {
    const currentUser = getUser();

    if (String(currentUser?.user_id) === String(user.id)) {
      alert("You cannot change your own account status.");
      return;
    }

    const newStatus = !user.is_active; 
    // prevent the administrator from accidentally disabling their own account

    try {
      const token = getToken();

      if (!token) {
        throw new Error("Please log in again.");
      }

      const response = await fetch("/api/user/update", {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_id: user.id,
          full_name: user.full_name,
          username: user.username,
          role: user.role,
          is_active: newStatus,
          must_change_password: user.must_change_password,
        }),
      });

      if (response.status === 401) {
        throw new Error(
          "Authentication failed. Please log out and log in again."
        );
      }

      const data = await response.json();

      console.log("Response status:", response.status);
      console.log("Response data:", data);

      if (!response.ok || data.status !== "success") {
        throw new Error(data.message || "Failed to update status.");
      }

      // Update the user status on the page
      setUsers((previousUsers) =>
        previousUsers.map((item) =>
          item.id === user.id
            ? { ...item, is_active: newStatus }
            : item
        )
      );

      // Display success notification
      showNotification("User status updated successfully.");

    } catch (err) {
      showNotification(err.message, "error");
    }
  }

  // Display success or error notification
  function showNotification(message, type = "success") {
    setNotification(message);
    setNotificationType(type);
  }


// {/* Page heading and Add New User button */}
  return (
    <Page title="User management" crumbs={["Administration", "User management"]}>
      <div className="um">

        {/* Success and error notification */}
        {notification && (
          <div
            className={
              notificationType === "error"
                ? "um-toast um-toast-error"
                : "um-toast"
            }
            role={notificationType === "error" ? "alert" : "status"}
          >
            <div>
              <strong>
                {notificationType === "error" ? "Error" : "Success"}
              </strong>
              <p>{notification}</p>
            </div>

            <button
              type="button"
              aria-label="Close notification"
              onClick={() => setNotification("")}
            >
              ×
            </button>
          </div>
        )}

        <div className="um-heading">
          <div>
            <h1>User management</h1>
            <p>Manage your team's details and control access.</p>
          </div>

        <button
          type="button"
          className="um-primary"
          onClick={() => {
            setError("");
            setShowViewForm(false);
            setShowEditForm(false);
            setSelectedUser(null);

            setFullName("");
            setUsername("");
            setPassword("");
            setRole("user");

            setShowAddForm(true);
          }}
        >
          + Add New User
        </button>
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
                    <span
                      className={user.is_active
                        ? "um-status um-active"
                        : "um-status um-inactive"}
                    >
                      {user.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      onClick={() => viewUser(user)}
                    >
                      View
                    </button>

                    <button
                      type="button"
                      onClick={() => editUser(user)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => setConfirmUser(user)}
                      disabled={
                        String(getUser()?.user_id) === String(user.id)
                      }
                    >
                      {user.is_active ? "Deactivate" : "Activate"}
                    </button>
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

      {/* Add new user form */}
      {showAddForm && (
        <div className="um-panel">
          <h2>Add New User</h2>
          <p>Enter the new user's details.</p>

          <form onSubmit={addUser}>

            <label>Full Name</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Enter full name"
              required
            />

            <label>Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter username"
              required
            />

            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              minLength={8}
              required
            />

            <label>Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="user">Worker</option>
              <option value="supervisor">Supervisor</option>
              <option value="admin">Administrator</option>
            </select>

            {error && (
              <p className="um-error">{error}</p>
            )}

            <div className="um-form-actions">
              <button
                type="button"
                onClick={() => {
                  setShowAddForm(false);
                  setFullName("");
                  setUsername("");
                  setPassword("");
                  setRole("user");
                  setError("");
                }}
              >
                Cancel
              </button>

              <button type="submit" className="um-primary">
                Create User
              </button>
            </div>

          </form>
        </div>
      )}

      {/* View user details */}
      {showViewForm && selectedUser && (
        <div className="um-panel">
          <h2>View User Details</h2>
          <p>Information about the selected user.</p>

          <label>User ID</label>
          <p>{selectedUser.id}</p>

          <label>Full Name</label>
          <p>{selectedUser.full_name}</p>

          <label>Username</label>
          <p>{selectedUser.username}</p>

          <label>Role</label>
          <p>{selectedUser.role}</p>

          <label>Status</label>
          <p>
            {selectedUser.is_active ? "Active" : "Inactive"}
          </p>

          <label>Created Date</label>
          <p>
            {selectedUser.created_at
              ? new Date(selectedUser.created_at).toLocaleDateString()
              : "—"}
          </p>

          <div className="um-form-actions">
            <button
              type="button"
              onClick={() => {
                setShowViewForm(false);
                setSelectedUser(null);
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Edit user form */}
      {showEditForm && selectedUser && (
        <div className="um-panel">
          <h2>Edit User Details</h2>
          <p>Update the selected user's information.</p>

          <form onSubmit={updateUser}>

            <label>Full Name</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />

            <label>Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />

            <label>Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="user">Worker</option>
              <option value="supervisor">Supervisor</option>
              <option value="admin">Administrator</option>
            </select>

            {error && (
              <p className="um-error">{error}</p>
            )}

            <div className="um-form-actions">
              <button
                type="button"
                onClick={() => {
                  setShowEditForm(false);
                  setSelectedUser(null);
                  setError("");
                }}
              >
                Cancel
              </button>

              <button type="submit" className="um-primary">
                Save Changes
              </button>
            </div>

          </form>
        </div>
      )}

      {/* Activate and deactivate confirmation */}
      {confirmUser && (
        <div className="um-overlay">
          <div
            className="um-confirm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
          >
            <h2 id="confirm-title">
              {confirmUser.is_active
                ? "Deactivate User"
                : "Activate User"}
            </h2>

            <p>
              Are you sure you want to{" "}
              {confirmUser.is_active
                ? "deactivate"
                : "activate"}{" "}
              <strong>{confirmUser.full_name}</strong>?
            </p>

            <p>
              {confirmUser.is_active
                ? "This user will no longer be able to log in."
                : "This user will be able to log in again."}
            </p>

            <div className="um-form-actions">
              <button
                type="button"
                onClick={() => setConfirmUser(null)}
              >
                Cancel
              </button>

              <button
                type="button"
                className={
                  confirmUser.is_active
                    ? "um-danger"
                    : "um-primary"
                }
                onClick={() => {
                  toggleUserStatus(confirmUser);
                  setConfirmUser(null);
                }}
              >
                {confirmUser.is_active
                  ? "Deactivate"
                  : "Activate"}
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
    </Page>
  );
}
{/* TODO (Figma: User management: stat cards, users table, add / view / edit / delete user.) */ }