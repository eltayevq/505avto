import type { AnchorHTMLAttributes } from "react";
import { navigate } from "../router";

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; prefetch?: boolean; scroll?: boolean; replace?: boolean };

export default function Link({ href, onClick, prefetch, scroll, replace, ...p }: Props) {
  void prefetch;
  void scroll;
  const ichki = href.startsWith("/");
  return (
    <a
      {...p}
      href={ichki ? "#" + href : href}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || !ichki || e.metaKey || e.ctrlKey) return;
        e.preventDefault();
        navigate(href, replace);
      }}
    />
  );
}
