import Link from "next/link";
import { BRAND_NAME } from "@/config/brand";
import { cn } from "@/lib/cn";

export function Logo({ href = "/", className }: { href?: string; className?: string; och?: boolean }) {
  return (
    <Link href={href} className={cn("text-lg font-semibold tracking-tight", className)}>
      {BRAND_NAME}
    </Link>
  );
}
