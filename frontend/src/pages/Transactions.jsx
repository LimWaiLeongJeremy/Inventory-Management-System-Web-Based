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

function getMovementLabel(type) {
  const labels = {
    IN: "Stock in",
    OUT: "Stock out",
    TRANSFER: "Transfer",
    ADJUSTMENT: "Adjustment",
  };

  return labels[type] || type;
}

// Convert the backend transaction into a frontend-friendly format.
function mapTransaction(log) {
  let quantity = Number(log.quantity) || 0;

  // Backend stores OUT type quantity as positive.
  // Display it as negative in the transaction table.
  if (log.type === "OUT") {
    quantity = -Math.abs(quantity);
  }

  // For adjustments, use the location direction to determine the sign.
  if (log.type === "ADJUSTMENT") {
    if (log.from_location_id == null && log.to_location_id != null) {
      quantity = Math.abs(quantity);
    } else if (log.from_location_id != null && log.to_location_id == null) {
      quantity = -Math.abs(quantity);
    }
  }

  return {
    id: log.id,
    timestamp: log.created_at,
    productId: log.product_id,
    type: log.type,
    quantity,
    fromLocationId: log.from_location_id,
    toLocationId: log.to_location_id,
    userId: log.user_id,
    reference: log.reference || "—",
    note: log.note || "—",
    stocktakeId: log.stocktake_id,
    submissionId: log.submission_id,
  };
}
// Processing location so only show on location column
function getLocation(transaction) {
  if (transaction.type === "TRANSFER") {
    return (
      <>
        Location {transaction.fromLocationId} → Location{" "}
        {transaction.toLocationId}
        <small>
          Source → Destination
        </small>
      </>
    );
  }

  const locationId =
    transaction.fromLocationId ?? transaction.toLocationId;

  return (
    <>
      {locationId == null ? "—" : `Location ${locationId}`}
      <small>
        {transaction.fromLocationId != null
          ? "Source location"
          : "Destination location"}
      </small>
    </>
  );
}

// To return more info on the logs quantity column 
function getQuantity(transaction) {
  if (transaction.type === "TRANSFER") {
    return (
      <span className="quantity-transfer">
        -{Math.abs(transaction.quantity)} / +
        {Math.abs(transaction.quantity)}
        <small>out / in · units</small>
      </span>
    );
  }

  const positive = transaction.quantity >= 0;

  return (
    <span
      className={
        positive ? "quantity-positive" : "quantity-negative"
      }
    >
      {transaction.quantity > 0 ? "+" : ""}
      {transaction.quantity}
      <small>units</small>
    </span>
  );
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

        // Velidate HTTP response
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

        // Validate data
        if (!Array.isArray(data.logs)) {
          throw new Error(
            "Invalid API response. Expected a logs array."
          );
        }
        
        const mappedLogs = data.logs.map(mapTransaction);

        setTransactions(mappedLogs)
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

          <div className="transaction-table-scroll">
            <table className="transaction-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Transaction ID</th>
                  <th>Product ID</th>
                  <th>Movement Type</th>
                  <th className="text-right">Qty change</th>
                  <th>Warehouse / location</th>
                  <th>Responsible user</th>
                  <th>Reference</th>

                </tr>
              </thead>

              <tbody>
                {transactions.length > 0 ? (
                  transactions.map((transaction) => {
                    const formattedDate = formatDate(
                      transaction.timestamp
                    );

                    return (
                      <tr key={transaction.id}>
                        <td>
                          <div>{formattedDate.date}</div>
                          <small>{formattedDate.time}</small>
                        </td>
                        <td className="transaction-id">
                          TXN-{transaction.id}
                        </td>
                        <td>{transaction.productId}</td>
                        <td>
                          <span
                            className={`movement-badge ${transaction.type.toLowerCase()}`}
                          >
                            {getMovementLabel(transaction.type)}
                          </span>
                        </td>
                        <td>{getQuantity(transaction)}</td>
                        <td>{getLocation(transaction)}</td>
                        <td>{transaction.userId}</td>
                        <td>
                          <span className="reference-code">
                            {transaction.reference}
                          </span>
                          <small>{transaction.note}</small>
                        </td>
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
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Page>
  );
}
