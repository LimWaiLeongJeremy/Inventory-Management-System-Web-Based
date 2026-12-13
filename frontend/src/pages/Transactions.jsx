import Page from "../components/Page.jsx";
import "../styles/Transactions.css";

export default function Transactions() {
  return (
    <Page
      title="Transaction log"
      crumbs={["Workspace", "Transaction log"]}
    >
      <div className="transaction-page">
        <div className="transaction-heading">
          <div>
            <h1>Transaction log</h1>
            <p>
              A complete audit trail of stock movements across every warehouse.
            </p>
          </div>
        </div>
      </div>
    </Page>
  );
}
