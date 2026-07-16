import "server-only";
import { and, count, desc, eq, gte, inArray, isNotNull, sql } from "drizzle-orm";
import { startOfDay, subDays, format } from "date-fns";
import { db } from "@/lib/db/client";
import {
  contacts,
  externalListings,
  onhausProperties,
  opportunities,
  priceHistory,
  propertyMatches,
  radarRuns,
  sources,
} from "@/lib/db/schema";

async function scalarCount(query: Promise<{ value: number }[]>): Promise<number> {
  const rows = await query;
  return rows[0]?.value ?? 0;
}

export async function getDashboardKpis() {
  const now = new Date();
  const startToday = startOfDay(now);
  const sevenDaysAgo = subDays(now, 7);

  const [
    totalOnhaus,
    addedToday,
    removedLast7d,
    externalToday,
    newOpportunities,
    duplicatesDetected,
    priceChanges7d,
    contactsFound,
    lastRun,
  ] = await Promise.all([
    scalarCount(
      db.select({ value: count() }).from(onhausProperties).where(eq(onhausProperties.status, "active")),
    ),
    scalarCount(
      db.select({ value: count() }).from(onhausProperties).where(gte(onhausProperties.firstSeenAt, startToday)),
    ),
    scalarCount(
      db
        .select({ value: count() })
        .from(onhausProperties)
        .where(and(eq(onhausProperties.status, "removed"), gte(onhausProperties.updatedAt, sevenDaysAgo))),
    ),
    scalarCount(
      db.select({ value: count() }).from(externalListings).where(gte(externalListings.firstSeenAt, startToday)),
    ),
    scalarCount(db.select({ value: count() }).from(opportunities).where(eq(opportunities.status, "nova"))),
    scalarCount(
      db
        .select({ value: count() })
        .from(propertyMatches)
        .where(sql`${propertyMatches.decision} in ('mesmo_imovel', 'provavelmente_mesmo')`),
    ),
    scalarCount(
      db.select({ value: count() }).from(priceHistory).where(gte(priceHistory.detectedAt, sevenDaysAgo)),
    ),
    scalarCount(db.select({ value: count() }).from(contacts)),
    db
      .select({ startedAt: radarRuns.startedAt, finishedAt: radarRuns.finishedAt, status: radarRuns.status })
      .from(radarRuns)
      .orderBy(desc(radarRuns.startedAt))
      .limit(1)
      .then((rows) => rows[0] ?? null),
  ]);

  return {
    totalOnhaus,
    addedToday,
    removedLast7d,
    externalToday,
    newOpportunities,
    duplicatesDetected,
    priceChanges7d,
    contactsFound,
    lastRun,
  };
}

function fillDays(days: number) {
  const today = startOfDay(new Date());
  return Array.from({ length: days }, (_, i) => format(subDays(today, days - 1 - i), "yyyy-MM-dd"));
}

export async function getDetectionsByDay(days = 14) {
  const since = subDays(startOfDay(new Date()), days - 1);
  const dayCol = sql<string>`to_char(date_trunc('day', ${onhausProperties.firstSeenAt}), 'YYYY-MM-DD')`;
  const dayColExternal = sql<string>`to_char(date_trunc('day', ${externalListings.firstSeenAt}), 'YYYY-MM-DD')`;

  const [onhausRows, externalRows] = await Promise.all([
    db
      .select({ day: dayCol.as("day"), value: count() })
      .from(onhausProperties)
      .where(gte(onhausProperties.firstSeenAt, since))
      .groupBy(sql`1`),
    db
      .select({ day: dayColExternal.as("day"), value: count() })
      .from(externalListings)
      .where(gte(externalListings.firstSeenAt, since))
      .groupBy(sql`1`),
  ]);

  const onhausMap = new Map(onhausRows.map((r) => [r.day, r.value]));
  const externalMap = new Map(externalRows.map((r) => [r.day, r.value]));

  return fillDays(days).map((day) => ({
    day,
    onhaus: onhausMap.get(day) ?? 0,
    externo: externalMap.get(day) ?? 0,
  }));
}

