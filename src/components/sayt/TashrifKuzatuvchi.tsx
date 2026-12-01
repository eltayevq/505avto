"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

function mehmonId(): string {
  const yangi = () => `m_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
  try {
    let id = localStorage.getItem("mehmon_id");
    if (!id) {
      id = yangi();
      localStorage.setItem("mehmon_id", id);
    }
    return id;
  } catch {
    return yangi();
  }
}

/** Har bir sahifa ochilganda bitta "ko'rish" yozuvini yuboradi */
export function TashrifKuzatuvchi() {
  const yol = usePathname();
  useEffect(() => {
    const body = JSON.stringify({ mehmonId: mehmonId(), yol });
    try {
      if (navigator.sendBeacon?.("/api/tashrif", new Blob([body], { type: "application/json" }))) return;
    } catch {
      /* fetch bilan urinib ko'ramiz */
    }
    fetch("/api/tashrif", {
      method: "POST",
      body,
      headers: { "content-type": "application/json" },
      keepalive: true,
    }).catch(() => {});
  }, [yol]);
  return null;
}
