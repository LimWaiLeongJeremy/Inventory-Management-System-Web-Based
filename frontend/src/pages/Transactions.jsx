import Page from "../components/Page.jsx";

export default function Transactions() {
  return (
    <Page title="Transaction log" crumbs={["Workspace", "Transaction log"]}>
      <h1>Transaction log</h1>
      <p className="page-subtitle">A complete audit trail of stock movements across every warehouse.</p>

      {/* TODO (Figma: Transaction log: stat cards, filters, transactions table, export.) */}
    </Page>
  );
}
