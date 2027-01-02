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
  const [productSearch, setProductSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const productsPerPage = 6;
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [productSortOrder, setProductSortOrder] = useState("asc");
  const [productStatusFilter, setProductStatusFilter] = useState("all");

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


  // Calculate product status counts.
  const totalProducts = products.length;

  const inStockProducts = products.filter(
    (product) => product.quantity > product.reorder_level
  ).length;

  const lowStockProducts = products.filter(
    (product) =>
      product.quantity > 0 &&
      product.quantity <= product.reorder_level
  ).length;

  const outOfStockProducts = products.filter(
    (product) => product.quantity === 0
  ).length;


  // Search and filter products.
  const filteredProducts = products.filter((product) => {
    const searchText = productSearch.toLowerCase().trim();

    const matchesSearch =
      (product.name || "").toLowerCase().includes(searchText) ||
      (product.sku || "").toLowerCase().includes(searchText) ||
      String(product.barcode ?? "").includes(searchText) ||
      (product.category || "").toLowerCase().includes(searchText);

    const matchesStatus =
      productStatusFilter === "all" ||
      (productStatusFilter === "in" &&
        product.quantity > product.reorder_level) ||
      (productStatusFilter === "low" &&
        product.quantity > 0 &&
        product.quantity <= product.reorder_level) ||
      (productStatusFilter === "out" &&
        product.quantity === 0);

    return matchesSearch && matchesStatus;
  });


  // Sort products by name.
  filteredProducts.sort((a, b) => {
    if (productSortOrder === "asc") {
      return a.name.localeCompare(b.name);
    }

    return b.name.localeCompare(a.name);
  });


  // Product pagination
  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / productsPerPage)
  );

  const page = Math.min(currentPage, totalPages);
  const startIndex = (page - 1) * productsPerPage;
  const endIndex = startIndex + productsPerPage;

  const paginatedProducts = filteredProducts.slice(
    startIndex,
    endIndex
  );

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
          <span>
            {filteredProducts.length}
            {filteredProducts.length === 1 ? " product" : " products"}
          </span>
        </div>

        {/* Product status filters */}
        <div className="bd-status-tabs">
          <button
            type="button"
            className={productStatusFilter === "all" ? "active" : ""}
            onClick={() => {
              setProductStatusFilter("all");
              setCurrentPage(1);
            }}
          >
            All Products <span>{totalProducts}</span>
          </button>

          <button
            type="button"
            className={productStatusFilter === "in" ? "active" : ""}
            onClick={() => {
              setProductStatusFilter("in");
              setCurrentPage(1);
            }}
          >
            In Stock <span>{inStockProducts}</span>
          </button>

          <button
            type="button"
            className={productStatusFilter === "low" ? "active" : ""}
            onClick={() => {
              setProductStatusFilter("low");
              setCurrentPage(1);
            }}
          >
            Low Stock <span>{lowStockProducts}</span>
          </button>

          <button
            type="button"
            className={productStatusFilter === "out" ? "active" : ""}
            onClick={() => {
              setProductStatusFilter("out");
              setCurrentPage(1);
            }}
          >
            Out of Stock <span>{outOfStockProducts}</span>
          </button>
        </div>

        {/* Product search */}
        <div className="bd-search">
          <input
            type="text"
            placeholder="Search by name, SKU, barcode or category..."
            aria-label="Search products"
            value={productSearch}
            onChange={(e) => {
              setProductSearch(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>

        <div className="bd-table-wrap">
          <table>
            <thead>
              <tr>
                <th
                  className="product-sort-header"
                  onClick={() => {
                    setProductSortOrder(
                      productSortOrder === "asc" ? "desc" : "asc"
                    );
                  }}
                >
                  Product Name {productSortOrder === "asc" ? "↑" : "↓"}
                </th>
                <th>SKU</th>
                <th>Category</th>
                <th>Quantity</th>
                <th>Reorder Level</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {paginatedProducts.map((product) => (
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
              {filteredProducts.length === 0 &&
                (productSearch.trim() !== "" || productStatusFilter !== "all") && (
                <tr>
                  <td colSpan={6} className="bd-empty">
                    No matching products found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          
          {/* Product pagination */}
          <div className="bd-pagination">
            <span>
              Showing {filteredProducts.length === 0 ? 0 : startIndex + 1}
              -{Math.min(endIndex, filteredProducts.length)}
              {" "}of {filteredProducts.length} products
            </span>

            <div className="bd-pagination-buttons">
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
      </div>
    </Page>
  );
}
