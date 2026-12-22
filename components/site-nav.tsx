"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navigation = [
  { label: "My planner", href: "/planner" },
  { label: "How it works", href: "/build" },
  { label: "Java concepts", href: "/concepts" },
];

export function SiteNav() {
  const pathname = usePathname();

  return (
    <nav className="main-nav" aria-label="Main navigation">
      {navigation.map((item) => (
        <Link
          className="nav-link"
          href={item.href}
          key={item.href}
          aria-current={pathname === item.href ? "page" : undefined}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
