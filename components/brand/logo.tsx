import Image from "next/image";
import { cn } from "@/lib/utils";

type LogoVariant = "horizontal" | "primary" | "mark";

const SOURCES: Record<LogoVariant, { light: string; dark: string; width: number; height: number }> = {
  horizontal: {
    light: "/brand/onhaus-logo-horizontal.svg",
    dark: "/brand/onhaus-logo-horizontal-dark.svg",
    width: 240,
    height: 56,
  },
  primary: {
    light: "/brand/onhaus-logo-primary.svg",
    dark: "/brand/onhaus-logo-primary-dark.svg",
    width: 180,
    height: 200,
  },
  mark: {
    light: "/brand/onhaus-mark.svg",
    dark: "/brand/onhaus-mark-dark.svg",
    width: 64,
    height: 64,
  },
};

/** Placeholder da marca On'Haus — troque os arquivos em /public/brand pelos
 * oficiais (mesmo nome) quando disponíveis. Ver public/brand/README.md. */
export function Logo({
  variant = "horizontal",
  className,
  priority,
}: {
  variant?: LogoVariant;
  className?: string;
  priority?: boolean;
}) {
  const { light, dark, width, height } = SOURCES[variant];
  return (
    <span className={cn("inline-flex", className)}>
      <Image
        src={light}
        alt="On'Haus"
        width={width}
        height={height}
        priority={priority}
        className="block h-auto w-full dark:hidden"
      />
      <Image
        src={dark}
        alt="On'Haus"
        width={width}
        height={height}
        priority={priority}
        className="hidden h-auto w-full dark:block"
      />
    </span>
  );
}
