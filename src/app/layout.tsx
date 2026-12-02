import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Al Ghadeer ERP & Client Portal",
  description: "3-Role Cloud Operating System for AL GHADEER DIGITAL SERVICES (SMC-PRIVATE) LIMITED",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="bg-alabaster text-slate-900 dark:bg-obsidian dark:text-slate-100 antialiased">
        {children}
      </body>
    </html>
  );
}
