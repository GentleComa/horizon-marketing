import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Shield,
  ShieldCheck,
  ShieldOff,
  Copy,
  CheckCircle2,
  AlertTriangle,
  Loader2,
} from "lucide-react";

export default function MfaSetup() {
  const [step, setStep] = useState<"status" | "setup" | "verify" | "disable">(
    "status"
  );
  const [code, setCode] = useState("");
  const [disableCode, setDisableCode] = useState("");
  const [secretCopied, setSecretCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const mfaStatus = trpc.mfa.status.useQuery();
  const setupMfa = trpc.mfa.setup.useMutation();
  const verifyMfa = trpc.mfa.verify.useMutation();
  const disableMfa = trpc.mfa.disable.useMutation();
  const utils = trpc.useUtils();

  const handleStartSetup = async () => {
    setError(null);
    try {
      await setupMfa.mutateAsync();
      setStep("setup");
    } catch (err: any) {
      setError(err.message || "Failed to start MFA setup");
    }
  };

  const handleVerify = async () => {
    setError(null);
    try {
      await verifyMfa.mutateAsync({ code });
      setSuccessMessage(
        "MFA has been enabled successfully! Your account is now more secure."
      );
      setStep("status");
      setCode("");
      utils.mfa.status.invalidate();
    } catch (err: any) {
      setError(err.message || "Verification failed");
    }
  };

  const handleDisable = async () => {
    setError(null);
    try {
      await disableMfa.mutateAsync({ code: disableCode });
      setSuccessMessage("MFA has been disabled.");
      setStep("status");
      setDisableCode("");
      utils.mfa.status.invalidate();
    } catch (err: any) {
      setError(err.message || "Failed to disable MFA");
    }
  };

  const copySecret = () => {
    if (setupMfa.data?.secret) {
      navigator.clipboard.writeText(setupMfa.data.secret);
      setSecretCopied(true);
      setTimeout(() => setSecretCopied(false), 2000);
    }
  };

  if (mfaStatus.isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Multi-Factor Authentication</h1>
        <p className="text-muted-foreground mt-1">
          Secure your admin account with time-based one-time passwords (TOTP).
        </p>
      </div>

      {/* Success Message */}
      {successMessage && (
        <div className="flex items-center gap-3 p-4 rounded-lg bg-green-50 border border-green-200 text-green-800 dark:bg-green-950/30 dark:border-green-800 dark:text-green-300">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <p className="text-sm">{successMessage}</p>
          <button
            onClick={() => setSuccessMessage(null)}
            className="ml-auto text-green-600 hover:text-green-800 dark:text-green-400"
          >
            ×
          </button>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-3 p-4 rounded-lg bg-red-50 border border-red-200 text-red-800 dark:bg-red-950/30 dark:border-red-800 dark:text-red-300">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          <p className="text-sm">{error}</p>
          <button
            onClick={() => setError(null)}
            className="ml-auto text-red-600 hover:text-red-800 dark:text-red-400"
          >
            ×
          </button>
        </div>
      )}

      {/* Status Card */}
      {step === "status" && (
        <Card className="p-6">
          <div className="flex items-center gap-4 mb-6">
            {mfaStatus.data?.mfaEnabled ? (
              <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-950/50 flex items-center justify-center">
                <ShieldCheck className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
            ) : (
              <div className="w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-950/50 flex items-center justify-center">
                <ShieldOff className="h-6 w-6 text-amber-600 dark:text-amber-400" />
              </div>
            )}
            <div>
              <h2 className="text-lg font-semibold">
                {mfaStatus.data?.mfaEnabled
                  ? "MFA is Enabled"
                  : "MFA is Not Enabled"}
              </h2>
              <p className="text-sm text-muted-foreground">
                {mfaStatus.data?.mfaEnabled
                  ? "Your account is protected with two-factor authentication."
                  : "Enable MFA to add an extra layer of security to your admin account."}
              </p>
            </div>
          </div>

          {mfaStatus.data?.mfaEnabled ? (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">
                Last verified:{" "}
                {mfaStatus.data.mfaVerifiedAt
                  ? new Date(mfaStatus.data.mfaVerifiedAt).toLocaleString()
                  : "Never"}
              </p>
              <Button
                variant="outline"
                className="text-red-600 border-red-200 hover:bg-red-50 dark:text-red-400 dark:border-red-800 dark:hover:bg-red-950/30"
                onClick={() => {
                  setStep("disable");
                  setError(null);
                }}
              >
                <ShieldOff className="mr-2 h-4 w-4" />
                Disable MFA
              </Button>
            </div>
          ) : (
            <Button onClick={handleStartSetup} disabled={setupMfa.isPending}>
              {setupMfa.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Shield className="mr-2 h-4 w-4" />
              )}
              Set Up MFA
            </Button>
          )}
        </Card>
      )}

      {/* Setup Step - QR Code */}
      {step === "setup" && setupMfa.data && (
        <Card className="p-6 space-y-6">
          <div>
            <h2 className="text-lg font-semibold mb-2">Step 1: Scan QR Code</h2>
            <p className="text-sm text-muted-foreground">
              Open your authenticator app (Google Authenticator, Authy,
              1Password, etc.) and scan this QR code.
            </p>
          </div>

          <div className="flex justify-center">
            <div className="bg-white p-4 rounded-xl shadow-sm">
              <img
                src={setupMfa.data.qrCode}
                alt="MFA QR Code - scan with your authenticator app"
                className="w-48 h-48"
              />
            </div>
          </div>

          <div>
            <p className="text-sm text-muted-foreground mb-2">
              Or manually enter this secret key:
            </p>
            <div className="flex items-center gap-2">
              <code className="flex-1 px-3 py-2 bg-secondary rounded-lg text-sm font-mono break-all">
                {setupMfa.data.secret}
              </code>
              <Button variant="outline" size="sm" onClick={copySecret}>
                {secretCopied ? (
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>

          <div className="border-t pt-4">
            <h2 className="text-lg font-semibold mb-2">
              Step 2: Enter Verification Code
            </h2>
            <p className="text-sm text-muted-foreground mb-3">
              Enter the 6-digit code from your authenticator app to complete
              setup.
            </p>
            <div className="flex gap-3">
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
                className="w-40 text-center text-lg font-mono tracking-widest"
              />
              <Button
                onClick={handleVerify}
                disabled={code.length !== 6 || verifyMfa.isPending}
              >
                {verifyMfa.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <ShieldCheck className="mr-2 h-4 w-4" />
                )}
                Verify & Enable
              </Button>
            </div>
          </div>

          <div className="flex justify-start">
            <Button
              variant="ghost"
              onClick={() => {
                setStep("status");
                setCode("");
                setError(null);
              }}
            >
              Cancel
            </Button>
          </div>
        </Card>
      )}

      {/* Disable Step */}
      {step === "disable" && (
        <Card className="p-6 space-y-4">
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            <h2 className="text-lg font-semibold">Disable MFA</h2>
          </div>
          <p className="text-sm text-muted-foreground">
            Disabling MFA will make your admin account less secure. Enter your
            current authenticator code to confirm.
          </p>
          <div className="flex gap-3">
            <Input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={6}
              placeholder="000000"
              value={disableCode}
              onChange={e =>
                setDisableCode(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
              className="w-40 text-center text-lg font-mono tracking-widest"
            />
            <Button
              variant="destructive"
              onClick={handleDisable}
              disabled={disableCode.length !== 6 || disableMfa.isPending}
            >
              {disableMfa.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              Disable MFA
            </Button>
          </div>
          <Button
            variant="ghost"
            onClick={() => {
              setStep("status");
              setDisableCode("");
              setError(null);
            }}
          >
            Cancel
          </Button>
        </Card>
      )}

      {/* Info Card */}
      <Card className="p-6 bg-secondary/30 border-border/50">
        <h3 className="text-sm font-semibold mb-2">About MFA</h3>
        <ul className="text-sm text-muted-foreground space-y-1.5">
          <li>
            • MFA is required for all admin users to access the admin dashboard.
          </li>
          <li>
            • Uses TOTP (Time-based One-Time Password) compatible with Google
            Authenticator, Authy, 1Password, and similar apps.
          </li>
          <li>
            • Codes refresh every 30 seconds and are valid for a short window.
          </li>
          <li>
            • If you lose access to your authenticator, contact the site owner
            to reset MFA.
          </li>
        </ul>
      </Card>
    </div>
  );
}
