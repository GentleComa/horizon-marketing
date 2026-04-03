import { useEffect, useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { BRAND } from "@/lib/constants";
import { toast } from "sonner";
import { Copy, Trash2, Link2, Loader2 } from "lucide-react";

const SOURCES = [
  { value: "linkedin", label: "LinkedIn" },
  { value: "twitter", label: "Twitter / X" },
  { value: "google", label: "Google Ads" },
  { value: "meta", label: "Meta Ads" },
  { value: "newsletter", label: "Newsletter" },
  { value: "email", label: "Email" },
] as const;

const MEDIUMS = [
  { value: "social", label: "Social (organic)" },
  { value: "cpc", label: "Paid (CPC)" },
  { value: "email", label: "Email" },
  { value: "display", label: "Display" },
] as const;

const PAGES = [
  { value: "/", label: "Homepage" },
  { value: "/pricing", label: "Pricing" },
  { value: "/features", label: "Features" },
  { value: "/about", label: "About" },
  { value: "/resources", label: "Resources" },
  { value: "/blog", label: "Blog" },
  { value: "/contact", label: "Contact" },
  { value: "/demo", label: "Demo" },
  {
    value: "https://horizon.startupanthology.com/auth?plan=beta",
    label: "Join Beta",
  },
] as const;

const BASE = "https://startupanthology.com";

interface FormState {
  page: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  utmContent: string;
  utmTerm: string;
  slug: string;
}

const EMPTY_FORM: FormState = {
  page: "/",
  utmSource: "",
  utmMedium: "",
  utmCampaign: "",
  utmContent: "",
  utmTerm: "",
  slug: "",
};

function buildDestination(form: FormState): string {
  const base = form.page.startsWith("https://")
    ? new URL(form.page)
    : new URL(`${BASE}${form.page}`);
  if (form.utmSource) base.searchParams.set("utm_source", form.utmSource);
  if (form.utmMedium) base.searchParams.set("utm_medium", form.utmMedium);
  if (form.utmCampaign) base.searchParams.set("utm_campaign", form.utmCampaign);
  if (form.utmContent) base.searchParams.set("utm_content", form.utmContent);
  if (form.utmTerm) base.searchParams.set("utm_term", form.utmTerm);
  return base.toString();
}

function suggestSlug(form: FormState): string {
  return [form.utmSource, form.utmCampaign]
    .filter(Boolean)
    .join("-")
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 50);
}

