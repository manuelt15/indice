import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { connection } from "next/server";
import { themeInitScript } from "@/lib/theme";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const DESCRIPTION = "Guarda y ordena tus marcadores. Solo tú los ves.";

export const metadata: Metadata = {
  metadataBase: new URL("https://indice-phi.vercel.app"),
  title: "índice",
  description: DESCRIPTION,
  openGraph: {
    title: "índice",
    description: DESCRIPTION,
    siteName: "índice",
    locale: "es_ES",
    type: "website",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "Portada de índice: Tus enlaces, con índice como un buen libro.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "índice",
    description: DESCRIPTION,
    images: ["/og.png"],
  },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  await connection();
  return (
    <html lang="es" suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable} h-full`}>
      <head>
        {/* Aplica el tema antes de pintar para evitar el parpadeo. */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
