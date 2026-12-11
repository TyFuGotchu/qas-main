import { XMark } from "@/components/brand/XMark";

export function FollowOnX({ href }: { href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 rounded border border-[#1b222c] px-2 py-1 text-[13px] text-[#e6edf3] hover:border-[#4c8dff]"
    >
      <XMark />
      Follow on X
    </a>
  );
}
