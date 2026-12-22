import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { SiteNav } from "@/components/site-nav";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Study Planner · Java OOP", template: "%s · Study Planner" },
  description: "Learn all 48 CSC2104 Java concepts through a study planner project.",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <div className="site-shell">
          <header className="site-header">
            <Link className="brand" href="/" aria-label="Study planner home">
              <svg className="brand-mark" viewBox="0 0 32 32" aria-hidden="true">
                <rect width="32" height="32" rx="7" fill="currentColor" />
                <path d="M8 10h9M8 16h5M8 22h4" />
                <path d="m16 20 3.4 3.4L25 15" />
              </svg>
              <span className="brand-copy">
                <strong>Study planner</strong>
                <small>CSC2104 · Java OOP</small>
              </span>
            </Link>
            <SiteNav />
          </header>
          <main className="main-content" id="main" tabIndex={-1}>{children}</main>
          <footer className="site-footer">
            <span>Smart Study Planner · CSC2104</span>
            <span>Java examples · Next.js lesson viewer</span>
          </footer>
        </div>
      </body>
    </html>
  );
}
