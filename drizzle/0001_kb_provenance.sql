ALTER TABLE "legal_provisions" ADD COLUMN "source_authority" text;--> statement-breakpoint
ALTER TABLE "legal_provisions" ADD COLUMN "publication_date" text;--> statement-breakpoint
ALTER TABLE "legal_provisions" ADD COLUMN "amendment_status" text DEFAULT 'unverified' NOT NULL;--> statement-breakpoint
ALTER TABLE "legal_provisions" ADD COLUMN "last_reviewed_at" text;--> statement-breakpoint
ALTER TABLE "legal_provisions" ADD COLUMN "review_status" text DEFAULT 'pending_review' NOT NULL;--> statement-breakpoint
ALTER TABLE "legal_provisions" ADD COLUMN "content_version" integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE "legal_provisions" ADD COLUMN "content_hash" text;