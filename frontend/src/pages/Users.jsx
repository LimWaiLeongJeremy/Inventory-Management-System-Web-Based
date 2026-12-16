import Page from "../components/Page.jsx";

export default function Users() {
  return (
    <Page title="User management" crumbs={["Administration", "User management"]}>
      <h1>User management</h1>
      <p className="page-subtitle">Manage your team's details and control access.</p>

      {/* TODO (Figma: User management: stat cards, users table, add / view / edit / delete user.) */}
    </Page>
  );
}
