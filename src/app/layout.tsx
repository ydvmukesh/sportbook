import type { Metadata } from "next";
import { Roboto } from "next/font/google";
import "./globals.css";

const roboto = Roboto({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
  variable: "--sb-font-roboto",
});

export const metadata: Metadata = {
  title: "Sportbook",
  description: "Sportbook application",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`h-full ${roboto.variable}`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}