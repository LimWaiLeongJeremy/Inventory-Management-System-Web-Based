// import Page from "../components/Page.jsx";

// export default function DashboardSupervisor() {
//   return (
//     <Page title="Overview" crumbs={["Workspace", "Overview"]}>
//       <h1>Overview</h1>
//       <p className="page-subtitle">Manage your catalog and give every product a place.</p>

//       {/* TODO (Figma: Supervisor's dashboard: stat cards, storage locations, product catalog.) */}
//     </Page>
//   );
// }



import { useEffect, useMemo, useState } from "react";
import Page from "../components/Page.jsx";
import Icon from "../components/Icon.jsx";
import { getToken } from "../auth/auth.js";
import "../styles/dashboardSupervisor.css";



// Statistics card
function StatCard({ title, value, description, icon }) {
  return (
    <div className="stat-card">
      <div className="stat-card-top">
        <span>{title}</span>
        <Icon name={icon} />
      </div>

      <h2>{value}</h2>
      <p>{description}</p>
    </div>
  );
}

// Storage location card
function LocationCard({ location }) {
  return (
    <div className="location-card">
      <div className="location-header">
        <div className="location-icon">
          <Icon name="warehouse" />
        </div>

        <div className="location-name">
          <h3>{location.name}</h3>
          <p>
            {location.products.length} products
          </p>
        </div>
      </div>

      <div className="location-info">
        <strong>{location.quantity.toLocaleString()}</strong>
        <span>Units in stock</span>
      </div>

      <div className="capacity-text">
        <span>{location.zones} zones</span>
        <span>{location.bins} bins</span>
      </div>

      <div className="location-footer">
        <span>
          {location.products.length} products assigned
        </span>
      </div>
    </div>
  );
}

function getStockStatus(product) {
  return product.status || "Unknown";
}

export default function DashboardSupervisor() {

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeTab, setActiveTab] = useState("All products");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All categories");
  const [locationFilter, setLocationFilter] = useState("All locations");
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [showDeletePopup, setShowDeletePopup] = useState(false);
  const [deleteAction, setDeleteAction] = useState("");
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [productLocations, setProductLocations] = useState({});
  const [selectedLocations, setSelectedLocations] = useState({});
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;


  // Retrieve products from Flask API
  useEffect(() => {
    const controller = new AbortController();

    async function fetchProducts() {
      try {
        setLoading(true);
        setError("");

        const token = getToken();

        if (!token) {
          throw new Error("Please log in again.");
        }

        const response = await fetch("http://127.0.0.1:5000/api/all_products", {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          signal: controller.signal,
        });

        const data = await response.json();

        if (!response.ok || data.status !== "success") {
          throw new Error(
            data.data || "Unable to retrieve products."
          );
        }

        setProducts(data.products || []);

      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchProducts();

    return () => controller.abort();
  }, []);


  // Handle delete confirmation
  async function handleDeleteConfirm() {
  if (!deleteAction || selectedProducts.length === 0) {
    return;
  }

  try {
    setDeleteLoading(true);

    const token = getToken();

    if (!token) {
      throw new Error("Please log in again.");
    }

    // Find the selected products using their SKU
    const selectedItems = products.filter((product) =>
      selectedProducts.includes(product.sku)
    );

    // OPTION 1: Archive selected products
    if (deleteAction === "archive") {
      for (const product of selectedItems) {
        const response = await fetch(
          "http://127.0.0.1:5000/api/product/archive",
          {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              product_barcode: String(product.barcode),
            }),
          }
        );

        const data = await response.json();

        if (!response.ok || data.status !== "success") {
          throw new Error(
            `${product.name}: ${data.data || "Archive failed"}`
          );
        }
      }

      alert("Selected products archived successfully.");

      // Remove archived products from the dashboard
      setProducts((previous) =>
        previous.filter(
          (product) => !selectedProducts.includes(product.sku)
        )
      );

      setSelectedProducts([]);
      setShowDeletePopup(false);
      setDeleteAction("");
    }

    // OPTION 2: Delete stock from a location
    if (deleteAction === "location") {
      for (const product of selectedItems) {
        const locationId = selectedLocations[product.sku];

        if (!locationId) {
          throw new Error(
            `Please select a location for ${product.name}.`
          );
        }

        const response = await fetch(
          "http://127.0.0.1:5000/api/product/delete",
          {
            method: "DELETE",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              location_id: Number(locationId),
              product_barcode: String(product.barcode),
              reference: "Frontend deletion test",
              note: "Testing zero-stock location deletion",
            }),
          }
        );

        const data = await response.json();

        if (!response.ok || data.status !== "success") {
          throw new Error(
            `${product.name}: ${data.data || "Deletion failed"}`
          );
        }
      }

      alert("Deletion test completed successfully.");

      setShowDeletePopup(false);
      setDeleteAction("");
      setSelectedProducts([]);
      setSelectedLocations({});
    }

  } catch (err) {
    alert(err.message);

  } finally {
    setDeleteLoading(false);
  }
}


