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
  return (
    <Page title="Overview" crumbs={["Workspace", "Overview"]}>
      <div className="worker-page">

        {/* Warehouse heading */}
        <div className="worker-heading">
          <h1>Warehouses</h1>
          <p>
            Select a warehouse to manage its zones and bins.
          </p>
        </div>

      </div>
    </Page>
  );
}