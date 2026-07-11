import { Outfit } from "next/font/google";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

export const metadata = {
  title: "Dinámica de Grupos: El Reto Final",
  description: "Actividad interactiva de cierre para la exposición sobre Teoría de Grupos y Comunicación.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es" className={`${outfit.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full flex flex-col bg-mesh" suppressHydrationWarning>{children}</body>
    </html>
  );
}
