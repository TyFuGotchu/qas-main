import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { isAdminUser } from "@/lib/admin";
import { getSession } from "@/lib/auth";
import { privatePageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = privatePageMetadata({
  title: "Admin | Quicksilver Algo",
  description: "Quicksilver admin for users, email, and referrals.",
  path: "/admin/dashboard",
});

export default async function AdminDashboardPage() {
  const session = await getSession();

  if (!session || !isAdminUser(session)) {
    redirect("/dashboard");
  }

  return <AdminDashboard />;
}