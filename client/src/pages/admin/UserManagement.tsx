import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Users, ShieldCheck, ShieldOff, UserPlus, UserMinus,
  Loader2, Search, CheckCircle2, AlertTriangle,
} from "lucide-react";
import { Input } from "@/components/ui/input";

export default function UserManagement() {
  const { user: currentUser } = useAuth();
  const [search, setSearch] = useState("");
  const [actionMessage, setActionMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const usersQuery = trpc.admin.listUsers.useQuery();
  const promoteUser = trpc.admin.promoteUser.useMutation();
  const demoteUser = trpc.admin.demoteUser.useMutation();
  const utils = trpc.useUtils();

  const handlePromote = async (userId: number, userName: string | null) => {
    setActionMessage(null);
    try {
      await promoteUser.mutateAsync({ userId });
      setActionMessage({ type: "success", text: `${userName || "User"} has been promoted to admin.` });
      utils.admin.listUsers.invalidate();
    } catch (err: any) {
      setActionMessage({ type: "error", text: err.message || "Failed to promote user" });
    }
  };

  const handleDemote = async (userId: number, userName: string | null) => {
    setActionMessage(null);
    try {
      await demoteUser.mutateAsync({ userId });
      setActionMessage({ type: "success", text: `${userName || "User"} has been demoted to regular user.` });
      utils.admin.listUsers.invalidate();
    } catch (err: any) {
      setActionMessage({ type: "error", text: err.message || "Failed to demote user" });
    }
  };

  const filteredUsers = usersQuery.data?.filter((u) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      u.name?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      u.role.toLowerCase().includes(q)
    );
  }) ?? [];

  const adminCount = usersQuery.data?.filter((u) => u.role === "admin").length ?? 0;
  const totalCount = usersQuery.data?.length ?? 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">User Management</h1>
        <p className="text-muted-foreground mt-1">
          Manage user roles and admin access for the Horizon dashboard.
        </p>
      </div>

      {/* Action Message */}
      {actionMessage && (
        <div className={`flex items-center gap-3 p-4 rounded-lg border text-sm ${
          actionMessage.type === "success"
            ? "bg-green-50 border-green-200 text-green-800 dark:bg-green-950/30 dark:border-green-800 dark:text-green-300"
            : "bg-red-50 border-red-200 text-red-800 dark:bg-red-950/30 dark:border-red-800 dark:text-red-300"
        }`}>
          {actionMessage.type === "success" ? (
            <CheckCircle2 className="h-5 w-5 shrink-0" />
          ) : (
            <AlertTriangle className="h-5 w-5 shrink-0" />
          )}
          <p>{actionMessage.text}</p>
          <button onClick={() => setActionMessage(null)} className="ml-auto">×</button>
        </div>
      )}

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-950/50 flex items-center justify-center">
              <Users className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{totalCount}</p>
              <p className="text-xs text-muted-foreground">Total Users</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-100 dark:bg-amber-950/50 flex items-center justify-center">
              <ShieldCheck className="h-5 w-5 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{adminCount}</p>
              <p className="text-xs text-muted-foreground">Admins</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-950/50 flex items-center justify-center">
              <Users className="h-5 w-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{totalCount - adminCount}</p>
              <p className="text-xs text-muted-foreground">Regular Users</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search users by name, email, or role..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Users Table */}
      <Card className="overflow-hidden">
        {usersQuery.isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-secondary/30">
                  <th className="text-left p-3 font-medium text-muted-foreground">User</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Email</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Role</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">MFA</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Last Sign In</th>
                  <th className="text-right p-3 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => {
                  const isCurrentUser = u.id === currentUser?.id;
                  return (
                    <tr key={u.id} className="border-b last:border-0 hover:bg-secondary/20 transition-colors">
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-xs font-medium">
                            {u.name?.charAt(0)?.toUpperCase() || "?"}
                          </div>
                          <div>
                            <p className="font-medium">
                              {u.name || "Unknown"}
                              {isCurrentUser && (
                                <span className="ml-2 text-xs text-muted-foreground">(you)</span>
                              )}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="p-3 text-muted-foreground">{u.email || "—"}</td>
                      <td className="p-3">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                          u.role === "admin"
                            ? "bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300"
                            : "bg-secondary text-muted-foreground"
                        }`}>
                          {u.role === "admin" ? <ShieldCheck className="h-3 w-3" /> : null}
                          {u.role}
                        </span>
                      </td>
                      <td className="p-3">
                        {u.mfaEnabled ? (
                          <span className="inline-flex items-center gap-1 text-green-600 dark:text-green-400 text-xs">
                            <ShieldCheck className="h-3 w-3" /> Enabled
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground">Disabled</span>
                        )}
                      </td>
                      <td className="p-3 text-muted-foreground text-xs">
                        {u.lastSignedIn ? new Date(u.lastSignedIn).toLocaleDateString() : "Never"}
                      </td>
                      <td className="p-3 text-right">
                        {isCurrentUser ? (
                          <span className="text-xs text-muted-foreground">—</span>
                        ) : u.role === "admin" ? (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDemote(u.id, u.name)}
                            disabled={demoteUser.isPending}
                            className="text-red-600 border-red-200 hover:bg-red-50 dark:text-red-400 dark:border-red-800"
                          >
                            <UserMinus className="h-3.5 w-3.5 mr-1" />
                            Demote
                          </Button>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handlePromote(u.id, u.name)}
                            disabled={promoteUser.isPending}
                          >
                            <UserPlus className="h-3.5 w-3.5 mr-1" />
                            Make Admin
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {filteredUsers.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-muted-foreground">
                      {search ? "No users match your search." : "No users found."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Info */}
      <Card className="p-4 bg-secondary/30 border-border/50">
        <p className="text-xs text-muted-foreground">
          <strong>Note:</strong> Promoting a user to admin gives them access to the admin dashboard. They will be required to set up MFA before accessing admin features. Demoting an admin will also disable their MFA.
        </p>
      </Card>
    </div>
  );
}
