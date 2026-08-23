-- CreateTable
CREATE TABLE "content"."site_content_blocks" (
    "id" TEXT NOT NULL,
    "section_key" TEXT NOT NULL,
    "display_order" INTEGER NOT NULL DEFAULT 0,
    "title" TEXT,
    "description" TEXT,
    "icon_url" TEXT,
    "image_url" TEXT,
    "link_label" TEXT,
    "link_url" TEXT,
    "is_published" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "site_content_blocks_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "site_content_blocks_section_key_display_order_idx" ON "content"."site_content_blocks"("section_key", "display_order");

-- CreateIndex
CREATE INDEX "site_content_blocks_is_published_idx" ON "content"."site_content_blocks"("is_published");
