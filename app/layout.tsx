import type { Metadata } from "next";
import { Atkinson_Hyperlegible } from "next/font/google";
import "./globals.css";
import { NOME_COMPLETO, SLOGAN } from "@/lib/marca";

const fonte = Atkinson_Hyperlegible({
  variable: "--font-leitura",
  subsets: ["latin"],
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  title: NOME_COMPLETO,
  description: `${SLOGAN} Protótipo: confira boletos, ligações, links e pedidos antes de pagar ou responder. Dados fictícios.`,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className={`${fonte.variable} h-full antialiased`}>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
