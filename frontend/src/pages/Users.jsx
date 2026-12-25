import Page from "../components/Page.jsx";
import Icon from "../components/Icon.jsx";
import { useEffect, useState } from "react";
import "../styles/users.css";
import { getToken, getUser } from "../auth/auth.js";


export default function Users() {
  const [users, setUsers] = useState([]);   // State variables
  const [search, setSearch] = useState(""); // ""
  const [statusFilter, setStatusFilter] = useState("all");
  const [roleFilter, setRoleFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const usersPerPage = 8;
  const [sortOrder, setSortOrder] = useState("asc");
  const [showAddForm, setShowAddForm] = useState(false);

  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState("user");
  const [isActive, setIsActive] = useState(true);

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


  // Return to the first page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, roleFilter, sortOrder]);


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
    const searchText = search.toLowerCase().trim();

    const roleName =
      user.role === "admin"
        ? "Administrator"
        : user.role === "user"
          ? "Worker"
          : user.role || "";

    const matchesSearch =
      (user.full_name || "").toLowerCase().includes(searchText) ||
      (user.username || "").toLowerCase().includes(searchText) ||
      (user.role || "").toLowerCase().includes(searchText) ||
      roleName.toLowerCase().includes(searchText);

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && user.is_active === true) ||
      (statusFilter === "inactive" && user.is_active === false);

    const matchesRole =
      roleFilter === "all" ||
      user.role === roleFilter;

    return matchesSearch && matchesStatus && matchesRole;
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


  // Calculate pagination
const totalPages = Math.max(
  1,
  Math.ceil(filteredUsers.length / usersPerPage)
);

const page = Math.min(currentPage, totalPages);

const startIndex = (page - 1) * usersPerPage;
const endIndex = startIndex + usersPerPage;

const paginatedUsers = filteredUsers.slice(
  startIndex,
  endIndex
);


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
    setIsActive(user.is_active);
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
          is_active: isActive,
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
              is_active: isActive,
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

      // Update the selected user's displayed status
      setSelectedUser((previousUser) =>
        previousUser && previousUser.id === user.id
          ? { ...previousUser, is_active: newStatus }
          : previousUser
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

  // Generate user initials
  function getInitials(name) {
    return (name || "")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word.charAt(0))
      .join("")
      .toUpperCase();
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
            setShowPassword(false);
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
            <div className="um-stat-heading">
              <p>Total Users</p>
              <Icon name="users" />
            </div>
            <h2>{totalUsers}</h2>
            <small>Total registered users</small>
          </div>

          <div className="um-stat">
            <div className="um-stat-heading">
              <p>Active Users</p>
              <Icon name="users" />
            </div>
            <h2>{activeUsers}</h2>
            <small>Can sign in to the system</small>
          </div>

          <div className="um-stat">
            <div className="um-stat-heading">
              <p>Inactive Users</p>
              <Icon name="users" />
            </div>
            <h2>{inactiveUsers}</h2>
            <small>System access is disabled</small>
          </div>
        </div>

        {/* Filter users by status */}
        <div className="um-content">
          <div className="um-list">

            <div className="um-tabs">
          <button
            type="button"
            className={statusFilter === "all" ? "active" : ""}
            onClick={() => setStatusFilter("all")}
          >
            All Users <span>{totalUsers}</span>
          </button>

          <button
            type="button"
            className={statusFilter === "active" ? "active" : ""}
            onClick={() => setStatusFilter("active")}
          >
            Active <span>{activeUsers}</span>
          </button>

          <button
            type="button"
            className={statusFilter === "inactive" ? "active" : ""}
            onClick={() => setStatusFilter("inactive")}
          >
            Inactive <span>{inactiveUsers}</span>
          </button>
        </div>

        {/* Filter users by role */}
        <div className="um-role-tabs">
          <button
            type="button"
            className={roleFilter === "all" ? "active" : ""}
            onClick={() => setRoleFilter("all")}
          >
            All Roles
          </button>

          <button
            type="button"
            className={roleFilter === "admin" ? "active" : ""}
            onClick={() => setRoleFilter("admin")}
          >
            Administrator
          </button>

          <button
            type="button"
            className={roleFilter === "supervisor" ? "active" : ""}
            onClick={() => setRoleFilter("supervisor")}
          >
            Supervisor
          </button>

          <button
            type="button"
            className={roleFilter === "user" ? "active" : ""}
            onClick={() => setRoleFilter("user")}
          >
            Worker
          </button>
        </div>

        {/* Search users */}
        <div className="um-search">
          <span className="um-search-icon" aria-hidden="true"></span>

          <input
            type="text"
            placeholder="Search by name, username or role..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search users"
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
              {paginatedUsers.length > 0 ? (
                paginatedUsers.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <div className="um-user-info">
                        <div className="um-avatar">
                          {getInitials(user.full_name)}
                        </div>

                        <div>
                          <div className="um-user-name">
                            {user.full_name}
                          </div>

                          <small className="um-user-id">
                            USR-{String(user.id).padStart(3, "0")}
                          </small>
                        </div>
                      </div>
                    </td>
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
                        onClick={() => setConfirmUser(user)}
                        disabled={
                          String(getUser()?.user_id) === String(user.id)
                        }
                      >
                        {user.is_active ? "Deactivate" : "Activate"}
                      </button>

                      <button
                        type="button"
                        className="um-action-icon"
                        title="View user"
                        aria-label="View user"
                        onClick={() => viewUser(user)}
                      >
                        <Icon name="eye" small />
                      </button>

                      <button
                        type="button"
                        className="um-action-icon"
                        title="Edit user"
                        aria-label="Edit user"
                        onClick={() => editUser(user)}
                      >
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="m16 3 5 5L8 21H3v-5L16 3z" />
                          <path d="m13 6 5 5" />
                        </svg>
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

        {/* Pagination */}
        <div className="um-pagination">
          <p>
            Showing {filteredUsers.length === 0 ? 0 : startIndex + 1}
            {" - "}
            {Math.min(endIndex, filteredUsers.length)}
            {" of "}
            {filteredUsers.length} users
          </p>

          <div className="um-page-buttons">
            <button
              type="button"
              aria-label="Previous page"
              disabled={page === 1}
              onClick={() => setCurrentPage(page - 1)}
            >
              ‹
            </button>

            {Array.from({ length: totalPages }, (_, index) => (
              <button
                type="button"
                key={index + 1}
                className={page === index + 1 ? "active" : ""}
                onClick={() => setCurrentPage(index + 1)}
              >
                {index + 1}
              </button>
            ))}

            <button
              type="button"
              aria-label="Next page"
              disabled={page === totalPages}
              onClick={() => setCurrentPage(page + 1)}
            >
              ›
            </button>
          </div>
        </div>

            {/* Action legend */}
            <div className="um-legend">
              <h3>Action Legend</h3>

              <div className="um-legend-items">
                <div className="um-legend-item">
                  <Icon name="eye" small />
                  <span>View Details</span>
                </div>

                <div className="um-legend-item">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="m16 3 5 5L8 21H3v-5L16 3z" />
                    <path d="m13 6 5 5" />
                  </svg>
                  <span>Edit User</span>
                </div>

                <div className="um-legend-item">
                  <span className="um-status um-active">Activate</span>
                  <span>Enable account</span>
                </div>

                <div className="um-legend-item">
                  <span className="um-status um-inactive">Deactivate</span>
                  <span>Disable account</span>
                </div>
              </div>
            </div>
          </div>

        {/* Add new user form */}
        {showAddForm && (
          <div className="um-panel">
            <div className="um-panel-heading">
              <h2>Add New User</h2>

              <button
                type="button"
                className="um-close"
                aria-label="Close add user panel"
                onClick={() => {
                  setShowAddForm(false);
                  setFullName("");
                  setUsername("");
                  setPassword("");
                  setShowPassword(false);
                  setRole("user");
                  setError("");
                }}
              >
                ×
              </button>
            </div>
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

              <div className="um-password">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  minLength={8}
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  <Icon name={showPassword ? "eye-off" : "eye"} />
                </button>
              </div>

              <small className="um-password-hint">
                Use at least 8 characters.
              </small>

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
            <div className="um-panel-heading">
              <h2>View User Details</h2>

              <button
                type="button"
                className="um-close"
                aria-label="Close view user panel"
                onClick={() => {
                  setShowViewForm(false);
                  setSelectedUser(null);
                }}
              >
                ×
              </button>
            </div>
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
              <button
                type="button"
                className={selectedUser.is_active ? "um-danger" : "um-primary"}
                disabled={String(getUser()?.user_id) === String(selectedUser.id)}
                onClick={() => setConfirmUser(selectedUser)}
              >
                {selectedUser.is_active ? "Deactivate" : "Activate"}
              </button>
              <button
                type="button"
                className="um-primary"
                onClick={() => editUser(selectedUser)}
              >
                Edit User
              </button>
            </div>
          </div>
        )}

        {/* Edit user form */}
        {showEditForm && selectedUser && (
          <div className="um-panel">
            <div className="um-panel-heading">
              <h2>Edit User Details</h2>

              <button
                type="button"
                className="um-close"
                aria-label="Close edit user panel"
                onClick={() => {
                  setShowEditForm(false);
                  setSelectedUser(null);
                  setError("");
                }}
              >
                ×
              </button>
            </div>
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
              
              {/* Account status */}
              <div className="um-status-toggle">
                <div>
                  <label>Active Account</label>
                  <small>Allow this user to access the system.</small>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-label="Active Account"
                  aria-checked={isActive}
                  className={isActive ? "um-switch active" : "um-switch"}
                  disabled={String(getUser()?.user_id) === String(selectedUser.id)}
                  onClick={() => setIsActive(!isActive)}
                >
                  <span></span>
                </button>
              </div>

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
        </div>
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