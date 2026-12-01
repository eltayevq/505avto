export const ARIZA_HOLATLARI = ["YANGI", "BOGLANILDI", "QOSHILDI", "RAD"] as const;
export type ArizaHolati = (typeof ARIZA_HOLATLARI)[number];
export const ARIZA_HOLAT_NOMI: Record<ArizaHolati, string> = {
  YANGI: "Yangi",
  BOGLANILDI: "Bog'lanildi",
  QOSHILDI: "Platformaga qo'shildi",
  RAD: "Rad etildi",
};