export async function getOpportunitiesByNeighborhood(limit = 8) {
  const rows = await db
    .select({ neighborhood: externalListings.neighborhood, value: count() })
    .from(opportunities)
    .innerJoin(externalListings, eq(opportunities.externalListingId, externalListings.id))
    .groupBy(externalListings.neighborhood)
    .orderBy(desc(count()))
    .limit(limit);

  return rows.map((r) => ({ neighborhood: r.neighborhood ?? "Não informado", value: r.value }));
}

export async function getListingsBySource(limit = 8) {
  const rows = await db
    .select({ source: sources.name, value: count() })
    .from(externalListings)
    .innerJoin(sources, eq(externalListings.sourceId, sources.id))
    .groupBy(sources.name)
    .orderBy(desc(count()))
    .limit(limit);

  return rows.map((r) => ({ source: r.source, value: r.value }));
}

const PRICE_BUCKETS = [
  { label: "até 500 mil", max: 500_000 },
  { label: "500 mil–1 mi", max: 1_000_000 },
  { label: "1–2 mi", max: 2_000_000 },
  { label: "2–5 mi", max: 5_000_000 },
  { label: "acima de 5 mi", max: Infinity },
];

export async function getPriceDistribution() {
  const [onhausPrices, externalPrices] = await Promise.all([
    db
      .select({ price: onhausProperties.price })
      .from(onhausProperties)
      .where(and(eq(onhausProperties.status, "active"), isNotNull(onhausProperties.price))),
    db
      .select({ price: externalListings.price })
      .from(externalListings)
      .where(and(eq(externalListings.status, "active"), isNotNull(externalListings.price))),
  ]);

  const bucketOf = (price: number) => PRICE_BUCKETS.find((b) => price <= b.max) ?? PRICE_BUCKETS.at(-1)!;

  const counts = PRICE_BUCKETS.map((b) => ({ label: b.label, onhaus: 0, externo: 0 }));
  const indexOf = new Map(PRICE_BUCKETS.map((b, i) => [b.label, i]));

  for (const row of onhausPrices) {
    const price = Number(row.price);
    if (!Number.isFinite(price)) continue;
    counts[indexOf.get(bucketOf(price).label)!].onhaus += 1;
  }
  for (const row of externalPrices) {
    const price = Number(row.price);
    if (!Number.isFinite(price)) continue;
    counts[indexOf.get(bucketOf(price).label)!].externo += 1;
  }

  return counts;
}

export async function getNewVsDuplicated() {
  const rows = await db
    .select({ status: externalListings.comparisonStatus, value: count() })
    .from(externalListings)
    .groupBy(externalListings.comparisonStatus);

  const byStatus = new Map(rows.map((r) => [r.status, r.value]));
  const duplicated = (byStatus.get("provavel_duplicado") ?? 0) + (byStatus.get("ja_na_onhaus") ?? 0);
  const novo = byStatus.get("novo") ?? 0;
  const outros =
    (byStatus.get("reaparecimento") ?? 0) +
    (byStatus.get("alteracao_relevante") ?? 0) +
    (byStatus.get("dados_insuficientes") ?? 0) +
    (byStatus.get("revisao_necessaria") ?? 0);

  return [
    { name: "Novos", value: novo },
    { name: "Duplicados", value: duplicated },
    { name: "Outros", value: outros },
  ];
}

export async function getOnhausStockEvolution(days = 30) {
  const since = subDays(startOfDay(new Date()), days - 1);
  const dayCol = sql<string>`to_char(date_trunc('day', ${onhausProperties.firstSeenAt}), 'YYYY-MM-DD')`;

  const rows = await db
    .select({ day: dayCol.as("day"), value: count() })
    .from(onhausProperties)
    .where(gte(onhausProperties.firstSeenAt, since))
    .groupBy(sql`1`);

  const perDay = new Map(rows.map((r) => [r.day, r.value]));

  const baseline = await scalarCount(
    db.select({ value: count() }).from(onhausProperties).where(sql`${onhausProperties.firstSeenAt} < ${since}`),
  );

  let running = baseline;
  return fillDays(days).map((day) => {
    running += perDay.get(day) ?? 0;
    return { day, total: running };
  });
}

