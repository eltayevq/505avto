/** Yuqori reyting chegarasi: shundan baland reyting sariq rangda ko'rsatiladi */
export const YUQORI_REYTING = 4.7;

export function yuqorimi(ortacha: number | null | undefined): boolean {
  return ortacha != null && ortacha >= YUQORI_REYTING;
}

/** Yulduz va raqam ranglari (yuqori reyting — sariq, qolganlari — qora) */
export function reytingRangi(ortacha: number | null | undefined) {
  return yuqorimi(ortacha)
    ? { yulduz: "fill-[#eba300] text-[#eba300]", raqam: "text-[#eba300]" }
    : { yulduz: "fill-siyoh text-siyoh", raqam: "" };
}
