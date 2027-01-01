import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Roboto } from "next/font/google";
import { DEFAULT_LOCALE } from "@/lib/locale";
import "./globals.css";

const roboto = Roboto({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
  variable: "--font-roboto",
});

export const metadata: Metadata = {
  title: "Sportbook",
  description: "Sportbook application",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang={DEFAULT_LOCALE}
      data-theme="default"
      className={`h-full lg:h-dvh lg:overflow-hidden ${roboto.variable}`}
    >
      <body className="flex min-h-full flex-col bg-page lg:h-dvh lg:min-h-0 lg:overflow-hidden">
        {children}
      </body>
    </html>
  );
}
