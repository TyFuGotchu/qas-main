import { Disclaimer } from "@/components/valid8/Disclaimer";

export default function Valid8Layout({ children }: { children: React.ReactNode }) {
  return (
    <div>
      {children}
      <Disclaimer />
    </div>
  );
}
