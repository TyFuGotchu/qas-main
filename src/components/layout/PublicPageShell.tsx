import { AppFrame } from "@/components/shell/AppFrame";
import { cn } from "@/lib/utils";

interface PublicPageShellProps {
  children: React.ReactNode;
  footer?: React.ReactNode;
  mainClassName?: string;
  variant?: "public" | "hero";
  showFooter?: boolean;
}

export function PublicPageShell({
  children,
  footer,
  mainClassName,
}: PublicPageShellProps) {
  return (
    <AppFrame mainClassName={cn("mx-auto w-full max-w-4xl", mainClassName)}>
      {children}
      {footer}
    </AppFrame>
  );
}