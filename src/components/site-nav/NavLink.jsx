"use client";

import Link from "next/link";

export default function NavLink({ href, children }) {
  return (
    <Link href={href} className="rounded-lg px-3 py-2 text-[#0f1a14]/75 transition hover:bg-[#398141]/5 hover:text-[#398141]">
      {children}
    </Link>
  );
}
