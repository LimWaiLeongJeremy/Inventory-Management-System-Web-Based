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
  const [activeTab, setActiveTab] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [discrepancyReasons, setDiscrepancyReasons] = useState({});
  const [productNotes, setProductNotes] = useState({});
  const [stocktakeNotes, setStocktakeNotes] = useState("");
  const [savedMessage, setSavedMessage] = useState("");
  const [showReview, setShowReview] = useState(false);

  const [selectedWarehouse, setSelectedWarehouse] = useState("7");
  const [selectedZone, setSelectedZone] = useState("3");
  const [selectedBin, setSelectedBin] = useState("all");

  const filteredZones = zones.filter(
    (zone) => String(zone.warehouseId) === selectedWarehouse
  );

  const filteredBins = bins.filter(
    (bin) => String(bin.zoneId) === selectedZone
  );

  // Count products with physical counts entered
  const countedProducts = sampleProducts.filter(
    (product) =>
      counts[product.sku] !== undefined &&
      counts[product.sku] !== ""
  );

  // Count products with discrepancies
  const discrepancyCount = countedProducts.filter(
    (product) =>
      Number(counts[product.sku]) !== product.systemQuantity
  ).length;

  // Count products not yet counted
  const notCountedCount =
    sampleProducts.length - countedProducts.length;

  const remainingProducts = notCountedCount;

  const totalProducts = sampleProducts.length;

  const allProductsCounted = remainingProducts === 0;


  const filteredProducts = sampleProducts.filter((product) => {
    const physicalCount = counts[product.sku];

    const hasCount =
      physicalCount !== undefined && physicalCount !== "";

    const variance = hasCount
      ? Number(physicalCount) - product.systemQuantity
      : null;

    // Filter by selected tab
    if (activeTab === "discrepancies" && (!hasCount || variance === 0)) {
      return false;
    }

    if (activeTab === "not-counted" && hasCount) {
      return false;
    }

    // Search by product name or SKU
    const search = searchTerm.toLowerCase().trim();

    const matchesSearch =
      product.name?.toLowerCase().includes(search) ||
      product.sku?.toLowerCase().includes(search);

    return matchesSearch;
  });

  const handleSaveProgress = () => {
    setSavedMessage("Progress saved successfully!");

    setTimeout(() => {
      setSavedMessage("");
    }, 3000);
  };

  const handleReview = () => {
    if (notCountedCount > 0) {
      return;
    }

    setShowReview(true);
  };
  const handleConfirmSubmission = () => {
    setShowReview(false);
    setSavedMessage("Stocktake submitted successfully! (Demo only)");
  };

  if (showReview) {
    return (
      <Page title="Review Stocktake" crumbs={["Workspace", "Stocktaking", "Review"]}>
        <div className="stocktake-review">
          <h2>Review stocktake</h2>

          <p>
            Please review your physical counts before confirming submission.
          </p>

          <div className="stocktake-review-summary">
            <strong>Total products: {totalProducts}</strong>
            <strong> Discrepancies: {discrepancyCount}</strong>
          </div>

          <table className="stocktake-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>System quantity</th>
                <th>Physical count</th>
                <th>Variance</th>
                <th>Discrepancy reason</th>
                <th>Note</th>
              </tr>
            </thead>

            <tbody>
              {sampleProducts.map((product) => {
                const physicalCount = Number(counts[product.sku]);
                const variance = physicalCount - product.systemQuantity;

                return (
                  <tr key={product.sku}>
                    <td>{product.name}</td>
                    <td>{product.systemQuantity}</td>
                    <td>{physicalCount}</td>
                    <td>{variance > 0 ? `+${variance}` : variance}</td>
                    <td>{variance !== 0? discrepancyReasons[product.sku] || "Not provided": "—"}</td>
                    <td>{productNotes[product.sku] || "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <h3>Stocktake notes</h3>
          <p>{stocktakeNotes || "No additional notes."}</p>

          <div className="stocktake-actions">
            <button
              type="button"
              className="stocktake-save-btn"
              onClick={() => setShowReview(false)}
            >
              Back to counting
            </button>

            <button
              type="button"
              className="stocktake-submit-btn"
              onClick={handleConfirmSubmission}
            >
              Confirm Submission
            </button>
          </div>
        </div>
      </Page>
    );
  }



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

        <div className="stocktake-tabs">
          <button
            className={activeTab === "all" ? "active" : ""}
            onClick={() => setActiveTab("all")}
          >
            All Products <span>{sampleProducts.length}</span>
          </button>

          <button
            className={activeTab === "discrepancies" ? "active" : ""}
            onClick={() => setActiveTab("discrepancies")}
          >
            Discrepancies <span>{discrepancyCount}</span>
          </button>

          <button
            className={activeTab === "not-counted" ? "active" : ""}
            onClick={() => setActiveTab("not-counted")}
          >
            Not Counted <span>{notCountedCount}</span>
          </button>
        </div>

        <div className="stocktake-search">
          <Icon name="search" />

          <input
            type="text"
            placeholder="Search by product name or SKU..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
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
              {filteredProducts.map((product) => {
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

      {/* Stocktake Notes */}
      <section className="stocktake-notes">
        <div className="stocktake-notes-header">
          <div>
            <h2>Stocktake notes</h2>
            <p>
              Add any additional comments or observations about this stocktake.
            </p>
          </div>
        </div>

        <textarea
          placeholder="Enter additional notes here..."
          value={stocktakeNotes}
          onChange={(e) => setStocktakeNotes(e.target.value)}
          rows="4"
        />
      </section>

      {/* Stocktake Completion and Actions */}
      <section className="stocktake-footer">
        <div className="stocktake-completion">
          <div className="completion-icon">
            <Icon name="clipboard-check" />
          </div>

          <div>
            <strong>
              {remainingProducts === 0
                ? "All products counted"
                : `${remainingProducts} products remaining`}
            </strong>

            <p>
              {allProductsCounted
                ? "All physical counts are complete. Ready for review."
                : `Complete all ${totalProducts} physical counts to submit.`}
            </p>

            <small>
              System stock remains unchanged until submission.
            </small>
          </div>
        </div>

        <div className="stocktake-actions">
          <button
            type="button"
            className="stocktake-save-btn"
            onClick={handleSaveProgress}
          >
            <Icon name="save" />
            Save Progress
          </button>

          <button
            type="button"
            className="stocktake-submit-btn"
            disabled={!allProductsCounted}
            onClick={handleReview}
          >
            Review & Submit
            <Icon name="arrow-right" />
          </button>
        </div>
      </section>
      
      {savedMessage && (
        <div className="stocktake-message">
          {savedMessage}
        </div>
      )}

    </Page>
    
  );
}
