import type { Metadata } from "next";
import { Anek_Bangla, Hind_Siliguri } from "next/font/google";
import "./globals.css";

const display = Anek_Bangla({ subsets: ["bengali", "latin"], variable: "--font-display" });
const body = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
});

export const metadata: Metadata = {
  title: {
    default: "বাজার দর | BazarDor",
    template: "%s | বাজার দর",
  },
  description: "বাংলাদেশের প্রয়োজনীয় পণ্যের আজকের বাজারদর, পরিবর্তন ও বাজারভিত্তিক তথ্য এক নজরে।",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="bn" className={`${display.variable} ${body.variable}`}><body>{children}</body></html>
  );
}
