CREATE INDEX "blog_posts_published_date_idx" ON "blog_posts" USING btree ("publishedDate");--> statement-breakpoint
CREATE INDEX "experiments_name_idx" ON "experiments" USING btree ("name");--> statement-breakpoint
CREATE INDEX "page_views_path_idx" ON "page_views" USING btree ("path");--> statement-breakpoint
CREATE INDEX "users_reset_token_idx" ON "users" USING btree ("resetToken");
