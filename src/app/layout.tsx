import type { Metadata, Viewport } from "next";
import { Anton, Archivo, Shrikhand, Urbanist } from "next/font/google";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";
import { LoveProgressProvider } from "@/context/LoveProgress";
import SiteMenu from "@/components/nav/SiteMenu";
import PageTransition from "@/components/nav/PageTransition";
import MvCursor from "@/components/nav/MvCursor";

const urbanist = Urbanist({ variable: "--font-urbanist", subsets: ["latin"] });
const anton = Anton({ variable: "--font-anton", weight: "400", subsets: ["latin"] });
const shrikhand = Shrikhand({ variable: "--font-shrikhand", weight: "400", subsets: ["latin"] });
// Expanded black italic for the matvoyce-style poster type
const archivo = Archivo({ variable: "--font-archivo", style: "italic", axes: ["wdth"], subsets: ["latin"] });

export const metadata: Metadata = {
  title: "For Anusree 💙",
  description: "A little website, a lot of love.",
};

export const viewport: Viewport = {
  themeColor: "#040a2c",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${urbanist.variable} ${anton.variable} ${shrikhand.variable} ${archivo.variable} antialiased`}>
      <body className="grain min-h-screen">
        <LoveProgressProvider>
          <SmoothScroll>{children}</SmoothScroll>
          <SiteMenu />
          <PageTransition />
          <MvCursor />
        </LoveProgressProvider>
      </body>
    </html>
  );
}
