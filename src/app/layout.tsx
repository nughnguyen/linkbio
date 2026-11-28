import type { Metadata, Viewport } from "next";
import { siteBaseUrl } from "@/lib/utils";
import { Be_Vietnam_Pro, Inter, Space_Grotesk, Playfair_Display, Noto_Serif, JetBrains_Mono, Roboto, Montserrat, Oswald, Dancing_Script, Nunito } from "next/font/google";
import "./globals.css";

const beVietnam = Be_Vietnam_Pro({ subsets: ["vietnamese", "latin"], weight: ["400", "500", "600", "700", "800", "900"], variable: "--font-be-vietnam", display: "swap" });
const inter = Inter({ subsets: ["vietnamese", "latin"], weight: ["400", "500", "600", "700"], variable: "--font-inter", display: "swap" });
const spaceGrotesk = Space_Grotesk({ subsets: ["vietnamese", "latin"], weight: ["400", "500", "600", "700"], variable: "--font-space", display: "swap" });
const playfair = Playfair_Display({ subsets: ["vietnamese", "latin"], weight: ["400", "600", "700"], variable: "--font-playfair", display: "swap" });
const notoSerif = Noto_Serif({ subsets: ["vietnamese", "latin"], weight: ["400", "600", "700"], variable: "--font-noto-serif", display: "swap" });
const jetbrains = JetBrains_Mono({ subsets: ["vietnamese", "latin"], weight: ["400", "500", "700"], variable: "--font-mono", display: "swap" });
const roboto = Roboto({ subsets: ["vietnamese", "latin"], weight: ["400", "500", "700"], variable: "--font-roboto", display: "swap" });
const montserrat = Montserrat({ subsets: ["vietnamese", "latin"], weight: ["400", "500", "600", "700", "800"], variable: "--font-montserrat", display: "swap" });
const oswald = Oswald({ subsets: ["vietnamese", "latin"], weight: ["400", "500", "600", "700"], variable: "--font-oswald", display: "swap" });
const dancing = Dancing_Script({ subsets: ["vietnamese", "latin"], weight: ["400", "600", "700"], variable: "--font-dancing", display: "swap" });
const nunito = Nunito({ subsets: ["vietnamese", "latin"], weight: ["400", "600", "700", "800"], variable: "--font-nunito", display: "swap" });

export const metadata: Metadata = {
  title: "GumballZ Bio — Mọi liên kết của bạn, trong một trang",
  description: "Tạo trang link-in-bio đẹp, nhanh, miễn phí: 22 giao diện, QR, thống kê, form thu email, ủng hộ VietQR.",
  metadataBase: new URL(siteBaseUrl()),
};

// Mobile: viewport chuẩn + màu thanh trình duyệt theo nền site.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FFFAF0",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={`${beVietnam.variable} ${inter.variable} ${spaceGrotesk.variable} ${playfair.variable} ${notoSerif.variable} ${jetbrains.variable} ${roboto.variable} ${montserrat.variable} ${oswald.variable} ${dancing.variable} ${nunito.variable}`}>
      <body>{children}</body>
    </html>
  );
}
