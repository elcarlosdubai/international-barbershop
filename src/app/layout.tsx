import type { Metadata } from "next";
import { Kaushan_Script, Oswald, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const oswald = Oswald({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-oswald",
  display: "swap",
});

const kaushan = Kaushan_Script({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-script",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "International Barber Shop — 322 St. James Ave., Springfield, MA",
  description:
    "Más que un corte, es un estilo de vida. Reserva tu silla en International Barber Shop, 322 St. James Ave., Springfield, MA.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${oswald.variable} ${kaushan.variable} ${jakarta.variable}`}>
      <body className="antialiased bg-[#070707] text-white">{children}</body>
    </html>
  );
}
