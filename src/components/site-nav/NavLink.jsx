"use client";

import Link from "next/link";

export default function NavLink({ href, children }) {
  return (
    <Link
      href={href}
      className="rounded-lg px-3 py-2 text-sm text-foreground/80 transition hover:bg-muted hover:text-primary"
    >
      {children}
    </Link>
  );
}
