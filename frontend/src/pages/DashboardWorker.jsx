import Page from "../components/Page.jsx";

export default function DashboardWorker() {
  return (
    <Page title="Overview" crumbs={["Workspace", "Overview"]}>
      <h1>Overview</h1>
      <p className="page-subtitle">Select a warehouse to manage its zones and bins.</p>

      {/* TODO (Figma: worker's dashboard: warehouses, low stock, zones & bins.) */}
    </Page>
  );
}
