import AdminDashboardLayout from "@/components/AdminDashboardLayout";
import { trpc } from "@/lib/trpc";
import { BRAND } from "@/lib/constants";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  X,
  Check,
  Loader2,
  Newspaper,
} from "lucide-react";
import { toast } from "sonner";

type EntryType = "new" | "improved" | "fix";

const TYPE_COLORS: Record<
  EntryType,
  { bg: string; text: string; label: string }
> = {
  new: { bg: "#bb935b18", text: "#bb935b", label: "New" },
  improved: { bg: "#3b82f618", text: "#3b82f6", label: "Improved" },
  fix: { bg: "#22c55e18", text: "#22c55e", label: "Fix" },
};

interface EntryFormData {
  version: string;
  title: string;
  date: string;
  type: EntryType;
  description: string;
  published: boolean;
}

const EMPTY_FORM: EntryFormData = {
  version: "",
  title: "",
  date: "",
  type: "new",
  description: "",
  published: true,
};

export default function ChangelogManager() {
  const utils = trpc.useUtils();

  const { data: entries = [], isLoading } = trpc.changelog.listAll.useQuery();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<EntryFormData>(EMPTY_FORM);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const createMutation = trpc.changelog.create.useMutation({
    onSuccess: () => {
      utils.changelog.listAll.invalidate();
      utils.changelog.list.invalidate();
      setShowForm(false);
      setForm(EMPTY_FORM);
      toast.success("Changelog entry added successfully.");
    },
    onError: err => toast.error(err.message),
  });

  const updateMutation = trpc.changelog.update.useMutation({
    onSuccess: () => {
      utils.changelog.listAll.invalidate();
      utils.changelog.list.invalidate();
      setEditingId(null);
      setForm(EMPTY_FORM);
      toast.success("Changelog entry saved.");
    },
    onError: err => toast.error(err.message),
  });

  const deleteMutation = trpc.changelog.delete.useMutation({
    onSuccess: () => {
      utils.changelog.listAll.invalidate();
      utils.changelog.list.invalidate();
      setDeletingId(null);
      toast.success("Changelog entry removed.");
    },
    onError: err => toast.error(err.message),
  });

  function handleEdit(entry: (typeof entries)[0]) {
    setEditingId(entry.id);
    setForm({
      version: entry.version,
      title: entry.title,
      date: entry.date,
      type: entry.type as EntryType,
      description: entry.description,
      published: entry.published,
    });
    setShowForm(false);
  }

  function handleSubmit() {
    if (!form.version || !form.title || !form.date || !form.description) {
      toast.error("Fill in all required fields.");
      return;
    }
    if (editingId !== null) {
      updateMutation.mutate({ id: editingId, ...form });
    } else {
      createMutation.mutate(form);
    }
  }

  function handleCancel() {
    setShowForm(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  function togglePublish(entry: (typeof entries)[0]) {
    updateMutation.mutate({ id: entry.id, published: !entry.published });
  }

  const isSaving = createMutation.isPending || updateMutation.isPending;

  // Group entries by version for display
  const grouped = entries.reduce<Record<string, typeof entries>>((acc, e) => {
    if (!acc[e.version]) acc[e.version] = [];
    acc[e.version].push(e);
    return acc;
  }, {});
  const versions = Object.keys(grouped).reverse();

  return (
    <AdminDashboardLayout>
      <div className="p-6 max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Newspaper className="h-6 w-6" style={{ color: BRAND.gold }} />
            <div>
              <h1 className="text-2xl font-bold">Changelog Manager</h1>
              <p className="text-sm text-muted-foreground">
                Manage entries for the What's New page
              </p>
            </div>
          </div>
          {!showForm && editingId === null && (
            <Button
              onClick={() => {
                setShowForm(true);
                setEditingId(null);
                setForm(EMPTY_FORM);
              }}
              className="text-white"
              style={{ backgroundColor: BRAND.gold }}
            >
              <Plus className="h-4 w-4 mr-2" />
              New Entry
            </Button>
          )}
        </div>

        {/* Create / Edit Form */}
        {(showForm || editingId !== null) && (
          <Card className="p-6 mb-6 border-border/60">
            <h2 className="text-lg font-semibold mb-4">
              {editingId !== null ? "Edit Entry" : "New Entry"}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-sm font-medium">Version *</label>
                <Input
                  placeholder="e.g. v2.0"
                  value={form.version}
                  onChange={e => setForm({ ...form, version: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Date *</label>
                <Input
                  placeholder="e.g. March 1, 2026"
                  value={form.date}
                  onChange={e => setForm({ ...form, date: e.target.value })}
                />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <label className="text-sm font-medium">
                  Title / Headline *
                </label>
                <Input
                  placeholder="e.g. Contractor model and blog launch"
                  value={form.title}
                  onChange={e => setForm({ ...form, title: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Type *</label>
                <Select
                  value={form.type}
                  onValueChange={v =>
                    setForm({ ...form, type: v as EntryType })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="new">New</SelectItem>
                    <SelectItem value="improved">Improved</SelectItem>
                    <SelectItem value="fix">Fix</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Status</label>
                <Select
                  value={form.published ? "published" : "draft"}
                  onValueChange={v =>
                    setForm({ ...form, published: v === "published" })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="published">Published</SelectItem>
                    <SelectItem value="draft">Draft</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1 sm:col-span-2">
                <label className="text-sm font-medium">Description *</label>
                <Textarea
                  placeholder="Describe what changed in plain language..."
                  value={form.description}
                  onChange={e =>
                    setForm({ ...form, description: e.target.value })
                  }
                  rows={3}
                />
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <Button
                onClick={handleSubmit}
                disabled={isSaving}
                className="text-white"
                style={{ backgroundColor: BRAND.gold }}
              >
                {isSaving ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Check className="h-4 w-4 mr-2" />
                )}
                {editingId !== null ? "Save Changes" : "Create Entry"}
              </Button>
              <Button
                variant="outline"
                onClick={handleCancel}
                disabled={isSaving}
              >
                <X className="h-4 w-4 mr-2" />
                Cancel
              </Button>
            </div>
          </Card>
        )}

        {/* Entries List */}
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2
              className="h-8 w-8 animate-spin"
              style={{ color: BRAND.gold }}
            />
          </div>
        ) : entries.length === 0 ? (
          <Card className="p-12 text-center border-border/60">
            <Newspaper className="h-10 w-10 mx-auto mb-3 text-muted-foreground" />
            <p className="text-muted-foreground">No changelog entries yet.</p>
            <p className="text-sm text-muted-foreground mt-1">
              Click "New Entry" to add the first one.
            </p>
          </Card>
        ) : (
          <div className="space-y-8">
            {versions.map(version => (
              <div key={version}>
                <div className="flex items-center gap-3 mb-3">
                  <span
                    className="text-sm font-mono font-semibold px-2 py-0.5 rounded"
                    style={{
                      backgroundColor: `${BRAND.gold}15`,
                      color: BRAND.gold,
                    }}
                  >
                    {version}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {grouped[version][0]?.date}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {grouped[version].length}{" "}
                    {grouped[version].length === 1 ? "entry" : "entries"}
                  </span>
                </div>
                <div className="space-y-2">
                  {grouped[version].map(entry => {
                    const cfg =
                      TYPE_COLORS[entry.type as EntryType] ?? TYPE_COLORS.new;
                    const isEditing = editingId === entry.id;
                    return (
                      <Card
                        key={entry.id}
                        className={`p-4 border-border/60 ${!entry.published ? "opacity-60" : ""}`}
                      >
                        <div className="flex items-start gap-3">
                          <span
                            className="text-xs font-semibold px-2 py-0.5 rounded shrink-0 mt-0.5"
                            style={{ backgroundColor: cfg.bg, color: cfg.text }}
                          >
                            {cfg.label}
                          </span>
                          <p className="text-sm flex-1 leading-relaxed">
                            {entry.description}
                          </p>
                          <div className="flex items-center gap-1 shrink-0">
                            {!entry.published && (
                              <Badge
                                variant="outline"
                                className="text-xs text-muted-foreground"
                              >
                                Draft
                              </Badge>
                            )}
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 w-7 p-0"
                              title={entry.published ? "Unpublish" : "Publish"}
                              onClick={() => togglePublish(entry)}
                              disabled={updateMutation.isPending}
                            >
                              {entry.published ? (
                                <Eye className="h-3.5 w-3.5 text-muted-foreground" />
                              ) : (
                                <EyeOff className="h-3.5 w-3.5 text-muted-foreground" />
                              )}
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 w-7 p-0"
                              title="Edit"
                              onClick={() => handleEdit(entry)}
                              disabled={isEditing}
                            >
                              <Pencil className="h-3.5 w-3.5 text-muted-foreground" />
                            </Button>
                            {deletingId === entry.id ? (
                              <div className="flex items-center gap-1">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-7 px-2 text-xs text-destructive"
                                  onClick={() =>
                                    deleteMutation.mutate({ id: entry.id })
                                  }
                                  disabled={deleteMutation.isPending}
                                >
                                  {deleteMutation.isPending ? (
                                    <Loader2 className="h-3 w-3 animate-spin" />
                                  ) : (
                                    "Confirm"
                                  )}
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-7 px-2 text-xs"
                                  onClick={() => setDeletingId(null)}
                                >
                                  Cancel
                                </Button>
                              </div>
                            ) : (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-7 w-7 p-0"
                                title="Delete"
                                onClick={() => setDeletingId(entry.id)}
                              >
                                <Trash2 className="h-3.5 w-3.5 text-muted-foreground hover:text-destructive" />
                              </Button>
                            )}
                          </div>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminDashboardLayout>
  );
}