function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function AdminLinks() {
  useEffect(() => {
    document.title = "UTM Links - Admin";
  }, []);

  const utils = trpc.useUtils();
  const { data: links = [], isLoading } = trpc.links.list.useQuery();

  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [slugEdited, setSlugEdited] = useState(false);
  const [slugError, setSlugError] = useState("");

  const destination = buildDestination(form);
  const shortUrl = form.slug ? `${BASE}/go/${form.slug}` : "";

  // Auto-suggest slug when source/campaign change (unless user manually edited it)
  useEffect(() => {
    if (!slugEdited) {
      setForm(f => ({ ...f, slug: suggestSlug(f) }));
    }
  }, [form.utmSource, form.utmCampaign, slugEdited]);

  const createMutation = trpc.links.create.useMutation({
    onSuccess: () => {
      toast.success("Short link created");
      utils.links.list.invalidate();
      setForm(EMPTY_FORM);
      setSlugEdited(false);
      setSlugError("");
    },
    onError: err => {
      if (
        err.message.toLowerCase().includes("unique") ||
        err.message.toLowerCase().includes("duplicate")
      ) {
        setSlugError("Slug already taken — choose a different one");
      } else {
        toast.error(err.message);
      }
    },
  });

  const deleteMutation = trpc.links.delete.useMutation({
    onSuccess: () => {
      toast.success("Link deleted");
      utils.links.list.invalidate();
    },
    onError: err => toast.error(err.message),
  });

  function handleSlugChange(val: string) {
    setSlugEdited(true);
    setSlugError("");
    setForm(f => ({
      ...f,
      slug: val.toLowerCase().replace(/[^a-z0-9-]/g, "-"),
    }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSlugError("");
    if (!form.utmSource || !form.utmMedium || !form.utmCampaign || !form.slug) {
      toast.error("Source, medium, campaign, and slug are required");
      return;
    }
    if (!/^[a-z0-9-]+$/.test(form.slug)) {
      setSlugError(
        "Slug can only contain lowercase letters, numbers, and hyphens"
      );
      return;
    }
    createMutation.mutate({
      slug: form.slug,
      destination,
      utmSource: form.utmSource,
      utmMedium: form.utmMedium,
      utmCampaign: form.utmCampaign,
      utmContent: form.utmContent || undefined,
      utmTerm: form.utmTerm || undefined,
    });
  }

  function copyToClipboard(text: string) {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard");
  }

  const selectClass =
    "w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring";

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold mb-1">UTM Links</h1>
        <p className="text-muted-foreground text-sm">
          Create short links with UTM tracking for your marketing campaigns.
        </p>
      </div>

      {/* Create form */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold mb-5">Create Short Link</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Row 1: Page + Source + Medium */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">
                Destination page
              </label>
              <select
                className={selectClass}
                value={form.page}
                onChange={e => setForm(f => ({ ...f, page: e.target.value }))}
              >
                {PAGES.map(p => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">
                Source <span className="text-destructive">*</span>
              </label>
              <select
                className={selectClass}
                value={form.utmSource}
                onChange={e =>
                  setForm(f => ({ ...f, utmSource: e.target.value }))
                }
              >
                <option value="">Select source…</option>
                {SOURCES.map(s => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">
                Medium <span className="text-destructive">*</span>
              </label>
              <select
                className={selectClass}
                value={form.utmMedium}
                onChange={e =>
                  setForm(f => ({ ...f, utmMedium: e.target.value }))
                }
              >
                <option value="">Select medium…</option>
                {MEDIUMS.map(m => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Row 2: Campaign + Content + Term */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">
                Campaign <span className="text-destructive">*</span>
              </label>
              <Input
                placeholder="launch-2026-04"
                value={form.utmCampaign}
                onChange={e =>
                  setForm(f => ({
                    ...f,
                    utmCampaign: e.target.value
                      .toLowerCase()
                      .replace(/\s+/g, "-"),
                  }))
                }
              />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">
                Content{" "}
                <span className="text-muted-foreground/60">(optional)</span>
              </label>
              <Input
                placeholder="cta-button"
                value={form.utmContent}
                onChange={e =>
                  setForm(f => ({ ...f, utmContent: e.target.value }))
                }
              />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">
                Term{" "}
                <span className="text-muted-foreground/60">
                  (paid search only)
                </span>
              </label>
              <Input
                placeholder="financial forecasting"
                value={form.utmTerm}
                onChange={e =>
                  setForm(f => ({ ...f, utmTerm: e.target.value }))
                }
              />
            </div>
          </div>

          {/* Row 3: Slug */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">
                Short slug <span className="text-destructive">*</span>
              </label>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground shrink-0">
                  /go/
                </span>
                <Input
                  placeholder="li-launch-apr"
                  value={form.slug}
                  onChange={e => handleSlugChange(e.target.value)}
                  className={slugError ? "border-destructive" : ""}
                />
              </div>
              {slugError && (
                <p className="text-xs text-destructive mt-1">{slugError}</p>
              )}
            </div>
          </div>

          {/* Preview */}
          {(form.utmSource || form.utmCampaign) && (
            <div className="rounded-lg bg-secondary/40 p-4 space-y-2 text-sm">
              <div className="flex items-start gap-2">
                <span className="text-muted-foreground shrink-0 w-28">
                  Full URL:
                </span>
                <span className="font-mono text-xs break-all">
                  {destination}
                </span>
              </div>
              {shortUrl && (
                <div className="flex items-start gap-2">
                  <span className="text-muted-foreground shrink-0 w-28">
                    Short link:
                  </span>
                  <span
                    className="font-mono text-xs font-semibold"
                    style={{ color: BRAND.gold }}
                  >
                    {shortUrl}
                  </span>
                </div>
              )}
            </div>
          )}

          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={createMutation.isPending}
              className="text-white"
              style={{ backgroundColor: BRAND.gold }}
            >
              {createMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <Link2 className="h-4 w-4 mr-2" />
              )}
              Create Link
            </Button>
          </div>
        </form>
      </Card>

      {/* Links table */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold mb-4">
          All Links{" "}
          <span className="text-sm font-normal text-muted-foreground">
            ({links.length})
          </span>
        </h2>
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : links.length === 0 ? (
          <p className="text-sm text-muted-foreground py-8 text-center">
            No links yet. Create your first short link above.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="pb-2 font-medium">Short URL</th>
                  <th className="pb-2 font-medium">Campaign</th>
                  <th className="pb-2 font-medium">Source</th>
                  <th className="pb-2 font-medium">Medium</th>
                  <th className="pb-2 font-medium text-right">Clicks</th>
                  <th className="pb-2 font-medium text-right">Created</th>
                  <th className="pb-2" />
                </tr>
              </thead>
              <tbody>
                {links.map(link => {
                  const url = `${BASE}/go/${link.slug}`;
                  return (
                    <tr key={link.id} className="border-b last:border-0">
                      <td className="py-2.5">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-xs">{url}</span>
                          <button
                            onClick={() => copyToClipboard(url)}
                            className="text-muted-foreground hover:text-foreground transition-colors"
                            title="Copy"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                      <td className="py-2.5 text-muted-foreground">
                        {link.utmCampaign}
                      </td>
                      <td className="py-2.5 text-muted-foreground">
                        {link.utmSource}
                      </td>
                      <td className="py-2.5 text-muted-foreground">
                        {link.utmMedium}
                      </td>
                      <td className="py-2.5 text-right font-medium">
                        {link.clicks.toLocaleString()}
                      </td>
                      <td className="py-2.5 text-right text-muted-foreground">
                        {formatDate(link.createdAt)}
                      </td>
                      <td className="py-2.5 text-right">
                        <button
                          onClick={() => {
                            if (
                              confirm(
                                `Delete /go/${link.slug}? This cannot be undone.`
                              )
                            ) {
                              deleteMutation.mutate({ id: link.id });
                            }
                          }}
                          className="text-muted-foreground hover:text-destructive transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
