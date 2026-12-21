import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { getSiteBaseUrl } from "@/lib/site-url";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const title = "Diet Tracker";
const description = "Registre exercícios, água e peso";

function metadataBase(): URL | undefined {
  try {
    return new URL(getSiteBaseUrl());
  } catch {
    return undefined;
  }
}

export const metadata: Metadata = {
  metadataBase: metadataBase(),
  title,
  description,
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icons/dt-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/dt-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title,
  },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: title,
    title,
    description,
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

export const viewport: Viewport = {
  themeColor: "#0B0B0C",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${inter.variable} h-full bg-shell`}
      style={{ colorScheme: "dark", backgroundColor: "#0B0B0C" }}
    >
      <body className="flex min-h-dvh justify-center bg-shell font-sans">
        <a
          href="#main-content"
          className="fixed left-4 top-0 z-[100] translate-y-[-120%] rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-md outline-none transition-transform duration-200 focus-visible:translate-y-4 focus-visible:ring-2 focus-visible:ring-ring"
        >
          Ir para o conteúdo principal
        </a>
        <div className="relative flex min-h-dvh w-full max-w-sm flex-col bg-background">
          {children}
        </div>
      </body>
    </html>
  );
}
