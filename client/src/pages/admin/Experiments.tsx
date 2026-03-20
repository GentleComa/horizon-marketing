import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FlaskConical, Loader2, Plus, Trash2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { BRAND } from "@/lib/constants";

type ExperimentStatus = "draft" | "running" | "paused" | "completed";

const STATUS_BADGE: Record<
  ExperimentStatus,
  { label: string; className: string }
> = {
  draft: {
    label: "Draft",
    className:
      "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200 border-0",
  },
  running: {
    label: "Running",
    className:
      "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-0",
  },
  paused: {
    label: "Paused",
    className:
      "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 border-0",
  },
  completed: {
    label: "Completed",
    className:
      "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 border-0",
  },
};

function StatNote({
  variants,
}: {
  variants: {
    name: string;
    isControl: boolean;
    visitors: number;
    conversions: number;
  }[];
}) {
  const control = variants.find(v => v.isControl);
  const challenger = variants.find(v => !v.isControl);
  const totalVisitors = variants.reduce((s, v) => s + v.visitors, 0);

  if (!control || !challenger) return null;

  if (totalVisitors < 100) {
    return (
      <p className="text-xs text-muted-foreground mt-2">
        Need more data ({totalVisitors} visitor{totalVisitors !== 1 ? "s" : ""}{" "}
        so far)
      </p>
    );
  }

  const controlRate =
    control.visitors > 0 ? control.conversions / control.visitors : 0;
  const challengerRate =
    challenger.visitors > 0 ? challenger.conversions / challenger.visitors : 0;

  if (controlRate === 0) {
    return (
      <p className="text-xs text-muted-foreground mt-2">
        No conversions recorded yet
      </p>
    );
  }

  const lift = ((challengerRate - controlRate) / controlRate) * 100;

  if (Math.abs(lift) < 1) {
    return (
      <p className="text-xs text-muted-foreground mt-2">
        No significant difference detected
      </p>
    );
  }

  return (
    <p
      className={`text-xs mt-2 font-medium ${lift > 0 ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}
    >
      {challenger.name} shows {lift > 0 ? "+" : ""}
      {lift.toFixed(1)}% lift
    </p>
  );
}

function CreateExperimentDialog({ onCreated }: { onCreated: () => void }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [page, setPage] = useState("");
  const [variantAName, setVariantAName] = useState("Control");
  const [variantBName, setVariantBName] = useState("Variant B");

  const createMutation = trpc.analytics.createExperiment.useMutation({
    onSuccess: () => {
      setOpen(false);
      setName("");
      setPage("");
      setVariantAName("Control");
      setVariantBName("Variant B");
      onCreated();
    },
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    createMutation.mutate({ name, page, variantAName, variantBName });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button style={{ backgroundColor: BRAND.gold }} className="text-white">
          <Plus className="mr-2 h-4 w-4" />
          New Experiment
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create Experiment</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Experiment Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Hero CTA Button Test"
              className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/50"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Page URL</label>
            <input
              type="text"
              required
              value={page}
              onChange={e => setPage(e.target.value)}
              placeholder="e.g. /pricing"
              className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/50"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Control Name</label>
              <input
                type="text"
                required
                value={variantAName}
                onChange={e => setVariantAName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/50"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Variant Name</label>
              <input
                type="text"
                required
                value={variantBName}
                onChange={e => setVariantBName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/50"
              />
            </div>
          </div>
          {createMutation.error && (
            <p className="text-sm text-destructive">
              {createMutation.error.message}
            </p>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={createMutation.isPending}
              style={{ backgroundColor: BRAND.gold }}
              className="text-white"
            >
              {createMutation.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Create
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function Experiments() {
  useEffect(() => {
    document.title = "A/B Experiments - Admin Dashboard";
  }, []);

  const utils = trpc.useUtils();
  const { data: experiments, isLoading } =
    trpc.analytics.listExperiments.useQuery();

  const toggleMutation = trpc.analytics.toggleExperiment.useMutation({
    onSuccess: () => utils.analytics.listExperiments.invalidate(),
  });

  const deleteMutation = trpc.analytics.deleteExperiment.useMutation({
    onSuccess: () => utils.analytics.listExperiments.invalidate(),
  });

  function handleDelete(id: number, name: string) {
    if (!window.confirm(`Delete experiment "${name}"? This cannot be undone.`))
      return;
    deleteMutation.mutate({ id });
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const exps = experiments ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold mb-1">A/B Experiments</h1>
          <p className="text-muted-foreground">
            Manage and monitor your A/B tests
          </p>
        </div>
        <CreateExperimentDialog
          onCreated={() => utils.analytics.listExperiments.invalidate()}
        />
      </div>

      {exps.length === 0 ? (
        <Card className="p-12 text-center">
          <FlaskConical className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <h2 className="text-lg font-semibold mb-2">No experiments yet</h2>
          <p className="text-sm text-muted-foreground mb-6">
            Create your first experiment to start A/B testing.
          </p>
          <CreateExperimentDialog
            onCreated={() => utils.analytics.listExperiments.invalidate()}
          />
        </Card>
      ) : (
        <div className="space-y-4">
          {exps.map(exp => {
            const statusInfo =
              STATUS_BADGE[exp.status as ExperimentStatus] ??
              STATUS_BADGE.draft;

            return (
              <Card key={exp.id} className="p-6 space-y-4">
                {/* Header */}
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-lg font-semibold">{exp.name}</h2>
                      <Badge className={statusInfo.className}>
                        {statusInfo.label}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mt-0.5">
                      {exp.page}
                    </p>
                  </div>
                </div>

                {/* Variant table */}
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Variant</TableHead>
                      <TableHead className="text-right">Visitors</TableHead>
                      <TableHead className="text-right">Conversions</TableHead>
                      <TableHead className="text-right">Conv. Rate</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {exp.variants.map(v => {
                      const rate =
                        v.visitors > 0
                          ? ((v.conversions / v.visitors) * 100).toFixed(1)
                          : "—";
                      return (
                        <TableRow key={v.id}>
                          <TableCell className="font-medium">
                            {v.name}
                            {v.isControl && (
                              <span className="ml-1.5 text-xs text-muted-foreground">
                                (Control)
                              </span>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            {v.visitors}
                          </TableCell>
                          <TableCell className="text-right">
                            {v.conversions}
                          </TableCell>
                          <TableCell className="text-right">
                            {rate === "—" ? rate : `${rate}%`}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>

                <StatNote variants={exp.variants} />

                {/* Actions */}
                <div className="flex items-center gap-3 pt-1">
                  <Select
                    value={exp.status}
                    onValueChange={(val: ExperimentStatus) =>
                      toggleMutation.mutate({ id: exp.id, status: val })
                    }
                  >
                    <SelectTrigger className="w-36">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="draft">Draft</SelectItem>
                      <SelectItem value="running">Running</SelectItem>
                      <SelectItem value="paused">Paused</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                    </SelectContent>
                  </Select>

                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                    onClick={() => handleDelete(exp.id, exp.name)}
                    disabled={deleteMutation.isPending}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
