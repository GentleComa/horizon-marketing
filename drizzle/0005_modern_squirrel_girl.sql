ALTER TABLE `contact_form_submissions` ADD `topic` enum('demo_request','pricing_question','partnership','support','feedback','other') DEFAULT 'other' NOT NULL;--> statement-breakpoint
ALTER TABLE `contact_form_submissions` ADD `company` varchar(255);--> statement-breakpoint
ALTER TABLE `contact_form_submissions` ADD `phone` varchar(50);--> statement-breakpoint
ALTER TABLE `contact_form_submissions` ADD `leadScore` int DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `contact_form_submissions` ADD `priority` enum('low','medium','high','urgent') DEFAULT 'medium' NOT NULL;--> statement-breakpoint
ALTER TABLE `contact_form_submissions` ADD `status` enum('new','read','replied','archived') DEFAULT 'new' NOT NULL;--> statement-breakpoint
ALTER TABLE `contact_form_submissions` ADD `autoReplySent` int DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `contact_form_submissions` ADD `slackNotified` int DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `contact_form_submissions` ADD `calendarEventCreated` int DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `contact_form_submissions` ADD `ownerNotified` int DEFAULT 0 NOT NULL;