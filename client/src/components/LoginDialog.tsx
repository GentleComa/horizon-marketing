import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";

interface LoginDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function LoginDialog({
  open,
  onOpenChange,
  onSuccess,
}: LoginDialogProps) {
  const [mode, setMode] = useState<"login" | "register" | "forgot">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [forgotSent, setForgotSent] = useState(false);

  const utils = trpc.useUtils();
  const loginMutation = trpc.auth.login.useMutation({
    onSuccess: () => {
      utils.auth.me.invalidate();
      onOpenChange(false);
      onSuccess?.();
    },
    onError: err => setError(err.message),
  });
  const registerMutation = trpc.auth.register.useMutation({
    onSuccess: () => {
      utils.auth.me.invalidate();
      onOpenChange(false);
      onSuccess?.();
    },
    onError: err => setError(err.message),
  });
  const forgotMutation = trpc.auth.forgotPassword.useMutation({
    onSuccess: () => setForgotSent(true),
    onError: err => setError(err.message),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (mode === "forgot") {
      forgotMutation.mutate({ email });
    } else if (mode === "login") {
      loginMutation.mutate({ email, password });
    } else {
      registerMutation.mutate({ email, password, name: name || undefined });
    }
  };

  const isLoading =
    loginMutation.isPending ||
    registerMutation.isPending ||
    forgotMutation.isPending;

  return (
    <Dialog
      open={open}
      onOpenChange={v => {
        onOpenChange(v);
        if (!v) {
          setMode("login");
          setError("");
          setForgotSent(false);
        }
      }}
    >
      <DialogContent className="w-[400px] p-0 gap-0">
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="text-center space-y-1">
            <DialogTitle className="text-xl font-semibold">
              {mode === "forgot"
                ? "Reset Password"
                : mode === "login"
                  ? "Sign In"
                  : "Create Account"}
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              {mode === "forgot"
                ? "Enter your email and we'll send you a reset link"
                : mode === "login"
                  ? "Enter your credentials to continue"
                  : "Create an account to get started"}
            </DialogDescription>
          </div>

          {error && (
            <p className="text-sm text-destructive text-center">{error}</p>
          )}

          {mode === "forgot" && forgotSent ? (
            <div className="text-center space-y-3 py-2">
              <p className="text-sm text-muted-foreground">
                If an account exists with that email, you'll receive a password
                reset link shortly.
              </p>
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setForgotSent(false);
                  setError("");
                }}
                className="text-sm text-primary hover:underline"
              >
                Back to sign in
              </button>
            </div>
          ) : (
            <>
              {mode === "register" && (
                <div className="space-y-1">
                  <label
                    htmlFor="login-name"
                    className="text-sm font-medium text-foreground"
                  >
                    Name (optional)
                  </label>
                  <input
                    id="login-name"
                    type="text"
                    name="name"
                    autoComplete="name"
                    placeholder="Name (optional)"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    className="w-full px-3 py-2 border border-border rounded-md text-sm bg-background"
                  />
                </div>
              )}

              <div className="space-y-1">
                <label
                  htmlFor="login-email"
                  className="text-sm font-medium text-foreground"
                >
                  Email
                </label>
                <input
                  id="login-email"
                  type="email"
                  name="email"
                  autoComplete={mode === "login" ? "username" : "email"}
                  autoCapitalize="none"
                  autoCorrect="off"
                  placeholder="Email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  className="w-full px-3 py-2 border border-border rounded-md text-sm bg-background"
                />
              </div>

              {mode !== "forgot" && (
                <div className="space-y-1">
                  <label
                    htmlFor="login-password"
                    className="text-sm font-medium text-foreground"
                  >
                    Password
                  </label>
                  <input
                    id="login-password"
                    type="password"
                    name="password"
                    autoComplete={
                      mode === "register" ? "new-password" : "current-password"
                    }
                    placeholder="Password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                    minLength={mode === "register" ? 8 : 1}
                    className="w-full px-3 py-2 border border-border rounded-md text-sm bg-background"
                  />
                </div>
              )}

              <div className="flex flex-col gap-2 pt-2">
                <Button type="submit" disabled={isLoading} className="w-full">
                  {isLoading
                    ? "Please wait..."
                    : mode === "forgot"
                      ? "Send Reset Link"
                      : mode === "login"
                        ? "Sign In"
                        : "Create Account"}
                </Button>
                {mode === "login" && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode("forgot");
                      setError("");
                    }}
                    className="text-sm text-muted-foreground hover:text-foreground"
                  >
                    Forgot your password?
                  </button>
                )}
                {mode === "forgot" ? (
                  <button
                    type="button"
                    onClick={() => {
                      setMode("login");
                      setError("");
                    }}
                    className="text-sm text-muted-foreground hover:text-foreground"
                  >
                    Back to sign in
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setMode(mode === "login" ? "register" : "login");
                      setError("");
                    }}
                    className="text-sm text-muted-foreground hover:text-foreground"
                  >
                    {mode === "login"
                      ? "Don't have an account? Sign up"
                      : "Already have an account? Sign in"}
                  </button>
                )}
              </div>
            </>
          )}
        </form>
      </DialogContent>
    </Dialog>
  );
}
