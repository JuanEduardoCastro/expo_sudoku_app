CREATE TABLE `daily_challenges` (
	`date` text PRIMARY KEY NOT NULL,
	`level` integer NOT NULL,
	`status` text DEFAULT 'in_progress' NOT NULL,
	`board_state` text,
	`solution_state` text,
	`score` integer DEFAULT 0 NOT NULL,
	`error_count` integer DEFAULT 0 NOT NULL,
	`time_seconds` integer DEFAULT 0 NOT NULL,
	`remaining_clues` integer DEFAULT 0 NOT NULL,
	`completed_at` integer,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL
);
