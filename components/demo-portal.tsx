'use client';
import { useEffect, useState } from 'react';
import {
  Building2,
  CircleAlert,
  FileCheck2,
  LoaderCircle,
  LockKeyhole,
  LogOut,
  Search,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { LookupFields } from './lookup-fields';
import { DEFAULT_INPUT, formatMoney, formatStatus } from '@/lib/portal/data';
import { validateLookup } from '@/lib/portal/validation';
import type { LookupInput, PortalData } from '@/lib/portal/types';
export function DemoPortal() {
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [input, setInput] = useState<LookupInput>({ ...DEFAULT_INPUT });
  const [record, setRecord] = useState<PortalData | null>(null);
  const [errors, setErrors] = useState<
    Partial<Record<keyof LookupInput, string>>
  >({});
  const [error, setError] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/portal/auth', { cache: 'no-store', signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) throw new Error('Portal unavailable');
        return res.json() as Promise<{ authenticated: boolean }>;
      })
      .then((payload) => setAuthenticated(payload.authenticated))
      .catch((err) => {
        if (err.name !== 'AbortError')
          setError('The demo portal could not load. Please refresh.');
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, []);
  async function auth(action: 'login' | 'logout') {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/portal/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });
      if (!res.ok) throw new Error('Please try signing in again.');
      const payload = (await res.json()) as { authenticated: boolean };
      setAuthenticated(payload.authenticated);
      setRecord(null);
    } catch {
      setError(
        'The portal could not update your demo session. Please try again.',
      );
    } finally {
      setBusy(false);
    }
  }
  async function search(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const validation = validateLookup(input);
    if (!validation.input) {
      setErrors(validation.fields);
      return;
    }
    setBusy(true);
    setError('');
    setErrors({});
    setRecord(null);
    try {
      const res = await fetch('/api/portal/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validation.input),
      });
      if (res.status === 401) {
        setAuthenticated(false);
        setError('Your demo login expired. Sign in to continue.');
        return;
      }
      const payload = (await res.json()) as {
        success: boolean;
        data: PortalData;
        error?: { message: string };
      };
      if (!res.ok) throw new Error(payload.error?.message ?? 'Search failed.');
      setRecord(payload.data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'The search could not complete. Please try again.',
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <main id="main" className="legacy-page">
      <div className="legacy-banner">
        <span>SIMULATED THIRD-PARTY SYSTEM</span>
        <p>
          This internal portal is fully interactive. All accounts and
          authentication are fictional.
        </p>
      </div>
      <div className="legacy-shell">
        <header className="legacy-header">
          <div className="legacy-brand">
            <Building2 size={29} strokeWidth={1.5} />
            <div>
              <h1>Account Services Portal</h1>
              <p>Account information &amp; verification</p>
            </div>
          </div>
          <span className="legacy-version">DEMO / v1.0</span>
        </header>
        <div className="legacy-subnav">
          <span>
            {authenticated
              ? 'Home / Account services / Account lookup'
              : 'Home / Secure access'}
          </span>
          {authenticated && (
            <Button
              variant="ghost"
              className="legacy-logout"
              onClick={() => auth('logout')}
              disabled={busy}
            >
              <LogOut size={14} />
              Sign out
            </Button>
          )}
        </div>
        <div className="legacy-content">
          {error && (
            <div className="error-banner" role="alert">
              <CircleAlert size={17} />
              {error}
            </div>
          )}
          {loading ? (
            <p className="legacy-loading">
              <LoaderCircle className="spin" size={18} />
              Loading demo portal…
            </p>
          ) : !authenticated ? (
            <section className="legacy-login">
              <div className="legacy-section-heading">
                <LockKeyhole size={19} />
                <h2>Portal Login</h2>
              </div>
              <p className="legacy-lede">
                Access the demonstration account services workspace.
              </p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void auth('login');
                }}
              >
                <div className="field">
                  <Label htmlFor="portal-user">Username</Label>
                  <Input
                    id="portal-user"
                    value="demo.user"
                    readOnly
                    className="field-input"
                    autoComplete="off"
                    aria-describedby="demo-login-note"
                  />
                </div>
                <div className="field">
                  <Label htmlFor="portal-password">Password</Label>
                  <Input
                    id="portal-password"
                    type="password"
                    value="simulation"
                    readOnly
                    className="field-input"
                    autoComplete="off"
                    aria-describedby="demo-login-note"
                  />
                </div>
                <Button
                  className="legacy-primary"
                  type="submit"
                  disabled={busy}
                >
                  {busy ? (
                    <LoaderCircle className="spin" size={16} />
                  ) : (
                    <LockKeyhole size={16} />
                  )}
                  {busy ? 'Signing in…' : 'Sign in to demo portal'}
                </Button>
              </form>
              <p id="demo-login-note" className="legacy-note">
                These fixed fields represent a fictional login. No credentials
                are collected or verified. Sign in opens a synthetic portal
                session.
              </p>
            </section>
          ) : (
            <div className="legacy-lookup-grid">
              <section>
                <div className="legacy-section-heading">
                  <Search size={20} />
                  <h2>Account Lookup</h2>
                </div>
                <p className="legacy-lede">
                  Enter the account reference and verification details.
                </p>
                <form onSubmit={search} noValidate>
                  <LookupFields
                    prefix="portal"
                    input={input}
                    onChange={setInput}
                    disabled={busy}
                    errors={errors}
                  />
                  <Button
                    type="submit"
                    className="legacy-primary"
                    disabled={busy}
                  >
                    {busy ? (
                      <LoaderCircle className="spin" size={16} />
                    ) : (
                      <Search size={16} />
                    )}
                    {busy ? 'Searching…' : 'Search'}
                  </Button>
                </form>
                <p className="legacy-note">
                  Sample references: ACC-28491, ACC-77102, ACC-99318. ZIP and
                  DOB are validation examples, not identity checks.
                </p>
              </section>
              <section className="legacy-record" aria-live="polite">
                <div className="legacy-section-heading">
                  <FileCheck2 size={20} />
                  <h2>Account record</h2>
                </div>
                {record ? (
                  <>
                    <div className="legacy-record-id">
                      Reference <strong>{record.reference_id}</strong>
                    </div>
                    <dl>
                      <div>
                        <dt>Account Status</dt>
                        <dd>{formatStatus(record.portal_status)}</dd>
                      </div>
                      <div>
                        <dt>Account Value</dt>
                        <dd className="legacy-value">
                          {formatMoney(record.account_value)}
                        </dd>
                      </div>
                      <div>
                        <dt>Verification Status</dt>
                        <dd>{formatStatus(record.status)}</dd>
                      </div>
                    </dl>
                    <p className="legacy-note">
                      Search completed. This is deterministic, synthetic account
                      data.
                    </p>
                  </>
                ) : (
                  <div className="legacy-no-record">
                    <FileCheck2 size={30} strokeWidth={1} />
                    <p>
                      {busy
                        ? 'Retrieving account information…'
                        : 'Search for an account to view its record.'}
                    </p>
                  </div>
                )}
              </section>
            </div>
          )}
        </div>
        <footer className="legacy-footer">
          <span>Account Services Portal · Demonstration system</span>
          <span>Fictional records only</span>
        </footer>
      </div>
      <p className="legacy-explainer">
        This portal has its own demo login. The customer application connects
        through an independent simulated provider; it does not scrape or embed
        this page.
      </p>
    </main>
  );
}
