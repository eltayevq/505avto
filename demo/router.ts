/** Hash asosidagi router: #/joylar?tur=MOYKA */
import { useSyncExternalStore } from "react";

function oqi() {
  const h = location.hash;
  if (!h.startsWith("#/")) return oxirgi;
  return h.slice(1);
}
let oxirgi = "/";
let joriyUrl = typeof location !== "undefined" ? oqi() : "/";
const t = new Set<() => void>();

function yangila() {
  const h = location.hash;
  if (h && !h.startsWith("#/")) {
    // Sahifa ichidagi langar (#bron): marshrut o'zgarmaydi, faqat aylantiramiz
    const el = document.getElementById(decodeURIComponent(h.slice(1)));
    history.replaceState(null, "", "#" + joriyUrl);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }
  const yangi = oqi();
  if (yangi !== joriyUrl) {
    joriyUrl = yangi;
    oxirgi = yangi;
    t.forEach((x) => x());
  }
}
if (typeof window !== "undefined") window.addEventListener("hashchange", yangila);

export function navigate(url: string, almashtir = false) {
  const [yol, langar] = url.split("#");
  const yangiHash = "#" + (yol || joriyUrl);
  if (almashtir) history.replaceState(null, "", yangiHash);
  else if (location.hash !== yangiHash) history.pushState(null, "", yangiHash);
  joriyUrl = yol || joriyUrl;
  oxirgi = joriyUrl;
  t.forEach((x) => x());
  if (langar) {
    setTimeout(() => document.getElementById(langar)?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  } else if (!almashtir) {
    window.scrollTo({ top: 0 });
  }
}
if (typeof window !== "undefined") window.addEventListener("popstate", yangila);

export function joriyManzil() {
  return joriyUrl;
}
export function useManzil() {
  return useSyncExternalStore(
    (x) => {
      t.add(x);
      return () => t.delete(x);
    },
    () => joriyUrl,
    () => joriyUrl,
  );
}
export function ajrat(url: string) {
  const [yol, q = ""] = url.split("?");
  return { yol: yol || "/", sp: new URLSearchParams(q) };
}
