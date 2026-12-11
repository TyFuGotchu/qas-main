import { AppFrame } from "@/components/shell/AppFrame";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AppFrame>{children}</AppFrame>;
}
