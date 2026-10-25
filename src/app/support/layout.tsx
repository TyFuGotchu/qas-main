import { PublicPageShell } from "@/components/layout/PublicPageShell";

export default function SupportLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <PublicPageShell mainClassName="max-w-3xl">{children}</PublicPageShell>;
}
