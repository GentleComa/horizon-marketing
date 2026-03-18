/*
 * Admin Blog CMS
 * Create, edit, publish, and delete blog posts without code deploys.
 * Slug is auto-generated from the title while the user hasn't manually edited it.
 */
import { useState, useRef } from "react";
import AdminDashboardLayout from "@/components/AdminDashboardLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { BRAND } from "@/lib/constants";
import {
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Save,
  X,
  Loader2,
  ExternalLink,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";

interface PostForm {
  id?: number;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  author: string;
  content: string;
  readTime: string;
  publishedAt: string;
  published: boolean;
}

const EMPTY_FORM: PostForm = {
  slug: "",
  title: "",
  excerpt: "",
  category: "",
  author: "Startup Anthology",
  content: "",
  readTime: "5 min read",
  publishedAt: new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }),
  published: true,
};

/** Convert a title string into a URL-safe slug. */
function titleToSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "") // strip non-alphanumeric except spaces and hyphens
    .trim()
    .replace(/\s+/g, "-") // spaces → hyphens
    .replace(/-{2,}/g, "-") // collapse multiple hyphens
    .slice(0, 80); // max length
}

export default function AdminBlog() {
  const utils = trpc.useUtils();

  const { data: posts = [], isLoading } = trpc.blog.listAll.useQuery();

  const [editing, setEditing] = useState<PostForm | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null);

  /**
   * Track whether the slug has been manually edited by the user.
   * When true, title changes no longer auto-update the slug.
   */
  const slugManuallyEdited = useRef(false);

  const createMutation = trpc.blog.create.useMutation({
    onSuccess: () => {
      toast.success("Post created — the article is now live.");
      utils.blog.listAll.invalidate();
      utils.blog.list.invalidate();
      setEditing(null);
      setIsNew(false);
      slugManuallyEdited.current = false;
    },
    onError: err => toast.error(err.message),
  });

  const updateMutation = trpc.blog.update.useMutation({
    onSuccess: () => {
      toast.success("Post updated.");
      utils.blog.listAll.invalidate();
      utils.blog.list.invalidate();
      setEditing(null);
      slugManuallyEdited.current = false;
    },
    onError: err => toast.error(err.message),
  });

  const deleteMutation = trpc.blog.delete.useMutation({
    onSuccess: () => {
      toast.success("Post deleted.");
      utils.blog.listAll.invalidate();
      utils.blog.list.invalidate();
      setConfirmDelete(null);
    },
    onError: err => toast.error(err.message),
  });

  const togglePublished = (post: (typeof posts)[number]) => {
    updateMutation.mutate({ id: post.id, published: !post.published });
  };

  const handleSave = () => {
    if (!editing) return;
    if (isNew) {
      const { id, ...data } = editing;
      createMutation.mutate(data);
    } else if (editing.id !== undefined) {
      updateMutation.mutate({ ...editing, id: editing.id });
    }
  };

  /** Called when the title field changes. Auto-updates slug if not manually edited. */
  function handleTitleChange(newTitle: string) {
    if (!editing) return;
    const update: PostForm = { ...editing, title: newTitle };
    if (!slugManuallyEdited.current) {
      update.slug = titleToSlug(newTitle);
    }
    setEditing(update);
  }

  /** Called when the slug field is changed directly by the user. */
  function handleSlugChange(raw: string) {
    if (!editing) return;
    slugManuallyEdited.current = true;
    // Still sanitise: only lowercase letters, digits, hyphens
    setEditing({
      ...editing,
      slug: raw.toLowerCase().replace(/[^a-z0-9-]/g, "-"),
    });
  }

  /** Reset slug back to the auto-generated value from the current title. */
  function handleResetSlug() {
    if (!editing) return;
    slugManuallyEdited.current = false;
    setEditing({ ...editing, slug: titleToSlug(editing.title) });
  }

  /** Open the edit form, marking the slug as manually set (existing posts have fixed slugs). */
  function handleEdit(post: (typeof posts)[number]) {
    slugManuallyEdited.current = true; // existing slug should not be auto-overwritten
    setEditing({
      id: post.id,
      slug: post.slug,
      title: post.title,
      excerpt: post.excerpt,
      category: post.category,
      author: post.author,
      content: post.content,
      readTime: post.readTime,
      publishedAt: post.publishedAt,
      published: post.published,
    });
    setIsNew(false);
  }

  const isSaving = createMutation.isPending || updateMutation.isPending;

  if (editing) {
    const autoSlug = titleToSlug(editing.title);
    const slugMatchesAuto = editing.slug === autoSlug;

    return (
      <AdminDashboardLayout>
        <div className="p-6 max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold">
              {isNew ? "New Post" : "Edit Post"}
            </h1>
            <Button
              variant="ghost"
              onClick={() => {
                setEditing(null);
                slugManuallyEdited.current = false;
              }}
            >
              <X className="h-4 w-4 mr-1" /> Cancel
            </Button>
          </div>

          <div className="space-y-4">
            {/* Title */}
            <div>
              <label className="block text-sm font-medium mb-1">Title *</label>
              <input
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2"
                style={{ "--tw-ring-color": BRAND.gold } as React.CSSProperties}
                value={editing.title}
                onChange={e => handleTitleChange(e.target.value)}
                placeholder="Article title"
              />
            </div>

            {/* Slug with auto-generate indicator */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-sm font-medium">
                  Slug *{" "}
                  <span className="text-muted-foreground font-normal">
                    (lowercase, hyphens only)
                  </span>
                </label>
                {slugManuallyEdited.current && editing.title && (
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
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm font-mono focus:outline-none focus:ring-2"
                style={{ "--tw-ring-color": BRAND.gold } as React.CSSProperties}
                value={editing.slug}
                onChange={e => handleSlugChange(e.target.value)}
                placeholder="my-article-slug"
              />
              {/* Slug preview */}
              <p className="text-xs text-muted-foreground mt-1">
                <span className="opacity-60">startupanthology.com/blog/</span>
                <span
                  className={
                    !slugManuallyEdited.current && editing.title
                      ? "font-medium"
                      : ""
                  }
                  style={
                    !slugManuallyEdited.current && editing.title
                      ? { color: BRAND.gold }
                      : undefined
                  }
                >
                  {editing.slug || (
                    <span className="opacity-40">your-slug-here</span>
                  )}
                </span>
                {!slugManuallyEdited.current && editing.title && (
                  <span className="ml-2 text-xs opacity-60">(auto)</span>
                )}
              </p>
            </div>

            {/* Excerpt */}
            <div>
              <label className="block text-sm font-medium mb-1">
                Excerpt *
              </label>
              <textarea
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 resize-none"
                style={{ "--tw-ring-color": BRAND.gold } as React.CSSProperties}
                rows={2}
                value={editing.excerpt}
                onChange={e =>
                  setEditing({ ...editing, excerpt: e.target.value })
                }
                placeholder="One or two sentence summary shown on the blog index"
              />
            </div>

            {/* Row: Category, Author, Read Time, Date */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Category *
                </label>
                <input
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2"
                  style={
                    { "--tw-ring-color": BRAND.gold } as React.CSSProperties
                  }
                  value={editing.category}
                  onChange={e =>
                    setEditing({ ...editing, category: e.target.value })
                  }
                  placeholder="e.g. SaaS & Subscriptions"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Author</label>
                <input
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2"
                  style={
                    { "--tw-ring-color": BRAND.gold } as React.CSSProperties
                  }
                  value={editing.author}
                  onChange={e =>
                    setEditing({ ...editing, author: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Read Time
                </label>
                <input
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2"
                  style={
                    { "--tw-ring-color": BRAND.gold } as React.CSSProperties
                  }
                  value={editing.readTime}
                  onChange={e =>
                    setEditing({ ...editing, readTime: e.target.value })
                  }
                  placeholder="5 min read"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Published Date
                </label>
                <input
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2"
                  style={
                    { "--tw-ring-color": BRAND.gold } as React.CSSProperties
                  }
                  value={editing.publishedAt}
                  onChange={e =>
                    setEditing({ ...editing, publishedAt: e.target.value })
                  }
                  placeholder="February 27, 2026"
                />
              </div>
            </div>

            {/* Published toggle */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  setEditing({ ...editing, published: !editing.published })
                }
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  editing.published ? "bg-green-600" : "bg-border"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    editing.published ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
              <span className="text-sm font-medium">
                {editing.published ? "Published" : "Draft"}
              </span>
            </div>

            {/* Content */}
            <div>
              <label className="block text-sm font-medium mb-1">
                Content *{" "}
                <span className="text-muted-foreground font-normal">
                  (HTML supported)
                </span>
              </label>
              <textarea
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm font-mono focus:outline-none focus:ring-2 resize-y"
                style={{ "--tw-ring-color": BRAND.gold } as React.CSSProperties}
                rows={20}
                value={editing.content}
                onChange={e =>
                  setEditing({ ...editing, content: e.target.value })
                }
                placeholder="<p>Article content here. HTML tags like <h2>, <p>, <strong> are supported.</p>"
              />
            </div>

            {/* Save */}
            <div className="flex gap-3 pt-2">
              <Button
                onClick={handleSave}
                disabled={
                  isSaving ||
                  !editing.title ||
                  !editing.slug ||
                  !editing.content ||
                  !editing.category ||
                  !editing.excerpt
                }
                className="text-white"
                style={{ backgroundColor: BRAND.gold }}
              >
                {isSaving ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <Save className="h-4 w-4 mr-2" />
                )}
                {isNew ? "Publish Post" : "Save Changes"}
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setEditing(null);
                  slugManuallyEdited.current = false;
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      </AdminDashboardLayout>
    );
  }

  return (
    <AdminDashboardLayout>
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold">Blog CMS</h1>
            <p className="text-muted-foreground text-sm mt-1">
              {posts.length} article{posts.length !== 1 ? "s" : ""} —{" "}
              {posts.filter(p => p.published).length} published
            </p>
          </div>
          <Button
            onClick={() => {
              slugManuallyEdited.current = false;
              setEditing({ ...EMPTY_FORM });
              setIsNew(true);
            }}
            className="text-white"
            style={{ backgroundColor: BRAND.gold }}
          >
            <Plus className="h-4 w-4 mr-2" />
            New Post
          </Button>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div
                key={i}
                className="h-16 bg-border/30 rounded-lg animate-pulse"
              />
            ))}
          </div>
        ) : posts.length === 0 ? (
          <Card className="p-12 text-center border-dashed">
            <p className="text-muted-foreground text-sm mb-4">
              No blog posts yet.
            </p>
            <Button
              onClick={() => {
                slugManuallyEdited.current = false;
                setEditing({ ...EMPTY_FORM });
                setIsNew(true);
              }}
              className="text-white"
              style={{ backgroundColor: BRAND.gold }}
            >
              <Plus className="h-4 w-4 mr-2" />
              Write First Post
            </Button>
          </Card>
        ) : (
          <div className="space-y-2">
            {posts.map(post => (
              <Card
                key={post.id}
                className={`p-4 border-border/60 ${!post.published ? "opacity-60" : ""}`}
              >
                <div className="flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-sm truncate">
                        {post.title}
                      </span>
                      {!post.published && (
                        <span className="text-xs px-1.5 py-0.5 rounded bg-secondary text-muted-foreground shrink-0">
                          Draft
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {post.category} · {post.publishedAt} ·{" "}
                      <span className="font-mono">{post.slug}</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {/* View live */}
                    <a
                      href={`/blog/${post.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center h-8 w-8 rounded hover:bg-secondary transition-colors"
                      title="View live"
                    >
                      <ExternalLink className="h-4 w-4 text-muted-foreground" />
                    </a>

                    {/* Toggle publish */}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0"
                      title={post.published ? "Unpublish" : "Publish"}
                      onClick={() => togglePublished(post)}
                      disabled={updateMutation.isPending}
                    >
                      {post.published ? (
                        <EyeOff className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <Eye className="h-4 w-4 text-muted-foreground" />
                      )}
                    </Button>

                    {/* Edit */}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0"
                      title="Edit"
                      onClick={() => handleEdit(post)}
                    >
                      <Pencil className="h-4 w-4 text-muted-foreground" />
                    </Button>

                    {/* Delete */}
                    {confirmDelete === post.id ? (
                      <div className="flex items-center gap-1">
                        <Button
                          variant="destructive"
                          size="sm"
                          className="h-7 text-xs px-2"
                          onClick={() => deleteMutation.mutate({ id: post.id })}
                          disabled={deleteMutation.isPending}
                        >
                          {deleteMutation.isPending ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            "Delete"
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 text-xs px-2"
                          onClick={() => setConfirmDelete(null)}
                        >
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0"
                        title="Delete"
                        onClick={() => setConfirmDelete(post.id)}
                      >
                        <Trash2 className="h-4 w-4 text-muted-foreground" />
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AdminDashboardLayout>
  );
}
