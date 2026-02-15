import { useEffect, useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Settings, Image, Type, Save, Loader2, CheckCircle2,
  AlertTriangle, Plus, Trash2, Edit3, Eye,
} from "lucide-react";

interface ContentItem {
  id?: number;
  key: string;
  type: "text" | "image" | "html";
  page: string;
  section: string;
  value: string;
  label: string;
}

export default function ContentManager() {
  useEffect(() => {
    document.title = "Content Manager - Admin Dashboard";
  }, []);

  const [activeTab, setActiveTab] = useState<"text" | "images" | "features">("text");
  const [editingItem, setEditingItem] = useState<ContentItem | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const contentQuery = trpc.admin.listContent.useQuery();
  const updateContent = trpc.admin.updateContent.useMutation();
  const createContent = trpc.admin.createContent.useMutation();
  const deleteContent = trpc.admin.deleteContent.useMutation();
  const utils = trpc.useUtils();

  const content = contentQuery.data ?? [];

  const filteredContent = content.filter((c: any) => {
    if (activeTab === "text") return c.type === "text" || c.type === "html";
    if (activeTab === "images") return c.type === "image";
    return true;
  });

  const handleSave = async (item: ContentItem) => {
    setError(null);
    try {
      if (item.id) {
        await updateContent.mutateAsync({ id: item.id, value: item.value });
      } else {
        await createContent.mutateAsync({
          key: item.key,
          type: item.type,
          page: item.page,
          section: item.section,
          value: item.value,
          label: item.label,
        });
      }
      setSuccessMessage(`Content "${item.label}" saved successfully.`);
      setEditingItem(null);
      utils.admin.listContent.invalidate();
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: any) {
      setError(err.message || "Failed to save content");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this content item?")) return;
    try {
      await deleteContent.mutateAsync({ id });
      utils.admin.listContent.invalidate();
      setSuccessMessage("Content item deleted.");
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: any) {
      setError(err.message || "Failed to delete content");
    }
  };

  const pages = ["home", "features", "pricing", "methodology", "about", "resources", "blog", "contact"];

  const tabs = [
    { key: "text" as const, label: "Text Content", icon: Type },
    { key: "images" as const, label: "Images", icon: Image },
    { key: "features" as const, label: "Site Features", icon: Settings },
  ];

  if (contentQuery.isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Content Manager</h1>
          <p className="text-muted-foreground mt-1">
            Update website text, images, and feature settings from one place.
          </p>
        </div>
        <Button onClick={() => setEditingItem({
          key: "",
          type: activeTab === "images" ? "image" : "text",
          page: "home",
          section: "",
          value: "",
          label: "",
        })}>
          <Plus className="mr-2 h-4 w-4" />
          Add Content
        </Button>
      </div>

      {/* Messages */}
      {successMessage && (
        <div className="flex items-center gap-3 p-4 rounded-lg bg-green-50 border border-green-200 text-green-800 text-sm dark:bg-green-950/30 dark:border-green-800 dark:text-green-300">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <p>{successMessage}</p>
        </div>
      )}
      {error && (
        <div className="flex items-center gap-3 p-4 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm dark:bg-red-950/30 dark:border-red-800 dark:text-red-300">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          <p>{error}</p>
          <button onClick={() => setError(null)} className="ml-auto">×</button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 border-b border-border pb-2">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-t-lg text-sm font-medium transition-colors ${
              activeTab === tab.key
                ? "bg-card border border-border border-b-0 text-foreground -mb-[1px]"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <tab.icon className="h-4 w-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Edit Modal */}
      {editingItem && (
        <Card className="p-6 space-y-4 border-2 border-amber-300 dark:border-amber-700">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Edit3 className="h-5 w-5" />
            {editingItem.id ? "Edit Content" : "Add New Content"}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-sm font-medium mb-1 block">Label</label>
              <Input
                placeholder="e.g., Hero Title"
                value={editingItem.label}
                onChange={(e) => setEditingItem({ ...editingItem, label: e.target.value })}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Key (unique identifier)</label>
              <Input
                placeholder="e.g., home.hero.title"
                value={editingItem.key}
                onChange={(e) => setEditingItem({ ...editingItem, key: e.target.value })}
                disabled={!!editingItem.id}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Page</label>
              <select
                value={editingItem.page}
                onChange={(e) => setEditingItem({ ...editingItem, page: e.target.value })}
                className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
              >
                {pages.map((p) => (
                  <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Type</label>
              <select
                value={editingItem.type}
                onChange={(e) => setEditingItem({ ...editingItem, type: e.target.value as any })}
                className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
              >
                <option value="text">Text</option>
                <option value="image">Image URL</option>
                <option value="html">HTML</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Section</label>
              <Input
                placeholder="e.g., hero, features, pricing"
                value={editingItem.section}
                onChange={(e) => setEditingItem({ ...editingItem, section: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">Value</label>
            {editingItem.type === "html" ? (
              <textarea
                value={editingItem.value}
                onChange={(e) => setEditingItem({ ...editingItem, value: e.target.value })}
                className="w-full min-h-[120px] px-3 py-2 rounded-md border border-input bg-background text-sm font-mono"
                placeholder="Enter HTML content..."
              />
            ) : editingItem.type === "image" ? (
              <div className="space-y-2">
                <Input
                  placeholder="https://example.com/image.jpg"
                  value={editingItem.value}
                  onChange={(e) => setEditingItem({ ...editingItem, value: e.target.value })}
                />
                {editingItem.value && (
                  <div className="border rounded-lg p-2 bg-secondary/30">
                    <img
                      src={editingItem.value}
                      alt="Preview"
                      className="max-h-32 rounded object-contain"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                    />
                  </div>
                )}
              </div>
            ) : (
              <textarea
                value={editingItem.value}
                onChange={(e) => setEditingItem({ ...editingItem, value: e.target.value })}
                className="w-full min-h-[80px] px-3 py-2 rounded-md border border-input bg-background text-sm"
                placeholder="Enter text content..."
              />
            )}
          </div>
          <div className="flex gap-3">
            <Button onClick={() => handleSave(editingItem)} disabled={updateContent.isPending || createContent.isPending}>
              {(updateContent.isPending || createContent.isPending) ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Save className="mr-2 h-4 w-4" />
              )}
              Save
            </Button>
            <Button variant="ghost" onClick={() => setEditingItem(null)}>Cancel</Button>
          </div>
        </Card>
      )}

      {/* Content List */}
      {filteredContent.length === 0 ? (
        <Card className="p-12 text-center">
          <Settings className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
          <h2 className="text-lg font-semibold mb-2">No Content Items</h2>
          <p className="text-muted-foreground max-w-md mx-auto mb-4">
            {activeTab === "features"
              ? "Add feature toggles and site configuration settings."
              : `Add ${activeTab === "images" ? "image" : "text"} content items to manage from here.`}
          </p>
          <Button onClick={() => setEditingItem({
            key: "",
            type: activeTab === "images" ? "image" : "text",
            page: "home",
            section: "",
            value: "",
            label: "",
          })}>
            <Plus className="mr-2 h-4 w-4" />
            Add First Item
          </Button>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredContent.map((item: any) => (
            <Card key={item.id} className="p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-medium text-sm">{item.label}</h3>
                    <span className="px-1.5 py-0.5 rounded text-[10px] bg-secondary text-muted-foreground">
                      {item.page}
                    </span>
                    <span className="px-1.5 py-0.5 rounded text-[10px] bg-secondary text-muted-foreground">
                      {item.type}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mb-1">Key: {item.key}</p>
                  {item.type === "image" ? (
                    <div className="flex items-center gap-2">
                      <img
                        src={item.value}
                        alt={item.label}
                        className="h-10 w-16 rounded object-cover border"
                        onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                      />
                      <span className="text-xs text-muted-foreground truncate">{item.value}</span>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground truncate">{item.value}</p>
                  )}
                </div>
                <div className="flex gap-2 shrink-0">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setEditingItem(item)}
                  >
                    <Edit3 className="h-3.5 w-3.5 mr-1" />
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(item.id)}
                    className="text-red-600 border-red-200 hover:bg-red-50 dark:text-red-400 dark:border-red-800"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Info */}
      <Card className="p-4 bg-secondary/30 border-border/50">
        <h3 className="text-sm font-semibold mb-2">How Content Management Works</h3>
        <ul className="text-xs text-muted-foreground space-y-1">
          <li>• Add content items with unique keys that map to specific elements on each page.</li>
          <li>• Text items update headings, paragraphs, and button labels across the site.</li>
          <li>• Image items update hero images, logos, and visual assets via URL.</li>
          <li>• Changes are saved to the database and reflected on the live site immediately.</li>
          <li>• Use the "Site Features" tab to toggle features like social proof sections or seasonal banners.</li>
        </ul>
      </Card>
    </div>
  );
}
