// import { useParams } from "react-router";
// import Page from "../components/Page.jsx";

// // Opened from the zones & bins list on the overview, e.g. /bins/A-11
// export default function BinDetails() {
//   const { binCode } = useParams();

//   return (
//     <Page title={`Bin ${binCode}`} crumbs={["Workspace", `Bin ${binCode}`]}>
//       <h1>Bin {binCode}</h1>
//       <p className="page-subtitle">View and manage the products stored in this bin.</p>

//       {/* TODO (Figma: Bin details): location / zone / bin cards, products in this bin. */}
//     </Page>
//   );
// }

import { useEffect, useState } from "react";
import { getToken } from "../auth/auth.js";
import { useParams, useLocation, useNavigate } from "react-router";
import Page from "../components/Page.jsx";
import Icon from "../components/Icon.jsx";
import "../styles/binDetails.css";

// Opened from the zones & bins list on the overview, e.g. /bins/A-11
export default function BinDetails() {
  const { binCode } = useParams();

  // Receive selected warehouse, zone and bin.
  const location = useLocation();
  const navigate = useNavigate();

  const warehouse = location.state?.warehouse;
  const zone = location.state?.zone;
  const bin = location.state?.bin;
  const [products, setProducts] = useState([]);
  const [error, setError] = useState("");

  // Check received information.
  console.log("Selected warehouse:", warehouse);
  console.log("Selected zone:", zone);
  console.log("Selected bin:", bin);


  // Fetch products stored in the selected bin.
  useEffect(() => {
    async function fetchProducts() {
      setProducts([]);
      setError("");

      if (!warehouse || !zone || !bin) {
        setError("Please select a bin from the dashboard.");
        return;
      }

      try {
        const token = getToken();

        if (!token) {
          throw new Error("Please log in again.");
        }

        const response = await fetch(
          `/api/product/${warehouse.location_code}/${zone.zone_id}/${bin.bin_id}/`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.status === 401) {
          throw new Error("Session expired. Please log in again.");
        }

        const data = await response.json();

        console.log("Product API response:", data);

        if (!response.ok || data.status !== "success") {
          throw new Error(data.data || "Failed to load products.");
        }

        if (!Array.isArray(data.products)) {
          throw new Error("Invalid product response.");
        }

        setProducts(data.products);

        console.log("Bin products:", data.products);

      } catch (err) {
        setError(err.message);
        console.error("Product error:", err);
      }
    }

    fetchProducts();
  }, [warehouse, zone, bin]);


  return (
    <Page
      title={`Bin ${binCode}`}
      crumbs={[
        "Workspace",
        "Locations",
        warehouse?.name || "Warehouse",
        zone?.zone || "Zone",
        binCode
      ]}
    >
      {/* Bin details heading */}
      <div className="bin-details-heading">
        <div>
          <h1>Bin {binCode}</h1>

          <p className="page-subtitle">
            View and manage the products stored in this bin.
          </p>
        </div>

        <button
          type="button"
          className="bin-back-button"
          onClick={() => navigate("/dashboard")}
        >
          ← Back to zones & bins
        </button>
      </div>

      {/* Location, zone and bin information */}
      <div className="bin-details-cards">

        {/* Location card */}
        <div className="bin-details-card">
          <span>Location</span>

          <div className="bin-location-name">
            <Icon name="package" />
            <h3>{warehouse?.name || "Unavailable"}</h3>
          </div>

          <p>{warehouse?.location_code || "—"}</p>
          <p>{warehouse?.address || "—"}</p>

          <p>
            {warehouse?.zone_count ?? "—"} zones ·{" "}
            {warehouse?.bin_count ?? "—"} bins
          </p>
        </div>

        {/* Zone card */}
        <div className="bin-details-card">
          <span>Zone</span>

          <h3>{zone?.zone || "Unavailable"}</h3>

          <p>{zone?.description || "—"}</p>
        </div>

        {/* Bin card */}
        <div className="bin-details-card selected">
          <span>Bin</span>

          <h3>{binCode}</h3>

          <p>{bin?.description || "—"}</p>
        </div>

      </div>
      {/* Bin details will be displayed here. */}

      {/* Products stored in the selected bin */}
      <div className="bd-products">
        <div className="bd-products-heading">
          <h2>Products in this bin</h2>
          <span>{products.length} products</span>
        </div>

        <div className="bd-table-wrap">
          <table>
            <thead>
              <tr>
                <th>Product Name</th>
                <th>SKU</th>
                <th>Category</th>
                <th>Quantity</th>
                <th>Reorder Level</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {products.map((product) => (
                <tr key={product.barcode}>
                  <td>{product.name}</td>
                  <td>{product.sku}</td>
                  <td>{product.category}</td>
                  <td>
                    {product.quantity} {product.unit}
                  </td>
                  <td>{product.reorder_level}</td>
                  <td>
                    <span
                      className={
                        product.quantity === 0
                          ? "bd-status bd-out-stock"
                          : product.quantity <= product.reorder_level
                            ? "bd-status bd-low-stock"
                            : "bd-status bd-in-stock"
                      }
                    >
                      {product.quantity === 0
                        ? "Out of Stock"
                        : product.quantity <= product.reorder_level
                          ? "Low Stock"
                          : "In Stock"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Page>
  );
}
