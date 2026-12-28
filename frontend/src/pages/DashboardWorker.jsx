// import Page from "../components/Page.jsx";

// export default function DashboardWorker() {
//   return (
//     <Page title="Overview" crumbs={["Workspace", "Overview"]}>
//       <h1>Overview</h1>
//       <p className="page-subtitle">Select a warehouse to manage its zones and bins.</p>

//       {/* TODO (Figma: worker's dashboard: warehouses, low stock, zones & bins.) */}
//     </Page>
//   );
// }

import Page from "../components/Page.jsx";
import { useEffect, useState } from "react";
import { getToken } from "../auth/auth.js";
import { useNavigate } from "react-router";
import Icon from "../components/Icon.jsx";
import "../styles/dashboard-worker.css";

export default function DashboardWorker() {
  const navigate = useNavigate();
  const [warehouses, setWarehouses] = useState([]);
  const [selectedWarehouse, setSelectedWarehouse] = useState(null);
  const [zones, setZones] = useState([]);
  const [selectedZone, setSelectedZone] = useState(null);
  const [zonesLoading, setZonesLoading] = useState(false);
  const [zonesError, setZonesError] = useState("");
  const [bins, setBins] = useState([]);
  const [binsLoading, setBinsLoading] = useState(false);
  const [binsError, setBinsError] = useState("");
  const [binSearch, setBinSearch] = useState("");
  const [binSortOrder, setBinSortOrder] = useState("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const binsPerPage = 6;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


  // Fetch warehouses from Flask
  useEffect(() => {
    async function fetchWarehouses() {
      try {
        const token = getToken();

        if (!token) {
          throw new Error("Please log in again.");
        }

        const response = await fetch("/api/location", {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.status === 401) {
          throw new Error("Session expired. Please log in again.");
        }

        const data = await response.json();

        if (!response.ok || data.status !== "success") {
          throw new Error(data.data || "Failed to load warehouses.");
        }

        if (!Array.isArray(data.locations)) {
          throw new Error("Invalid warehouse response.");
        }

        setWarehouses(data.locations);

        if (data.locations.length > 0) {
          setSelectedWarehouse(data.locations[0]);
        }

        console.log("Warehouses:", data.locations);

      } catch (err) {
        setError(err.message);
        console.error("Warehouse error:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchWarehouses();
  }, []);


  // Retrieve zones from Flask API
  useEffect(() => {
    if (!selectedWarehouse) return;

    const controller = new AbortController();

    async function fetchZones() {
      try {
        setZonesLoading(true);
        setZonesError("");
        setZones([]);
        setSelectedZone(null);

        const token = getToken();

        if (!token) {
          throw new Error("Please log in again.");
        }

        const response = await fetch(
          `/api/${selectedWarehouse.location_code}/zone`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
            signal: controller.signal,
          }
        );

        const data = await response.json();

        if (!response.ok || data.status !== "success") {
          throw new Error(data.data || "Unable to retrieve zones.");
        }

        setZones(data.locations || []);

        if (data.locations?.length > 0) {
          setSelectedZone(data.locations[0]);
        }

        console.log("Zones:", data.locations);

      } catch (err) {
        if (err.name !== "AbortError") {
          setZonesError(err.message);
          console.error("Zone error:", err);
        }
      } finally {
        if (!controller.signal.aborted) {
          setZonesLoading(false);
        }
      }
    }

    fetchZones();

    return () => controller.abort();
  }, [selectedWarehouse]);


  // Retrieve bins from Flask API
  useEffect(() => {
    setBins([]);
    setBinsError("");
    setBinsLoading(false);

    if (!selectedWarehouse || !selectedZone) return;

    if (selectedZone.location !== selectedWarehouse.location_code) {
      return;
    }

    const controller = new AbortController();

    async function fetchBins() {
      try {
        setBinsLoading(true);

        const token = getToken();

        if (!token) {
          throw new Error("Please log in again.");
        }

        const response = await fetch(
          `/api/${selectedWarehouse.location_code}/${selectedZone.zone_id}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
            signal: controller.signal,
          }
        );

        if (response.status === 401) {
          throw new Error("Session expired. Please log in again.");
        }

        const data = await response.json();

        console.log("Bin API response:", data);

        if (!response.ok || data.status !== "success") {
          throw new Error(data.data || "Unable to retrieve bins.");
        }

        const records = data.bins ?? data.locations;

        if (!Array.isArray(records)) {
          throw new Error("Invalid bin response.");
        }

        setBins(records);

        console.log("Bins:", records);

      } catch (err) {
        if (err.name !== "AbortError") {
          setBinsError(err.message);
          console.error("Bin error:", err);
        }
      } finally {
        if (!controller.signal.aborted) {
          setBinsLoading(false);
        }
      }
    }

    fetchBins();

    return () => controller.abort();
  }, [selectedWarehouse, selectedZone]);


  // Reset pagination when selection changes
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedWarehouse, selectedZone, binSearch, binSortOrder]);


  // Calculate warehouse statistics
  const totalWarehouses = warehouses.length;

  const totalBins = warehouses.reduce(
    (total, warehouse) => total + Number(warehouse.bin_count || 0),
    0
  );


  // Search bins by code or description
  const filteredBins = bins.filter((bin) => {
    const searchText = binSearch.toLowerCase().trim();

    return (
      (bin.bin_code || "").toLowerCase().includes(searchText) ||
      (bin.description || "").toLowerCase().includes(searchText)
    );
  });


  // Sort bins by bin code
  filteredBins.sort((a, b) => {
    if (binSortOrder === "asc") {
      return a.bin_code.localeCompare(b.bin_code);
    }

    return b.bin_code.localeCompare(a.bin_code);
  });


  // Calculate bin pagination
  const totalPages = Math.max(
    1,
    Math.ceil(filteredBins.length / binsPerPage)
  );

  const page = Math.min(currentPage, totalPages);

  const startIndex = (page - 1) * binsPerPage;

  const paginatedBins = filteredBins.slice(
    startIndex,
    startIndex + binsPerPage
  );

  const firstBin = filteredBins.length === 0
    ? 0
    : startIndex + 1;

  const lastBin = Math.min(
    startIndex + binsPerPage,
    filteredBins.length
  );


  // Open the selected bin details page
  function openBinDetails(bin) {
    navigate(`/bins/${bin.bin_code}`, {
      state: {
        warehouse: selectedWarehouse,
        zone: selectedZone,
        bin: bin,
      },
    });
  }


  return (
    <Page title="Overview" crumbs={["Workspace", "Overview"]}>
      <div className="worker-page">

        {/* Warehouse heading */}
        <div className="worker-heading">
          <div>
            <h1>
              Warehouses
              <span>{totalWarehouses} locations</span>
            </h1>

            <p>
              {totalBins} bins across your network.
              Select a warehouse to manage its zones and bins.
            </p>
          </div>
        </div>

        {/* Loading and error messages */}
        {loading && <p>Loading warehouses...</p>}

        {error && (
          <div className="worker-error">
            {error}
          </div>
        )}

        {/* Warehouse cards */}
        {!loading && !error && (
          <div className="worker-warehouses">

            {warehouses.map((warehouse) => (
              <button
                type="button"
                key={warehouse.id}
                className={
                  selectedWarehouse?.id === warehouse.id
                    ? "worker-card active"
                    : "worker-card"
                }
                onClick={() => setSelectedWarehouse(warehouse)}
              >
                <div className="worker-card-header">
                  <div className="worker-card-icon">
                    <Icon name="package" />
                  </div>

                  <div>
                    <h3>{warehouse.name}</h3>
                    <p>{warehouse.address}</p>
                  </div>
                </div>

                <div className="worker-card-info">
                  <span>{warehouse.zone_count} zones</span>
                  <span>{warehouse.bin_count} bins</span>
                </div>

                <div className="worker-card-footer">
                  {selectedWarehouse?.id === warehouse.id
                    ? "Viewing zones & bins"
                    : "Manage location"}
                  {" ›"}
                </div>
              </button>
            ))}

            {warehouses.length === 0 && (
              <p>No warehouses found.</p>
            )}

          </div>
        )}

        {/* Zones and bins section */}
        {selectedWarehouse && (
          <section className="worker-storage">

            <div className="worker-storage-heading">
              <h2>
                {selectedWarehouse.name}
                <span>{selectedWarehouse.location_code}</span>
              </h2>

              <p>
                {selectedWarehouse.zone_count} zones
                {" · "}
                {selectedWarehouse.bin_count} bins
              </p>
            </div>

            <div className="worker-storage-content">

              {/* Zones */}
              <div className="worker-zones">

                <div className="worker-zone-heading">
                  <h3>Zones</h3>
                  <span>{zones.length}</span>
                </div>

                {zonesLoading && <p>Loading zones...</p>}

                {zonesError && (
                  <p className="worker-error">{zonesError}</p>
                )}

                {zones.map((zone) => (
                  <button
                    type="button"
                    key={zone.zone}
                    className={
                      selectedZone?.zone === zone.zone
                        ? "worker-zone-card active"
                        : "worker-zone-card"
                    }
                    onClick={() => setSelectedZone(zone)}
                  >
                    <h4>{zone.zone}</h4>
                    <p>{zone.description}</p>
                  </button>
                ))}

                {!zonesLoading && !zonesError && zones.length === 0 && (
                  <p>No zones found.</p>
                )}

              </div>

              {/* Bins section */}
              <div className="worker-bins">

                <div className="worker-bins-heading">
                  <h3>
                    {selectedZone?.zone || "Select a zone"}
                    <span>{bins.length} bins</span>
                  </h3>
                </div>

                {/* Bin search */}
                <div className="worker-bin-toolbar">
                  <div className="worker-bin-search">
                    <input
                      type="text"
                      placeholder="Search by bin name or code..."
                      aria-label="Search bins"
                      value={binSearch}
                      onChange={(e) => setBinSearch(e.target.value)}
                    />
                  </div>
                </div>

                {binsLoading && <p>Loading bins...</p>}

                {binsError && (
                  <p className="worker-error">{binsError}</p>
                )}

                {!binsLoading && !binsError && (
                  <div className="worker-table-wrapper">
                    <table className="worker-bin-table">

                      <thead>
                        <tr>
                          <th>
                            <button
                              type="button"
                              className="worker-bin-sort"
                              onClick={() =>
                                setBinSortOrder(
                                  binSortOrder === "asc" ? "desc" : "asc"
                                )
                              }
                            >
                              Bin name {binSortOrder === "asc" ? "↑" : "↓"}
                            </button>
                          </th>
                          <th>Description</th>
                          <th>Products</th>
                          <th>Status</th>
                        </tr>
                      </thead>

                      <tbody>
                        {paginatedBins.map((bin) => (
                          <tr key={bin.bin_id}>
                            <td>
                              <button
                                type="button"
                                className="worker-bin-name"
                                onClick={() => openBinDetails(bin)}
                              >
                                <Icon name="package" small />
                                {bin.bin_code}
                              </button>
                            </td>

                            <td>{bin.description}</td>
                            <td>—</td>
                            <td>—</td>
                          </tr>
                        ))}

                        {filteredBins.length === 0 && (
                          <tr>
                            <td colSpan={4} className="worker-empty-bins">
                              No matching bins found.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>

                    {/* Bin pagination */}
                    <div className="worker-bin-pagination">

                      <span>
                        Showing {firstBin}-{lastBin} of {filteredBins.length} bins
                      </span>

                      <div className="worker-pagination-buttons">

                        <button
                          type="button"
                          disabled={page === 1}
                          onClick={() => setCurrentPage(page - 1)}
                        >
                          Previous
                        </button>

                        {Array.from({ length: totalPages }, (_, index) => (
                          <button
                            type="button"
                            key={index + 1}
                            className={page === index + 1 ? "active" : ""}
                            aria-current={page === index + 1 ? "page" : undefined}
                            onClick={() => setCurrentPage(index + 1)}
                          >
                            {index + 1}
                          </button>
                        ))}

                        <button
                          type="button"
                          disabled={page === totalPages}
                          onClick={() => setCurrentPage(page + 1)}
                        >
                          Next →
                        </button>

                      </div>
                    </div>
                  </div>
                )}

              </div>

            </div>
          </section>
        )}
      </div>
    </Page>
  );
}