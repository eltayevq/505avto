import { ajrat, navigate, useManzil } from "../router";

export function useRouter() {
  return {
    push: (u: string) => navigate(u),
    replace: (u: string) => navigate(u, true),
    refresh: () => {},
    back: () => history.back(),
  };
}
export function usePathname() {
  return ajrat(useManzil()).yol;
}
export function useSearchParams() {
  return ajrat(useManzil()).sp;
}
export class TopilmadiXatosi extends Error {}
export function notFound(): never {
  throw new TopilmadiXatosi("topilmadi");
}
export function redirect(u: string): never {
  navigate(u);
  throw new Error("REDIRECT");
}
