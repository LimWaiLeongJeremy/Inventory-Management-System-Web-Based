import Page from "../components/Page.jsx";

export default function DashboardSupervisor() {
  return (
    <Page title="Overview" crumbs={["Workspace", "Overview"]}>
      <h1>Overview</h1>
      <p className="page-subtitle">Manage your catalog and give every product a place.</p>

      {/* TODO (Figma: Supervisor's dashboard: stat cards, storage locations, product catalog.) */}
    </Page>
  );
}
