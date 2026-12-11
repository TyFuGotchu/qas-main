"use client";

export function CopyButton({ value }: { value: string }) {
  return (
    <button
      type="button"
      className="text-[#4c8dff]"
      onClick={() => void navigator.clipboard.writeText(value)}
    >
      Copy
    </button>
  );
}
