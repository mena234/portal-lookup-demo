'use client';
import {
  Activity,
  Check,
  CircleAlert,
  LoaderCircle,
  Terminal,
  X,
} from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { PortalLookupResult, Step } from '@/lib/portal/types';
export function LookupTimeline({
  steps,
  active,
  running,
  result,
  elapsed,
  failed,
}: {
  steps: Step[];
  active: number;
  running: boolean;
  result: PortalLookupResult | null;
  elapsed: number;
  failed: boolean;
}) {
  const started = running || !!result || failed;
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    if (!running || !list.current) return;
    if (active === 0) list.current.scrollTop = 0;
    const current = list.current.children[active];
    if (current) {
      const delta =
        current.getBoundingClientRect().bottom -
        list.current.getBoundingClientRect().bottom;
      if (delta > 0) list.current.scrollTop += delta + 15;
    }
  }, [active, running]);
  return (
    <section className="panel timeline-panel" aria-labelledby="trace-heading">
      <div className="panel-heading">
        <div className="heading-label">
          <Activity size={18} />
          <h2 id="trace-heading">Execution timeline</h2>
        </div>
        <span
          className={`status-badge ${running ? 'blue' : result?.success ? 'good' : result || failed ? 'danger' : 'neutral'}`}
        >
          <span className="status-dot" />
          {running
            ? 'Running'
            : result?.success
              ? 'Completed'
              : result || failed
                ? 'Failed'
                : 'Ready to run'}
        </span>
      </div>
      <div className="trace-toolbar">
        <span>
          <span className="method">POST</span>
          <code>/api/lookup</code>
        </span>
        <span className="mono">
          {started
            ? `${((result?.latency_ms ?? elapsed) / 1000).toFixed(2)}s`
            : 'Awaiting request'}
        </span>
      </div>
      <ol
        ref={list}
        className={`timeline ${started ? 'has-started' : ''}`}
        aria-label="Simulated automation steps"
      >
        {steps.map((step, index) => {
          const complete = !!result || index < active;
          const isActive = running && index === active;
          const outcome = complete ? step.outcome : undefined;
          return (
            <li
              key={step.id}
              className={`trace-step ${complete ? 'complete' : isActive ? 'running' : 'pending'} ${outcome ?? ''}`}
              aria-current={isActive ? 'step' : undefined}
            >
              <span className="step-node">
                {isActive ? (
                  <LoaderCircle size={14} className="spin" />
                ) : complete ? (
                  outcome === 'error' ? (
                    <X size={13} />
                  ) : outcome === 'warning' ? (
                    <CircleAlert size={14} />
                  ) : (
                    <Check size={13} />
                  )
                ) : (
                  <span>{String(index + 1).padStart(2, '0')}</span>
                )}
              </span>
              <div className="step-copy">
                <span className="step-title">{step.label}</span>
                <span className="step-detail">{step.detail}</span>
              </div>
              <span className="step-timing mono">
                {complete
                  ? `${step.duration_ms} ms`
                  : isActive
                    ? 'Running'
                    : '—'}
              </span>
            </li>
          );
        })}
      </ol>
      <div className="trace-footer">
        <Terminal size={14} />
        <span>
          {running
            ? 'Executing the simulated portal workflow…'
            : result
              ? `${result.automation.attempts} attempt${result.automation.attempts > 1 ? 's' : ''} · ${result.automation.retries} ${result.automation.retries === 1 ? 'retry' : 'retries'} · ${result.success ? 'response received' : 'retry limit reached'}`
              : 'Run a lookup to follow each automation step.'}
        </span>
      </div>
    </section>
  );
}
