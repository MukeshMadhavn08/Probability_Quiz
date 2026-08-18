import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Probability & Statistics Assessment Portal",
  description: "Secure, randomized online assessment portal for Probability and Statistics",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className="h-full flex flex-col bg-background text-foreground antialiased selection:bg-primary/20">
        <Navbar />
        <main className="flex-1 flex flex-col">{children}</main>
        <footer className="border-t border-border bg-card py-6 text-center text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} Probability & Statistics Assessment Portal. All rights reserved.
        </footer>
      </body>
    </html>
  );
}
