import Link from "next/link";
import { AppFrame } from "@/components/shell/AppFrame";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AppFrame>
      <p className="mb-3 flex flex-wrap gap-3 text-[12px]">
        <Link href="/admin/dashboard" className="text-[#4c8dff]">Admin</Link>
        <Link href="/admin/sprint" className="text-[#4c8dff]">Sprint</Link>
        <Link href="/admin/social-kit" className="text-[#4c8dff]">Social kit</Link>
        <Link href="/dashboard" className="text-[#4c8dff]">Dashboard</Link>
      </p>
      {children}
    </AppFrame>
  );
}