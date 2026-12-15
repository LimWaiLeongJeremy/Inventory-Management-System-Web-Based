import Page from "../components/Page.jsx";
import { useEffect, useState } from "react";
import "../styles/Transactions.css";
import { getToken } from "../auth/auth.js";

function formatDate(value) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return { date: "Invalid date", time: "" };
  }

  return {
    date: date.toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    }),
    time: date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    }),
  };
}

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

          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>date</th>
                <th>Product ID</th>
                <th>Type</th>
                <th>Quantity</th>
                <th>From Location</th>
                <th>To Location</th>
                <th>User ID</th>
                <th>Reference</th>
                <th>Note</th>
              </tr>
            </thead>

            <tbody>
              {transactions.length > 0 ? (
                transactions.map((transaction) => {
                  const formattedDate = formatDate(
                    transaction.created_at
                  );

                  return (
                    <tr key={transaction.id}>
                      <td>{transaction.id}</td>
                      <td>
                        <div>{formattedDate.date}</div>
                        <small>{formattedDate.time}</small>
                      </td>
                      <td>{transaction.product_id}</td>
                      <td>{transaction.type}</td>
                      <td>{transaction.quantity}</td>
                      <td>{transaction.from_location_id ?? "-"}</td>
                      <td>{transaction.to_location_id ?? "-"}</td>
                      <td>{transaction.user_id}</td>
                      <td>{transaction.reference}</td>
                      <td>{transaction.note}</td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td>
                    No transactions found.
                  </td>
                </tr>
              )}
              {/* {transactions.map((transaction) => (
                
                <tr key={transaction.id}>
                  <td>{transaction.id}</td>
                  <td>{transaction.created_at}</td>
                  <td>{transaction.product_id}</td>
                  <td>{transaction.type}</td>
                  <td>{transaction.quantity}</td>
                  <td>{transaction.from_location_id ?? "-"}</td>
                  <td>{transaction.to_location_id ?? "-"}</td>
                  <td>{transaction.user_id}</td>
                  <td>{transaction.reference}</td>
                  <td>{transaction.note}</td>
                </tr>
              ))} */}
            </tbody>
          </table>

        </div>
      </div>
    </Page>
  );
}
