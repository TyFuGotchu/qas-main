import Link from "next/link";
import type { ReactNode } from "react";

const LINK = /\[([^\]]+)\]\(([^)]+)\)/g;

export function RichText({ text }: { text: string }) {
  const nodes: ReactNode[] = [];
  const pattern = new RegExp(LINK.source, "g");
  let last = 0;
  let key = 0;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(text)) !== null) {
    const index = match.index;
    if (index > last) nodes.push(text.slice(last, index));
    const label = match[1];
    const href = match[2];
    const className = "text-[#7FE7DC] hover:underline";
    if (href.startsWith("http")) {
      nodes.push(
        <a
          key={key}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={className}
        >
          {label}
        </a>
      );
    } else {
      nodes.push(
        <Link key={key} href={href} className={className}>
          {label}
        </Link>
      );
    }
    key += 1;
    last = index + match[0].length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return <>{nodes}</>;
}
