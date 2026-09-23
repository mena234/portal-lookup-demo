'use client';
import { ShieldCheck, LockKeyhole } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { PortalSession, SessionPhase } from '@/lib/portal/types';
export function SessionCard({
  session,
  phase,
}: {
  session: PortalSession | null;
  phase?: SessionPhase;
}) {
  const current = phase ?? session?.phase;
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 15000);
    return () => clearInterval(timer);
  }, []);
  const age = session
    ? Math.max(0, Math.floor((now - session.refreshed_at) / 60000))
    : 0;
  return (
    <section className="panel session-panel">
      <div className="panel-heading compact">
        <div className="heading-label">
          <ShieldCheck size={18} />
          <h2>Portal Session</h2>
        </div>
        <span
          className={`status-badge ${current === 'authenticated' ? 'good' : 'warning'}`}
        >
          <span className="status-dot" />
          {current === 'authenticated'
            ? 'Authenticated'
            : current === 'reauthenticating'
              ? 'Reauthenticating'
              : current === 'expired'
                ? 'Expired'
                : 'Connecting'}
        </span>
      </div>
      <dl className="session-details">
        <div>
          <dt>Last refreshed</dt>
          <dd>{!session ? '—' : age < 1 ? 'Just now' : `${age}m ago`}</dd>
        </div>
        <div>
          <dt>Session age</dt>
          <dd>{session ? `${age}m` : '—'}</dd>
        </div>
        <div>
          <dt>Health</dt>
          <dd
            className={
              session?.health === 'degraded' || current === 'expired'
                ? 'text-warning'
                : 'text-good'
            }
          >
            {!session
              ? 'Checking'
              : current === 'expired'
                ? 'Recovery needed'
                : session.health === 'healthy'
                  ? 'Healthy'
                  : 'Degraded'}
          </dd>
        </div>
      </dl>
      <p className="session-caption">
        <LockKeyhole size={13} /> Isolated synthetic session · no real
        credentials
      </p>
    </section>
  );
}
