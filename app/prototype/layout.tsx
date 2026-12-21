import { Inter } from "next/font/google";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export default function PrototypeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className={inter.className}
      style={{
        minHeight: "100dvh",
        height: "100dvh",
        background: "#0B0B0C",
        colorScheme: "dark",
      }}
    >
      <style>{`nextjs-portal,[data-next-badge-root],[data-nextjs-dev-indicator]{display:none!important}`}</style>
      {children}
    </div>
  );
}
