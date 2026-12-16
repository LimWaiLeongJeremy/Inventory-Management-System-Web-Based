import { useParams } from "react-router";
import Page from "../components/Page.jsx";

// Opened from the zones & bins list on the overview, e.g. /bins/A-11
export default function BinDetails() {
  const { binCode } = useParams();

  return (
    <Page title={`Bin ${binCode}`} crumbs={["Workspace", `Bin ${binCode}`]}>
      <h1>Bin {binCode}</h1>
      <p className="page-subtitle">View and manage the products stored in this bin.</p>

      {/* TODO (Figma: Bin details): location / zone / bin cards, products in this bin. */}
    </Page>
  );
}
