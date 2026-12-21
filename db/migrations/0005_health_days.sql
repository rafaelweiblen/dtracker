CREATE TABLE `health_days` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`date` text NOT NULL,
	`source` text NOT NULL,
	`steps` integer,
	`active_kcal` real,
	`hr_min_bpm` integer,
	`hr_max_bpm` integer,
	`sleep_minutes` integer,
	`sleep_light_minutes` integer,
	`sleep_deep_minutes` integer,
	`sleep_awake_minutes` integer,
	`sleep_nap_minutes` integer,
	`sessions_json` text DEFAULT '[]' NOT NULL,
	`record_ids_json` text DEFAULT '[]' NOT NULL,
	`synced_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_health_days_user_date_source` ON `health_days` (`user_id`,`date`,`source`);
