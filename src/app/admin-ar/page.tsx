import AdminDashboard from "./AdminDashboard";
import AdminLogin from "./AdminLogin";
import { adminSession } from "@/server/auth/admin-session";

export const dynamic = "force-dynamic";

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ section?: string }> }) {
  const session = await adminSession();
  if (!session) return <AdminLogin />;
  const { section } = await searchParams;
  const initialSection = section === "stores" || section === "products" || section === "orders"
    ? section
    : "overview";
  return <AdminDashboard initialSection={initialSection} />;
}