export async function getPriorityOpportunities(limit = 5) {
  return db
    .select({
      id: opportunities.id,
      score: opportunities.score,
      priority: opportunities.priority,
      status: opportunities.status,
      title: externalListings.title,
      neighborhood: externalListings.neighborhood,
      price: externalListings.price,
      mainImage: externalListings.mainImage,
    })
    .from(opportunities)
    .innerJoin(externalListings, eq(opportunities.externalListingId, externalListings.id))
    .where(sql`${opportunities.status} not in ('sem_interesse', 'descartado', 'nao_contatar', 'angariado')`)
    .orderBy(desc(opportunities.score))
    .limit(limit);
}

export async function getLatestNewListings(limit = 5) {
  return db
    .select({
      id: externalListings.id,
      title: externalListings.title,
      neighborhood: externalListings.neighborhood,
      price: externalListings.price,
      firstSeenAt: externalListings.firstSeenAt,
      mainImage: externalListings.mainImage,
      source: sources.name,
    })
    .from(externalListings)
    .innerJoin(sources, eq(externalListings.sourceId, sources.id))
    .where(eq(externalListings.comparisonStatus, "novo"))
    .orderBy(desc(externalListings.firstSeenAt))
    .limit(limit);
}

export async function getLatestPriceChanges(limit = 5) {
  const rows = await db
    .select({
      id: priceHistory.id,
      propertyOrigin: priceHistory.propertyOrigin,
      propertyId: priceHistory.propertyId,
      oldPrice: priceHistory.oldPrice,
      newPrice: priceHistory.newPrice,
      detectedAt: priceHistory.detectedAt,
    })
    .from(priceHistory)
    .orderBy(desc(priceHistory.detectedAt))
    .limit(limit);

  const onhausIds = rows.filter((r) => r.propertyOrigin === "onhaus").map((r) => r.propertyId);
  const externalIds = rows.filter((r) => r.propertyOrigin === "external").map((r) => r.propertyId);

  const [onhausTitles, externalTitles] = await Promise.all([
    onhausIds.length
      ? db
          .select({ id: onhausProperties.id, title: onhausProperties.title })
          .from(onhausProperties)
          .where(inArray(onhausProperties.id, onhausIds))
      : Promise.resolve([]),
    externalIds.length
      ? db
          .select({ id: externalListings.id, title: externalListings.title })
          .from(externalListings)
          .where(inArray(externalListings.id, externalIds))
      : Promise.resolve([]),
  ]);

  const titleMap = new Map<string, string>([
    ...onhausTitles.map((r) => [r.id, r.title] as const),
    ...externalTitles.map((r) => [r.id, r.title] as const),
  ]);

  return rows.map((r) => ({ ...r, title: titleMap.get(r.propertyId) ?? "Imóvel removido" }));
}

export async function getFailingSources(limit = 5) {
  return db
    .select({
      id: sources.id,
      name: sources.name,
      lastError: sources.lastError,
      lastRunAt: sources.lastRunAt,
    })
    .from(sources)
    .where(isNotNull(sources.lastError))
    .orderBy(desc(sources.lastRunAt))
    .limit(limit);
}

export async function getPendingReviewTasks(limit = 5) {
  return db
    .select({
      id: propertyMatches.id,
      overallSimilarity: propertyMatches.overallSimilarity,
      externalTitle: externalListings.title,
      onhausTitle: onhausProperties.title,
      createdAt: propertyMatches.createdAt,
    })
    .from(propertyMatches)
    .innerJoin(externalListings, eq(propertyMatches.externalListingId, externalListings.id))
    .innerJoin(onhausProperties, eq(propertyMatches.onhausPropertyId, onhausProperties.id))
    .where(eq(propertyMatches.decision, "revisao_humana"))
    .orderBy(desc(propertyMatches.createdAt))
    .limit(limit);
}
