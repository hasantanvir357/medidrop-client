import type { Metadata } from "next";
import { Toaster } from "sonner";
import { CartProvider } from "@/components/CartContext";
import Navbar from "@/components/Navbar";
import "./globals.css";

export const metadata: Metadata = {
  title: "MediDrop — Medicine Delivery & Consultations",
  description: "Order medicines, manage inventory, and book consultations.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="bn">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <CartProvider>
          <Navbar />
          {children}
          <Toaster richColors position="top-right" />
        </CartProvider>
      </body>
    </html>
  );
}