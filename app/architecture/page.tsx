import type { Metadata } from 'next';

import {
  Activity,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Bell,
  Blocks,
  Braces,
  Check,
  Clock3,
  Database,
  Fingerprint,
  Globe2,
  KeyRound,
  LockKeyhole,
  Monitor,
  RefreshCw,
  RotateCcw,
  ScanLine,
  Server,
  ShieldCheck,
  Workflow,
  Zap,
} from 'lucide-react';
export const metadata: Metadata = { title: 'Architecture' };
const layers = [
  {
    name: 'Customer App',
    description: 'Validate input, submit the lookup, display results.',
    tech: 'React · App Router',
    icon: Monitor,
    mode: 'Working',
  },
  {
    name: 'Lookup API',
    description: 'POST /api/lookup · validation and structured errors.',
    tech: 'Server route handler',
    icon: Braces,
    mode: 'Working',
  },
  {
    name: 'Portal Automation Service',
    description: 'Coordinate the request, trace, retries, and timing.',
    tech: 'Provider interface',
    icon: Workflow,
    mode: 'Working',
  },
  {
    name: 'Session Manager',
    description: 'Model session health, expiration, and recovery.',
    tech: 'Synthetic session cookie',
    icon: KeyRound,
    mode: 'Simulated',
  },
  {
    name: 'Browser Provider',
    description: 'Fill the portal form, submit, and extract a value.',
    tech: 'SimulatedPortalProvider',
    icon: Blocks,
    mode: 'Simulated',
  },
  {
    name: 'Third-Party Portal',
    description: 'Deterministic account fixtures behind a demo login.',
    tech: 'Interactive /portal route',
    icon: Globe2,
    mode: 'Simulated',
  },
];
const reliability = [
  {
    title: 'Session reuse',
    body: 'Reuse a healthy authenticated session.',
    icon: KeyRound,
  },
  {
    title: 'Automatic reauthentication',
    body: 'Refresh expired sessions and resume the lookup.',
    icon: RefreshCw,
  },
  {
    title: 'MFA challenge detection',
    body: 'Invoke a configured, approved authentication flow.',
    icon: Fingerprint,
  },
  {
    title: 'Retry policy',
    body: 'Up to 3 attempts with exponential backoff.',
    icon: RotateCcw,
  },
  {
    title: 'Timeout protection',
    body: 'Bound requests and return a safe timeout error.',
    icon: Clock3,
  },
  {
    title: 'Structured errors',
    body: 'Stable error codes with a request correlation ID.',
    icon: Braces,
  },
  {
    title: 'Health checks',
    body: 'Track simulated session health and portal failures.',
    icon: Activity,
  },
  {
    title: 'Alert hooks',
    body: 'Expose repeated failures without sending notifications.',
    icon: Bell,
  },
];
export default function ArchitecturePage() {
  return (
    <main id="main" className="workspace architecture">
      <section className="architecture-intro">
        <div>
          <p className="eyebrow">
            <span /> UNDER THE HOOD
          </p>
          <h1>A simple request. A resilient workflow.</h1>
          <p className="page-subtitle">
            A working application boundary, with a replaceable portal automation
            layer.
          </p>
        </div>
        <a href="/" className="architecture-cta">
          Try a lookup <ArrowUpRight size={16} />
        </a>
      </section>
      <div className="architecture-grid">
        <section className="panel architecture-diagram">
          <div className="panel-heading">
            <div className="heading-label">
              <Workflow size={18} />
              <h2>Request lifecycle</h2>
            </div>
            <span className="meta-label">DEMO ARCHITECTURE</span>
          </div>
          <div className="diagram-body">
            <div className="diagram-chain">
              {layers.map(
                ({ name, description, tech, icon: Icon, mode }, i) => (
                  <div key={name}>
                    <div className="diagram-node">
                      <span
                        className={`diagram-icon ${mode === 'Simulated' ? 'simulated' : ''}`}
                      >
                        <Icon size={20} />
                      </span>
                      <div>
                        <h3>{name}</h3>
                        <p>{description}</p>
                        <code>{tech}</code>
                      </div>
                      <span
                        className={`status-badge ${mode === 'Working' ? 'blue' : 'neutral'}`}
                      >
                        {mode}
                      </span>
                    </div>
                    {i < layers.length - 1 && (
                      <div className="diagram-arrow">
                        <ArrowDown size={18} />
                      </div>
                    )}
                  </div>
                ),
              )}
            </div>
            <div className="return-path">
              <ArrowUp size={19} />
              <span>STRUCTURED JSON RESPONSE</span>
              <span className="return-line" />
              <Braces size={18} />
            </div>
          </div>
        </section>
        <aside className="architecture-aside">
          <section className="architecture-note">
            <span className="section-number">01 / IN THIS DEMO</span>
            <h2>
              Real application.
              <br />
              Simulated portal.
            </h2>
            <p>
              The form, server API, validation, recovery states, measured
              timers, and response handling all work. Browser interaction and
              account data are synthetic.
            </p>
            <p>
              The timeline animates the same planned steps that the server
              executes. The final trace and timings come from the API; this is
              not a live browser event stream.
            </p>
            <div className="note-rule" />
            <h3>Designed for ChatGPT Sites</h3>
            <p>
              No external services, browser binaries, database, background
              workers, or environment variables are needed for the core demo.
            </p>
          </section>
          <section className="architecture-note">
            <span className="section-number">02 / SESSION MODEL</span>
            <h2>Request-scoped, deployment-safe.</h2>
            <p>
              <code>PortalSessionManager</code> models authenticated, expired,
              and reauthenticating states, alongside healthy or degraded status.
            </p>
            <p>
              An HTTP-only cookie carries only synthetic session metadata and
              the next demo scenario. It is not an authentication credential and
              has no access authority.
            </p>
            <p>
              A fresh demo starts with a simulated 12-minute-old warm session.
              It expires after 30 minutes; reset restores a healthy session.
            </p>
          </section>
        </aside>
      </div>
      <section className="architecture-section">
        <div className="section-top">
          <div>
            <p className="eyebrow">
              <span /> RELIABILITY
            </p>
            <h2>Recovery is part of the flow.</h2>
          </div>
          <p>Exercise every path with the demo controls.</p>
        </div>
        <div className="reliability-grid">
          {reliability.map(({ title, body, icon: Icon }) => (
            <div className="reliability-card" key={title}>
              <Icon size={19} />
              <h3>{title}</h3>
              <p>{body}</p>
              <span>
                <Check size={12} />
                {title === 'Health checks' ||
                title === 'Alert hooks' ||
                title.includes('MFA')
                  ? 'Simulated'
                  : 'Implemented in demo'}
              </span>
            </div>
          ))}
        </div>
      </section>
      <section className="latency-section">
        <div className="latency-intro">
          <p className="eyebrow">
            <span /> PERFORMANCE
          </p>
          <h2>Latency Strategy</h2>
          <p>Spend the time on the lookup, not repeated setup.</p>
        </div>
        <div className="latency-strategies">
          <div>
            <Zap size={18} />
            <h3>Warm browser session</h3>
            <strong>0 ms startup</strong>
            <p>
              When reusing an already-running browser; connection overhead still
              applies.
            </p>
          </div>
          <div>
            <ShieldCheck size={18} />
            <h3>Existing authentication</h3>
            <strong>No login roundtrip</strong>
            <p>While the portal accepts the existing authenticated session.</p>
          </div>
          <div>
            <ScanLine size={18} />
            <h3>Direct DOM interaction</h3>
            <strong>Minimal navigation</strong>
            <p>Use evaluated selectors and extract only the required fields.</p>
          </div>
          <div>
            <Blocks size={18} />
            <h3>Concurrent preparation</h3>
            <strong>Where applicable</strong>
            <p>Prepare independent work without racing shared session state.</p>
          </div>
        </div>
        <div className="latency-expectations">
          <div>
            <span>Typical warm-session lookup</span>
            <strong>
              2–6<span> seconds</span>
            </strong>
            <small>Expected production target · not a benchmark</small>
          </div>
          <ArrowRight size={24} />
          <div>
            <span>Client requirement</span>
            <strong>
              &lt; 10<span> seconds</span>
            </strong>
            <small>To be verified against the actual portal</small>
          </div>
        </div>
        <p className="latency-disclaimer">
          Actual latency depends on the target portal’s response time,
          authentication flow, anti-automation behavior, and network conditions.
        </p>
      </section>
      <section className="architecture-section production-section">
        <div className="section-top">
          <div>
            <p className="eyebrow">
              <span /> THE NEXT STEP
            </p>
            <h2>Production Implementation</h2>
          </div>
          <span className="status-badge neutral">
            Recommended architecture · not connected
          </span>
        </div>
        <div className="production-grid">
          <div className="production-stack">
            <div>
              <Server size={19} />
              <span>API</span>
              <p>
                <strong>Node.js + TypeScript</strong>Deploy the API service
                alongside managed browser infrastructure.
              </p>
            </div>
            <div>
              <Globe2 size={19} />
              <span>Browser automation</span>
              <p>
                <strong>Browserbase + Stagehand</strong>Alternative: Patchright
                / Playwright on isolated browser workers, outside Sites.
              </p>
            </div>
            <div>
              <Database size={19} />
              <span>Session persistence</span>
              <p>
                <strong>Managed browser sessions</strong>Encrypted credential
                and session storage, scoped to each authorized account.
              </p>
            </div>
            <div>
              <Activity size={19} />
              <span>Reliability</span>
              <p>
                <strong>Bounded retries and timeouts</strong>Exponential
                backoff, portal health checks, structured logs, health
                monitoring, and failure alerts.
              </p>
            </div>
          </div>
          <aside className="adapter-note">
            <Blocks size={26} strokeWidth={1.5} />
            <h3>One adapter boundary.</h3>
            <p>
              Replace <code>SimulatedPortalProvider</code> with a
              portal-specific production provider. Keep the typed API contract
              and customer experience.
            </p>
            <div className="adapter-code">
              <code>
                PortalAutomationProvider
                <br />
                &nbsp; lookup(input, context)
                <br />
                &nbsp; → Promise&lt;PortalLookupResult&gt;
              </code>
            </div>
            <p>
              Add a portal-specific extraction adapter, an approved
              authentication mechanism, and tenant-scoped session storage.
            </p>
            <p>
              A configured Browserbase keep-alive session can be reconnected to,
              avoiding a new browser startup for every lookup. Availability,
              lifetimes, and plan limits must be confirmed.
            </p>
            <a
              href="https://docs.browserbase.com/platform/browser/long-sessions/overview"
              target="_blank"
              rel="noreferrer"
            >
              Browserbase session documentation <ArrowUpRight size={13} />
            </a>
            <a
              href="https://docs.stagehand.dev/v3/configuration/browser"
              target="_blank"
              rel="noreferrer"
            >
              Stagehand browser configuration <ArrowUpRight size={13} />
            </a>
          </aside>
        </div>
      </section>
      <section className="security-section">
        <LockKeyhole size={23} />
        <div>
          <h2>Authorized access, by design.</h2>
          <p>
            The implementation assumes authorized access to the client’s own
            portal account. Production credentials would be encrypted and
            accessed only by the automation service.
          </p>
          <p>
            Production MFA is handled through a configured automated or approved
            authentication mechanism. Production MFA handling depends on the
            portal’s supported authentication methods.
          </p>
          <p>
            This demo includes no CAPTCHA bypassing, anti-bot circumvention,
            proxy rotation, fingerprint spoofing, or stealth automation.
            Evaluate the real portal before selecting an approved browser
            provider.
          </p>
        </div>
      </section>
      <p className="architecture-disclaimer">
        This demo uses a simulated portal adapter because the client’s
        production portal and credentials are not available. The automation
        provider is intentionally abstracted so it can be replaced with a real
        managed browser implementation.
      </p>
      <footer className="workspace-footer">
        <p>Portal Lookup Demo · Upwork Technical Demo</p>
        <a href="/">
          Back to Portal Lookup <ArrowUpRight size={13} />
        </a>
      </footer>
    </main>
  );
}
