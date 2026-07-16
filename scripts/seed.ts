/**
 * Seed de dados fictícios para desenvolvimento/demonstração.
 *
 * ATENÇÃO: este script trunca as tabelas da aplicação antes de inserir os
 * dados de exemplo — não rode contra um banco com dados reais. Sem dados
 * pessoais reais; tudo aqui é fictício.
 *
 * Uso: npm run db:seed
 */
import { config } from "dotenv";
config({ path: ".env.local" });

import { sql } from "drizzle-orm";
import { db } from "@/lib/db/client";
import {
  activityLogs,
  appSettings,
  contacts,
  externalListings,
  onhausProperties,
  priceHistory,
  propertyImages,
  radarRuns,
  scoreWeights,
  sources,
  users,
} from "@/lib/db/schema";
import { hashPassword } from "@/lib/auth/password";
import { runMatchingForListing } from "@/lib/matching/run-matching";
import { runScoringForListing } from "@/lib/scoring/run-scoring";

const SEED_PASSWORD = "OnHausRadar2026!";

function jitter(maxDegrees: number) {
  return (Math.random() * 2 - 1) * maxDegrees;
}

function daysAgo(days: number) {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000);
}

function capitalize(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

const NEIGHBORHOODS = [
  { name: "Itaim Bibi", city: "São Paulo", lat: -23.5895, lng: -46.6795 },
  { name: "Jardins", city: "São Paulo", lat: -23.567, lng: -46.6644 },
  { name: "Vila Nova Conceição", city: "São Paulo", lat: -23.5865, lng: -46.6665 },
  { name: "Alto de Pinheiros", city: "São Paulo", lat: -23.5511, lng: -46.7145 },
  { name: "Jardim Europa", city: "São Paulo", lat: -23.5678, lng: -46.6712 },
  { name: "Moema", city: "São Paulo", lat: -23.6003, lng: -46.6664 },
  { name: "Vila Madalena", city: "São Paulo", lat: -23.5535, lng: -46.6907 },
  { name: "Pinheiros", city: "São Paulo", lat: -23.5629, lng: -46.6821 },
];

const PROPERTY_TYPES = ["apartamento", "apartamento", "casa", "cobertura"];

async function main() {
  console.log("Limpando tabelas...");
  await db.execute(sql`
    truncate table
      activity_logs, price_history, contacts, opportunities, property_matches,
      property_images, external_listings, onhaus_properties, radar_runs,
      sources, score_weights, app_settings, sessions, users
    restart identity cascade
  `);

  console.log("Criando usuários de teste...");
  const passwordHash = await hashPassword(SEED_PASSWORD);
  const seedUsers = await db
    .insert(users)
    .values([
      { name: "Administrador On'Haus", email: "admin@onhausradar.com.br", passwordHash, role: "administrador" },
      { name: "Gestor Radar", email: "gestor@onhausradar.com.br", passwordHash, role: "gestor" },
      { name: "Analista Radar", email: "analista@onhausradar.com.br", passwordHash, role: "analista" },
      { name: "Captador Radar", email: "captador@onhausradar.com.br", passwordHash, role: "captador" },
      { name: "Visualizador Radar", email: "visualizador@onhausradar.com.br", passwordHash, role: "visualizador" },
    ])
    .returning();
  const captador = seedUsers.find((u) => u.role === "captador")!;
  const analista = seedUsers.find((u) => u.role === "analista")!;

  console.log("Criando pesos do score...");
  await db.insert(scoreWeights).values([
    { key: "no_onhaus_match", label: "Imóvel não encontrado no banco On'Haus", direction: "positive", weight: "25" },
    { key: "fresh_listing", label: "Publicado nas últimas 24 horas", direction: "positive", weight: "20" },
    { key: "priority_neighborhood", label: "Bairro prioritário", direction: "positive", weight: "10" },
    { key: "single_advertiser", label: "Apenas um anunciante encontrado", direction: "positive", weight: "15" },
    { key: "direct_contact_found", label: "Contato público direto encontrado", direction: "positive", weight: "20" },
    { key: "location_identified", label: "Localização identificada", direction: "positive", weight: "5" },
    { key: "strategic_ticket", label: "Imóvel de ticket estratégico", direction: "positive", weight: "5" },
    { key: "many_advertisers", label: "Já anunciado por muitas imobiliárias", direction: "negative", weight: "20" },
    { key: "broker_only_contact", label: "Contato pertence apenas a corretora", direction: "negative", weight: "10" },
    { key: "stale_listing", label: "Anúncio antigo", direction: "negative", weight: "15" },
    { key: "low_confidence_match", label: "Baixa confiança na identificação", direction: "negative", weight: "10" },
  ]);

  console.log("Criando configurações gerais...");
  await db.insert(appSettings).values([
    { key: "priority_neighborhoods", value: NEIGHBORHOODS.slice(0, 5).map((n) => n.name) },
    { key: "strategic_ticket_min", value: 3_000_000 },
  ]);

  console.log("Criando fontes...");
  const [onhausSource, portalSource, agencySource, brokerSource, extraPortalSource] = await db
    .insert(sources)
    .values([
      { name: "On'Haus (site próprio)", domain: "www.onhaus.com.br", sourceType: "onhaus", integrationType: "site_publico", frequency: "daily" },
      { name: "Portal Imóveis Brasil", domain: "www.portalimoveisbrasil.com.br", sourceType: "portal", integrationType: "mock", frequency: "daily" },
      { name: "Vista Alta Imóveis", domain: "www.vistaaltaimoveis.com.br", sourceType: "agency", integrationType: "mock", frequency: "daily" },
      { name: "Classificados Imóveis (corretor autônomo)", domain: "www.classificadosimoveis.com.br", sourceType: "broker", integrationType: "mock", frequency: "weekly" },
      { name: "SP Imóveis Premium", domain: "www.spimoveispremium.com.br", sourceType: "portal", integrationType: "mock", frequency: "daily" },
    ])
    .returning();

  console.log("Criando imóveis On'Haus...");
  const onhausRows = [];
  for (let i = 0; i < 20; i++) {
    const neighborhood = NEIGHBORHOODS[i % NEIGHBORHOODS.length];
    const type = PROPERTY_TYPES[i % PROPERTY_TYPES.length];
    const bedrooms = 2 + (i % 4);
    const suites = Math.max(1, bedrooms - 1);
    const totalArea = 70 + i * 16 + (type === "casa" ? 90 : 0);
    const privateArea = Math.round(totalArea * 0.85);
    const price = 750_000 + i * 175_000 + (type === "cobertura" ? 1_400_000 : 0);
    const code = `OH-${1000 + i}`;
    const status = i === 19 ? "inactive" : "active";

    const [row] = await db
      .insert(onhausProperties)
      .values({
        onhausCode: code,
        title: `${capitalize(type)} ${bedrooms} dorms no ${neighborhood.name}`,
        description: `${capitalize(type)} de alto padrão no ${neighborhood.name}, ${bedrooms} dormitórios sendo ${suites} suíte(s), acabamento premium e infraestrutura de lazer completa.`,
        purpose: "venda",
        propertyType: type,
        price: String(price),
        condominiumFee: type === "casa" ? null : String(Math.round(price * 0.0025)),
        iptu: String(Math.round(price * 0.001)),
        city: neighborhood.city,
        neighborhood: neighborhood.name,
        addressText: `Rua Exemplo ${100 + i}, ${neighborhood.name}`,
        latitude: String(neighborhood.lat + jitter(0.004)),
        longitude: String(neighborhood.lng + jitter(0.004)),
        privateArea: String(privateArea),
        totalArea: String(totalArea),
        bedrooms,
        suites,
        bathrooms: bedrooms + 1,
        parkingSpaces: 1 + (i % 3),
        url: `https://www.onhaus.com.br/imovel/${code}`,
        mainImage: `https://images.example.com/onhaus/${code}.jpg`,
        photoCount: 2,
        status,
        firstSeenAt: daysAgo(20 + i * 4),
        lastSeenAt: daysAgo(status === "inactive" ? 10 : 0),
        lastCheckedAt: daysAgo(status === "inactive" ? 10 : 0),
        propertyHash: `seed-onhaus-${code}`,
      })
      .returning();

    await db.insert(propertyImages).values([
      { onhausPropertyId: row.id, imageUrl: `https://images.example.com/onhaus/${code}-1.jpg`, sortOrder: 0 },
      { onhausPropertyId: row.id, imageUrl: `https://images.example.com/onhaus/${code}-2.jpg`, sortOrder: 1 },
    ]);

    onhausRows.push({ row, neighborhood, type, bedrooms, suites, totalArea, price });
  }

  console.log("Registrando histórico de preço (On'Haus)...");
  for (const i of [2, 7, 13]) {
    const { row } = onhausRows[i];
    const oldPrice = Number(row.price) + 120_000;
    await db.insert(priceHistory).values({
      propertyOrigin: "onhaus",
      propertyId: row.id,
      oldPrice: String(oldPrice),
      newPrice: row.price,
      detectedAt: daysAgo(6),
    });
  }

  const mockSources = [portalSource, agencySource, brokerSource, extraPortalSource];

  console.log("Criando imóveis externos (próximos ao estoque On'Haus, para o motor de matching gerar duplicidades)...");
  const externalIds: string[] = [];

  const DUPLICATE_INDEXES = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18];
  for (const [dupOrder, idx] of DUPLICATE_INDEXES.entries()) {
    const { row, neighborhood, type, bedrooms, suites, totalArea, price } = onhausRows[idx];
    const source = mockSources[dupOrder % mockSources.length];
    const priceVariation = 1 + (Math.random() * 0.06 - 0.03);
    const areaVariation = 1 + (Math.random() * 0.04 - 0.02);

    const [listing] = await db
      .insert(externalListings)
      .values({
        sourceId: source.id,
        externalCode: `EXT-DUP-${dupOrder}`,
        title: `${capitalize(type)} ${bedrooms} dormitórios em ${neighborhood.name}`,
        description: `Excelente ${type} no ${neighborhood.name}, ${bedrooms} quartos, ${suites} suíte(s), ótima localização.`,
        propertyType: type,
        purpose: "venda",
        price: String(Math.round(price * priceVariation)),
        city: neighborhood.city,
        neighborhood: neighborhood.name,
        addressText: `Próximo à Rua Exemplo ${100 + idx}, ${neighborhood.name}`,
        latitude: String(Number(row.latitude) + jitter(0.0015)),
        longitude: String(Number(row.longitude) + jitter(0.0015)),
        privateArea: String(Math.round(totalArea * 0.85 * areaVariation)),
        totalArea: String(Math.round(totalArea * areaVariation)),
        bedrooms,
        suites,
        bathrooms: bedrooms + 1,
        parkingSpaces: 1 + (idx % 3),
        advertiserName: source.name,
        advertiserType: "agency",
        url: `https://${source.domain}/imovel/dup-${dupOrder}`,
        mainImage: `https://images.example.com/external/dup-${dupOrder}.jpg`,
        firstSeenAt: daysAgo(3 + dupOrder),
        lastSeenAt: daysAgo(0),
        publicationDate: daysAgo(3 + dupOrder),
        normalizedHash: `seed-dup-${dupOrder}`,
      })
      .returning();

    await db.insert(propertyImages).values({
      externalListingId: listing.id,
      imageUrl: `https://images.example.com/external/dup-${dupOrder}-1.jpg`,
      sortOrder: 0,
    });

    await db.insert(contacts).values({
      externalListingId: listing.id,
      name: source.name,
      phone: "(11) 3000-0000",
      contactType: "agency",
      source: source.name,
      confidence: "0.80",
    });

    externalIds.push(listing.id);
  }

  console.log("Criando imóveis externos independentes (oportunidades reais)...");
  const OPPORTUNITY_NEIGHBORHOODS = NEIGHBORHOODS;
  const CONTACT_SCENARIOS: Array<{
    contactType: "owner_declared" | "possible_owner" | "broker" | "agency" | "unconfirmed";
    advertiserType: "owner" | "agency" | "broker" | "construction_company" | "unknown";
  }> = [
    { contactType: "owner_declared", advertiserType: "owner" },
    { contactType: "possible_owner", advertiserType: "unknown" },
    { contactType: "broker", advertiserType: "broker" },
    { contactType: "agency", advertiserType: "agency" },
    { contactType: "unconfirmed", advertiserType: "unknown" },
  ];

  for (let i = 0; i < 20; i++) {
    const neighborhood = OPPORTUNITY_NEIGHBORHOODS[(i + 3) % OPPORTUNITY_NEIGHBORHOODS.length];
    const type = PROPERTY_TYPES[(i + 1) % PROPERTY_TYPES.length];
    const bedrooms = 1 + (i % 4);
    const suites = Math.max(1, bedrooms - 1);
    const totalArea = 55 + i * 14;
    const price = 480_000 + i * 210_000;
    const source = mockSources[i % mockSources.length];
    const scenario = CONTACT_SCENARIOS[i % CONTACT_SCENARIOS.length];

    // Um grupo de 4 anúncios idênticos (mesmo normalized_hash) para exercitar
    // a regra "many_advertisers" — mesmo imóvel replicado em vários portais.
    const isDuplicateGroup = i < 4;
    const groupHash = isDuplicateGroup ? "seed-shared-group-a" : `seed-independent-${i}`;

    // Variação de idade: alguns bem recentes (regra fresh_listing), alguns
    // antigos (regra stale_listing), maioria no meio.
    const ageDays = i === 0 ? 0 : i === 1 ? 0 : i % 7 === 0 ? 120 : 5 + i * 3;

    const [listing] = await db
      .insert(externalListings)
      .values({
        sourceId: source.id,
        externalCode: `EXT-${2000 + i}`,
        title: `${capitalize(type)} ${bedrooms} dorms à venda no ${neighborhood.name}`,
        description: `${capitalize(type)} com ${bedrooms} dormitórios no ${neighborhood.name}, ${totalArea}m², oportunidade de mercado.`,
        propertyType: type,
        purpose: "venda",
        price: String(price),
        city: neighborhood.city,
        neighborhood: neighborhood.name,
        addressText: `Avenida Fictícia ${200 + i}, ${neighborhood.name}`,
        latitude: String(neighborhood.lat + jitter(0.01)),
        longitude: String(neighborhood.lng + jitter(0.01)),
        privateArea: String(Math.round(totalArea * 0.85)),
        totalArea: String(totalArea),
        bedrooms,
        suites,
        bathrooms: bedrooms,
        parkingSpaces: i % 3,
        advertiserName: scenario.advertiserType === "owner" ? "Proprietário direto" : source.name,
        advertiserType: scenario.advertiserType,
        url: `https://${source.domain}/imovel/ext-${2000 + i}`,
        mainImage: `https://images.example.com/external/ext-${2000 + i}.jpg`,
        firstSeenAt: daysAgo(ageDays),
        lastSeenAt: daysAgo(0),
        publicationDate: daysAgo(ageDays),
        normalizedHash: groupHash,
      })
      .returning();

    await db.insert(propertyImages).values({
      externalListingId: listing.id,
      imageUrl: `https://images.example.com/external/ext-${2000 + i}-1.jpg`,
      sortOrder: 0,
    });

    if (scenario.contactType !== "unconfirmed" || i % 3 === 0) {
      await db.insert(contacts).values({
        externalListingId: listing.id,
        name: scenario.advertiserType === "owner" ? "Contato do proprietário" : source.name,
        phone: scenario.contactType === "unconfirmed" ? null : "(11) 98000-0000",
        email: scenario.contactType === "agency" ? "contato@example.com" : undefined,
        contactType: scenario.contactType,
        source: source.name,
        confidence: String((0.5 + (i % 5) / 10).toFixed(2)),
      });
    }

    if (i === 5) {
      await db.insert(priceHistory).values({
        propertyOrigin: "external",
        propertyId: listing.id,
        oldPrice: String(price + 90_000),
        newPrice: String(price),
        detectedAt: daysAgo(2),
      });
    }

    externalIds.push(listing.id);
  }

  console.log(`Rodando motor de matching + score para ${externalIds.length} imóveis externos...`);
  for (const listingId of externalIds) {
    await runMatchingForListing(listingId);
    await runScoringForListing(listingId);
  }

  console.log("Registrando execução de radar de exemplo...");
  await db.insert(radarRuns).values({
    sourceId: onhausSource.id,
    runType: "full_pipeline",
    status: "success",
    startedAt: daysAgo(0),
    finishedAt: new Date(),
    listingsFound: onhausRows.length,
    listingsCreated: onhausRows.length,
    listingsUpdated: 0,
  });

  console.log("Registrando eventos de histórico de exemplo...");
  await db.insert(activityLogs).values([
    { userId: captador.id, entityType: "opportunity", entityId: externalIds[0], action: "status_change", metadata: { status: "em_analise" } },
    { userId: analista.id, entityType: "property_match", entityId: externalIds[0], action: "comparison_decision", metadata: { decision: "revisao_humana" } },
  ]);

  console.log("\nSeed concluído.");
  console.log(`Usuários de teste (senha: ${SEED_PASSWORD}):`);
  for (const u of seedUsers) console.log(`  - ${u.email} (${u.role})`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
