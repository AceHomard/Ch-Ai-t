// src/app/components/Navbar.tsx
"use client";

import Link from "next/link";

export default function Navbar() {
  return (
    <nav className="p-4 bg-blue-500 text-white">
      <Link href="/rooms" className="hover:underline">
        Salons de discussion
      </Link>
    </nav>
  );
}