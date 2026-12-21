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
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${inter.variable} h-full`}
      style={{ colorScheme: "dark" }}
    >
      <body className="flex h-full justify-center font-sans">
        <a
          href="#main-content"
          className="fixed left-4 top-0 z-[100] translate-y-[-120%] rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-md outline-none transition-transform duration-200 focus-visible:translate-y-4 focus-visible:ring-2 focus-visible:ring-ring"
        >
          Ir para o conteúdo principal
        </a>
        <div className="relative flex h-full w-full max-w-sm flex-col bg-background">
          {children}
        </div>
      </body>
    </html>
  );
}
