import { useState, useEffect } from "react";
import { Download, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export default function PWAInstallPrompt() {
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isIOSPromptVisible, setIsIOSPromptVisible] = useState(false);

  useEffect(() => {
    // Check if already installed (running as standalone PWA)
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone ===
        true;

    if (isStandalone) return;

    // Check if user previously dismissed
    const dismissed = localStorage.getItem("pwa-install-dismissed");
    if (dismissed) return;

    // Detect iOS (Safari doesn't fire beforeinstallprompt)
    const ios =
      /iphone|ipad|ipod/i.test(navigator.userAgent) &&
      !(window as Window & { MSStream?: unknown }).MSStream;
    setIsIOS(ios);

    if (ios) {
      // Show iOS-specific instructions after a short delay
      const timer = setTimeout(() => setIsIOSPromptVisible(true), 3000);
      return () => clearTimeout(timer);
    }

    // Listen for Chrome/Android install prompt
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
      setIsVisible(true);
    };

    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === "accepted") {
      setIsVisible(false);
      setInstallPrompt(null);
    }
  };

  const handleDismiss = () => {
    setIsVisible(false);
    setIsIOSPromptVisible(false);
    setIsDismissed(true);
    localStorage.setItem("pwa-install-dismissed", "true");
  };

  // Android/Chrome install banner
  if (isVisible && installPrompt && !isDismissed) {
    return (
      <div
        className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-80 z-50 rounded-xl border border-border bg-card shadow-lg p-4"
        role="dialog"
        aria-label="Install Startup Anthology app"
      >
        <div className="flex items-start gap-3">
          <img
            src="/pwa-icon-192.png"
            alt="Startup Anthology"
            className="w-12 h-12 rounded-lg shrink-0"
          />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-foreground">
              Add to Home Screen
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Install Startup Anthology for faster access and offline reading.
            </p>
          </div>
          <button
            onClick={handleDismiss}
            className="shrink-0 text-muted-foreground hover:text-foreground"
            aria-label="Dismiss"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex gap-2 mt-3">
          <Button
            size="sm"
            className="flex-1 text-white text-xs"
            style={{ backgroundColor: "#bb935b" }}
            onClick={handleInstall}
          >
            <Download className="h-3.5 w-3.5 mr-1.5" />
            Install
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="flex-1 text-xs"
            onClick={handleDismiss}
          >
            Not now
          </Button>
        </div>
      </div>
    );
  }

  // iOS Safari instructions
  if (isIOS && isIOSPromptVisible && !isDismissed) {
    return (
      <div
        className="fixed bottom-4 left-4 right-4 z-50 rounded-xl border border-border bg-card shadow-lg p-4"
        role="dialog"
        aria-label="Install Startup Anthology on iOS"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <img
              src="/pwa-icon-192.png"
              alt="Startup Anthology"
              className="w-10 h-10 rounded-lg shrink-0"
            />
            <p className="text-sm font-semibold text-foreground">
              Add to Home Screen
            </p>
          </div>
          <button
            onClick={handleDismiss}
            className="shrink-0 text-muted-foreground hover:text-foreground"
            aria-label="Dismiss"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <ol className="mt-3 space-y-1.5 text-xs text-muted-foreground list-decimal list-inside">
          <li>
            Tap the <span className="font-medium text-foreground">Share</span>{" "}
            button at the bottom of Safari
          </li>
          <li>
            Scroll down and tap{" "}
            <span className="font-medium text-foreground">
              Add to Home Screen
            </span>
          </li>
          <li>
            Tap <span className="font-medium text-foreground">Add</span> to
            confirm
          </li>
        </ol>
      </div>
    );
  }

  return null;
}
