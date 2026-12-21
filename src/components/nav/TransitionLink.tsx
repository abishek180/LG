"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { navigateWithTransition } from "@/lib/transition";
import { pageByHref } from "@/content/occasions";

type Props = Omit<React.ComponentProps<typeof Link>, "href"> & { href: string; label?: string; onGo?: () => void };

/** <Link> that plays the page-transition overlay instead of a plain swap. */
export default function TransitionLink({ href, label, onGo, children, ...rest }: Props) {
  const pathname = usePathname();
  return (
    <Link
      href={href}
      {...rest}
      onNavigate={(e) => {
        e.preventDefault();
        onGo?.();
        if (href === pathname) {
          window.__lenis?.scrollTo(0, { duration: 1.4 });
          return;
        }
        navigateWithTransition(href, label ?? pageByHref(href)?.label ?? "");
      }}
    >
      {children}
    </Link>
  );
}
