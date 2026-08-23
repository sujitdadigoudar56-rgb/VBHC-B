-- CreateTable
CREATE TABLE "lead_capture"."chat_messages" (
    "id" TEXT NOT NULL,
    "user_id" TEXT,
    "full_name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone_number" TEXT,
    "message" TEXT NOT NULL,
    "page_url" TEXT,
    "status" "lead_capture"."LeadStatus" NOT NULL DEFAULT 'NEW',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "chat_messages_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "chat_messages_user_id_idx" ON "lead_capture"."chat_messages"("user_id");

-- CreateIndex
CREATE INDEX "chat_messages_status_idx" ON "lead_capture"."chat_messages"("status");
