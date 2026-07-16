"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";
import type { MapPoint } from "@/lib/queries/map";

const PropertyMap = dynamic(() => import("./property-map").then((m) => m.PropertyMap), {
  ssr: false,
  loading: () => <Skeleton className="h-full w-full rounded-lg" />,
});

export function PropertyMapLoader({ points }: { points: MapPoint[] }) {
  return <PropertyMap points={points} />;
}
