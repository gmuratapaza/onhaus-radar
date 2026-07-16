"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";

// Cores de série vêm de app/globals.css (--viz-*), validadas para contraste e
// separação em daltonismo com o script do skill de dataviz. Ver docs/branding.md.
const GRID_STROKE = "var(--border)";
const AXIS_STROKE = "var(--muted-foreground)";

const tooltipStyle = {
  fontSize: 12,
  borderRadius: 8,
  border: "1px solid var(--border)",
  background: "var(--popover)",
  color: "var(--popover-foreground)",
};

function dayTick(value: string) {
  return format(parseISO(value), "dd/MM");
}

function seriesLabel(value: string) {
  return value === "onhaus" ? "On'Haus" : "Externo";
}

export function DetectionsChart({ data }: { data: { day: string; onhaus: number; externo: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <AreaChart data={data} margin={{ left: -20, right: 8, top: 8, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke={GRID_STROKE} />
        <XAxis dataKey="day" tickFormatter={dayTick} stroke={AXIS_STROKE} fontSize={11} tickLine={false} axisLine={false} />
        <YAxis stroke={AXIS_STROKE} fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
        <Tooltip
          contentStyle={tooltipStyle}
          labelFormatter={(value) => format(parseISO(String(value)), "dd 'de' MMMM", { locale: ptBR })}
        />
        <Legend wrapperStyle={{ fontSize: 12 }} formatter={seriesLabel} />
        <Area
          type="monotone"
          dataKey="onhaus"
          name="onhaus"
          stroke="var(--viz-onhaus)"
          fill="var(--viz-onhaus)"
          fillOpacity={0.1}
          strokeWidth={2}
        />
        <Area
          type="monotone"
          dataKey="externo"
          name="externo"
          stroke="var(--viz-externo)"
          fill="var(--viz-externo)"
          fillOpacity={0.1}
          strokeWidth={2}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function RankedBarChart({
  data,
  dataKey,
  categoryKey,
  color,
  name,
}: {
  data: Record<string, string | number>[];
  dataKey: string;
  categoryKey: string;
  color: string;
  name: string;
}) {
  return (
    <ResponsiveContainer width="100%" height={Math.max(180, data.length * 34)}>
      <BarChart data={data} layout="vertical" margin={{ left: 8, right: 24, top: 0, bottom: 0 }}>
        <CartesianGrid horizontal={false} stroke={GRID_STROKE} />
        <XAxis type="number" allowDecimals={false} stroke={AXIS_STROKE} fontSize={11} tickLine={false} axisLine={false} />
        <YAxis
          type="category"
          dataKey={categoryKey}
          width={120}
          stroke={AXIS_STROKE}
          fontSize={11}
          tickLine={false}
          axisLine={false}
        />
        <Tooltip contentStyle={tooltipStyle} />
        <Bar dataKey={dataKey} name={name} fill={color} radius={[0, 4, 4, 0]} barSize={18} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function PriceDistributionChart({
  data,
}: {
  data: { label: string; onhaus: number; externo: number }[];
}) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data} margin={{ left: -20, right: 8, top: 8, bottom: 0 }} barGap={2}>
        <CartesianGrid vertical={false} stroke={GRID_STROKE} />
        <XAxis dataKey="label" stroke={AXIS_STROKE} fontSize={11} tickLine={false} axisLine={false} />
        <YAxis stroke={AXIS_STROKE} fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
        <Tooltip contentStyle={tooltipStyle} />
        <Legend wrapperStyle={{ fontSize: 12 }} formatter={seriesLabel} />
        <Bar dataKey="onhaus" name="onhaus" fill="var(--viz-onhaus)" radius={[4, 4, 0, 0]} barSize={20} />
        <Bar dataKey="externo" name="externo" fill="var(--viz-externo)" radius={[4, 4, 0, 0]} barSize={20} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function StockEvolutionChart({ data }: { data: { day: string; total: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={data} margin={{ left: -20, right: 8, top: 8, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke={GRID_STROKE} />
        <XAxis dataKey="day" tickFormatter={dayTick} stroke={AXIS_STROKE} fontSize={11} tickLine={false} axisLine={false} />
        <YAxis stroke={AXIS_STROKE} fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
        <Tooltip contentStyle={tooltipStyle} labelFormatter={(value) => format(parseISO(String(value)), "dd/MM/yyyy")} />
        <Line type="monotone" dataKey="total" name="Estoque On'Haus" stroke="var(--viz-onhaus)" strokeWidth={2} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}

const PROPORTION_COLORS: Record<string, string> = {
  Novos: "var(--viz-novo)",
  Duplicados: "var(--viz-duplicado)",
  Outros: "var(--muted-foreground)",
};

export function ProportionBar({ data }: { data: { name: string; value: number }[] }) {
  const total = data.reduce((sum, d) => sum + d.value, 0);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex h-6 w-full gap-0.5 overflow-hidden rounded-md bg-muted">
        {data.map((d) => (
          <div
            key={d.name}
            style={{
              width: total > 0 ? `${(d.value / total) * 100}%` : 0,
              backgroundColor: PROPORTION_COLORS[d.name],
            }}
          />
        ))}
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs">
        {data.map((d) => (
          <div key={d.name} className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full" style={{ backgroundColor: PROPORTION_COLORS[d.name] }} />
            <span className="text-muted-foreground">{d.name}</span>
            <span className="font-medium text-foreground">{d.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
