"use client";

import Link from "next/link";

export default function NavLink({ href, children }) {
  return (
    <Link href={href} className="text-slate-700 transition hover:text-[#398141]">
      {children}
    </Link>
  );
}
