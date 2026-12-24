import type { Metadata, Viewport } from "next";
import { Onest } from "next/font/google";
import "./globals.css";

// ө, ү нь cyrillic-ext, ₮ нь latin-ext дотор байдаг.
const onest = Onest({
  variable: "--font-onest",
  subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"],
});

export const metadata: Metadata = {
  title: "SISPro & Ochloo Туслах",
  description:
    "SISPro, SISOne багцын үнэ, нөхцөл болон USG Ochloo Express хүргэлтийн талаарх асуултад хариулна.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f7f9" },
    { media: "(prefers-color-scheme: dark)", color: "#131417" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="mn" className={`${onest.variable} antialiased`}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
