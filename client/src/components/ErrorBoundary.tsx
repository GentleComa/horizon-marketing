import { cn } from "@/lib/utils";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Component, ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    // ChunkLoadError: the client has stale JS chunk hashes after a new deploy.
    // Reload once automatically to fetch the latest assets.
    const isChunkError =
      error.name === "ChunkLoadError" ||
      /dynamically imported module|Failed to fetch dynamically|Importing a module script failed/i.test(
        error.message ?? ""
      );

    if (isChunkError) {
      const RELOAD_KEY = "chunkErrorReloaded";
      const lastReload = Number(sessionStorage.getItem(RELOAD_KEY) ?? "0");
      const tooRecent = Date.now() - lastReload < 15_000; // 15 s guard
      if (!tooRecent) {
        sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
        window.location.reload();
        // Return no-error state so nothing renders during the reload
        return { hasError: false, error: null };
      }
    }

    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex items-center justify-center min-h-screen p-8 bg-background">
          <div className="flex flex-col items-center w-full max-w-2xl p-8">
            <AlertTriangle
              size={48}
              className="text-destructive mb-6 flex-shrink-0"
            />

            <h2 className="text-xl mb-4">An unexpected error occurred.</h2>

            {process.env.NODE_ENV !== "production" && (
              <div className="p-4 w-full rounded bg-muted overflow-auto mb-6">
                <pre className="text-sm text-muted-foreground whitespace-break-spaces">
                  {this.state.error?.stack}
                </pre>
              </div>
            )}

            <button
              onClick={() => window.location.reload()}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-lg",
                "bg-primary text-primary-foreground",
                "hover:opacity-90 cursor-pointer"
              )}
            >
              <RotateCcw size={16} />
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
