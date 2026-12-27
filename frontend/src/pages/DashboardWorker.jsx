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
import Icon from "../components/Icon.jsx";
import "../styles/dashboard-worker.css";

export default function DashboardWorker() {
  const [warehouses, setWarehouses] = useState([]);
  const [selectedWarehouse, setSelectedWarehouse] = useState(null);
  const [zones, setZones] = useState([]);
  const [selectedZone, setSelectedZone] = useState(null);
  const [zonesLoading, setZonesLoading] = useState(false);
  const [zonesError, setZonesError] = useState("");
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


  // Calculate warehouse statistics
  const totalWarehouses = warehouses.length;

  const totalBins = warehouses.reduce(
    (total, warehouse) => total + Number(warehouse.bin_count || 0),
    0
  );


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
                <h3>{selectedZone?.zone || "Select a zone"}</h3>
                <p>Bin information will be displayed here.</p>
              </div>

            </div>
          </section>
        )}
      </div>
    </Page>
  );
}