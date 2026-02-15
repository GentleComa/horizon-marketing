ALTER TABLE `users` ADD `mfaSecret` text;--> statement-breakpoint
ALTER TABLE `users` ADD `mfaEnabled` int DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `mfaVerifiedAt` timestamp;