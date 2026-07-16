import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  Radar,
  Building2,
  Globe2,
  Target,
  GitCompareArrows,
  Map,
  Contact,
  History,
  Satellite,
  Users,
  Settings,
} from "lucide-react";
import type { UserRole } from "@/lib/db/schema";

export type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  minRole?: UserRole;
};

export const NAV_ITEMS: NavItem[] = [
  { label: "Visão geral", href: "/dashboard", icon: LayoutDashboard },
  { label: "Radar", href: "/radar-runs", icon: Radar },
  { label: "Imóveis On'Haus", href: "/onhaus-properties", icon: Building2 },
  { label: "Imóveis externos", href: "/external-listings", icon: Globe2 },
  { label: "Oportunidades", href: "/opportunities", icon: Target },
  { label: "Comparações", href: "/matches", icon: GitCompareArrows },
  { label: "Mapa", href: "/map", icon: Map },
  { label: "Contatos encontrados", href: "/contacts", icon: Contact, minRole: "analista" },
  { label: "Histórico", href: "/audit-log", icon: History, minRole: "analista" },
  { label: "Fontes", href: "/sources", icon: Satellite, minRole: "gestor" },
  { label: "Equipe", href: "/team", icon: Users, minRole: "gestor" },
  { label: "Configurações", href: "/settings", icon: Settings, minRole: "administrador" },
];
