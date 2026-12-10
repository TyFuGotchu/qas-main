import type { ReactNode } from "react";
import "./dropx.css";

export default function DropXLayout({ children }: { children: ReactNode }) {
  return <div className="dropx">{children}</div>;
}
