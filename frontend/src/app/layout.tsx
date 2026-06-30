import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Multimedia Codec",
  description: "Advanced compression and secure steganography for Image, Audio, and Video files.",
  icons: {
    icon: '/favicon.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
