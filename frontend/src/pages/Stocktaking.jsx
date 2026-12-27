import { useState } from "react";
import Page from "../components/Page.jsx";
import "../styles/stockTaking.css";
import Icon from "../components/Icon.jsx";

export default function Stocktaking() {

  // Temporary warehouse data
  const warehouses = [
    {
      id: 7,
      name: "Main Warehouse",
      code: "WH-001",
    },
    {
      id: 8,
      name: "Secondary Depot",
      code: "WH-002",
    },
  ];

  // Temporary zone data
  const zones = [
    { id: 1, code: "INB", name: "Inbound Zone", warehouseId: 7 },
    { id: 2, code: "OUT", name: "Outbound Zone", warehouseId: 7 },
    { id: 3, code: "STG", name: "Storage Zone", warehouseId: 7 },
    { id: 4, code: "INB", name: "Inbound Zone", warehouseId: 8 },
    { id: 5, code: "OUT", name: "Outbound Zone", warehouseId: 8 },
    { id: 6, code: "STG", name: "Storage Zone", warehouseId: 8 },
  ];

  // Temporary bin data
  const bins = [
    { id: 73, code: "A-01", zoneId: 1 },
    { id: 74, code: "A-02", zoneId: 1 },
    { id: 95, code: "D-02", zoneId: 3 },
    { id: 125, code: "B-02", zoneId: 6 },
  ];

  const [selectedWarehouse, setSelectedWarehouse] = useState("7");
  const [selectedZone, setSelectedZone] = useState("3");
  const [selectedBin, setSelectedBin] = useState("all");

  const filteredZones = zones.filter(
    (zone) => String(zone.warehouseId) === selectedWarehouse
  );

  const filteredBins = bins.filter(
    (bin) => String(bin.zoneId) === selectedZone
  );

  // Temporary stocktaking product data
  const sampleProducts = [
    {
      sku: "BAR-000001",
      name: "Wireless Mouse 1",
      category: "Electronics",
      bin: "D-02",
      systemQuantity: 90,
    },
    {
      sku: "BAR-000002",
      name: "Wireless Keyboard",
      category: "Electronics",
      bin: "D-02",
      systemQuantity: 50,
    },
    {
      sku: "BAR-000003",
      name: "USB Cable",
      category: "Accessories",
      bin: "D-02",
      systemQuantity: 120,
    },
    {
      sku: "BAR-000004",
      name: "Monitor",
      category: "Electronics",
      bin: "D-02",
      systemQuantity: 25,
    },
  ];

  // Store physical counts entered by the user
  const [counts, setCounts] = useState({});
  const [discrepancyReasons, setDiscrepancyReasons] = useState({});
  const [productNotes, setProductNotes] = useState({});


  return (
    <Page title="Stocktaking" crumbs={["Workspace", "Stocktaking"]}>
      <h1>Stocktaking</h1>
      <p className="page-subtitle">Count stock by location and record any differences from your system stock.</p>

      {/* TODO (Figma: Stocktaking: location picker, count table, notes, review & submit.) */}
      {/* Stocktake Location */}
      <section className="stocktake-location">

        <div className="stocktake-location-header">
          <div>
            <h2>Stocktake location</h2>
            <span>ST-2026-001</span>
          </div>

          <small>In progress</small>
        </div>

        <div className="stocktake-location-grid">

          {/* Warehouse */}
          <div className="stocktake-field">
            <label>Warehouse</label>

            <select
              value={selectedWarehouse}
              onChange={(e) => {
                setSelectedWarehouse(e.target.value);
                setSelectedZone("");
                setSelectedBin("all");
              }}
            >
              {warehouses.map((warehouse) => (
                <option key={warehouse.id} value={warehouse.id}>
                  {warehouse.name} ({warehouse.code})
                </option>
              ))}
            </select>
          </div>

          {/* Storage zone */}
          <div className="stocktake-field">
            <label>Storage zone</label>

            <select
              value={selectedZone}
              onChange={(e) => {
                setSelectedZone(e.target.value);
                setSelectedBin("all");
              }}
            >
              {filteredZones.map((zone) => (
                <option key={zone.id} value={zone.id}>
                  {zone.name}
                </option>
              ))}
            </select>
          </div>

          {/* Bin */}
          <div className="stocktake-field">
            <label>Bin</label>

            <select
              value={selectedBin}
              onChange={(e) => setSelectedBin(e.target.value)}
            >
              <option value="all">All bins in selected zone</option>

              {filteredBins.map((bin) => (
                <option key={bin.id} value={bin.id}>
                  {bin.code}
                </option>
              ))}
            </select>
          </div>

          {/* System snapshot */}
          <div className="stocktake-snapshot">
            <label>System stock snapshot</label>
            <strong>27 December 2026, 09:00</strong>
            <small>Counts apply to this location only</small>
          </div>

        </div>
      </section>
      

      {/* Stocktaking Summary */}
      <section className="stocktake-summary">

        <div className="summary-card">
          <div className="summary-card-header">
            <span>Products counted</span>
            <div className="summary-icon">
              <Icon name="package" />
            </div>
          </div>

          <h2>0 / 0</h2>
          <p>Products completed</p>
        </div>

        <div className="summary-card">
          <div className="summary-card-header">
            <span>System stock</span>
            <div className="summary-icon">
              <Icon name="warehouse" />
            </div>
          </div>

          <h2>0</h2>
          <p>Total recorded units</p>
        </div>

        <div className="summary-card">
          <div className="summary-card-header">
            <span>Discrepancies</span>
            <div className="summary-icon">
              <Icon name="alert-circle" />
            </div>
          </div>

          <h2>0</h2>
          <p>Products with differences</p>
        </div>

        <div className="summary-card">
          <div className="summary-card-header">
            <span>Net variance</span>
            <div className="summary-icon">
              <Icon name="activity" />
            </div>
          </div>

          <h2>0</h2>
          <p>Physical count vs system</p>
        </div>
      </section>

      {/* Stocktaking Product Count Table */}
      <section className="stocktake-products">

        <div className="stocktake-products-header">
          <div>
            <h2>Product counting</h2>
            <p>Enter the physical quantity counted for each product.</p>
          </div>
        </div>

        <div className="stocktake-table-wrapper">
          <table className="stocktake-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                <th>Bin</th>
                <th>System quantity</th>
                <th>Physical count</th>
                <th>Variance</th>
                <th>Discrepancy reason</th>
                <th>Note (Optional)</th>
              </tr>
            </thead>

            <tbody>
              {sampleProducts.map((product) => {
                const physicalCount = counts[product.sku];

                const variance =
                  physicalCount !== undefined && physicalCount !== ""
                    ? Number(physicalCount) - product.systemQuantity
                    : null;

                return (
                  <tr key={product.sku}>
                    <td>
                      <strong>{product.name}</strong>
                      <small>{product.category}</small>
                    </td>

                    <td>{product.sku}</td>

                    <td>{product.bin}</td>

                    <td>{product.systemQuantity}</td>

                    <td>
                      <input
                        type="number"
                        min="0"
                        placeholder="Enter count"
                        value={physicalCount ?? ""}
                        onChange={(e) =>
                          setCounts((prev) => ({
                            ...prev,
                            [product.sku]: e.target.value,
                          }))
                        }
                      />
                    </td>

                    <td>
                      {variance === null ? (
                        <span className="variance-pending">Not counted</span>
                      ) : (
                        <span
                          className={
                            variance === 0
                              ? "variance-match"
                              : "variance-difference"
                          }
                        >
                          {variance > 0 ? `+${variance}` : variance}
                        </span>
                      )}
                    </td>

                    {/* Discrepancy Reason */}
                    <td>
                      <select
                        className="discrepancy-select"
                        value={discrepancyReasons[product.sku] || ""}
                        disabled={variance === null || variance === 0}
                        onChange={(e) =>
                          setDiscrepancyReasons((prev) => ({
                            ...prev,
                            [product.sku]: e.target.value,
                          }))
                        }
                      >
                        <option value="">Select reason</option>
                        <option value="Damaged stock">Damaged stock</option>
                        <option value="Unrecorded return">Unrecorded return</option>
                        <option value="Missing stock">Missing stock</option>
                      </select>
                    </td>

                    {/* Optional Note */}
                    <td>
                      <input
                        type="text"
                        className="discrepancy-note"
                        placeholder="Add note..."
                        value={productNotes[product.sku] || ""}
                        onChange={(e) =>
                          setProductNotes((prev) => ({
                            ...prev,
                            [product.sku]: e.target.value,
                          }))
                        }
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

      </section>
    </Page>
  );
}