// Retrieve locations
async function loadProductLocations() {
  try {
    setLocationLoading(true);
    setLocationError("");

    const token = getToken();

    if (!token) {
      throw new Error("Please log in again.");
    }

    // Retrieve all locations
    const locationResponse = await fetch(
      "http://127.0.0.1:5000/api/location",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const locationData = await locationResponse.json();

    if (!locationResponse.ok || locationData.status !== "success") {
      throw new Error(locationData.data || "Unable to retrieve locations.");
    }

    const allLocations = locationData.locations || [];

    // Find selected products
    const selectedItems = products.filter((product) =>
      selectedProducts.includes(product.sku)
    );

    const locationsByProduct = {};

    // Retrieve stock details for each selected product
    for (const product of selectedItems) {
      const response = await fetch(
        `http://127.0.0.1:5000/api/product/${product.barcode}/summary`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok || data.status !== "success") {
        throw new Error(
          `${product.name}: ${data.data || "Unable to retrieve stock details."}`
        );
      }

      const stockRecords = data.products || [];

      // Match every location with this product's stock record
      locationsByProduct[product.sku] = allLocations.map((location) => {
        const stock = stockRecords.find(
          (item) => Number(item.location_id) === Number(location.id)
        );

        return {
          location_id: location.id,
          location_name: location.name,
          location_code: location.location_code,
          quantity: stock ? Number(stock.quantity) : null,
          hasStockRecord: Boolean(stock),
        };
      });
    }

    setProductLocations(locationsByProduct);

  } catch (err) {
    setLocationError(err.message);

  } finally {
    setLocationLoading(false);
  }
}


  // Calculate dashboard statistics
  const totalProducts = products.length;

  const totalLocations = new Set(
    products
      .map((p) => p.location)
      .filter(Boolean)
  ).size;

  const assignedProducts = products.filter(
    (p) => p.location && p.location.trim() !== ""
  ).length;

  const totalBins = new Set(
    products
      .filter((p) => p.location && p.bin)
      .map((p) => `${p.location}-${p.zone}-${p.bin}`)
  ).size;

  // Calculate stock status counts
  const lowStockCount = products.filter(
    (p) => String(p.status || "").trim().toLowerCase() === "low stock"
  ).length;

  const outOfStockCount = products.filter(
  (p) => String(p.status || "").trim().toLowerCase() === "out of stock"
  ).length;

  // Get unique categories
  const categories = [
    ...new Set(products.map((p) => p.category).filter(Boolean)),
  ];

  // Group products by individual storage location
  const locations = useMemo(() => {
    const grouped = {};

    products.forEach((product) => {
      product.location_details?.forEach((detail) => {
        const name = detail.location?.trim();

        if (!name) return;

        if (!grouped[name]) {
          grouped[name] = {
            name,
            products: [],
            quantity: 0,
            zones: new Set(),
            bins: new Set(),
          };
        }

        grouped[name].products.push(product);
        grouped[name].quantity += Number(detail.quantity) || 0;

        if (detail.zone) {
          grouped[name].zones.add(detail.zone);
        }

        if (detail.bin) {
          grouped[name].bins.add(detail.bin);
        }
      });
    });

    return Object.values(grouped).map((location) => ({
      ...location,
      zones: location.zones.size,
      bins: location.bins.size,
    }));
  }, [products]);

  
  // Filter product catalog
  const filteredProducts = products.filter((product) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      product.name?.toLowerCase().includes(searchText) ||
      product.sku?.toLowerCase().includes(searchText) ||
      String(product.barcode).includes(searchText);

    const matchesCategory =
    category === "All categories" ||
    product.category === category;

      // Filter by location
    const productLocations = String(product.location || "")
      .split(",")
      .map((location) => location.trim());

    const matchesLocation =
      locationFilter === "All locations" ||
      productLocations.includes(locationFilter);

    const status = String(product.status || "").trim().toLowerCase();

    const matchesTab =
      activeTab === "All products" ||
      (activeTab === "Low stock" && status === "low stock") ||
      (activeTab === "Out of stock" && status === "out of stock");

    // Apply all filters together
    return (matchesSearch &&
      matchesCategory && 
      matchesLocation && 
      matchesTab);
  });

  // Get unique locations from all products
  const locationOptions = useMemo(() => {
    return [
      ...new Set(
        products.flatMap((product) =>
          String(product.location || "")
            .split(",")
            .map((location) => location.trim())
            .filter(Boolean)
        )
      ),
    ].sort();
  }, [products]);


  // Select or deselect individual products
  function toggleProduct(sku) {
    setSelectedProducts((previous) =>
      previous.includes(sku)
        ? previous.filter((item) => item !== sku)
        : [...previous, sku]
    );
  }

  // Pagination
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);

  const startIndex = (currentPage - 1) * itemsPerPage;

  const currentProducts = filteredProducts.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  // Select all products on the current page
  function toggleAll() {
    const allSelected = currentProducts.every(
      (p) => selectedProducts.includes(p.sku)
    );

    if (allSelected) {
      setSelectedProducts((previous) =>
        previous.filter(
          (sku) => !currentProducts.some((p) => p.sku === sku)
        )
      );
    } else {
      setSelectedProducts((previous) => [
        ...new Set([
          ...previous,
          ...currentProducts.map((p) => p.sku),
        ]),
      ]);
    }
  }





  return (
    <Page title="Overview" crumbs={["Workspace", "Overview"]}>

      <div className="supervisor-dashboard">

        {/* Dashboard heading */}
        <div className="dashboard-heading">
          <div>
            <h1>Overview</h1>
            <p>
              Manage your catalog and give every product a place.
            </p>
          </div>
        </div>

        {/* Loading and error messages */}
        {loading && (
          <p>Loading dashboard information...</p>
        )}

        {error && (
          <div className="dashboard-error">
            {error}
          </div>
        )}

        {!loading && !error && (
          <>

            {/* Dashboard statistics */}
            <section className="stats-grid">

              <StatCard
                title="Total products"
                value={totalProducts}
                description={`${categories.length} categories`}
                icon="package"
              />

              <StatCard
                title="Storage locations"
                value={totalLocations}
                description={`${totalBins} unique bins`}
                icon="warehouse"
              />

              <StatCard
                title="Assigned products"
                value={`${assignedProducts} / ${totalProducts}`}
                description="Products with assigned locations"
                icon="map-pin"
              />

              <StatCard
                title="Out of stock"
                value={outOfStockCount}
                description={`${lowStockCount} products running low`}
                icon="chart-no-axes-column"
              />

            </section>

            {/* Storage locations */}
            <section className="locations-section">

              <div className="section-heading">
                <div>
                  <h2>
                    Storage locations
                    <span>{locations.length} locations</span>
                  </h2>

                  <p>
                    Organize warehouses, zones, and bins.
                  </p>
                </div>

                <button
                  className="btn-secondary"
                  type="button"
                  disabled
                >
                  <Icon name="plus" />
                  Add location
                </button>
              </div>

              <div className="locations-grid">
                {locations.map((location) => (
                  <LocationCard
                    key={location.name}
                    location={location}
                  />
                ))}

                {locations.length === 0 && (
                  <p>No storage locations found.</p>
                )}
              </div>

            </section>

            {/* Product catalog */}
            <section className="catalog-section">

              <div className="catalog-header">

                <div className="catalog-tabs">

                  {[
                    "All products",
                    "Low stock",
                    "Out of stock",
                  ].map((tab) => {

                    const count =
                      tab === "All products"
                        ? totalProducts
                        : tab === "Low stock"
                          ? lowStockCount
                          : outOfStockCount;

                    return (
                      <button
                        key={tab}
                        type="button"
                        className={
                          activeTab === tab
                            ? "tab active"
                            : "tab"
                        }
                        onClick={() => setActiveTab(tab)}
                      >
                        {tab}
                        <span>{count}</span>
                      </button>
                    );
                  })}

                </div>

                <span className="catalog-label">
                  PRODUCT CATALOG
                </span>

              </div>

              {/* Search and filters */}
              <div className="catalog-toolbar">

                <div className="search-box">
                  <Icon name="search" />

                  <input
                    type="text"
                    placeholder="Search by product name, SKU or barcode..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>

                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option>All categories</option>

                  {categories.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>

                {/* Location filter */}
                <select
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value)}
                >
                  <option value="All locations">All locations</option>

                  {locationOptions.map((location) => (
                    <option key={location} value={location}>
                      {location}
                    </option>
                  ))}
                </select>

                <div className="heading-actions">
                  <button
                    className="btn-delete"
                    type="button"
                    disabled={selectedProducts.length === 0}
                    onClick={() => setShowDeletePopup(true)}
                  >
                    <Icon name="minus" />
                    Delete Product
                  </button>

                  <button
                    className="btn-add"
                    type="button"
                    onClick={() => setShowAddProduct(true)}
                    title="Add product functionality not connected yet"
                  >
                    <Icon name="plus" />
                    Add product
                  </button>
                </div>
              </div>

              {/* Product table */}
              <div className="table-wrapper">

                <table className="product-table">

                  <thead>
                    <tr>
                      <th>
                        <input
                          type="checkbox"
                          checked={
                          currentProducts.length > 0 &&
                          currentProducts.every((p) =>
                            selectedProducts.includes(p.sku)
                          )
                        }
                        onChange={toggleAll}
                        aria-label="Select all products"
                      />
                      </th>

                      <th>Product</th>
                      <th>SKU</th>
                      <th>Category</th>
                      <th>In stock</th>
                      <th>Assigned location</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>

                    {currentProducts.map((product) => {
                      const status = getStockStatus(product);

                      return (
                        <tr key={product.sku}
                        onClick={() => setSelectedProduct(product)}
                        className="clickable-product"
                        >

                          <td>
                            <input
                              type="checkbox"
                              aria-label={`Select ${product.name}`}
                              checked={selectedProducts.includes(product.sku)}
                              onChange={() => toggleProduct(product.sku)}
                              onClick={(e) => e.stopPropagation()}
                            />
                          </td>

                          <td className="product-name">
                            <Icon name="package" />
                            {product.name}
                          </td>

                          <td>{product.sku}</td>

                          <td>{product.category}</td>

                          <td>
                            <strong>{product.quantity}</strong>
                            {" "}{product.unit}
                            <small>
                              Min. {product.reorder_level}
                            </small>
                          </td>

                          <td>
                            {product.location || "Unassigned"}
                            <small>
                              {product.zone || "-"} / {product.bin || "-"}
                            </small>
                          </td>

                          <td>
                            <span
                              className={`stock-status ${status
                                .toLowerCase()
                                .replaceAll(" ", "-")}`}
                            >
                              {status}
                            </span>
                          </td>

                        </tr>
                      );
                    })}

                    {filteredProducts.length === 0 && (
                      <tr>
                        <td colSpan="7" className="empty-products">
                          No products found.
                        </td>
                      </tr>
                    )}

                  </tbody>

                </table>

              </div>

              <div className="catalog-footer">
                <span>
                  Showing {filteredProducts.length === 0 ? 0 : startIndex + 1}
                  {" - "}
                  {Math.min(startIndex + itemsPerPage, filteredProducts.length)}
                  {" of "}
                  {filteredProducts.length} products
                  {" · "}
                  {selectedProducts.length} selected
                </span>
              </div>

              <div className="pagination">
                <button
                  type="button"
                  onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                  disabled={currentPage === 1}
                  aria-label="Previous page"
                >
                  <Icon name="chevron-left" />
                </button>

                <span>
                  Page {currentPage} of {totalPages || 1}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((page) => Math.min(totalPages, page + 1))
                  }
                  disabled={currentPage >= totalPages}
                  aria-label="Next page"
                >
                  <Icon name="chevron-right" />
                </button>
              </div>

            </section>

            {/* Product details popup */}
            {selectedProduct && (
              <div
                className="product-modal-overlay"
                onClick={() => setSelectedProduct(null)}
              >
                <div
                  className="product-modal"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="product-modal-header">
                    <div>
                      <h2>{selectedProduct.name}</h2>
                      <p>Product details</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedProduct(null)}
                    >
                      ×
                    </button>
                  </div>

                  <div className="product-modal-body">
                    <p><strong>Barcode:</strong> {selectedProduct.barcode}</p>
                    <p><strong>SKU:</strong> {selectedProduct.sku}</p>
                    <p><strong>Category:</strong> {selectedProduct.category}</p>
                    <p><strong>Unit:</strong> {selectedProduct.unit}</p>
                    <p><strong>Total Quantity:</strong> {selectedProduct.quantity}</p>
                    <p><strong>Reorder level:</strong> {selectedProduct.reorder_level}</p>
                    <p><strong>Status:</strong> {selectedProduct.status}</p>

                    <hr />

                    <h3>Stock by Location</h3>

                    {Array.isArray(selectedProduct.location_details) &&
                    selectedProduct.location_details.length > 0 ? (
                      selectedProduct.location_details.map((detail, index) => (
                        <div
                          className="location-stock-item"
                          key={`${detail.location}-${index}`}
                        >
                          <p>
                            <strong>Location:</strong> {detail.location}
                          </p>
                          <p>
                            <strong>Zone:</strong> {detail.zone}
                          </p>
                          <p>
                            <strong>Bin:</strong> {detail.bin}
                          </p>
                          <p>
                            <strong>Quantity:</strong> {detail.quantity} {selectedProduct.unit}
                          </p>
                        </div>
                      ))
                    ) : (
                      <p>No location stock details available.</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Delete Product popup */}
            {showDeletePopup && (
              <div
                className="product-modal-overlay"
                onClick={() => {
                  setShowDeletePopup(false);
                  setDeleteAction("");
                  setSelectedProducts([]);
                }}
              >
                <div
                  className="product-modal"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="product-modal-header">
                    <div>
                      <h2>Delete Product</h2>
                      <p>
                        {selectedProducts.length} product(s) selected
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setShowDeletePopup(false);
                        setDeleteAction("");
                        setSelectedProducts([]);
                      }}
                    >
                      ×
                    </button>
                  </div>

                  <div className="product-modal-body">

                    <p>
                      What would you like to do with the selected products?
                    </p>

                    {/* Option 1 */}
                    <button
                      type="button"
                      className="delete-choice"
                      onClick={() => {
                        setDeleteAction("location");
                        setSelectedLocations({});
                        loadProductLocations();
                      }}
                    >
                      <Icon name="map-pin" />
                      <div>
                        <strong>Delete stock from a location</strong>
                        <p>
                          Remove a zero-quantity stock record
                          from a selected location.
                        </p>
                      </div>
                    </button>

                    {/* Option 2 */}
                    <button
                      type="button"
                      className="delete-choice"
                      onClick={() => setDeleteAction("archive")}
                    >
                      <Icon name="archive" />
                      <div>
                        <strong>Archive product</strong>
                        <p>
                          Hide products from the active catalogue
                          while keeping their history.
                        </p>
                      </div>
                    </button>

                    {deleteAction === "location" && (
                      <div className="location-selection">

                        <h3>Select a location for each product</h3>

                        {locationLoading && <p>Loading locations...</p>}

                        {locationError && (
                          <p className="error-message">{locationError}</p>
                        )}

                        {!locationLoading && !locationError &&
                          selectedProducts.map((sku) => {
                            const product = products.find((p) => p.sku === sku);

                            if (!product) return null;

                            const locations = productLocations[sku] || [];

                            return (
                              <div className="product-location-row" key={sku}>

                                <strong>{product.name}</strong>

                                <select
                                  value={selectedLocations[sku] || ""}
                                  onChange={(e) =>
                                    setSelectedLocations((previous) => ({
                                      ...previous,
                                      [sku]: e.target.value,
                                    }))
                                  }
                                >
                                  <option value="">Select a location</option>

                                  {locations.map((location) => (
                                    <option
                                      key={location.location_id}
                                      value={location.location_id}
                                      disabled={
                                        !location.hasStockRecord ||
                                        location.quantity !== 0
                                      }
                                    >
                                      {location.location_name} ({location.location_code})
                                      {!location.hasStockRecord
                                        ? " - No stock record"
                                        : location.quantity !== 0
                                        ? ` - ${location.quantity} in stock`
                                        : " - Zero stock"}
                                    </option>
                                  ))}
                                </select>

                              </div>
                            );
                          })
                        }

                      </div>
                    )}

                    {deleteAction === "archive" && (
                      <p className="delete-choice-selected">
                        Selected action: Archive product
                      </p>
                    )}

                    <div className="delete-popup-actions">
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => {
                          setShowDeletePopup(false);
                          setDeleteAction("");
                          setSelectedProducts([]);
                        }}
                        disabled={deleteLoading}
                      >
                        Cancel
                      </button>

                      <button
                        type="button"
                        className="btn-delete"
                        disabled={
                          !deleteAction ||
                          deleteLoading ||
                          (
                            deleteAction === "location" &&
                            selectedProducts.some((sku) => {
                              const location = (productLocations[sku] || []).find(
                                (item) =>
                                  String(item.location_id) === String(selectedLocations[sku])
                              );

                              return !location ||
                                !location.hasStockRecord ||
                                location.quantity !== 0;
                            })
                          )
                        }
                        onClick={handleDeleteConfirm}
                      >
                        {deleteLoading ? "Processing..." : "Confirm"}
                      </button>
                    </div>

                  </div>
                </div>
              </div>
            )}



          </>
        )}

      </div>

    </Page>
  );
}
