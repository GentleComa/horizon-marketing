import { useState, useRef } from "react";
import HCaptcha from "@hcaptcha/react-hcaptcha";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import {
  Download,
  Loader2,
  CheckCircle2,
  Shield,
  ArrowRight,
} from "lucide-react";
import { BRAND, SIGNUP_URL } from "@/lib/constants";

export default function DownloadForm() {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const captchaRef = useRef<HCaptcha>(null);

  const downloadMutation = trpc.pdf.requestDownload.useMutation({
    onSuccess: data => {
      setIsSubmitted(true);
      toast.success("Download link sent! Opening PDF...");
      // Open PDF in new tab
      window.open(data.downloadUrl, "_blank");
      // Reset CAPTCHA
      captchaRef.current?.resetCaptcha();
      setCaptchaToken(null);
    },
    onError: error => {
      const isValidationError =
        (error.data as Record<string, unknown>)?.zodError != null;
      toast.error(
        isValidationError
          ? "Please check your information and try again."
          : error.message || "Failed to process download request"
      );
      // Reset CAPTCHA on error
      captchaRef.current?.resetCaptcha();
      setCaptchaToken(null);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error("Please enter your email address");
      return;
    }
    if (!captchaToken) {
      toast.error("Please complete the security verification");
      return;
    }
    downloadMutation.mutate({ email, name, company, captchaToken });
  };

  if (isSubmitted) {
    return (
      <Card className="p-8 bg-card border-border/60 text-center">
        <div className="flex justify-center mb-4">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center"
            style={{ backgroundColor: `${BRAND.gold}20` }}
          >
            <CheckCircle2 className="h-8 w-8" style={{ color: BRAND.gold }} />
          </div>
        </div>
        <h3 className="text-2xl font-bold mb-2">Your guide is on its way</h3>
        <p className="text-muted-foreground mb-6">
          Your download should start automatically. If it doesn't, check your
          browser's download folder or popup blocker.
        </p>
        <div
          className="rounded-xl border border-border/60 p-6 mb-6 text-left"
          style={{ backgroundColor: `${BRAND.gold}08` }}
        >
          <p className="font-semibold text-foreground mb-1">
            Want to put it into practice right now?
          </p>
          <p className="text-sm text-muted-foreground mb-4">
            Create a free Horizon account — no credit card required.
          </p>
          <a href={SIGNUP_URL("free")}>
            <Button
              className="w-full text-white"
              style={{ backgroundColor: BRAND.gold }}
            >
              Create free account
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </a>
        </div>
        <Button
          variant="outline"
          onClick={() => {
            setIsSubmitted(false);
            setCaptchaToken(null);
          }}
          className="border-border"
        >
          Download Again
        </Button>
      </Card>
    );
  }

  return (
    <Card className="p-8 bg-card border-border/60">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="email" className="text-sm font-medium">
            Email Address <span className="text-destructive">*</span>
          </Label>
          <Input
            id="email"
            type="email"
            placeholder="you@company.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
            className="border-border"
          />
          <p className="text-xs text-muted-foreground">
            We'll use this to send you updates about Horizon and Startup
            Anthology.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="name" className="text-sm font-medium">
            Name (Optional)
          </Label>
          <Input
            id="name"
            type="text"
            placeholder="Your name"
            value={name}
            onChange={e => setName(e.target.value)}
            className="border-border"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="company" className="text-sm font-medium">
            Company (Optional)
          </Label>
          <Input
            id="company"
            type="text"
            placeholder="Your company"
            value={company}
            onChange={e => setCompany(e.target.value)}
            className="border-border"
          />
        </div>

        {/* hCaptcha */}
        <div className="flex flex-col items-center space-y-2">
          <HCaptcha
            ref={captchaRef}
            sitekey={import.meta.env.VITE_HCAPTCHA_SITE_KEY}
            onVerify={token => setCaptchaToken(token)}
            onExpire={() => setCaptchaToken(null)}
            onError={() => {
              setCaptchaToken(null);
              toast.error("CAPTCHA verification failed. Please try again.");
            }}
          />
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Shield className="h-3 w-3" />
            <span>Protected by hCaptcha</span>
          </div>
        </div>

        <Button
          type="submit"
          size="lg"
          className="w-full text-white"
          style={{ backgroundColor: BRAND.gold }}
          disabled={downloadMutation.isPending || !captchaToken}
        >
          {downloadMutation.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Processing...
            </>
          ) : (
            <>
              <Download className="mr-2 h-4 w-4" />
              Download PDF Report
            </>
          )}
        </Button>

        <p className="text-xs text-center text-muted-foreground">
          By downloading, you agree to receive occasional updates from Startup
          Anthology. You can unsubscribe at any time.
        </p>
      </form>
    </Card>
  );
}
