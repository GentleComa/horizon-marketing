import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Loader2, RotateCcw, Save } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { BRAND } from "@/lib/constants";
import {
  SITE_CONTENT_DEFAULTS,
  type ContentBlock,
} from "@/lib/site-content-defaults";

type Page = "home" | "about" | "features" | "pricing";
const PAGES: Page[] = ["home", "about", "features", "pricing"];
const PAGE_LABELS: Record<Page, string> = {
  home: "Home",
  about: "About",
  features: "Features",
  pricing: "Pricing",
};

/** Extract all default blocks for a given page prefix */
function blocksForPage(page: Page): Array<[string, ContentBlock]> {
  return Object.entries(SITE_CONTENT_DEFAULTS).filter(([key]) =>
    key.startsWith(`${page}.`)
  );
}

/** A single editable content block card */
function ContentBlockCard({
  contentKey,
  block,
  dbRow,
  onSaved,
}: {
  contentKey: string;
  block: ContentBlock;
  dbRow: { id: number; value: string } | undefined;
  onSaved: () => void;
}) {
  const [value, setValue] = useState(dbRow?.value ?? block.defaultValue);
  const isOverridden = !!dbRow;
  const isDirty = value !== (dbRow?.value ?? block.defaultValue);

  const utils = trpc.useUtils();

  const create = trpc.admin.createContent.useMutation({
    onSuccess: () => {
      toast.success(`"${block.label}" saved`);
      utils.admin.listContent.invalidate();
      onSaved();
    },
    onError: () => toast.error(`Failed to save "${block.label}"`),
  });

  const update = trpc.admin.updateContent.useMutation({
    onSuccess: () => {
      toast.success(`"${block.label}" updated`);
      utils.admin.listContent.invalidate();
      onSaved();
    },
    onError: () => toast.error(`Failed to update "${block.label}"`),
  });

  const remove = trpc.admin.deleteContent.useMutation({
    onSuccess: () => {
      toast.success(`"${block.label}" reset to default`);
      setValue(block.defaultValue);
      utils.admin.listContent.invalidate();
      onSaved();
    },
    onError: () => toast.error(`Failed to reset "${block.label}"`),
  });

  const isBusy = create.isPending || update.isPending || remove.isPending;

  function handleSave() {
    const [page, section] = contentKey.split(".");
    if (dbRow) {
      update.mutate({ id: dbRow.id, value });
    } else {
      create.mutate({
        key: contentKey,
        type: "text",
        page,
        section,
        value,
        label: block.label,
      });
    }
  }

  function handleReset() {
    if (dbRow) {
      remove.mutate({ id: dbRow.id });
    }
  }

  return (
    <Card className="p-5 space-y-3 border-border/60">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold">{block.label}</p>
          <code className="text-xs text-muted-foreground">{contentKey}</code>
        </div>
        {isOverridden ? (
          <Badge
            variant="secondary"
            className="text-xs shrink-0"
            style={{ color: BRAND.gold }}
          >
            Override active
          </Badge>
        ) : (
          <Badge
            variant="outline"
            className="text-xs shrink-0 text-muted-foreground"
          >
            Using default
          </Badge>
        )}
      </div>

      <Textarea
        value={value}
        onChange={e => setValue(e.target.value)}
        rows={value.length > 80 ? 3 : 2}
        className="text-sm font-mono resize-none"
        disabled={isBusy}
      />

      <div className="flex justify-end gap-2">
        {isOverridden && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleReset}
            disabled={isBusy}
            className="text-muted-foreground"
          >
            {remove.isPending ? (
              <Loader2 className="h-3 w-3 animate-spin mr-1" />
            ) : (
              <RotateCcw className="h-3 w-3 mr-1" />
            )}
            Reset to default
          </Button>
        )}
        <Button
          size="sm"
          onClick={handleSave}
          disabled={isBusy || !isDirty}
          className="text-white"
          style={{ backgroundColor: BRAND.gold }}
        >
          {create.isPending || update.isPending ? (
            <Loader2 className="h-3 w-3 animate-spin mr-1" />
          ) : (
            <Save className="h-3 w-3 mr-1" />
          )}
          Save
        </Button>
      </div>
    </Card>
  );
}

export default function ContentEditor() {
  const [activePage, setActivePage] = useState<Page>("home");

  const { data: allRows, isLoading } = trpc.admin.listContent.useQuery();

  // Map DB rows by key for quick lookup
  const rowsByKey = (allRows ?? []).reduce<
    Record<string, { id: number; value: string }>
  >((acc, row) => {
    acc[row.key] = { id: row.id, value: row.value };
    return acc;
  }, {});

  const blocks = blocksForPage(activePage);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Page Content</h1>
        <p className="text-muted-foreground text-sm">
          Edit key text blocks on public pages. Changes go live immediately — no
          deploy needed.
        </p>
      </div>

      {/* Page tabs */}
      <div className="flex gap-1 border-b border-border">
        {PAGES.map(page => (
          <button
            key={page}
            onClick={() => setActivePage(page)}
            className={`px-4 py-2.5 text-sm font-medium rounded-t-lg transition-colors ${
              activePage === page
                ? "text-white shadow-sm"
                : "text-muted-foreground hover:text-foreground hover:bg-secondary"
            }`}
            style={
              activePage === page ? { backgroundColor: BRAND.gold } : undefined
            }
          >
            {PAGE_LABELS[page]}
          </button>
        ))}
      </div>

      {/* Block cards */}
      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {blocks.map(([key, block]) => (
            <ContentBlockCard
              key={key}
              contentKey={key}
              block={block}
              dbRow={rowsByKey[key]}
              onSaved={() => {}}
            />
          ))}
        </div>
      )}
    </div>
  );
}
