"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { inputAsos } from "@/components/ui";

/** Admin jadvallari uchun URL filtri (select/input o'zgarishi bilan) */
export function FiltrMaydon({
  nom,
  tur = "select",
  variantlar,
  placeholder,
  className,
}: {
  nom: string;
  tur?: "select" | "date" | "text";
  variantlar?: { qiymat: string; nom: string }[];
  placeholder?: string;
  className?: string;
}) {
  const router = useRouter();
  const yol = usePathname();
  const sp = useSearchParams();
  const [, boshla] = useTransition();
  const qiymat = sp.get(nom) ?? "";
  const ornat = (v: string) => {
    const p = new URLSearchParams(sp.toString());
    if (v) p.set(nom, v);
    else p.delete(nom);
    p.delete("sahifa");
    boshla(() => router.push(`${yol}${p.size ? `?${p}` : ""}`));
  };
  const k = `${inputAsos} h-10 ${className ?? ""}`;
  if (tur === "select")
    return (
      <select value={qiymat} onChange={(e) => ornat(e.target.value)} className={k} aria-label={nom}>
        {variantlar!.map((v) => (
          <option key={v.qiymat} value={v.qiymat}>
            {v.nom}
          </option>
        ))}
      </select>
    );
  return (
    <input
      type={tur}
      defaultValue={qiymat}
      placeholder={placeholder}
      aria-label={nom}
      onChange={tur === "date" ? (e) => ornat(e.target.value) : undefined}
      onKeyDown={tur === "text" ? (e) => e.key === "Enter" && ornat((e.target as HTMLInputElement).value) : undefined}
      onBlur={tur === "text" ? (e) => e.target.value !== qiymat && ornat(e.target.value) : undefined}
      className={k}
    />
  );
}
