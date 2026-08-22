-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "audit";

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "content";

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "experience";

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "identity";

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "investor_relations";

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "lead_capture";

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "media";

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "project";

-- CreateEnum
CREATE TYPE "identity"."UserRole" AS ENUM ('VISITOR', 'SUPER_ADMIN', 'CONTENT_ADMIN', 'LEAD_MANAGER', 'INVESTOR_RELATIONS_ADMIN', 'VIEWER');

-- CreateEnum
CREATE TYPE "project"."ProjectStatus" AS ENUM ('UPCOMING', 'ONGOING', 'COMPLETED');

-- CreateEnum
CREATE TYPE "lead_capture"."LeadStatus" AS ENUM ('NEW', 'CONTACTED', 'CLOSED');

-- CreateEnum
CREATE TYPE "media"."MediaAssetStatus" AS ENUM ('PENDING', 'PROCESSING', 'READY', 'FAILED');

-- CreateTable
CREATE TABLE "identity"."users" (
    "id" TEXT NOT NULL,
    "full_name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone_number" TEXT,
    "country_code" TEXT,
    "country_of_residence" TEXT,
    "role" "identity"."UserRole" NOT NULL DEFAULT 'VISITOR',
    "is_nri" BOOLEAN NOT NULL DEFAULT false,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "password_hash" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "project"."property_types" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "property_types_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "project"."projects" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "description" TEXT,
    "status" "project"."ProjectStatus" NOT NULL DEFAULT 'UPCOMING',
    "rera_registration_number" TEXT,
    "total_units" INTEGER,
    "units_completed" INTEGER,
    "expected_completion" TIMESTAMP(3),
    "delivery_date" TIMESTAMP(3),
    "hero_image_url" TEXT,
    "is_featured" BOOLEAN NOT NULL DEFAULT false,
    "is_nri_popular" BOOLEAN NOT NULL DEFAULT false,
    "is_published" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "projects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "project"."project_property_types" (
    "id" TEXT NOT NULL,
    "project_id" TEXT NOT NULL,
    "property_type_id" TEXT NOT NULL,
    "price_range" TEXT,
    "area_range" TEXT,
    "bhk_config" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "project_property_types_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "content"."team_members" (
    "id" TEXT NOT NULL,
    "full_name" TEXT NOT NULL,
    "designation" TEXT NOT NULL,
    "role_type" TEXT,
    "bio" TEXT,
    "photo_url" TEXT,
    "is_founder" BOOLEAN NOT NULL DEFAULT false,
    "is_board_member" BOOLEAN NOT NULL DEFAULT false,
    "display_order" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "team_members_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "content"."company_stats" (
    "id" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "icon" TEXT,
    "display_order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "company_stats_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "content"."testimonials" (
    "id" TEXT NOT NULL,
    "project_id" TEXT,
    "client_name" TEXT NOT NULL,
    "client_location" TEXT,
    "quote" TEXT NOT NULL,
    "rating" INTEGER,
    "is_nri_testimonial" BOOLEAN NOT NULL DEFAULT false,
    "is_featured" BOOLEAN NOT NULL DEFAULT false,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "testimonials_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "content"."press_releases" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "image_url" TEXT,
    "category" TEXT,
    "published_date" TIMESTAMP(3),
    "is_featured" BOOLEAN NOT NULL DEFAULT false,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "press_releases_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "content"."latest_updates" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "image_url" TEXT,
    "category" TEXT,
    "published_date" TIMESTAMP(3),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "latest_updates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "investor_relations"."financial_reports" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "report_type" TEXT NOT NULL,
    "file_url" TEXT,
    "fiscal_year" TEXT,
    "quarter" TEXT,
    "published_date" TIMESTAMP(3),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "financial_reports_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "investor_relations"."share_info" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "bse_code" TEXT,
    "nse_code" TEXT,
    "isin" TEXT,
    "registrar_name" TEXT,
    "registrar_contact" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "share_info_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "experience"."virtual_experiences" (
    "id" TEXT NOT NULL,
    "project_id" TEXT,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "experience_type" TEXT,
    "media_url" TEXT,
    "thumbnail_url" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "virtual_experiences_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lead_capture"."consultation_requests" (
    "id" TEXT NOT NULL,
    "user_id" TEXT,
    "project_id" TEXT,
    "full_name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone_number" TEXT NOT NULL,
    "property_interest" TEXT,
    "budget_range" TEXT,
    "purpose" TEXT,
    "preferred_mode" TEXT,
    "preferred_date" TIMESTAMP(3),
    "preferred_time" TEXT,
    "additional_requirements" TEXT,
    "status" "lead_capture"."LeadStatus" NOT NULL DEFAULT 'NEW',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "consultation_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lead_capture"."nri_enquiries" (
    "id" TEXT NOT NULL,
    "user_id" TEXT,
    "full_name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone_country_code" TEXT,
    "phone_number" TEXT NOT NULL,
    "country_of_residence" TEXT,
    "property_interest" TEXT,
    "preferred_contact_time" TEXT,
    "investment_stage" TEXT,
    "status" "lead_capture"."LeadStatus" NOT NULL DEFAULT 'NEW',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "nri_enquiries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lead_capture"."scheduled_calls" (
    "id" TEXT NOT NULL,
    "user_id" TEXT,
    "full_name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone_number" TEXT NOT NULL,
    "preferred_date" TIMESTAMP(3),
    "preferred_time" TEXT,
    "purpose_of_call" TEXT,
    "brief_message" TEXT,
    "status" "lead_capture"."LeadStatus" NOT NULL DEFAULT 'NEW',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "scheduled_calls_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "media"."media_assets" (
    "id" TEXT NOT NULL,
    "entity_type" TEXT NOT NULL,
    "entity_id" TEXT,
    "original_key" TEXT NOT NULL,
    "variants" JSONB,
    "status" "media"."MediaAssetStatus" NOT NULL DEFAULT 'PENDING',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "media_assets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit"."audit_logs" (
    "id" TEXT NOT NULL,
    "actor_user_id" TEXT,
    "action" TEXT NOT NULL,
    "entity_type" TEXT NOT NULL,
    "entity_id" TEXT,
    "before_data" JSONB,
    "after_data" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "identity"."users"("email");

-- CreateIndex
CREATE INDEX "users_role_idx" ON "identity"."users"("role");

-- CreateIndex
CREATE UNIQUE INDEX "property_types_name_key" ON "project"."property_types"("name");

-- CreateIndex
CREATE UNIQUE INDEX "property_types_slug_key" ON "project"."property_types"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "projects_slug_key" ON "project"."projects"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "projects_rera_registration_number_key" ON "project"."projects"("rera_registration_number");

-- CreateIndex
CREATE INDEX "projects_status_idx" ON "project"."projects"("status");

-- CreateIndex
CREATE INDEX "projects_is_featured_idx" ON "project"."projects"("is_featured");

-- CreateIndex
CREATE INDEX "projects_is_nri_popular_idx" ON "project"."projects"("is_nri_popular");

-- CreateIndex
CREATE INDEX "projects_city_idx" ON "project"."projects"("city");

-- CreateIndex
CREATE INDEX "projects_is_published_idx" ON "project"."projects"("is_published");

-- CreateIndex
CREATE INDEX "project_property_types_property_type_id_idx" ON "project"."project_property_types"("property_type_id");

-- CreateIndex
CREATE UNIQUE INDEX "project_property_types_project_id_property_type_id_key" ON "project"."project_property_types"("project_id", "property_type_id");

-- CreateIndex
CREATE INDEX "team_members_is_founder_idx" ON "content"."team_members"("is_founder");

-- CreateIndex
CREATE INDEX "team_members_is_board_member_idx" ON "content"."team_members"("is_board_member");

-- CreateIndex
CREATE INDEX "team_members_is_active_idx" ON "content"."team_members"("is_active");

-- CreateIndex
CREATE INDEX "company_stats_display_order_idx" ON "content"."company_stats"("display_order");

-- CreateIndex
CREATE INDEX "testimonials_project_id_idx" ON "content"."testimonials"("project_id");

-- CreateIndex
CREATE INDEX "testimonials_is_nri_testimonial_idx" ON "content"."testimonials"("is_nri_testimonial");

-- CreateIndex
CREATE INDEX "testimonials_is_featured_idx" ON "content"."testimonials"("is_featured");

-- CreateIndex
CREATE INDEX "testimonials_is_active_idx" ON "content"."testimonials"("is_active");

-- CreateIndex
CREATE UNIQUE INDEX "press_releases_slug_key" ON "content"."press_releases"("slug");

-- CreateIndex
CREATE INDEX "press_releases_is_active_idx" ON "content"."press_releases"("is_active");

-- CreateIndex
CREATE INDEX "press_releases_is_featured_idx" ON "content"."press_releases"("is_featured");

-- CreateIndex
CREATE INDEX "press_releases_published_date_idx" ON "content"."press_releases"("published_date");

-- CreateIndex
CREATE UNIQUE INDEX "latest_updates_slug_key" ON "content"."latest_updates"("slug");

-- CreateIndex
CREATE INDEX "latest_updates_is_active_idx" ON "content"."latest_updates"("is_active");

-- CreateIndex
CREATE INDEX "latest_updates_published_date_idx" ON "content"."latest_updates"("published_date");

-- CreateIndex
CREATE INDEX "financial_reports_report_type_idx" ON "investor_relations"."financial_reports"("report_type");

-- CreateIndex
CREATE INDEX "financial_reports_fiscal_year_idx" ON "investor_relations"."financial_reports"("fiscal_year");

-- CreateIndex
CREATE INDEX "financial_reports_quarter_idx" ON "investor_relations"."financial_reports"("quarter");

-- CreateIndex
CREATE INDEX "financial_reports_is_active_idx" ON "investor_relations"."financial_reports"("is_active");

-- CreateIndex
CREATE UNIQUE INDEX "share_info_bse_code_key" ON "investor_relations"."share_info"("bse_code");

-- CreateIndex
CREATE UNIQUE INDEX "share_info_nse_code_key" ON "investor_relations"."share_info"("nse_code");

-- CreateIndex
CREATE UNIQUE INDEX "share_info_isin_key" ON "investor_relations"."share_info"("isin");

-- CreateIndex
CREATE INDEX "virtual_experiences_project_id_idx" ON "experience"."virtual_experiences"("project_id");

-- CreateIndex
CREATE INDEX "virtual_experiences_experience_type_idx" ON "experience"."virtual_experiences"("experience_type");

-- CreateIndex
CREATE INDEX "virtual_experiences_is_active_idx" ON "experience"."virtual_experiences"("is_active");

-- CreateIndex
CREATE INDEX "consultation_requests_user_id_idx" ON "lead_capture"."consultation_requests"("user_id");

-- CreateIndex
CREATE INDEX "consultation_requests_project_id_idx" ON "lead_capture"."consultation_requests"("project_id");

-- CreateIndex
CREATE INDEX "consultation_requests_status_idx" ON "lead_capture"."consultation_requests"("status");

-- CreateIndex
CREATE INDEX "nri_enquiries_user_id_idx" ON "lead_capture"."nri_enquiries"("user_id");

-- CreateIndex
CREATE INDEX "nri_enquiries_status_idx" ON "lead_capture"."nri_enquiries"("status");

-- CreateIndex
CREATE INDEX "scheduled_calls_user_id_idx" ON "lead_capture"."scheduled_calls"("user_id");

-- CreateIndex
CREATE INDEX "scheduled_calls_status_idx" ON "lead_capture"."scheduled_calls"("status");

-- CreateIndex
CREATE INDEX "media_assets_entity_type_entity_id_idx" ON "media"."media_assets"("entity_type", "entity_id");

-- CreateIndex
CREATE INDEX "media_assets_status_idx" ON "media"."media_assets"("status");

-- CreateIndex
CREATE INDEX "audit_logs_actor_user_id_idx" ON "audit"."audit_logs"("actor_user_id");

-- CreateIndex
CREATE INDEX "audit_logs_entity_type_entity_id_idx" ON "audit"."audit_logs"("entity_type", "entity_id");

-- CreateIndex
CREATE INDEX "audit_logs_created_at_idx" ON "audit"."audit_logs"("created_at");

-- AddForeignKey
ALTER TABLE "project"."project_property_types" ADD CONSTRAINT "project_property_types_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "project"."projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project"."project_property_types" ADD CONSTRAINT "project_property_types_property_type_id_fkey" FOREIGN KEY ("property_type_id") REFERENCES "project"."property_types"("id") ON DELETE CASCADE ON UPDATE CASCADE;
