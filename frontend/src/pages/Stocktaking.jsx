import Page from "../components/Page.jsx";

export default function Stocktaking() {
  return (
    <Page title="Stocktaking" crumbs={["Workspace", "Stocktaking"]}>
      <h1>Stocktaking</h1>
      <p className="page-subtitle">Count stock by location and record any differences from your system stock.</p>

      {/* TODO (Figma: Stocktaking: location picker, count table, notes, review & submit.) */}
    </Page>
  );
}
