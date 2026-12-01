import Link from "next/link";
import { BRAND_NAME } from "@/config/brand";
import { cn } from "@/lib/cn";

/** Brend belgisi: sariq yo'l belgisi plashkasi */
export function Logo({ href = "/", className, och }: { href?: string; className?: string; och?: boolean }) {
  return (
    <Link href={href} className={cn("inline-flex items-center", className)}>
      <span
        className={cn(
          "inline-flex h-9 items-center rounded-[4px] border-2 px-2.5 text-lg font-extrabold leading-none tracking-wide [font-stretch:80%]",
          och ? "border-signal bg-signal text-siyoh" : "border-siyoh bg-signal text-siyoh",
        )}
      >
        {BRAND_NAME}
      </span>
    </Link>
  );
}
