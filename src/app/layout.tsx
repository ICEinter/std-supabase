import type { Metadata } from "next";
import { Inter, Prompt } from "next/font/google";
import "./globals.css";

const prompt = Prompt({
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-prompt",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ระบบจัดการข้อมูลนักเรียน | วิทยาลัยเทคนิคระยอง",
  description:
    "ระบบทะเบียนและออกบัตรประจำตัวนักเรียน วิทยาลัยเทคนิคระยอง (Rayong Technical College Student Management & ID Card System)",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th" className={`${prompt.variable} ${inter.variable}`}>
      <body className="min-h-screen bg-slate-50 font-sans text-slate-900 antialiased selection:bg-sky-100 selection:text-blue-900">
        {children}
      </body>
    </html>
  );
}
