import type { Metadata } from "next";
import { Newsreader, Manrope } from "next/font/google";
import "./globals.css";

const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-newsreader",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
  variable: "--font-manrope",
});

export const metadata: Metadata = {
  title: "Chikal Nazmi Mahira | Business Information Systems, Tech & Creative Strategist",
  description: "Portfolio of Chikal Nazmi Mahira — Business Information Systems, Software Engineering, Entrepreneurship, Digital Marketing & Creative Content, and Leadership.",
  icons: {
    icon: [
      { url: "/favicon-flower.svg", type: "image/svg+xml" },
    ],
    shortcut: "/favicon-flower.svg",
    apple: "/favicon-flower.svg",
  },
  openGraph: {
    title: "Chikal Nazmi Mahira | Creative Editorial Portfolio",
    description: "Business Information Systems, Software Engineering, Entrepreneurship, Creative Content & Leadership.",
    type: "website",
    locale: "id_ID",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`scroll-smooth scroll-pt-24 ${newsreader.variable} ${manrope.variable}`}
    >
      <head>
        <link rel="icon" href="/favicon-flower.svg" type="image/svg+xml" />
      </head>
      <body className="bg-[#F8F5EF] text-[#24201E] font-sans antialiased selection:bg-[#C98291]/25 selection:text-[#873F50]">
        {children}
      </body>
    </html>
  );
}


