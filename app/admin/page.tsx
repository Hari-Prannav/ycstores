import { AdminDashboard } from "@/components/AdminDashboard";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { listAllOrders } from "@/lib/orders-store";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authed = await isAdminAuthenticated();
  const orders = authed ? await listAllOrders() : [];
  return <AdminDashboard initialAuthenticated={authed} initialOrders={orders} />;
}
