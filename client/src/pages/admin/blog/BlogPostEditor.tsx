/*
 * BlogPostEditor — handles both /admin/blog/new (create) and /admin/blog/:id/edit (edit).
 * Does NOT wrap itself in AdminDashboardLayout — App.tsx AdminPage wrapper handles that.
 */
import { useState, useEffect, useRef, useMemo } from "react";
import { useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { BRAND } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import SmartImage from "@/components/SmartImage";
import { toast } from "sonner";
import RichTextEditor from "@/components/editor/RichTextEditor";
import { titleToSlug, calculateReadTime } from "@/lib/blogUtils";
import {
  addImageCacheBuster,
  getFeaturedImagePosition,
  setFeaturedImagePosition,
  toEmbeddableImageUrl,
} from "@/lib/imageUrl";
import { useAutosave, loadDraft, clearDraft } from "@/hooks/useAutosave";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  ArrowLeft,
  ChevronsUpDown,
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
  readTime: string;
  featuredImage: string;
  metaTitle: string;
  metaDescription: string;
  targetKeyword: string;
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
  readTime: "",
  featuredImage: "",
  metaTitle: "",
  metaDescription: "",
  targetKeyword: "",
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
  // Incremented when server post data first loads — forces TipTap to reinitialize
  // with the correct content (TipTap ignores `content` prop changes after init).
  const [contentKey, setContentKey] = useState(0);
  const [showFeaturedImageInput, setShowFeaturedImageInput] = useState(false);
  const [featuredImageInputValue, setFeaturedImageInputValue] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [hasDraft, setHasDraft] = useState(false);

  const slugManuallyEdited = useRef(false);
  const formPopulated = useRef(false);

  const wordCount = useMemo(() => {
    const text = form.content.replace(/<[^>]+>/g, " ");
    return text.trim().split(/\s+/).filter(Boolean).length;
  }, [form.content]);

  // ─── Autosave ──────────────────────────────────────────────────────────────

  const draftKey = `blog-draft-${isNew ? "new" : postId}`;
  useAutosave(draftKey, form);

  // ─── Draft restore offer ──────────────────────────────────────────────────

  useEffect(() => {
    const saved = loadDraft<PostForm>(draftKey);
    if (saved && saved.title) {
      setHasDraft(true);
    }
    // Only run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ─── Category suggestions from existing posts ──────────────────────────────

  const { data: allPosts = [] } = trpc.blog.listAll.useQuery();
  const existingCategories = Array.from(
    new Set(allPosts.map(p => p.category).filter(Boolean))
  ).sort() as string[];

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
        readTime: post.readTime ?? "",
        featuredImage: post.featuredImage
          ? normalizeFeaturedImage(post.featuredImage)
          : "",
        metaTitle: post.metaTitle ?? "",
        metaDescription: post.metaDescription ?? "",
        targetKeyword:
          (post as { targetKeyword?: string | null }).targetKeyword ?? "",
        status: (post.status as PostForm["status"]) ?? "draft",
        scheduledAt: post.scheduledAt ? new Date(post.scheduledAt) : null,
      });
      // Force TipTap to reinitialize with the loaded content.
      // TipTap's useEditor only uses `content` on first mount; changing the prop
      // later has no effect. Bumping this key remounts the editor with fresh content.
      setContentKey(k => k + 1);
    }
  }, [post]);

  // ─── tRPC mutations ───────────────────────────────────────────────────────

  const utils = trpc.useUtils();

  const createMutation = trpc.blog.create.useMutation({
    onSuccess: () => {
      clearDraft(draftKey);
      utils.blog.listAll.invalidate();
      utils.blog.list.invalidate();
      toast.success("Post created.");
      navigate("/admin/blog");
    },
    onError: err => {
      const d = err.data;
      if (d && "zodError" in d && d.zodError) {
        const fieldErrors = d.zodError.fieldErrors as Record<
          string,
          string[] | undefined
        >;
        const fields = Object.keys(fieldErrors).join(", ");
        toast.error(
          fields
            ? `Fix these fields: ${fields}`
            : "Validation error. Please check the form."
        );
      } else {
        toast.error(err.message);
      }
    },
  });

  const updateMutation = trpc.blog.update.useMutation({
    onSuccess: () => {
      clearDraft(draftKey);
      utils.blog.listAll.invalidate();
      utils.blog.list.invalidate();
      toast.success("Post saved.");
      navigate("/admin/blog");
    },
    onError: err => {
      const d = err.data;
      if (d && "zodError" in d && d.zodError) {
        const fieldErrors = d.zodError.fieldErrors as Record<
          string,
          string[] | undefined
        >;
        const fields = Object.keys(fieldErrors).join(", ");
        toast.error(
          fields
            ? `Fix these fields: ${fields}`
            : "Validation error. Please check the form."
        );
      } else {
        toast.error(err.message);
      }
    },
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

  function normalizeFeaturedImage(rawUrl: string): string {
    const position = getFeaturedImagePosition(rawUrl);
    return setFeaturedImagePosition(toEmbeddableImageUrl(rawUrl), position);
  }

  // ─── Save logic ───────────────────────────────────────────────────────────

  function handleSave(overrideStatus?: PostForm["status"]) {
    const status = overrideStatus ?? form.status;
    const normalizedFeaturedImage = form.featuredImage
      ? normalizeFeaturedImage(form.featuredImage)
      : undefined;
    const payload = {
      slug: form.slug,
      title: form.title,
      subtitle: form.subtitle || undefined,
      excerpt: form.excerpt,
      category: form.category,
      author: form.author,
      content: form.content,
      featuredImage: normalizedFeaturedImage,
      metaTitle: form.metaTitle || undefined,
      metaDescription: form.metaDescription || undefined,
      targetKeyword: form.targetKeyword || undefined,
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
      const normalized = normalizeFeaturedImage(url);
      setForm(f => ({
        ...f,
        featuredImage: addImageCacheBuster(normalized),
      }));
    }
    setShowFeaturedImageInput(false);
    setFeaturedImageInputValue("");
  }

  function openFeaturedImageEditor() {
    setFeaturedImageInputValue(form.featuredImage);
    setShowFeaturedImageInput(true);
  }

  function refreshFeaturedImage() {
    setForm(f => {
      if (!f.featuredImage) return f;
      return {
        ...f,
        featuredImage: addImageCacheBuster(f.featuredImage),
      };
    });
  }

  function updateFeaturedImagePosition(
    patch: Partial<{ x: number; y: number }>
  ) {
    setForm(f => {
      if (!f.featuredImage) return f;
      const current = getFeaturedImagePosition(f.featuredImage);
      return {
        ...f,
        featuredImage: setFeaturedImagePosition(f.featuredImage, {
          x: patch.x ?? current.x,
          y: patch.y ?? current.y,
        }),
      };
    });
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

  const slugIsAuto = !slugManuallyEdited.current && !!form.title;

  // Convert scheduledAt Date to datetime-local string (local time)
  function dateToDatetimeLocal(d: Date | null): string {
    if (!d) return "";
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  return (
    <div className="flex flex-col min-h-full">
      {/* ── Draft restore banner ── */}
      {hasDraft && (
        <div className="bg-yellow-50 dark:bg-yellow-950/30 border-b border-yellow-200 dark:border-yellow-800 px-4 py-2.5 flex items-center gap-3 text-sm">
          <span className="text-yellow-800 dark:text-yellow-200 flex-1">
            You have unsaved changes from a previous session.
          </span>
          <button
            type="button"
            onClick={() => {
              const saved = loadDraft<PostForm>(draftKey);
              if (saved) {
                setForm(saved);
                slugManuallyEdited.current = true;
              }
              setHasDraft(false);
            }}
            className="text-xs font-medium px-2.5 py-1 rounded bg-yellow-200 dark:bg-yellow-800 text-yellow-900 dark:text-yellow-100 hover:bg-yellow-300 dark:hover:bg-yellow-700 transition-colors"
          >
            Restore
          </button>
          <button
            type="button"
            onClick={() => {
              clearDraft(draftKey);
              setHasDraft(false);
            }}
            className="text-xs font-medium px-2.5 py-1 rounded border border-yellow-300 dark:border-yellow-700 text-yellow-800 dark:text-yellow-200 hover:bg-yellow-100 dark:hover:bg-yellow-900 transition-colors"
          >
            Dismiss
          </button>
        </div>
      )}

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
            {showFeaturedImageInput ? (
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
            ) : form.featuredImage ? (
              <div className="space-y-3">
                <div className="relative group rounded-lg overflow-hidden border border-border">
                  <SmartImage
                    src={form.featuredImage}
                    alt="Featured"
                    className="w-full object-cover"
                    style={{ maxHeight: 200 }}
                  />
                  <div className="absolute top-2 right-2 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      type="button"
                      onClick={openFeaturedImageEditor}
                      className="h-7 px-2 rounded bg-black/60 hover:bg-black/80 flex items-center justify-center text-white transition-colors"
                      title="Change featured image URL"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={refreshFeaturedImage}
                      className="h-7 w-7 rounded bg-black/60 hover:bg-black/80 flex items-center justify-center text-white transition-colors"
                      title="Refresh image preview"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setForm(f => ({ ...f, featuredImage: "" }))
                      }
                      className="h-7 w-7 rounded bg-black/60 hover:bg-black/80 flex items-center justify-center text-white transition-colors"
                      title="Remove featured image"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="rounded-lg border border-border p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Frame Position
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        updateFeaturedImagePosition({ x: 50, y: 50 })
                      }
                      className="text-xs text-muted-foreground hover:text-foreground"
                    >
                      Reset
                    </button>
                  </div>
                  <label className="block text-xs text-muted-foreground">
                    Horizontal
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={getFeaturedImagePosition(form.featuredImage).x}
                    onChange={e =>
                      updateFeaturedImagePosition({
                        x: Number(e.target.value),
                      })
                    }
                    className="w-full"
                  />
                  <label className="block text-xs text-muted-foreground">
                    Vertical
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={getFeaturedImagePosition(form.featuredImage).y}
                    onChange={e =>
                      updateFeaturedImagePosition({
                        y: Number(e.target.value),
                      })
                    }
                    className="w-full"
                  />
                </div>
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

          {/* Rich text editor — key forces remount when post data loads */}
          <RichTextEditor
            key={contentKey}
            content={form.content}
            onChange={html =>
              setForm(f => ({
                ...f,
                content: html,
                readTime: calculateReadTime(html),
              }))
            }
          />

          {/* Word count / read time status bar */}
          <div className="text-xs text-muted-foreground mt-2 px-1 flex items-center gap-3">
            <span>{wordCount.toLocaleString()} words</span>
            <span>·</span>
            <span>{form.readTime}</span>
          </div>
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
              <Popover open={categoryOpen} onOpenChange={setCategoryOpen}>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    className="w-full flex items-center justify-between text-sm px-3 py-2 rounded-lg border border-border bg-background hover:bg-secondary/40 transition-colors focus:outline-none focus:ring-2"
                    style={
                      { "--tw-ring-color": BRAND.gold } as React.CSSProperties
                    }
                  >
                    <span
                      className={
                        form.category ? "" : "text-muted-foreground/60"
                      }
                    >
                      {form.category || "e.g. SaaS & Subscriptions"}
                    </span>
                    <ChevronsUpDown className="h-3.5 w-3.5 text-muted-foreground shrink-0 ml-2" />
                  </button>
                </PopoverTrigger>
                <PopoverContent
                  className="p-0 w-[--radix-popover-trigger-width]"
                  align="start"
                >
                  <Command>
                    <CommandInput
                      placeholder="Search or type new..."
                      value={form.category}
                      onValueChange={val =>
                        setForm(f => ({ ...f, category: val }))
                      }
                      onKeyDown={e => {
                        if (e.key === "Enter" && form.category.trim()) {
                          e.preventDefault();
                          setCategoryOpen(false);
                        }
                        if (e.key === "Escape") setCategoryOpen(false);
                      }}
                    />
                    <CommandList>
                      <CommandEmpty>
                        <span className="text-xs text-muted-foreground">
                          Press Enter to use &ldquo;{form.category}&rdquo;
                        </span>
                      </CommandEmpty>
                      {existingCategories.length > 0 && (
                        <CommandGroup heading="Existing categories">
                          {existingCategories.map(cat => (
                            <CommandItem
                              key={cat}
                              value={cat}
                              onSelect={val => {
                                setForm(f => ({ ...f, category: val }));
                                setCategoryOpen(false);
                              }}
                            >
                              {cat}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      )}
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </section>

            {/* ── Author ── */}
            <section>
              <label className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1">
                Author
              </label>
              <input
                className="w-full text-sm px-3 py-2 rounded-lg border border-border bg-background focus:outline-none focus:ring-2"
                style={{ "--tw-ring-color": BRAND.gold } as React.CSSProperties}
                value={form.author}
                onChange={e => setForm(f => ({ ...f, author: e.target.value }))}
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
                style={{ "--tw-ring-color": BRAND.gold } as React.CSSProperties}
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
                {slugIsAuto && <span className="ml-1 opacity-60">(auto)</span>}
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
                style={{ "--tw-ring-color": BRAND.gold } as React.CSSProperties}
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
                {/* Target keyword */}
                <div>
                  <label className="block text-xs text-muted-foreground mb-1">
                    Target keyword
                  </label>
                  <input
                    className="w-full text-sm px-3 py-2 rounded-lg border border-border bg-background focus:outline-none focus:ring-2"
                    style={
                      { "--tw-ring-color": BRAND.gold } as React.CSSProperties
                    }
                    placeholder="e.g. cash flow for contractors"
                    value={form.targetKeyword}
                    onChange={e =>
                      setForm(f => ({ ...f, targetKeyword: e.target.value }))
                    }
                  />
                </div>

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
