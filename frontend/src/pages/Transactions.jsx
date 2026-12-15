import Page from "../components/Page.jsx";
import { useEffect, useState } from "react";
import "../styles/Transactions.css";
import { getToken } from "../auth/auth.js";


export default function Transactions() {
  const [transactions, setTransactions] = useState([]);

  // Fetch transaction logs from Flask.
  useEffect(() => {
    async function fetchTransactions() {
      try {

        const token = getToken();

        if (!token) {
          throw new Error(
            "Authentication token not found. Please log in again."
          );
        }

        const response = await fetch("/api/logs", {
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
          throw new Error(
            `Failed to load transaction logs. HTTP ${response.status}`
          );
        }

        const data = await response.json();
        
        setTransactions(data.logs)
        console.log(data)
      } catch (err) {
        console.error("Transaction log error:", err);
      } finally {
      }
    }

    fetchTransactions();
  }, []);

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
