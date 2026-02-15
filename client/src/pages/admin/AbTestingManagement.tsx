import { useEffect, useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  FlaskConical, Plus, Play, Pause, Trash2, Loader2,
  BarChart3, CheckCircle2, AlertTriangle, TrendingUp,
} from "lucide-react";

// Statistical significance calculation (z-test for proportions)
function calculateSignificance(
  visitorsA: number, conversionsA: number,
  visitorsB: number, conversionsB: number
): { significant: boolean; confidence: number; winner: "A" | "B" | "none" } {
  if (visitorsA < 10 || visitorsB < 10) return { significant: false, confidence: 0, winner: "none" };
  const pA = conversionsA / visitorsA;
  const pB = conversionsB / visitorsB;
  const pPool = (conversionsA + conversionsB) / (visitorsA + visitorsB);
  const se = Math.sqrt(pPool * (1 - pPool) * (1 / visitorsA + 1 / visitorsB));
  if (se === 0) return { significant: false, confidence: 0, winner: "none" };
  const z = Math.abs(pA - pB) / se;
  // z-score to confidence
  let confidence = 0;
  if (z >= 2.576) confidence = 99;
  else if (z >= 1.96) confidence = 95;
  else if (z >= 1.645) confidence = 90;
  else if (z >= 1.28) confidence = 80;
  else confidence = Math.round(z / 1.28 * 80);
  return {
    significant: confidence >= 95,
    confidence,
    winner: pA > pB ? "A" : pB > pA ? "B" : "none",
  };
}

