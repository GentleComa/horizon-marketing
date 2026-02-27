CREATE TABLE `changelog_entries` (
	`id` int AUTO_INCREMENT NOT NULL,
	`version` varchar(20) NOT NULL,
	`title` varchar(255) NOT NULL,
	`date` varchar(50) NOT NULL,
	`type` enum('new','improved','fix') NOT NULL DEFAULT 'new',
	`description` text NOT NULL,
	`published` int NOT NULL DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `changelog_entries_id` PRIMARY KEY(`id`)
);
