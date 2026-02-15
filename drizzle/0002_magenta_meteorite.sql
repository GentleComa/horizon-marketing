CREATE TABLE `contact_form_submissions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`sessionId` varchar(255),
	`name` varchar(255) NOT NULL,
	`email` varchar(320) NOT NULL,
	`message` text NOT NULL,
	`experimentId` int,
	`variantId` int,
	`submittedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `contact_form_submissions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `experiment_assignments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`experimentId` int NOT NULL,
	`variantId` int NOT NULL,
	`sessionId` varchar(255) NOT NULL,
	`userId` varchar(255),
	`assignedAt` timestamp NOT NULL DEFAULT (now()),
	`converted` int NOT NULL DEFAULT 0,
	`convertedAt` timestamp,
	CONSTRAINT `experiment_assignments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `experiment_variants` (
	`id` int AUTO_INCREMENT NOT NULL,
	`experimentId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`config` text NOT NULL,
	`trafficWeight` int NOT NULL DEFAULT 50,
	`isControl` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `experiment_variants_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `experiments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`page` varchar(500) NOT NULL,
	`status` enum('draft','running','paused','completed') NOT NULL DEFAULT 'draft',
	`trafficAllocation` int NOT NULL DEFAULT 100,
	`startDate` timestamp,
	`endDate` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `experiments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `page_views` (
	`id` int AUTO_INCREMENT NOT NULL,
	`sessionId` varchar(255) NOT NULL,
	`userId` varchar(255),
	`path` varchar(500) NOT NULL,
	`referrer` varchar(500),
	`userAgent` text,
	`experimentId` int,
	`variantId` int,
	`viewedAt` timestamp NOT NULL DEFAULT (now()),
	`timeOnPage` int,
	CONSTRAINT `page_views_id` PRIMARY KEY(`id`)
);
