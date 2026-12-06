import { getUser } from "../auth/auth.js";
import DashboardSupervisor from "./DashboardSupervisor.jsx";
import DashboardWorker from "./DashboardWorker.jsx";

// /dashboard shows a different design for each role
export default function Overview() {
  const { role } = getUser();
  return role === "supervisor" ? <DashboardSupervisor /> : <DashboardWorker />;
}
