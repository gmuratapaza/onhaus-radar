import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function PaginationBar({
  page,
  pageCount,
  totalItems,
  buildHref,
}: {
  page: number;
  pageCount: number;
  totalItems: number;
  buildHref: (page: number) => string;
}) {
  if (pageCount <= 1) return null;

  return (
    <div className="flex items-center justify-between px-1 text-sm text-muted-foreground">
      <span>
        {totalItems} resultado{totalItems === 1 ? "" : "s"}
      </span>
      <div className="flex items-center gap-1">
        {page > 1 ? (
          <Link href={buildHref(page - 1)}>
            <Button variant="outline" size="icon-sm" aria-label="Página anterior">
              <ChevronLeft className="size-4" />
            </Button>
          </Link>
        ) : (
          <Button variant="outline" size="icon-sm" disabled aria-label="Página anterior">
            <ChevronLeft className="size-4" />
          </Button>
        )}
        <span className="px-2 text-xs">
          Página {page} de {pageCount}
        </span>
        {page < pageCount ? (
          <Link href={buildHref(page + 1)}>
            <Button variant="outline" size="icon-sm" aria-label="Próxima página">
              <ChevronRight className="size-4" />
            </Button>
          </Link>
        ) : (
          <Button variant="outline" size="icon-sm" disabled aria-label="Próxima página">
            <ChevronRight className="size-4" />
          </Button>
        )}
      </div>
    </div>
  );
}
