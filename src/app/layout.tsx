import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RPD Creative Dashboard",
  description: "Roly Poly Digital — AI-Powered Creative Automation",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased bg-[#0a0a0a] text-[#ededed] min-h-screen">
        {children}
      </body>
    </html>
  );
}