export default function AbTestingManagement() {
  useEffect(() => {
    document.title = "A/B Testing - Admin Dashboard";
  }, []);

  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [newPage, setNewPage] = useState("/");
  const [newVariantA, setNewVariantA] = useState("Control");
  const [newVariantB, setNewVariantB] = useState("Variant B");
  const [error, setError] = useState<string | null>(null);

  const experimentsQuery = trpc.analytics.listExperiments.useQuery();
  const createExperiment = trpc.analytics.createExperiment.useMutation();
  const toggleExperiment = trpc.analytics.toggleExperiment.useMutation();
  const deleteExperiment = trpc.analytics.deleteExperiment.useMutation();
  const utils = trpc.useUtils();

  const experiments = experimentsQuery.data ?? [];
  const activeCount = experiments.filter((e: any) => e.status === "active").length;

  const handleCreate = async () => {
    setError(null);
    if (!newName.trim()) { setError("Experiment name is required"); return; }
    try {
      await createExperiment.mutateAsync({
        name: newName.trim(),
        page: newPage.trim(),
        variantAName: newVariantA.trim() || "Control",
        variantBName: newVariantB.trim() || "Variant B",
      });
      setShowCreate(false);
      setNewName("");
      setNewPage("/");
      setNewVariantA("Control");
      setNewVariantB("Variant B");
      utils.analytics.listExperiments.invalidate();
    } catch (err: any) {
      setError(err.message || "Failed to create experiment");
    }
  };

  const handleToggle = async (id: number, currentStatus: string) => {
    try {
      await toggleExperiment.mutateAsync({
        id,
        status: currentStatus === "active" ? "paused" : "active",
      });
      utils.analytics.listExperiments.invalidate();
    } catch (err: any) {
      setError(err.message || "Failed to toggle experiment");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this experiment? This action cannot be undone.")) return;
    try {
      await deleteExperiment.mutateAsync({ id });
      utils.analytics.listExperiments.invalidate();
    } catch (err: any) {
      setError(err.message || "Failed to delete experiment");
    }
  };

  const pages = ["/", "/features", "/pricing", "/methodology", "/about", "/resources", "/blog", "/contact"];

  if (experimentsQuery.isLoading) {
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
          <h1 className="text-2xl font-bold">A/B Testing</h1>
          <p className="text-muted-foreground mt-1">
            Create and manage experiments to optimize conversion rates.
          </p>
        </div>
        <Button onClick={() => setShowCreate(!showCreate)}>
          <Plus className="mr-2 h-4 w-4" />
          New Experiment
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-purple-100 dark:bg-purple-950/50 flex items-center justify-center">
              <FlaskConical className="h-5 w-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{experiments.length}</p>
              <p className="text-xs text-muted-foreground">Total Experiments</p>
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-950/50 flex items-center justify-center">
              <Play className="h-5 w-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{activeCount}</p>
              <p className="text-xs text-muted-foreground">Active</p>
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-100 dark:bg-amber-950/50 flex items-center justify-center">
              <TrendingUp className="h-5 w-5 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {experiments.filter((e: any) => e.status === "completed").length}
              </p>
              <p className="text-xs text-muted-foreground">Completed</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-3 p-4 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm dark:bg-red-950/30 dark:border-red-800 dark:text-red-300">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          <p>{error}</p>
          <button onClick={() => setError(null)} className="ml-auto">×</button>
        </div>
      )}

      {/* Create Form */}
      {showCreate && (
        <Card className="p-6 space-y-4">
          <h2 className="text-lg font-semibold">Create New Experiment</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-sm font-medium mb-1 block">Experiment Name</label>
              <Input
                placeholder="e.g., Homepage CTA Button Color"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Target Page</label>
              <select
                value={newPage}
                onChange={(e) => setNewPage(e.target.value)}
                className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
              >
                {pages.map((p) => (
                  <option key={p} value={p}>{p === "/" ? "Homepage" : p.slice(1).charAt(0).toUpperCase() + p.slice(2)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Variant A (Control)</label>
              <Input
                placeholder="Control"
                value={newVariantA}
                onChange={(e) => setNewVariantA(e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Variant B</label>
              <Input
                placeholder="Variant B"
                value={newVariantB}
                onChange={(e) => setNewVariantB(e.target.value)}
              />
            </div>
          </div>
          <div className="flex gap-3">
            <Button onClick={handleCreate} disabled={createExperiment.isPending}>
              {createExperiment.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Create Experiment
            </Button>
            <Button variant="ghost" onClick={() => setShowCreate(false)}>Cancel</Button>
          </div>
        </Card>
      )}

      {/* Experiments List */}
      {experiments.length === 0 ? (
        <Card className="p-12 text-center">
          <FlaskConical className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
          <h2 className="text-lg font-semibold mb-2">No Experiments Yet</h2>
          <p className="text-muted-foreground max-w-md mx-auto mb-4">
            Create your first A/B test to start optimizing your website's conversion rates.
          </p>
          <Button onClick={() => setShowCreate(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Create First Experiment
          </Button>
        </Card>
      ) : (
        <div className="space-y-4">
          {experiments.map((exp: any) => {
            const variantA = exp.variants?.[0];
            const variantB = exp.variants?.[1];
            const stats = variantA && variantB
              ? calculateSignificance(
                  variantA.visitors || 0, variantA.conversions || 0,
                  variantB.visitors || 0, variantB.conversions || 0
                )
              : null;
            const rateA = variantA && variantA.visitors > 0 ? ((variantA.conversions / variantA.visitors) * 100).toFixed(1) : "0.0";
            const rateB = variantB && variantB.visitors > 0 ? ((variantB.conversions / variantB.visitors) * 100).toFixed(1) : "0.0";

            return (
              <Card key={exp.id} className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-lg font-semibold">{exp.name}</h3>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        exp.status === "active"
                          ? "bg-green-100 text-green-800 dark:bg-green-950/50 dark:text-green-300"
                          : exp.status === "paused"
                          ? "bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300"
                          : "bg-secondary text-muted-foreground"
                      }`}>
                        {exp.status}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Page: {exp.page} · Created: {new Date(exp.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleToggle(exp.id, exp.status)}
                      disabled={toggleExperiment.isPending}
                    >
                      {exp.status === "active" ? (
                        <><Pause className="h-3.5 w-3.5 mr-1" /> Pause</>
                      ) : (
                        <><Play className="h-3.5 w-3.5 mr-1" /> Resume</>
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(exp.id)}
                      disabled={deleteExperiment.isPending}
                      className="text-red-600 border-red-200 hover:bg-red-50 dark:text-red-400 dark:border-red-800"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>

                {/* Variant Comparison */}
                {variantA && variantB && (
                  <div className="grid gap-4 sm:grid-cols-2 mb-4">
                    <div className={`p-4 rounded-lg border ${stats?.winner === "A" && stats.significant ? "border-green-300 bg-green-50/50 dark:border-green-800 dark:bg-green-950/20" : "border-border"}`}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">{variantA.name}</span>
                        {stats?.winner === "A" && stats.significant && (
                          <CheckCircle2 className="h-4 w-4 text-green-600" />
                        )}
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div>
                          <p className="text-lg font-bold">{variantA.visitors || 0}</p>
                          <p className="text-[10px] text-muted-foreground">Visitors</p>
                        </div>
                        <div>
                          <p className="text-lg font-bold">{variantA.conversions || 0}</p>
                          <p className="text-[10px] text-muted-foreground">Conversions</p>
                        </div>
                        <div>
                          <p className="text-lg font-bold">{rateA}%</p>
                          <p className="text-[10px] text-muted-foreground">Conv. Rate</p>
                        </div>
                      </div>
                    </div>
                    <div className={`p-4 rounded-lg border ${stats?.winner === "B" && stats.significant ? "border-green-300 bg-green-50/50 dark:border-green-800 dark:bg-green-950/20" : "border-border"}`}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">{variantB.name}</span>
                        {stats?.winner === "B" && stats.significant && (
                          <CheckCircle2 className="h-4 w-4 text-green-600" />
                        )}
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div>
                          <p className="text-lg font-bold">{variantB.visitors || 0}</p>
                          <p className="text-[10px] text-muted-foreground">Visitors</p>
                        </div>
                        <div>
                          <p className="text-lg font-bold">{variantB.conversions || 0}</p>
                          <p className="text-[10px] text-muted-foreground">Conversions</p>
                        </div>
                        <div>
                          <p className="text-lg font-bold">{rateB}%</p>
                          <p className="text-[10px] text-muted-foreground">Conv. Rate</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Statistical Significance */}
                {stats && (
                  <div className={`p-3 rounded-lg text-sm flex items-center gap-2 ${
                    stats.significant
                      ? "bg-green-50 border border-green-200 text-green-800 dark:bg-green-950/30 dark:border-green-800 dark:text-green-300"
                      : "bg-secondary/50 text-muted-foreground"
                  }`}>
                    <BarChart3 className="h-4 w-4 shrink-0" />
                    {stats.significant ? (
                      <span>
                        <strong>Statistically significant</strong> at {stats.confidence}% confidence.
                        {stats.winner !== "none" && ` ${stats.winner === "A" ? variantA?.name : variantB?.name} is the winner.`}
                      </span>
                    ) : (
                      <span>
                        Not yet significant ({stats.confidence}% confidence). Need more data to determine a winner.
                      </span>
                    )}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {/* Info */}
      <Card className="p-4 bg-secondary/30 border-border/50">
        <h3 className="text-sm font-semibold mb-2">How A/B Testing Works</h3>
        <ul className="text-xs text-muted-foreground space-y-1">
          <li>• Each experiment splits visitors between two variants on the target page.</li>
          <li>• Visitors are randomly assigned and see the same variant on return visits.</li>
          <li>• Conversions are tracked when users complete key actions (form submissions, CTA clicks).</li>
          <li>• Results are considered statistically significant at 95% confidence level.</li>
          <li>• Minimum ~100 visitors per variant recommended for reliable results.</li>
        </ul>
      </Card>
    </div>
  );
}
