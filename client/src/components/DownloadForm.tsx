import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Download, Loader2, CheckCircle2 } from "lucide-react";
import { BRAND } from "@/lib/constants";

export default function DownloadForm() {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);

  const downloadMutation = trpc.pdf.requestDownload.useMutation({
    onSuccess: (data) => {
      setIsSubmitted(true);
      toast.success("Download link sent! Opening PDF...");
      // Open PDF in new tab
      window.open(data.downloadUrl, "_blank");
    },
    onError: (error) => {
      toast.error(error.message || "Failed to process download request");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error("Please enter your email address");
      return;
    }
    downloadMutation.mutate({ email, name, company });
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
        <h3 className="text-2xl font-bold mb-2">Thank You!</h3>
        <p className="text-muted-foreground mb-6">
          Your download should start automatically. If it doesn't, check your browser's download folder or popup blocker.
        </p>
        <Button
          variant="outline"
          onClick={() => setIsSubmitted(false)}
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
            onChange={(e) => setEmail(e.target.value)}
            required
            className="border-border"
          />
          <p className="text-xs text-muted-foreground">
            We'll use this to send you updates about Horizon and Startup Anthology.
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
            onChange={(e) => setName(e.target.value)}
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
            onChange={(e) => setCompany(e.target.value)}
            className="border-border"
          />
        </div>

        <Button
          type="submit"
          size="lg"
          className="w-full text-white"
          style={{ backgroundColor: BRAND.gold }}
          disabled={downloadMutation.isPending}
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
          By downloading, you agree to receive occasional updates from Startup Anthology.
          You can unsubscribe at any time.
        </p>
      </form>
    </Card>
  );
}
