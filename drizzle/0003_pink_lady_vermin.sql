CREATE INDEX "blog_posts_published_idx" ON "blog_posts" USING btree ("published");--> statement-breakpoint
CREATE INDEX "contact_submissions_status_idx" ON "contact_form_submissions" USING btree ("status");--> statement-breakpoint
CREATE INDEX "contact_submissions_submitted_at_idx" ON "contact_form_submissions" USING btree ("submittedAt");--> statement-breakpoint
CREATE INDEX "experiment_assignments_session_experiment_idx" ON "experiment_assignments" USING btree ("sessionId","experimentId");--> statement-breakpoint
CREATE INDEX "experiment_variants_experiment_id_idx" ON "experiment_variants" USING btree ("experimentId");--> statement-breakpoint
CREATE INDEX "page_views_session_id_idx" ON "page_views" USING btree ("sessionId");--> statement-breakpoint
CREATE INDEX "page_views_viewed_at_idx" ON "page_views" USING btree ("viewedAt");--> statement-breakpoint
CREATE INDEX "refresh_tokens_user_id_idx" ON "refresh_tokens" USING btree ("userId");