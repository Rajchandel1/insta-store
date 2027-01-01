import { redirect } from "next/navigation";
import { adminSession } from "@/server/auth/admin-session";
import AdminShopDetails from "./AdminShopDetails";

export const dynamic = "force-dynamic";

export default async function AdminShopPage({ params }: { params: Promise<{ id: string }> }) {
  if (!await adminSession()) redirect("/admin-ar");
  const { id } = await params;
  return <AdminShopDetails id={id} />;
}
