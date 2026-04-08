import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Shield, ShieldAlert, Loader2, ArrowRight } from "lucide-react";
import { useLocation } from "wouter";

const MFA_GRACE_WINDOW_MS = 60 * 60 * 1000; // 1 hour
const MFA_LOCAL_STORAGE_KEY = "admin_mfa_verified_until";

/**
 * MFA Gate wraps admin dashboard content.
 * If user has MFA enabled, they must verify before accessing admin pages.
 * If user doesn't have MFA enabled, they are prompted to set it up.
 */
export default function MfaGate({ children }: { children: React.ReactNode }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [verified, setVerified] = useState(false);
  const [, navigate] = useLocation();

  const mfaStatus = trpc.mfa.status.useQuery();
  const verifySession = trpc.mfa.verifySession.useMutation();

  // Restore local MFA verified state across reloads.
  useEffect(() => {
    const expiresAtRaw = localStorage.getItem(MFA_LOCAL_STORAGE_KEY);
    if (!expiresAtRaw) return;
    const expiresAt = Number(expiresAtRaw);
    if (Number.isFinite(expiresAt) && expiresAt > Date.now()) {
      setVerified(true);
    } else {
      localStorage.removeItem(MFA_LOCAL_STORAGE_KEY);
    }
  }, []);

  // Check if MFA was recently verified (within last 1 hour via server state)
  useEffect(() => {
    if (mfaStatus.data?.mfaEnabled && mfaStatus.data?.mfaVerifiedAt) {
      const verifiedAt = new Date(mfaStatus.data.mfaVerifiedAt).getTime();
      const oneHourAgo = Date.now() - MFA_GRACE_WINDOW_MS;
      if (verifiedAt > oneHourAgo) {
        setVerified(true);
        localStorage.setItem(
          MFA_LOCAL_STORAGE_KEY,
          String(verifiedAt + MFA_GRACE_WINDOW_MS)
        );
      }
    } else if (!mfaStatus.data?.mfaEnabled) {
      localStorage.removeItem(MFA_LOCAL_STORAGE_KEY);
    }
  }, [mfaStatus.data]);

  const handleVerify = async () => {
    setError(null);
    try {
      const result = await verifySession.mutateAsync({ code });
      setVerified(true);
      const verifiedAt = new Date(result.verifiedAt).getTime();
      localStorage.setItem(
        MFA_LOCAL_STORAGE_KEY,
        String(verifiedAt + MFA_GRACE_WINDOW_MS)
      );
      setCode("");
    } catch (err: any) {
      setError(err.message || "Verification failed");
      setCode("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && code.length === 6) {
      handleVerify();
    }
  };

  if (mfaStatus.isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // MFA not enabled — prompt to set it up
  if (!mfaStatus.data?.mfaEnabled) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Card className="max-w-md w-full p-8 text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-amber-100 dark:bg-amber-950/50 flex items-center justify-center mx-auto">
            <ShieldAlert className="h-8 w-8 text-amber-600 dark:text-amber-400" />
          </div>
          <div>
            <h2 className="text-xl font-bold mb-2">MFA Required</h2>
            <p className="text-sm text-muted-foreground">
              Multi-factor authentication is required to access the admin
              dashboard. Please set up MFA to continue.
            </p>
          </div>
          <Button onClick={() => navigate("/admin/mfa")} className="w-full">
            Set Up MFA
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </Card>
      </div>
    );
  }

  // MFA enabled but not verified this session
  if (!verified) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Card className="max-w-md w-full p-8 space-y-6">
          <div className="text-center">
            <div className="w-16 h-16 rounded-full bg-blue-100 dark:bg-blue-950/50 flex items-center justify-center mx-auto mb-4">
              <Shield className="h-8 w-8 text-blue-600 dark:text-blue-400" />
            </div>
            <h2 className="text-xl font-bold mb-2">Verify Your Identity</h2>
            <p className="text-sm text-muted-foreground">
              Enter the 6-digit code from your authenticator app to access the
              admin dashboard.
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm dark:bg-red-950/30 dark:border-red-800 dark:text-red-300">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <Input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={6}
              placeholder="000000"
              value={code}
              onChange={e =>
                setCode(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
              onKeyDown={handleKeyDown}
              className="text-center text-2xl font-mono tracking-[0.5em] h-14"
              autoFocus
            />
            <Button
              onClick={handleVerify}
              disabled={code.length !== 6 || verifySession.isPending}
              className="w-full"
            >
              {verifySession.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              Verify
            </Button>
          </div>

          <p className="text-xs text-center text-muted-foreground">
            Verification is valid for 1 hour.
          </p>
        </Card>
      </div>
    );
  }

  // MFA verified — render admin content
  return <>{children}</>;
}
