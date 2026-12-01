import Link from "next/link";
import { BRAND_NAME } from "@/config/brand";
import { cn } from "@/lib/cn";

export function Logo({ href = "/", className, och }: { href?: string; className?: string; och?: boolean }) {
  return (
    <Link href={href} className={cn("inline-flex items-center gap-2 font-semibold tracking-tight", className)}>
      <span
        className={cn(
          "grid size-8 place-items-center rounded-xl text-[11px] font-bold",
          och ? "bg-white text-siyoh" : "bg-siyoh text-white",
        )}
        aria-hidden
      >
        {BRAND_NAME.slice(0, 1)}
      </span>
      <span className="text-lg">{BRAND_NAME}</span>
    </Link>
  );
}
