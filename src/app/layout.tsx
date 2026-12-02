import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Al Ghadeer Cloud ERP & Academy Admin Portal",
  description: "3-Role Executive Cloud ERP, Client Portal & Academy Administration for AL GHADEER DIGITAL SERVICES (SMC-PRIVATE) LIMITED.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-[#f4f7f6] text-slate-900 dark:bg-[#070d12] dark:text-slate-100 antialiased transition-colors duration-300">
        {children}
      </body>
    </html>
  );
}
