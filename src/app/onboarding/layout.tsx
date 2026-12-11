import { AppFrame } from "@/components/shell/AppFrame";

export default function OnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AppFrame mainClassName="mx-auto max-w-3xl">{children}</AppFrame>;
}