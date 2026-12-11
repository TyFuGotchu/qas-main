import { ToastProvider } from "@/components/ui/Toast";
import { AppFrame } from "@/components/shell/AppFrame";

interface DashboardShellProps {
  children: React.ReactNode;
}

export function DashboardShell({ children }: DashboardShellProps) {
  return (
    <ToastProvider>
      <AppFrame>{children}</AppFrame>
    </ToastProvider>
  );
}