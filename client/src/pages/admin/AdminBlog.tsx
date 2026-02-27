/*
 * Admin Blog CMS
 * Create, edit, publish, and delete blog posts without code deploys.
 */
import { useState } from "react";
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
  published: number;
}

const EMPTY_FORM: PostForm = {
  slug: "",
  title: "",
  excerpt: "",
  category: "",
  author: "Startup Anthology",
  content: "",
  readTime: "5 min read",
  publishedAt: new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }),
  published: 1,
};

export default function AdminBlog() {
  const utils = trpc.useUtils();

  const { data: posts = [], isLoading } = trpc.blog.listAll.useQuery();

  const [editing, setEditing] = useState<PostForm | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null);

  const createMutation = trpc.blog.create.useMutation({
    onSuccess: () => {
      toast.success("Post created — the article is now live.");
      utils.blog.listAll.invalidate();
      utils.blog.list.invalidate();
      setEditing(null);
      setIsNew(false);
    },
    onError: (err) => toast.error(err.message),
  });

  const updateMutation = trpc.blog.update.useMutation({
    onSuccess: () => {
      toast.success("Post updated.");
      utils.blog.listAll.invalidate();
      utils.blog.list.invalidate();
      setEditing(null);
    },
    onError: (err) => toast.error(err.message),
  });

  const deleteMutation = trpc.blog.delete.useMutation({
    onSuccess: () => {
      toast.success("Post deleted.");
      utils.blog.listAll.invalidate();
      utils.blog.list.invalidate();
      setConfirmDelete(null);
    },
    onError: (err) => toast.error(err.message),
  });

  const togglePublished = (post: typeof posts[number]) => {
    updateMutation.mutate({ id: post.id, published: post.published === 1 ? 0 : 1 });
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

  const isSaving = createMutation.isPending || updateMutation.isPending;

  if (editing) {
    return (
      <AdminDashboardLayout>
        <div className="p-6 max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold">{isNew ? "New Post" : "Edit Post"}</h1>
            <Button variant="ghost" onClick={() => setEditing(null)}>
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
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                placeholder="Article title"
              />
            </div>

            {/* Slug */}
            <div>
              <label className="block text-sm font-medium mb-1">Slug * <span className="text-muted-foreground font-normal">(lowercase, hyphens only)</span></label>
              <input
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm font-mono focus:outline-none focus:ring-2"
                style={{ "--tw-ring-color": BRAND.gold } as React.CSSProperties}
                value={editing.slug}
                onChange={(e) => setEditing({ ...editing, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") })}
                placeholder="my-article-slug"
              />
            </div>

            {/* Excerpt */}
            <div>
              <label className="block text-sm font-medium mb-1">Excerpt *</label>
              <textarea
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 resize-none"
                style={{ "--tw-ring-color": BRAND.gold } as React.CSSProperties}
                rows={2}
                value={editing.excerpt}
                onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })}
                placeholder="One or two sentence summary shown on the blog index"
              />
            </div>

            {/* Row: Category, Author, Read Time, Date */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Category *</label>
                <input
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2"
                  style={{ "--tw-ring-color": BRAND.gold } as React.CSSProperties}
                  value={editing.category}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                  placeholder="e.g. SaaS & Subscriptions"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Author</label>
                <input
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2"
                  style={{ "--tw-ring-color": BRAND.gold } as React.CSSProperties}
                  value={editing.author}
                  onChange={(e) => setEditing({ ...editing, author: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Read Time</label>
                <input
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2"
                  style={{ "--tw-ring-color": BRAND.gold } as React.CSSProperties}
                  value={editing.readTime}
                  onChange={(e) => setEditing({ ...editing, readTime: e.target.value })}
                  placeholder="5 min read"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Published Date</label>
                <input
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2"
                  style={{ "--tw-ring-color": BRAND.gold } as React.CSSProperties}
                  value={editing.publishedAt}
                  onChange={(e) => setEditing({ ...editing, publishedAt: e.target.value })}
                  placeholder="February 27, 2026"
                />
              </div>
            </div>

            {/* Published toggle */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setEditing({ ...editing, published: editing.published === 1 ? 0 : 1 })}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  editing.published === 1 ? "bg-green-600" : "bg-border"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    editing.published === 1 ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
              <span className="text-sm font-medium">
                {editing.published === 1 ? "Published" : "Draft"}
              </span>
            </div>

            {/* Content */}
            <div>
              <label className="block text-sm font-medium mb-1">
                Content * <span className="text-muted-foreground font-normal">(HTML supported)</span>
              </label>
              <textarea
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm font-mono focus:outline-none focus:ring-2 resize-y"
                style={{ "--tw-ring-color": BRAND.gold } as React.CSSProperties}
                rows={20}
                value={editing.content}
                onChange={(e) => setEditing({ ...editing, content: e.target.value })}
                placeholder="<p>Article content here. HTML tags like <h2>, <p>, <strong> are supported.</p>"
              />
            </div>

            {/* Save */}
            <div className="flex gap-3 pt-2">
              <Button
                onClick={handleSave}
                disabled={isSaving || !editing.title || !editing.slug || !editing.content || !editing.category || !editing.excerpt}
                className="text-white"
                style={{ backgroundColor: BRAND.gold }}
              >
                {isSaving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                {isNew ? "Publish Post" : "Save Changes"}
              </Button>
              <Button variant="outline" onClick={() => setEditing(null)}>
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
              {posts.length} article{posts.length !== 1 ? "s" : ""} — {posts.filter(p => p.published === 1).length} published
            </p>
          </div>
          <Button
            onClick={() => { setEditing({ ...EMPTY_FORM }); setIsNew(true); }}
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
              <div key={i} className="h-16 bg-border/30 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : posts.length === 0 ? (
          <Card className="p-12 text-center border-dashed">
            <p className="text-muted-foreground text-sm mb-4">No blog posts yet.</p>
            <Button
              onClick={() => { setEditing({ ...EMPTY_FORM }); setIsNew(true); }}
              className="text-white"
              style={{ backgroundColor: BRAND.gold }}
            >
              <Plus className="h-4 w-4 mr-2" />
              Write Your First Post
            </Button>
          </Card>
        ) : (
          <div className="space-y-3">
            {posts.map((post) => (
              <Card key={post.id} className="p-4 border-border/60">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className="text-xs font-medium px-2 py-0.5 rounded-full shrink-0"
                        style={{ backgroundColor: `${BRAND.gold}15`, color: BRAND.gold }}
                      >
                        {post.category}
                      </span>
                      {post.published === 0 && (
                        <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
                          Draft
                        </span>
                      )}
                    </div>
                    <h3 className="font-semibold text-sm leading-tight">{post.title}</h3>
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{post.excerpt}</p>
                    <p className="text-xs text-muted-foreground mt-1">{post.publishedAt} · {post.readTime}</p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {/* View live */}
                    {post.published === 1 && (
                      <a href={`/blog/${post.slug}`} target="_blank" rel="noopener noreferrer">
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Button>
                      </a>
                    )}

                    {/* Toggle published */}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0"
                      onClick={() => togglePublished(post)}
                      title={post.published === 1 ? "Unpublish (set to draft)" : "Publish"}
                    >
                      {post.published === 1 ? (
                        <Eye className="h-3.5 w-3.5 text-green-600" />
                      ) : (
                        <EyeOff className="h-3.5 w-3.5 text-muted-foreground" />
                      )}
                    </Button>

                    {/* Edit */}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0"
                      onClick={() => { setEditing({ ...post }); setIsNew(false); }}
                    >
                      <Pencil className="h-3.5 w-3.5" />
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
                          {deleteMutation.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : "Delete"}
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
                        className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                        onClick={() => setConfirmDelete(post.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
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
