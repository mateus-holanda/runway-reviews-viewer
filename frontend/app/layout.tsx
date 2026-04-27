import { Header } from "@/components/Header";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Runway Reviews – App Store Monitor",
  description: "Monitor iOS App Store reviews across all your apps in real-time.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="bg-runway-bg text-runway-text font-sans antialiased min-h-screen">
        <Header />
        <main>{children}</main>
      </body>
    </html>
  );
}
