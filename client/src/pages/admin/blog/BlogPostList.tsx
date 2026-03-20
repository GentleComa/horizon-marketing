/*
 * BlogPostList — Admin page listing all blog posts with status tabs, search, and post actions.
 * Does NOT wrap itself in AdminDashboardLayout — App.tsx AdminPage wrapper handles that.
 */
import { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { BRAND } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { toast } from "sonner";
import {
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  ExternalLink,
  X,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

type PostStatus = "draft" | "published" | "scheduled";

interface Post {
  id: number;
  slug: string;
  title: string;
  subtitle: string | null;
  excerpt: string;
  category: string;
  author: string;
  readTime: string;
  publishedAt: string;
  published: boolean;
  status: PostStatus;
  featuredImage: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
  scheduledAt: Date | null;
  publishedDate: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

// ─── StatusBadge ─────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: PostStatus }) {
  if (status === "published")
    return (
      <Badge className="bg-green-100 text-green-800 border-0 text-xs">
        Published
      </Badge>
    );
  if (status === "scheduled")
    return (
      <Badge className="bg-blue-100 text-blue-800 border-0 text-xs">
        Scheduled
      </Badge>
    );
  return (
    <Badge variant="secondary" className="text-xs">
      Draft
    </Badge>
  );
}

// ─── Skeleton rows ────────────────────────────────────────────────────────────

function SkeletonRow() {
  return (
    <Card className="p-4">
      <div className="flex items-start gap-3 animate-pulse">
        <div className="h-16 w-20 rounded bg-muted shrink-0" />
        <div className="flex-1 min-w-0 space-y-2">
          <div className="h-4 bg-muted rounded w-2/3" />
          <div className="h-3 bg-muted rounded w-1/2" />
          <div className="h-3 bg-muted rounded w-1/3" />
        </div>
        <div className="flex gap-1 shrink-0">
          <div className="h-8 w-8 bg-muted rounded" />
          <div className="h-8 w-8 bg-muted rounded" />
        </div>
      </div>
    </Card>
  );
}

// ─── Empty state ──────────────────────────────────────────────────────────────

function EmptyState({ onNew }: { onNew: () => void }) {
  return (
    <Card className="border-dashed">
      <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
        <p className="text-muted-foreground text-sm">No posts yet.</p>
        <Button
          size="sm"
          onClick={onNew}
          style={{ backgroundColor: BRAND.gold }}
          className="text-white"
        >
          <Plus className="h-4 w-4 mr-1" />
          New Post
        </Button>
      </div>
    </Card>
  );
}

// ─── BlogPostList ─────────────────────────────────────────────────────────────

export default function BlogPostList() {
  const [, navigate] = useLocation();
  const [search, setSearch] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null);

  const { data: posts = [], isLoading } = trpc.blog.listAll.useQuery();
  const utils = trpc.useUtils();

  const updateMutation = trpc.blog.update.useMutation({
    onSuccess: () => {
      utils.blog.listAll.invalidate();
      utils.blog.list.invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  const deleteMutation = trpc.blog.delete.useMutation({
    onSuccess: () => {
      utils.blog.listAll.invalidate();
      utils.blog.list.invalidate();
      setConfirmDelete(null);
    },
    onError: (err) => toast.error(err.message),
  });

  const toggleStatus = (post: Post) => {
    const newStatus: PostStatus =
      post.status === "published" ? "draft" : "published";
    updateMutation.mutate({ id: post.id, status: newStatus });
  };

  // ─── Counts ──────────────────────────────────────────────────────────────

  const total = posts.length;
  const publishedCount = posts.filter((p) => p.status === "published").length;
  const draftCount = posts.filter((p) => p.status === "draft").length;
  const scheduledCount = posts.filter((p) => p.status === "scheduled").length;

  // ─── Filter helpers ───────────────────────────────────────────────────────

  const matchesSearch = (post: Post) =>
    post.title.toLowerCase().includes(search.toLowerCase());

  const filterByTab = (tab: string): Post[] => {
    const base =
      tab === "all"
        ? posts
        : posts.filter((p) => p.status === tab);
    return base.filter(matchesSearch);
  };

  // ─── Post row ─────────────────────────────────────────────────────────────

  function PostRow({ post }: { post: Post }) {
    const isPending =
      (updateMutation.isPending && updateMutation.variables?.id === post.id) ||
      (deleteMutation.isPending && deleteMutation.variables?.id === post.id);
    const isConfirming = confirmDelete === post.id;

    return (
      <Card className="p-4">
        <div className="flex items-start gap-3">
          {post.featuredImage && (
            <img
              src={post.featuredImage}
              alt=""
              className="h-16 w-20 object-cover rounded shrink-0"
            />
          )}

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <StatusBadge status={post.status} />
              <span className="font-medium text-sm truncate">{post.title}</span>
            </div>
            {post.subtitle && (
              <p className="text-xs text-muted-foreground truncate mt-0.5">
                {post.subtitle}
              </p>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              {post.category} · {post.publishedAt} ·{" "}
              <span className="font-mono">{post.slug}</span>
            </p>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {/* View live */}
            {post.status === "published" && (
              <a
                href={`/blog/${post.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center h-8 w-8 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                aria-label="View live post"
              >
                <ExternalLink className="h-4 w-4" />
              </a>
            )}

            {/* Toggle status */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => toggleStatus(post)}
              disabled={isPending}
              aria-label={
                post.status === "published" ? "Unpublish post" : "Publish post"
              }
              title={
                post.status === "published" ? "Unpublish post" : "Publish post"
              }
            >
              {post.status === "published" ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </Button>

            {/* Edit */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate(`/admin/blog/${post.id}/edit`)}
              disabled={isPending}
              aria-label="Edit post"
              title="Edit post"
            >
              <Pencil className="h-4 w-4" />
            </Button>

            {/* Delete with inline confirmation */}
            {isConfirming ? (
              <div className="flex items-center gap-1">
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => deleteMutation.mutate({ id: post.id })}
                  disabled={deleteMutation.isPending}
                >
                  Confirm?
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setConfirmDelete(null)}
                  disabled={deleteMutation.isPending}
                >
                  Cancel
                </Button>
              </div>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setConfirmDelete(post.id)}
                disabled={isPending}
                aria-label="Delete post"
                title="Delete post"
                className="text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </Card>
    );
  }

  // ─── Tab content ──────────────────────────────────────────────────────────

  function TabPosts({ tab }: { tab: string }) {
    const filtered = filterByTab(tab);
    if (isLoading) {
      return (
        <div className="space-y-3">
          <SkeletonRow />
          <SkeletonRow />
          <SkeletonRow />
        </div>
      );
    }
    if (filtered.length === 0) {
      return <EmptyState onNew={() => navigate("/admin/blog/new")} />;
    }
    return (
      <div className="space-y-3">
        {filtered.map((post) => (
          <PostRow key={post.id} post={post} />
        ))}
      </div>
    );
  }

  // ─── Render ───────────────────────────────────────────────────────────────

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Blog</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {total} {total === 1 ? "post" : "posts"} — {publishedCount} published
          </p>
        </div>
        <Button
          onClick={() => navigate("/admin/blog/new")}
          style={{ backgroundColor: BRAND.gold }}
          className="text-white shrink-0"
        >
          <Plus className="h-4 w-4 mr-1.5" />
          New Post
        </Button>
      </div>

      {/* Search bar */}
      <div className="relative">
        <input
          type="text"
          placeholder="Search by title…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring pr-8"
        />
        {search && (
          <button
            onClick={() => setSearch("")}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            aria-label="Clear search"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Status filter tabs */}
      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all">All ({total})</TabsTrigger>
          <TabsTrigger value="published">Published ({publishedCount})</TabsTrigger>
          <TabsTrigger value="draft">Drafts ({draftCount})</TabsTrigger>
          <TabsTrigger value="scheduled">Scheduled ({scheduledCount})</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="mt-4">
          <TabPosts tab="all" />
        </TabsContent>
        <TabsContent value="published" className="mt-4">
          <TabPosts tab="published" />
        </TabsContent>
        <TabsContent value="draft" className="mt-4">
          <TabPosts tab="draft" />
        </TabsContent>
        <TabsContent value="scheduled" className="mt-4">
          <TabPosts tab="scheduled" />
        </TabsContent>
      </Tabs>
    </div>
  );
}
