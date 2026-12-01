import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Globe,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export function HelpPage() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5 text-primary" />
              How Availability Checking Works
            </CardTitle>
            <CardDescription>
              Server-side HTTP/HTTPS probing from the Express backend.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground leading-relaxed">
            <p>
              Unlike browser-only fetch tools that fail on CORS policies,{' '}
              <strong className="text-foreground">SitePulse</strong> routes
              checks through its Node.js + Express backend.
            </p>
            <p>
              When you click <strong className="text-foreground">Check Website</strong>,
              the server validates the URL, performs DNS lookup, connects over
              HTTP or HTTPS with a 10-second timeout, follows up to 5 safe
              redirects, and records the response time in milliseconds.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" />
              UP vs DOWN &amp; HTTP Status Codes
            </CardTitle>
            <CardDescription>
              Distinguishing network availability from application errors.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5 text-sm text-muted-foreground">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
              <span>
                <strong className="text-foreground">UP (Reachable):</strong>{' '}
                The server responded with any HTTP status code (including{' '}
                <code className="rounded bg-muted px-1">200</code>,{' '}
                <code className="rounded bg-muted px-1">404</code>, or{' '}
                <code className="rounded bg-muted px-1">500</code>). The HTTP
                status badge lets you spot application errors separately.
              </span>
            </div>
            <div className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
              <span>
                <strong className="text-foreground">DOWN (Unreachable):</strong>{' '}
                DNS lookup failed, connection was refused, SSL/TLS failed, or
                the request timed out.
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-primary" />
              SSRF Security Protection
            </CardTitle>
            <CardDescription>
              Built-in protection against Server-Side Request Forgery.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground leading-relaxed">
            <p>
              To protect local and internal infrastructure, SitePulse blocks
              requests to <code className="rounded bg-muted px-1">localhost</code>,
              private IPv4/IPv6 ranges (such as{' '}
              <code className="rounded bg-muted px-1">127.0.0.1</code>,{' '}
              <code className="rounded bg-muted px-1">10.x.x.x</code>,{' '}
              <code className="rounded bg-muted px-1">192.168.x.x</code>), and
              cloud metadata addresses like{' '}
              <code className="rounded bg-muted px-1">169.254.169.254</code>,
              including across HTTP redirects.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Terminal className="h-5 w-5 text-primary" />
              REST API Endpoints
            </CardTitle>
            <CardDescription>
              Backend endpoints powering the SitePulse dashboard.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-1.5 font-mono text-xs text-muted-foreground">
            <div><span className="font-semibold text-primary">GET</span> /api/health</div>
            <div><span className="font-semibold text-primary">POST</span> /api/check</div>
            <div><span className="font-semibold text-primary">GET</span> /api/monitors</div>
            <div><span className="font-semibold text-primary">POST</span> /api/monitors</div>
            <div><span className="font-semibold text-primary">POST</span> /api/monitors/:id/check</div>
            <div><span className="font-semibold text-primary">DELETE</span> /api/monitors/:id</div>
            <div><span className="font-semibold text-primary">GET</span> /api/history</div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
