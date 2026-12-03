import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import Sidebar from "@/components/layout/Sidebar";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Suspense } from "react";

import { siteConfig } from "@/config/site";
import MaintenanceGate from "@/components/security/MaintenanceGate";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: `${siteConfig.name} — Coming Soon`,
  description: siteConfig.description,
  other: {
  "google-adsense-account": "ca-pub-7856126598849446",
},
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Suspense
  fallback={
    <aside className="fixed inset-y-0 left-0 z-50 hidden w-[68px] border-r border-border bg-background sm:block" />
  }
>
  <Sidebar />
</Suspense>

        <div className="flex min-h-dvh flex-col sm:ml-[68px]">
          <Navbar />

          <main className="flex flex-1 flex-col">
            <Suspense fallback={null}>
              <MaintenanceGate>{children}</MaintenanceGate>
            </Suspense>
          </main>

          <Footer />
        </div>
      </body>
    </html>
  );
}
