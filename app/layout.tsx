import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { ConvexClerkProvider } from "@/components/providers/convex-clerk-provider";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Text Kerning Tool",
  description: "リアルタイム文字詰めツール - チームで共同作業",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <html lang="ja">
        <body className={inter.className}>
          <ConvexClerkProvider>{children}</ConvexClerkProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
