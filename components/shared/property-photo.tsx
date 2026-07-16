import { ImageOff } from "lucide-react";
import { cn } from "@/lib/utils";

// Fotos de imóveis vêm de domínios arbitrários (site da On'Haus e dezenas de
// fontes externas), desconhecidos em build-time — por isso <img> nativa em
// vez de next/image (que exigiria liberar remotePatterns para qualquer host).
export function PropertyPhoto({
  src,
  alt,
  className,
}: {
  src?: string | null;
  alt: string;
  className?: string;
}) {
  if (!src) {
    return (
      <div className={cn("flex items-center justify-center bg-muted text-muted-foreground", className)}>
        <ImageOff className="size-5" />
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} loading="lazy" className={cn("object-cover", className)} />
  );
}
