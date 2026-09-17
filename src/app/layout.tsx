import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { CartProvider } from "@/components/providers/CartProvider";
import { FeedbackProvider } from "@/components/ui/FeedbackModal";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Limãozinho Kids - Moda Infantil",
  description: "Roupas, calçados e acessórios infantis cheios de estilo, alegria e conforto.",
  icons: {
    icon: '/logo.png',
    apple: '/logo.png',
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <head />
      <body className={inter.className}>
        <AuthProvider>
          <FeedbackProvider>
            <CartProvider>
              {children}
            </CartProvider>
          </FeedbackProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
