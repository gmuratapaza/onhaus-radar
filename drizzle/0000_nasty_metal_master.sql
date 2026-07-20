CREATE TABLE "sessions" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"password_hash" text NOT NULL,
	"role" text DEFAULT 'visualizador' NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email"),
	CONSTRAINT "users_role_check" CHECK (role in ('administrador', 'gestor', 'analista', 'captador', 'visualizador'))
);
--> statement-breakpoint
CREATE TABLE "sources" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"domain" text NOT NULL,
	"source_type" text NOT NULL,
	"integration_type" text NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"frequency" text DEFAULT 'daily' NOT NULL,
	"last_run_at" timestamp with time zone,
	"last_success_at" timestamp with time zone,
	"last_error" text,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "sources_source_type_check" CHECK (source_type in ('onhaus', 'portal', 'agency', 'broker', 'other')),
	CONSTRAINT "sources_integration_type_check" CHECK (integration_type in ('site_publico', 'api', 'xml', 'csv', 'manual', 'parceiro', 'webhook', 'mock')),
	CONSTRAINT "sources_frequency_check" CHECK (frequency in ('hourly', 'daily', 'weekly', 'manual'))
);
--> statement-breakpoint
CREATE TABLE "onhaus_properties" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"onhaus_code" text NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"purpose" text NOT NULL,
	"property_type" text NOT NULL,
	"price" numeric(14, 2),
	"condominium_fee" numeric(12, 2),
	"iptu" numeric(12, 2),
	"city" text NOT NULL,
	"neighborhood" text,
	"address_text" text,
	"latitude" numeric(10, 7),
	"longitude" numeric(10, 7),
	"private_area" numeric(10, 2),
	"total_area" numeric(10, 2),
	"bedrooms" smallint,
	"suites" smallint,
	"bathrooms" smallint,
	"parking_spaces" smallint,
	"url" text NOT NULL,
	"main_image" text,
	"status" text DEFAULT 'active' NOT NULL,
	"first_seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_checked_at" timestamp with time zone DEFAULT now() NOT NULL,
	"property_hash" text NOT NULL,
	"photo_count" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "onhaus_properties_onhaus_code_unique" UNIQUE("onhaus_code"),
	CONSTRAINT "onhaus_properties_status_check" CHECK (status in ('active', 'inactive', 'sold', 'removed')),
	CONSTRAINT "onhaus_properties_purpose_check" CHECK (purpose in ('venda', 'aluguel', 'temporada'))
);
--> statement-breakpoint
CREATE TABLE "external_listings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"source_id" uuid NOT NULL,
	"external_code" text,
	"title" text NOT NULL,
	"description" text,
	"property_type" text NOT NULL,
	"purpose" text NOT NULL,
	"price" numeric(14, 2),
	"city" text NOT NULL,
	"neighborhood" text,
	"address_text" text,
	"latitude" numeric(10, 7),
	"longitude" numeric(10, 7),
	"private_area" numeric(10, 2),
	"total_area" numeric(10, 2),
	"bedrooms" smallint,
	"suites" smallint,
	"bathrooms" smallint,
	"parking_spaces" smallint,
	"advertiser_name" text,
	"advertiser_type" text DEFAULT 'unknown' NOT NULL,
	"url" text NOT NULL,
	"main_image" text,
	"first_seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	"publication_date" timestamp with time zone,
	"status" text DEFAULT 'active' NOT NULL,
	"comparison_status" text DEFAULT 'dados_insuficientes' NOT NULL,
	"normalized_hash" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "external_listings_source_code_unique" UNIQUE("source_id","external_code"),
	CONSTRAINT "external_listings_status_check" CHECK (status in ('active', 'inactive', 'removed')),
	CONSTRAINT "external_listings_purpose_check" CHECK (purpose in ('venda', 'aluguel', 'temporada')),
	CONSTRAINT "external_listings_advertiser_type_check" CHECK (advertiser_type in ('owner', 'agency', 'broker', 'construction_company', 'unknown')),
	CONSTRAINT "external_listings_comparison_status_check" CHECK (comparison_status in ('novo', 'ja_na_onhaus', 'provavel_duplicado', 'reaparecimento', 'alteracao_relevante', 'dados_insuficientes', 'revisao_necessaria'))
);
--> statement-breakpoint
CREATE TABLE "property_images" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"onhaus_property_id" uuid,
	"external_listing_id" uuid,
	"image_url" text NOT NULL,
	"image_hash" text,
	"sort_order" smallint DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "property_images_exactly_one_owner_check" CHECK (num_nonnulls("property_images"."onhaus_property_id", "property_images"."external_listing_id") = 1)
);
--> statement-breakpoint
CREATE TABLE "property_matches" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"external_listing_id" uuid NOT NULL,
	"onhaus_property_id" uuid NOT NULL,
	"image_similarity" numeric(5, 4),
	"text_similarity" numeric(5, 4),
	"attribute_similarity" numeric(5, 4),
	"geographic_similarity" numeric(5, 4),
	"overall_similarity" numeric(5, 4) NOT NULL,
	"decision" text DEFAULT 'revisao_humana' NOT NULL,
	"reviewed_by" uuid,
	"reviewed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "property_matches_pair_unique" UNIQUE("external_listing_id","onhaus_property_id"),
	CONSTRAINT "property_matches_decision_check" CHECK (decision in ('mesmo_imovel', 'provavelmente_mesmo', 'possivel_correspondencia', 'diferentes', 'revisao_humana'))
);
--> statement-breakpoint
CREATE TABLE "opportunities" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"external_listing_id" uuid NOT NULL,
	"score" smallint NOT NULL,
	"score_details" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"priority" text NOT NULL,
	"status" text DEFAULT 'nova' NOT NULL,
	"assigned_user_id" uuid,
	"next_action_at" timestamp with time zone,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "opportunities_external_listing_id_unique" UNIQUE("external_listing_id"),
	CONSTRAINT "opportunities_priority_check" CHECK (priority in ('imediata', 'hoje', 'acompanhar', 'baixa')),
	CONSTRAINT "opportunities_status_check" CHECK (status in ('nova', 'em_analise', 'contato_localizado', 'encaminhada_captador', 'contato_realizado', 'aguardando_retorno', 'sem_interesse', 'angariado', 'descartado', 'nao_contatar'))
);
--> statement-breakpoint
CREATE TABLE "contacts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"external_listing_id" uuid NOT NULL,
	"name" text,
	"phone" text,
	"email" text,
	"whatsapp" text,
	"contact_type" text DEFAULT 'unconfirmed' NOT NULL,
	"source" text NOT NULL,
	"source_url" text,
	"confidence" numeric(4, 3),
	"do_not_contact" boolean DEFAULT false NOT NULL,
	"last_validated_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "contacts_contact_type_check" CHECK (contact_type in ('owner_declared', 'advertiser', 'broker', 'agency', 'construction_company', 'possible_owner', 'unconfirmed'))
);
--> statement-breakpoint
CREATE TABLE "activity_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid,
	"entity_type" text NOT NULL,
	"entity_id" uuid NOT NULL,
	"action" text NOT NULL,
	"metadata" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "price_history" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"property_origin" text NOT NULL,
	"property_id" uuid NOT NULL,
	"old_price" numeric(14, 2),
	"new_price" numeric(14, 2),
	"detected_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "price_history_origin_check" CHECK (property_origin in ('onhaus', 'external'))
);
--> statement-breakpoint
CREATE TABLE "radar_runs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"source_id" uuid,
	"run_type" text NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"finished_at" timestamp with time zone,
	"status" text DEFAULT 'running' NOT NULL,
	"listings_found" integer DEFAULT 0 NOT NULL,
	"listings_created" integer DEFAULT 0 NOT NULL,
	"listings_updated" integer DEFAULT 0 NOT NULL,
	"errors" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"log_data" jsonb,
	CONSTRAINT "radar_runs_run_type_check" CHECK (run_type in ('scrape_onhaus', 'scrape_external', 'matching', 'scoring', 'full_pipeline')),
	CONSTRAINT "radar_runs_status_check" CHECK (status in ('running', 'success', 'partial', 'failed'))
);
--> statement-breakpoint
CREATE TABLE "app_settings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"key" text NOT NULL,
	"value" jsonb NOT NULL,
	"updated_by" uuid,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "app_settings_key_unique" UNIQUE("key")
);
--> statement-breakpoint
CREATE TABLE "score_weights" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"key" text NOT NULL,
	"label" text NOT NULL,
	"direction" text NOT NULL,
	"weight" numeric(6, 2) NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"updated_by" uuid,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "score_weights_key_unique" UNIQUE("key"),
	CONSTRAINT "score_weights_direction_check" CHECK (direction in ('positive', 'negative'))
);
--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "external_listings" ADD CONSTRAINT "external_listings_source_id_sources_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."sources"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "property_images" ADD CONSTRAINT "property_images_onhaus_property_id_onhaus_properties_id_fk" FOREIGN KEY ("onhaus_property_id") REFERENCES "public"."onhaus_properties"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "property_images" ADD CONSTRAINT "property_images_external_listing_id_external_listings_id_fk" FOREIGN KEY ("external_listing_id") REFERENCES "public"."external_listings"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "property_matches" ADD CONSTRAINT "property_matches_external_listing_id_external_listings_id_fk" FOREIGN KEY ("external_listing_id") REFERENCES "public"."external_listings"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "property_matches" ADD CONSTRAINT "property_matches_onhaus_property_id_onhaus_properties_id_fk" FOREIGN KEY ("onhaus_property_id") REFERENCES "public"."onhaus_properties"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "property_matches" ADD CONSTRAINT "property_matches_reviewed_by_users_id_fk" FOREIGN KEY ("reviewed_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "opportunities" ADD CONSTRAINT "opportunities_external_listing_id_external_listings_id_fk" FOREIGN KEY ("external_listing_id") REFERENCES "public"."external_listings"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "opportunities" ADD CONSTRAINT "opportunities_assigned_user_id_users_id_fk" FOREIGN KEY ("assigned_user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contacts" ADD CONSTRAINT "contacts_external_listing_id_external_listings_id_fk" FOREIGN KEY ("external_listing_id") REFERENCES "public"."external_listings"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activity_logs" ADD CONSTRAINT "activity_logs_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "radar_runs" ADD CONSTRAINT "radar_runs_source_id_sources_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."sources"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app_settings" ADD CONSTRAINT "app_settings_updated_by_users_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "score_weights" ADD CONSTRAINT "score_weights_updated_by_users_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "onhaus_properties_status_idx" ON "onhaus_properties" USING btree ("status");--> statement-breakpoint
CREATE INDEX "onhaus_properties_neighborhood_idx" ON "onhaus_properties" USING btree ("neighborhood");--> statement-breakpoint
CREATE INDEX "onhaus_properties_city_idx" ON "onhaus_properties" USING btree ("city");--> statement-breakpoint
CREATE INDEX "onhaus_properties_last_seen_idx" ON "onhaus_properties" USING btree ("last_seen_at");--> statement-breakpoint
CREATE INDEX "onhaus_properties_geo_idx" ON "onhaus_properties" USING btree ("latitude","longitude");--> statement-breakpoint
CREATE INDEX "external_listings_source_idx" ON "external_listings" USING btree ("source_id");--> statement-breakpoint
CREATE INDEX "external_listings_status_idx" ON "external_listings" USING btree ("status");--> statement-breakpoint
CREATE INDEX "external_listings_comparison_status_idx" ON "external_listings" USING btree ("comparison_status");--> statement-breakpoint
CREATE INDEX "external_listings_neighborhood_idx" ON "external_listings" USING btree ("neighborhood");--> statement-breakpoint
CREATE INDEX "external_listings_city_idx" ON "external_listings" USING btree ("city");--> statement-breakpoint
CREATE INDEX "external_listings_geo_idx" ON "external_listings" USING btree ("latitude","longitude");--> statement-breakpoint
CREATE INDEX "property_images_onhaus_property_idx" ON "property_images" USING btree ("onhaus_property_id");--> statement-breakpoint
CREATE INDEX "property_images_external_listing_idx" ON "property_images" USING btree ("external_listing_id");--> statement-breakpoint
CREATE INDEX "property_matches_external_listing_idx" ON "property_matches" USING btree ("external_listing_id");--> statement-breakpoint
CREATE INDEX "property_matches_onhaus_property_idx" ON "property_matches" USING btree ("onhaus_property_id");--> statement-breakpoint
CREATE INDEX "property_matches_decision_idx" ON "property_matches" USING btree ("decision");--> statement-breakpoint
CREATE INDEX "property_matches_overall_similarity_idx" ON "property_matches" USING btree ("overall_similarity");--> statement-breakpoint
CREATE INDEX "opportunities_priority_idx" ON "opportunities" USING btree ("priority");--> statement-breakpoint
CREATE INDEX "opportunities_status_idx" ON "opportunities" USING btree ("status");--> statement-breakpoint
CREATE INDEX "opportunities_score_idx" ON "opportunities" USING btree ("score");--> statement-breakpoint
CREATE INDEX "opportunities_assigned_user_idx" ON "opportunities" USING btree ("assigned_user_id");--> statement-breakpoint
CREATE INDEX "contacts_external_listing_idx" ON "contacts" USING btree ("external_listing_id");--> statement-breakpoint
CREATE INDEX "contacts_do_not_contact_idx" ON "contacts" USING btree ("do_not_contact");--> statement-breakpoint
CREATE INDEX "activity_logs_entity_idx" ON "activity_logs" USING btree ("entity_type","entity_id");--> statement-breakpoint
CREATE INDEX "activity_logs_user_idx" ON "activity_logs" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "activity_logs_created_at_idx" ON "activity_logs" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "price_history_origin_property_idx" ON "price_history" USING btree ("property_origin","property_id");--> statement-breakpoint
CREATE INDEX "price_history_detected_at_idx" ON "price_history" USING btree ("detected_at");--> statement-breakpoint
CREATE INDEX "radar_runs_source_idx" ON "radar_runs" USING btree ("source_id");--> statement-breakpoint
CREATE INDEX "radar_runs_status_idx" ON "radar_runs" USING btree ("status");--> statement-breakpoint
CREATE INDEX "radar_runs_started_at_idx" ON "radar_runs" USING btree ("started_at");--> statement-breakpoint
CREATE INDEX "radar_runs_run_type_idx" ON "radar_runs" USING btree ("run_type");