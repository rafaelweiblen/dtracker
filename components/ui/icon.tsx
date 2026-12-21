import { cn } from "@/lib/utils";

/** Tamanhos do sistema: 16 / 18 / 22 / 24. */
export const iconSize = {
  sm: 16,
  md: 18,
  nav: 22,
  lg: 24,
  fab: 26,
} as const;

type Tone = "brand" | "water" | "success" | "muted" | "onPrimary" | "danger";

const tones: Record<Tone, string> = {
  brand: "bg-secondary text-primary",
  water: "bg-sky-500/15 text-sky-400",
  success: "bg-success/15 text-success",
  muted: "bg-secondary text-muted-foreground",
  onPrimary: "bg-white/15 text-primary-foreground",
  danger: "bg-destructive/15 text-destructive",
};

/** Bolha 40×40, radius 8 — padrão dos boards (cards horizontais / acções). */
export function IconBubble({
  children,
  className,
  tone = "brand",
}: {
  children: React.ReactNode;
  className?: string;
  tone?: Tone;
}) {
  return (
    <span
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-lg",
        tones[tone],
        className
      )}
      aria-hidden
    >
      {children}
    </span>
  );
}
