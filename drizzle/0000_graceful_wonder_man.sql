CREATE TABLE "api_keys" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"prefix" text NOT NULL,
	"key_hash" text NOT NULL,
	"created_by_user_id" integer,
	"last_used_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "api_keys_key_hash_unique" UNIQUE("key_hash")
);
--> statement-breakpoint
CREATE TABLE "customers" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"company" text NOT NULL,
	"email" text NOT NULL,
	"phone" text NOT NULL,
	"city" text NOT NULL,
	"total_shipments" integer DEFAULT 0 NOT NULL,
	"status" text DEFAULT 'ACTIVE' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "driver_stats" (
	"id" serial PRIMARY KEY NOT NULL,
	"timeframe" text NOT NULL,
	"on_the_way_pct" double precision NOT NULL,
	"unloading_pct" double precision NOT NULL,
	"loading_pct" double precision NOT NULL,
	"on_the_way_duration" text NOT NULL,
	"unloading_duration" text NOT NULL,
	"loading_duration" text NOT NULL,
	CONSTRAINT "driver_stats_timeframe_unique" UNIQUE("timeframe")
);
--> statement-breakpoint
CREATE TABLE "drivers" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"carrier" text NOT NULL,
	"phone" text NOT NULL,
	"avatar_url" text NOT NULL,
	"vehicle_plate" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "inbox_messages" (
	"id" serial PRIMARY KEY NOT NULL,
	"sender_name" text NOT NULL,
	"sender_role" text NOT NULL,
	"shipment_ref" text NOT NULL,
	"subject" text NOT NULL,
	"preview" text NOT NULL,
	"time_label" text NOT NULL,
	"unread" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "shipment_events" (
	"id" serial PRIMARY KEY NOT NULL,
	"shipment_record_id" integer NOT NULL,
	"date_label" text NOT NULL,
	"status_title" text NOT NULL,
	"time_label" text NOT NULL,
	"is_completed" boolean DEFAULT true NOT NULL,
	"is_estimated" boolean DEFAULT false NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "shipments" (
	"id" serial PRIMARY KEY NOT NULL,
	"order_code" text NOT NULL,
	"tracking_ref" text NOT NULL,
	"shipment_id" text NOT NULL,
	"status" text DEFAULT 'IN TRANSIT' NOT NULL,
	"origin_code" text NOT NULL,
	"origin_city" text NOT NULL,
	"origin_time" text NOT NULL,
	"origin_lat" double precision NOT NULL,
	"origin_lng" double precision NOT NULL,
	"dest_code" text NOT NULL,
	"dest_city" text NOT NULL,
	"dest_time" text NOT NULL,
	"dest_lat" double precision NOT NULL,
	"dest_lng" double precision NOT NULL,
	"current_lat" double precision NOT NULL,
	"current_lng" double precision NOT NULL,
	"progress_pct" integer DEFAULT 50 NOT NULL,
	"dropoff_eta" text NOT NULL,
	"dropoff_location" text NOT NULL,
	"dropoff_tag" text NOT NULL,
	"driver_id" integer,
	"customer_id" integer,
	"user_id" integer,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"password_hash" text NOT NULL,
	"role" text DEFAULT 'dispatcher' NOT NULL,
	"title" text DEFAULT 'Fleet Dispatcher' NOT NULL,
	"organization" text DEFAULT 'JalurKargo.id' NOT NULL,
	"subscription_plan" text DEFAULT 'Pro Subscription' NOT NULL,
	"avatar_url" text DEFAULT '/src/assets/images/avatar_manager_1795325384322.jpg' NOT NULL,
	"trial_days_left" integer DEFAULT 7 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "api_keys" ADD CONSTRAINT "api_keys_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shipment_events" ADD CONSTRAINT "shipment_events_shipment_record_id_shipments_id_fk" FOREIGN KEY ("shipment_record_id") REFERENCES "public"."shipments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shipments" ADD CONSTRAINT "shipments_driver_id_drivers_id_fk" FOREIGN KEY ("driver_id") REFERENCES "public"."drivers"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shipments" ADD CONSTRAINT "shipments_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shipments" ADD CONSTRAINT "shipments_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;