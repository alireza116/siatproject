import type { Metadata } from "next";
import { Geist, Geist_Mono, Raleway } from "next/font/google";
import "./globals.css";
import { Providers } from "@/app/providers";
import { AppShell } from "@/components/AppShell";
import { SiteHeader } from "@/components/SiteHeader";
import { ViewAsBar } from "@/components/ViewAsBar";
import { cn } from "@/lib/utils";

// Body and UI text.
const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
// Codes, IDs, URLs.
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
// Headings (shared with the Elicit.js docs).
const raleway = Raleway({ variable: "--font-raleway", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "SFU Project Hub",
  description: "Submit class projects, YouTube demos, and feedback",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={cn(geistSans.variable, geistMono.variable, raleway.variable, "h-full")}>
      <body className="min-h-full bg-background">
        <Providers>
          <AppShell nav={<SiteHeader />} banner={<ViewAsBar />}>
            {children}
          </AppShell>
        </Providers>
      </body>
    </html>
  );
}
