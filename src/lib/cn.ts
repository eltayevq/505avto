export function cn(...k: (string | false | null | undefined)[]) {
  return k.filter(Boolean).join(" ");
}
