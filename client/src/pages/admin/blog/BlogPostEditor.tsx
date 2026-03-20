/*
 * BlogPostEditor — handles both /admin/blog/new (create) and /admin/blog/:id/edit (edit).
 * Does NOT wrap itself in AdminDashboardLayout — App.tsx AdminPage wrapper handles that.
 */
import { useState, useEffect, useRef } from "react";
import { useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { BRAND } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import RichTextEditor from "@/components/editor/RichTextEditor";
import { titleToSlug } from "@/lib/blogUtils";
import {
  ArrowLeft,
  Image as ImageIcon,
  Loader2,
  RefreshCw,
  Settings,
  X,
} from "lucide-react";

// ─── Types ───────────────────────────────────────────────────────────────────

interface PostForm {
  title: string;
  subtitle: string;
  slug: string;
  excerpt: string;
  category: string;
  author: string;
  content: string;
  featuredImage: string;
  metaTitle: string;
  metaDescription: string;
  status: "draft" | "published" | "scheduled";
  scheduledAt: Date | null;
}

const EMPTY: PostForm = {
  title: "",
  subtitle: "",
  slug: "",
  excerpt: "",
  category: "",
  author: "Startup Anthology",
  content: "",
  featuredImage: "",
  metaTitle: "",
  metaDescription: "",
  status: "draft",
  scheduledAt: null,
};

// ─── Status badge ─────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: PostForm["status"] }) {
  if (status === "published")
    return (
      <span className="text-xs font-medium px-2 py-1 rounded-full bg-green-500/15 text-green-700 dark:text-green-400">
        Published
      </span>
    );
  if (status === "scheduled")
    return (
      <span className="text-xs font-medium px-2 py-1 rounded-full bg-blue-500/15 text-blue-700 dark:text-blue-400">
        Scheduled
      </span>
    );
  return (
    <span className="text-xs font-medium px-2 py-1 rounded-full bg-secondary text-muted-foreground">
      Draft
    </span>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function BlogPostEditor() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();

  const isNew = !id;
  const postId = parseInt(id ?? "0");

  const [form, setForm] = useState<PostForm>(EMPTY);
  const [showFeaturedImageInput, setShowFeaturedImageInput] = useState(false);
  const [featuredImageInputValue, setFeaturedImageInputValue] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const slugManuallyEdited = useRef(false);
  const formPopulated = useRef(false);

  // ─── Load existing post ───────────────────────────────────────────────────

  const { data: post, isLoading: loadingPost } = trpc.blog.getById.useQuery(
    { id: postId },
    { enabled: !!postId }
  );

  useEffect(() => {
    if (post && !formPopulated.current) {
      formPopulated.current = true;
      slugManuallyEdited.current = true; // existing slug must not be auto-overwritten
      setForm({
        title: post.title ?? "",
        subtitle: post.subtitle ?? "",
        slug: post.slug ?? "",
        excerpt: post.excerpt ?? "",
        category: post.category ?? "",
        author: post.author ?? "Startup Anthology",
        content: post.content ?? "",
        featuredImage: post.featuredImage ?? "",
        metaTitle: post.metaTitle ?? "",
        metaDescription: post.metaDescription ?? "",
        status: (post.status as PostForm["status"]) ?? "draft",
        scheduledAt: post.scheduledAt ? new Date(post.scheduledAt) : null,
      });
    }
  }, [post]);

  // ─── tRPC mutations ───────────────────────────────────────────────────────

  const utils = trpc.useUtils();

  const createMutation = trpc.blog.create.useMutation({
    onSuccess: () => {
      utils.blog.listAll.invalidate();
      utils.blog.list.invalidate();
      toast.success("Post created.");
      navigate("/admin/blog");
    },
    onError: err => toast.error(err.message),
  });

  const updateMutation = trpc.blog.update.useMutation({
    onSuccess: () => {
      utils.blog.listAll.invalidate();
      utils.blog.list.invalidate();
      toast.success("Post saved.");
      navigate("/admin/blog");
    },
    onError: err => toast.error(err.message),
  });

  const isSaving = createMutation.isPending || updateMutation.isPending;

  // ─── Field handlers ───────────────────────────────────────────────────────

  function handleTitleChange(newTitle: string) {
    setForm(f => {
      const update = { ...f, title: newTitle };
      if (!slugManuallyEdited.current) {
        update.slug = titleToSlug(newTitle);
      }
      return update;
    });
  }

  function handleSlugChange(raw: string) {
    slugManuallyEdited.current = true;
    setForm(f => ({
      ...f,
      slug: raw.toLowerCase().replace(/[^a-z0-9-]/g, "-"),
    }));
  }

  function handleResetSlug() {
    slugManuallyEdited.current = false;
    setForm(f => ({ ...f, slug: titleToSlug(f.title) }));
  }

  // ─── Save logic ───────────────────────────────────────────────────────────

  function handleSave(overrideStatus?: PostForm["status"]) {
    const status = overrideStatus ?? form.status;
    const payload = {
      slug: form.slug,
      title: form.title,
      subtitle: form.subtitle || undefined,
      excerpt: form.excerpt,
      category: form.category,
      author: form.author,
      content: form.content,
      featuredImage: form.featuredImage || undefined,
      metaTitle: form.metaTitle || undefined,
      metaDescription: form.metaDescription || undefined,
      status,
      scheduledAt: form.scheduledAt ?? undefined,
    };

    if (isNew) {
      createMutation.mutate(payload);
    } else {
      updateMutation.mutate({ id: postId, ...payload });
    }
  }

  // ─── Featured image ───────────────────────────────────────────────────────

  function commitFeaturedImage() {
    const url = featuredImageInputValue.trim();
    if (url) {
      setForm(f => ({ ...f, featuredImage: url }));
    }
    setShowFeaturedImageInput(false);
    setFeaturedImageInputValue("");
  }

  // ─── Loading state ────────────────────────────────────────────────────────

  if (!isNew && loadingPost) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // ─── Render ───────────────────────────────────────────────────────────────

  const autoSlug = titleToSlug(form.title);
  const slugIsAuto = !slugManuallyEdited.current && !!form.title;

  // Convert scheduledAt Date to datetime-local string (local time)
  function dateToDatetimeLocal(d: Date | null): string {
    if (!d) return "";
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  return (
    <div className="flex flex-col min-h-full">
      {/* ── Header bar ── */}
      <div className="sticky top-0 z-10 border-b border-border bg-background">
        <div className="flex items-center justify-between px-4 py-3 gap-3">
          {/* Left */}
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => navigate("/admin/blog")}
              className="h-8 w-8 rounded flex items-center justify-center hover:bg-secondary transition-colors shrink-0"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <span className="font-semibold text-sm truncate">
              {isNew ? "New Post" : "Edit Post"}
            </span>
          </div>

          {/* Right */}
          <div className="flex items-center gap-2 shrink-0">
            <StatusBadge status={form.status} />

            {/* Mobile sidebar toggle */}
            <button
              type="button"
              onClick={() => setSidebarOpen(v => !v)}
              className="lg:hidden h-8 w-8 rounded flex items-center justify-center hover:bg-secondary transition-colors"
              title="Post settings"
            >
              <Settings className="h-4 w-4" />
            </button>

            {/* Save Draft */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleSave("draft")}
              disabled={isSaving}
            >
              {isSaving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" />
              ) : null}
              Save Draft
            </Button>

            {/* Publish */}
            <Button
              size="sm"
              onClick={() => handleSave("published")}
              disabled={isSaving}
              className="text-white"
              style={{ backgroundColor: BRAND.gold }}
            >
              {isSaving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" />
              ) : null}
              Publish
            </Button>
          </div>
        </div>
      </div>

      {/* ── Main content ── */}
      <div className="flex flex-1 relative">
        {/* Editor column */}
        <div className="flex-1 min-w-0 p-6 max-w-none lg:max-w-[65%]">
          {/* Title */}
          <input
            className="text-3xl font-bold border-0 outline-none w-full bg-transparent placeholder:text-muted-foreground/40 mb-2"
            placeholder="Post title"
            value={form.title}
            onChange={e => handleTitleChange(e.target.value)}
          />

          {/* Subtitle */}
          <input
            className="text-lg text-muted-foreground border-0 outline-none w-full bg-transparent placeholder:text-muted-foreground/40 mb-6"
            placeholder="Add a subtitle..."
            value={form.subtitle}
            onChange={e => setForm(f => ({ ...f, subtitle: e.target.value }))}
          />

          {/* Featured image area */}
          <div className="mb-6">
            {form.featuredImage ? (
              <div className="relative group rounded-lg overflow-hidden border border-border">
                <img
                  src={form.featuredImage}
                  alt="Featured"
                  className="w-full object-cover"
                  style={{ maxHeight: 200 }}
                />
                <button
                  type="button"
                  onClick={() => setForm(f => ({ ...f, featuredImage: "" }))}
                  className="absolute top-2 right-2 h-7 w-7 rounded-full bg-black/60 hover:bg-black/80 flex items-center justify-center text-white transition-colors opacity-0 group-hover:opacity-100"
                  title="Remove featured image"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : showFeaturedImageInput ? (
              <div className="flex items-center gap-2">
                <input
                  autoFocus
                  type="url"
                  value={featuredImageInputValue}
                  onChange={e => setFeaturedImageInputValue(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === "Enter") commitFeaturedImage();
                    if (e.key === "Escape") {
                      setShowFeaturedImageInput(false);
                      setFeaturedImageInputValue("");
                    }
                  }}
                  placeholder="https://..."
                  className="flex-1 text-sm px-3 py-2 rounded-lg border border-border bg-background focus:outline-none focus:ring-2"
                  style={
                    { "--tw-ring-color": BRAND.gold } as React.CSSProperties
                  }
                />
                <button
                  type="button"
                  onClick={commitFeaturedImage}
                  className="text-xs px-3 py-2 rounded-lg font-medium text-white"
                  style={{ backgroundColor: BRAND.gold }}
                >
                  Set
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowFeaturedImageInput(false);
                    setFeaturedImageInputValue("");
                  }}
                  className="text-xs px-3 py-2 rounded-lg border border-border"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowFeaturedImageInput(true)}
                className="w-full border border-dashed border-border rounded-lg py-6 flex flex-col items-center gap-2 text-muted-foreground hover:bg-secondary/40 transition-colors"
              >
                <ImageIcon className="h-5 w-5 opacity-50" />
                <span className="text-sm">Add featured image</span>
              </button>
            )}
          </div>

          {/* Rich text editor */}
          <RichTextEditor
            content={form.content}
            onChange={html => setForm(f => ({ ...f, content: html }))}
          />
        </div>

        {/* Sidebar overlay backdrop (mobile) */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/40 z-20 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Sidebar */}
        <aside
          className={[
            // Desktop: always visible as a right column
            "lg:static lg:w-[35%] lg:flex lg:flex-col lg:border-l lg:border-border lg:z-auto",
            // Mobile: slide-in panel
            "fixed top-0 right-0 h-full w-80 bg-background z-30 transition-transform duration-200",
            sidebarOpen ? "translate-x-0" : "translate-x-full lg:translate-x-0",
          ].join(" ")}
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-border lg:hidden">
            <span className="font-semibold text-sm">Post Settings</span>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="h-7 w-7 rounded flex items-center justify-center hover:bg-secondary"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="overflow-y-auto flex-1 p-4 space-y-5">
            {/* ── Status ── */}
            <section>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">
                Status
              </p>
              <div className="flex gap-2">
                {(["draft", "published", "scheduled"] as const).map(s => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setForm(f => ({ ...f, status: s }))}
                    className={[
                      "flex-1 text-xs py-1.5 rounded-lg border font-medium capitalize transition-colors",
                      form.status === s
                        ? "border-transparent text-white"
                        : "border-border text-muted-foreground hover:bg-secondary",
                    ].join(" ")}
                    style={
                      form.status === s
                        ? { backgroundColor: BRAND.gold }
                        : undefined
                    }
                  >
                    {s}
                  </button>
                ))}
              </div>

              {form.status === "scheduled" && (
                <div className="mt-3">
                  <label className="block text-xs text-muted-foreground mb-1">
                    Publish at
                  </label>
                  <input
                    type="datetime-local"
                    className="w-full text-sm px-3 py-2 rounded-lg border border-border bg-background focus:outline-none focus:ring-2"
                    style={
                      { "--tw-ring-color": BRAND.gold } as React.CSSProperties
                    }
                    value={dateToDatetimeLocal(form.scheduledAt)}
                    onChange={e =>
                      setForm(f => ({
                        ...f,
                        scheduledAt: e.target.value
                          ? new Date(e.target.value)
                          : null,
                      }))
                    }
                  />
                </div>
              )}
            </section>

            {/* ── Category ── */}
            <section>
              <label className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1">
                Category
              </label>
              <input
                className="w-full text-sm px-3 py-2 rounded-lg border border-border bg-background focus:outline-none focus:ring-2"
                style={
                  { "--tw-ring-color": BRAND.gold } as React.CSSProperties
                }
                placeholder="e.g. SaaS & Subscriptions"
                value={form.category}
                onChange={e =>
                  setForm(f => ({ ...f, category: e.target.value }))
                }
              />
            </section>

            {/* ── Author ── */}
            <section>
              <label className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1">
                Author
              </label>
              <input
                className="w-full text-sm px-3 py-2 rounded-lg border border-border bg-background focus:outline-none focus:ring-2"
                style={
                  { "--tw-ring-color": BRAND.gold } as React.CSSProperties
                }
                value={form.author}
                onChange={e =>
                  setForm(f => ({ ...f, author: e.target.value }))
                }
              />
            </section>

            {/* ── Slug ── */}
            <section>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Slug
                </label>
                {slugManuallyEdited.current && form.title && (
                  <button
                    type="button"
                    onClick={handleResetSlug}
                    className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
                    title="Reset to auto-generated slug"
                  >
                    <RefreshCw className="h-3 w-3" />
                    Reset to auto
                  </button>
                )}
              </div>
              <input
                className="w-full text-sm px-3 py-2 rounded-lg border border-border bg-background font-mono focus:outline-none focus:ring-2"
                style={
                  { "--tw-ring-color": BRAND.gold } as React.CSSProperties
                }
                placeholder="my-article-slug"
                value={form.slug}
                onChange={e => handleSlugChange(e.target.value)}
              />
              <p className="text-xs text-muted-foreground mt-1 break-all">
                <span className="opacity-60">startupanthology.com/blog/</span>
                <span
                  className={slugIsAuto ? "font-medium" : ""}
                  style={slugIsAuto ? { color: BRAND.gold } : undefined}
                >
                  {form.slug || (
                    <span className="opacity-40">your-slug-here</span>
                  )}
                </span>
                {slugIsAuto && (
                  <span className="ml-1 opacity-60">(auto)</span>
                )}
              </p>
            </section>

            {/* ── Excerpt ── */}
            <section>
              <label className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1">
                Excerpt
                <span className="ml-1 font-normal normal-case">
                  ({form.excerpt.length}/1000)
                </span>
              </label>
              <textarea
                className="w-full text-sm px-3 py-2 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 resize-none"
                style={
                  { "--tw-ring-color": BRAND.gold } as React.CSSProperties
                }
                rows={3}
                maxLength={1000}
                placeholder="One or two sentences shown on the blog index"
                value={form.excerpt}
                onChange={e =>
                  setForm(f => ({ ...f, excerpt: e.target.value }))
                }
              />
            </section>

            {/* ── SEO ── */}
            <details className="group">
              <summary className="cursor-pointer text-xs font-semibold uppercase tracking-wide text-muted-foreground select-none list-none flex items-center justify-between">
                SEO
                <span className="group-open:rotate-180 transition-transform text-base leading-none">
                  ›
                </span>
              </summary>

              <div className="mt-3 space-y-3">
                {/* Meta title */}
                <div>
                  <label className="block text-xs text-muted-foreground mb-1">
                    Meta title
                    <span
                      className={[
                        "ml-1",
                        form.metaTitle.length > 60
                          ? "text-destructive"
                          : "opacity-60",
                      ].join(" ")}
                    >
                      ({form.metaTitle.length}/60)
                    </span>
                  </label>
                  <input
                    className="w-full text-sm px-3 py-2 rounded-lg border border-border bg-background focus:outline-none focus:ring-2"
                    style={
                      { "--tw-ring-color": BRAND.gold } as React.CSSProperties
                    }
                    placeholder="Page title for search engines"
                    value={form.metaTitle}
                    onChange={e =>
                      setForm(f => ({ ...f, metaTitle: e.target.value }))
                    }
                  />
                </div>

                {/* Meta description */}
                <div>
                  <label className="block text-xs text-muted-foreground mb-1">
                    Meta description
                    <span
                      className={[
                        "ml-1",
                        form.metaDescription.length > 155
                          ? "text-destructive"
                          : "opacity-60",
                      ].join(" ")}
                    >
                      ({form.metaDescription.length}/155)
                    </span>
                  </label>
                  <textarea
                    className="w-full text-sm px-3 py-2 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 resize-none"
                    style={
                      { "--tw-ring-color": BRAND.gold } as React.CSSProperties
                    }
                    rows={3}
                    placeholder="Description shown in search results"
                    value={form.metaDescription}
                    onChange={e =>
                      setForm(f => ({
                        ...f,
                        metaDescription: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>
            </details>
          </div>
        </aside>
      </div>
    </div>
  );
}
