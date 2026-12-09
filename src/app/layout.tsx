<<<<<<< HEAD
import ToastHost from "@/components/ToastHost";
import ReceiptHost from "@/components/ReceiptHost";
import type { Metadata } from "next";
import "./globals.css";
import "@/components/order-receipt.css";
=======
import type { Metadata } from "next";
import "./globals.css";
>>>>>>> origin/main
import "@/components/templates/boutique.css";

export const metadata: Metadata = {
  title: "Lumé — Your Instagram store, beautifully done.",
  description:
    "Lumé turns your Instagram shop into a stunning website in minutes. Free, gorgeous templates for candles, flowers, gifts, crafts & more.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Fraunces:opsz,wght@9..144,300;9..144,400;9..144,500;9..144,600;9..144,700&family=Italianno&family=Pinyon+Script&family=Dancing+Script:wght@500;700&display=swap"
          rel="stylesheet"
        />
      </head>
<<<<<<< HEAD
      <body>{children}<ToastHost/><ReceiptHost/></body>
=======
      <body>{children}</body>
>>>>>>> origin/main
    </html>
  );
}
