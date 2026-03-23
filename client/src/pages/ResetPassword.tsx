import { useState } from "react";
import { useSearch } from "wouter";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { Helmet } from "react-helmet-async";

export default function ResetPassword() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const token = params.get("token") ?? "";
  const email = params.get("email") ?? "";

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const mutation = trpc.auth.resetPassword.useMutation({
    onSuccess: () => setDone(true),
    onError: err => setError(err.message),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (password !== confirm) {
      setError("Passwords do not match");
      return;
    }
    mutation.mutate({ email, token, password });
  };

  if (!token || !email) {
    return (
      <div className="min-h-screen flex flex-col">
        <Nav />
        <main className="flex-1 flex items-center justify-center px-4">
          <div className="max-w-md w-full text-center space-y-4">
            <h1 className="text-2xl font-semibold">Invalid Reset Link</h1>
            <p className="text-muted-foreground">
              This password reset link is invalid or has expired.
            </p>
            <a href="/" className="text-sm text-primary hover:underline">
              Back to home
            </a>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Helmet>
        <title>Reset Password | Startup Anthology</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <Nav />
      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full space-y-6">
          <div className="text-center space-y-1">
            <h1 className="text-2xl font-semibold">
              {done ? "Password Reset" : "Set New Password"}
            </h1>
            {!done && (
              <p className="text-sm text-muted-foreground">
                Enter your new password below.
              </p>
            )}
          </div>

          {done ? (
            <div className="text-center space-y-4">
              <p className="text-muted-foreground">
                Your password has been reset. You can now sign in with your new
                password.
              </p>
              <a href="/" className="text-sm text-primary hover:underline">
                Back to home
              </a>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <p className="text-sm text-destructive text-center">{error}</p>
              )}
              <input
                type="password"
                placeholder="New password"
                aria-label="New password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                minLength={8}
                className="w-full px-3 py-2 border border-border rounded-md text-sm bg-background"
              />
              <input
                type="password"
                placeholder="Confirm new password"
                aria-label="Confirm new password"
                value={confirm}
                onChange={e => setConfirm(e.target.value)}
                required
                minLength={8}
                className="w-full px-3 py-2 border border-border rounded-md text-sm bg-background"
              />
              <Button
                type="submit"
                disabled={mutation.isPending}
                className="w-full"
              >
                {mutation.isPending ? "Resetting..." : "Reset Password"}
              </Button>
            </form>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
