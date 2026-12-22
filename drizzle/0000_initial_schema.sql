CREATE TABLE "legal_provisions" (
	"id" serial PRIMARY KEY NOT NULL,
	"code_id" text NOT NULL,
	"domain" text NOT NULL,
	"source_database" text NOT NULL,
	"act_title" text NOT NULL,
	"section_ref" text NOT NULL,
	"jurisdiction" text NOT NULL,
	"authority_name" text NOT NULL,
	"authority_address_guidance" text NOT NULL,
	"authority_contact" text NOT NULL,
	"authority_hours" text NOT NULL,
	"summary" text NOT NULL,
	"procedure_steps" jsonb NOT NULL,
	"required_documents" jsonb NOT NULL,
	"official_url" text NOT NULL,
	"verified_date" text NOT NULL,
	"keywords" jsonb NOT NULL,
	"embedding" jsonb,
	CONSTRAINT "legal_provisions_code_id_unique" UNIQUE("code_id")
);
--> statement-breakpoint
CREATE TABLE "legal_roadmaps" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"title" text NOT NULL,
	"query_text" text NOT NULL,
	"language" text NOT NULL,
	"province" text NOT NULL,
	"district" text NOT NULL,
	"domain" text NOT NULL,
	"clarifications" jsonb,
	"roadmap_json" jsonb NOT NULL,
	"checked_documents" jsonb NOT NULL,
	"completed_steps" jsonb NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"uid" text NOT NULL,
	"email" text NOT NULL,
	"display_name" text,
	"created_at" timestamp DEFAULT now(),
	CONSTRAINT "users_uid_unique" UNIQUE("uid")
);
--> statement-breakpoint
ALTER TABLE "legal_roadmaps" ADD CONSTRAINT "legal_roadmaps_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;