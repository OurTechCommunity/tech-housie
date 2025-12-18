import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Tech Housie",
  description: "A technical twist on the classic Housie game.",
  icons: {
    icon: "/icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} antialiased min-h-screen bg-background relative`}>
        {/* Global Ambient Gradients */}
        <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500/10 rounded-full blur-[100px] pointer-events-none -z-10" />
        <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-500/10 rounded-full blur-[100px] pointer-events-none -z-10" />
        <div className="fixed top-[40%] left-[40%] w-[40%] h-[40%] bg-pink-500/10 rounded-full blur-[100px] pointer-events-none -z-10" />
        {children}
      </body>
    </html>
  );
}
