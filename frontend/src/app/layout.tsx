
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FinCore | Digital Wallet",
  description: "Manage your digital wallet, payments and transactions securely.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
