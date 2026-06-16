import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Bulma from 'bulma';
import { Toaster } from "sonner";
import NextPage from 'next-pageshift';
import "./globals.css";
import { Providers } from "@/components/providers/SessionProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Regional Data System",
  description: "Regional data collection and approval system",
};

// Theme management
let theme: string = 'default';

function setTheme(theme) {
  process.env.NEXT_PUBLIC_THEME = theme;
}

setTheme(theme);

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
        <Providers>{children}</Providers>
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}
