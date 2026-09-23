'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Braces,
  CircleAlert,
  Globe2,
  LoaderCircle,
  Play,
  ScanLine,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LookupFields } from './lookup-fields';
import { LookupTimeline } from './lookup-timeline';
import { SessionCard } from './session-card';
import { DemoControls } from './demo-controls';
import { LookupResult } from './lookup-result';
import { ProductTour } from './product-tour';
import { DEFAULT_INPUT, FIXTURES } from '@/lib/portal/data';
import { createPlan } from '@/lib/portal/plan';
import { validateLookup } from '@/lib/portal/validation';
import type {
  LookupInput,
  PortalLookupResult,
  PortalSession,
  Scenario,
  SessionPhase,
  Step,
  ValidationFailure,
} from '@/lib/portal/types';

export function LookupWorkbench() {
  const [input, setInput] = useState<LookupInput>({ ...DEFAULT_INPUT });
  const [errors, setErrors] = useState<
    Partial<Record<keyof LookupInput, string>>
  >({});
  const [session, setSession] = useState<PortalSession | null>(null);
  const [scenario, setScenario] = useState<Scenario>('normal');
  const [steps, setSteps] = useState<Step[]>(createPlan('normal'));
  const [active, setActive] = useState(-1);
  const [running, setRunning] = useState(false);
  const [arming, setArming] = useState(false);
  const [result, setResult] = useState<PortalLookupResult | null>(null);
  const [rawJson, setRawJson] = useState<unknown>(null);
  const [httpStatus, setHttpStatus] = useState<number | null>(null);
  const [roundtrip, setRoundtrip] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [message, setMessage] = useState('');
  const [networkError, setNetworkError] = useState('');
  const [phase, setPhase] = useState<SessionPhase>();
  const busy = useRef(false);
  const controller = useRef<AbortController | null>(null);
  const interval = useRef<ReturnType<typeof setInterval> | null>(null);
  const disposed = useRef(false);
  useEffect(() => {
    disposed.current = false;
    const abort = new AbortController();
    fetch('/api/session', { cache: 'no-store', signal: abort.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error('Session unavailable');
        const payload = (await response.json()) as {
          session: PortalSession;
          scenario: Scenario;
        };
        if (!disposed.current) {
          setSession(payload.session);
          setScenario(payload.scenario);
          setSteps(createPlan(payload.scenario));
        }
      })
      .catch((error) => {
        if (error.name !== 'AbortError')
          setNetworkError(
            'Couldn’t initialize the demo session. Reload the page to try again.',
          );
      });
    return () => {
      disposed.current = true;
      abort.abort();
      controller.current?.abort();
      if (interval.current) clearInterval(interval.current);
    };
  }, []);
  async function arm(next: Scenario) {
    if (busy.current) return;
    busy.current = true;
    setArming(true);
    setMessage('Applying scenario…');
    try {
      const response = await fetch('/api/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scenario: next }),
      });
      if (!response.ok) throw new Error('Scenario unavailable');
      const payload = (await response.json()) as {
        session: PortalSession;
        scenario: Scenario;
      };
      setScenario(payload.scenario);
      setSession(payload.session);
      setPhase(undefined);
      setMessage('');
      setNetworkError('');
      if (!result) {
        setSteps(createPlan(next));
        setActive(-1);
      }
    } catch {
      setMessage('Couldn’t apply that scenario. Please try again.');
    } finally {
      setArming(false);
      busy.current = false;
    }
  }
  async function runLookup(
    lookupInput = input,
    lookupScenario = scenario,
    resetSession = false,
  ): Promise<PortalLookupResult | null> {
    if (busy.current) return null;
    const validation = validateLookup(lookupInput);
    if (!validation.input) {
      setErrors(validation.fields);
      return null;
    }
    busy.current = true;
    setRunning(true);
    setErrors({});
    setNetworkError('');
    setMessage('');
    setResult(null);
    setRawJson(null);
    setPhase(undefined);
    setElapsed(0);
    setActive(0);
    const plan = createPlan(lookupScenario);
    setSteps(plan);
    const start = performance.now();
    const abort = new AbortController();
    controller.current = abort;
    const timeout = setTimeout(() => abort.abort(), 15000);
    interval.current = setInterval(() => {
      const ms = performance.now() - start;
      setElapsed(ms);
      let accumulated = 0;
      let currentIndex = plan.length - 1;
      for (let index = 0; index < plan.length - 1; index++) {
        accumulated += plan[index].duration_ms;
        if (ms < accumulated) {
          currentIndex = index;
          break;
        }
      }
      setActive(currentIndex);
      let currentPhase: SessionPhase | undefined;
      for (let i = 0; i <= currentIndex; i++)
        if (plan[i].transition) currentPhase = plan[i].transition;
      setPhase(currentPhase);
    }, 45);
    try {
      if (resetSession) {
        const reset = await fetch('/api/session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ scenario: 'normal' }),
          signal: abort.signal,
        });
        if (!reset.ok) throw new Error('Could not prepare the example');
        const prepared = (await reset.json()) as { session: PortalSession };
        if (disposed.current) return null;
        setSession(prepared.session);
        setScenario('normal');
      }
      const response = await fetch('/api/lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validation.input),
        signal: abort.signal,
      });
      const payload: PortalLookupResult | ValidationFailure =
        await response.json();
      if (disposed.current) return null;
      setRawJson(payload);
      setHttpStatus(response.status);
      setRoundtrip(Math.round(performance.now() - start));
      if ('trace' in payload) {
        setResult(payload);
        setSteps(payload.trace);
        setActive(payload.trace.length);
        setSession(payload.session);
        setScenario(payload.session.next_scenario);
        return payload;
      } else {
        setNetworkError(payload.error.message);
        if (payload.error.fields) setErrors(payload.error.fields);
      }
    } catch (error) {
      if (!disposed.current)
        setNetworkError(
          error instanceof Error && error.name === 'AbortError'
            ? 'The request took too long. Please run the lookup again.'
            : 'The lookup couldn’t reach the server. Check your connection and try again.',
        );
    } finally {
      clearTimeout(timeout);
      if (interval.current) clearInterval(interval.current);
      if (!disposed.current) {
        setRunning(false);
        setPhase(undefined);
      }
      busy.current = false;
    }
    return null;
  }
  return (
    <main id="main" className="workspace">
      <section className="page-intro">
        <div>
          <p className="eyebrow">
            <span /> PORTAL AUTOMATION WORKSPACE
          </p>
          <h1>Real-Time Portal Lookup</h1>
          <p className="page-subtitle">
            Authenticated portal automation with session recovery, retries, and
            structured API responses.
          </p>
        </div>
        <div className="intro-actions">
          <span className="environment-tag">
            <span className="status-dot" />
            Simulated integration
          </span>
          <ProductTour
            disabled={running || arming}
            ready={!!session}
            onRunExample={() => {
              setInput({ ...DEFAULT_INPUT });
              return runLookup({ ...DEFAULT_INPUT }, 'normal', true);
            }}
          />
        </div>
      </section>
      <div className="workflow-strip" aria-label="Request workflow">
        <div>
          <span className="workflow-icon">
            <ScanLine size={18} />
          </span>
          <span>
            <strong>Customer application</strong>
            <small>One simple lookup</small>
          </span>
        </div>
        <ArrowRight className="workflow-arrow" size={18} />
        <div>
          <span className="workflow-icon">
            <Braces size={18} />
          </span>
          <span>
            <strong>Automation service</strong>
            <small>Session-aware orchestration</small>
          </span>
        </div>
        <ArrowRight className="workflow-arrow" size={18} />
        <div>
          <span className="workflow-icon">
            <Globe2 size={18} />
          </span>
          <span>
            <strong>Third-party portal</strong>
            <small>Simulated browser adapter</small>
          </span>
        </div>
        <span className="workflow-return">
          <ShieldCheck size={15} />
          Structured JSON returned
        </span>
      </div>
      <div className="workbench-grid">
        <div className="lookup-column">
          <section className="panel form-panel">
            <div className="panel-heading">
              <div className="heading-label">
                <ScanLine size={18} />
                <h2>New lookup</h2>
              </div>
              <span className="meta-label">01 / REQUEST</span>
            </div>
            <div className="form-body">
              <p className="form-description">
                Enter the account details to retrieve a value from the demo
                portal.
              </p>
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  void runLookup();
                }}
                noValidate
              >
                <LookupFields
                  input={input}
                  onChange={(value) => {
                    setInput(value);
                    setErrors({});
                  }}
                  errors={errors}
                  disabled={running || arming}
                />
                <p className="fixture-label">TRY AN EXAMPLE</p>
                <div className="fixture-buttons">
                  {FIXTURES.map((ref) => (
                    <button
                      type="button"
                      key={ref}
                      disabled={running || arming}
                      className={input.reference_id === ref ? 'active' : ''}
                      onClick={() => {
                        setInput({ ...DEFAULT_INPUT, reference_id: ref });
                        setErrors({});
                      }}
                    >
                      {ref}
                    </button>
                  ))}
                </div>
                <Button
                  type="submit"
                  disabled={running || arming || !session}
                  className="run-button"
                >
                  {running ? (
                    <LoaderCircle className="spin" size={17} />
                  ) : (
                    <Play size={15} fill="currentColor" />
                  )}
                  {running ? 'Running lookup…' : 'Run Portal Lookup'}
                  {!running && (
                    <ArrowRight size={17} className="button-arrow" />
                  )}
                </Button>
                <div className="form-caption">
                  <span className="status-badge neutral">
                    <span className="status-dot" />
                    Demo Environment
                  </span>
                  <span>
                    <Zap size={13} />
                    Typically ~2 seconds
                  </span>
                </div>
              </form>
            </div>
          </section>
          <SessionCard session={session} phase={phase} />
        </div>
        <LookupTimeline
          steps={steps}
          active={active}
          running={running}
          result={result}
          elapsed={elapsed}
          failed={!!networkError}
        />
      </div>
      {networkError && (
        <div className="error-banner" role="alert">
          <CircleAlert size={18} />
          <span>{networkError}</span>
        </div>
      )}
      <output className="sr-only" aria-live="polite">
        {running
          ? 'Lookup running.'
          : result
            ? result.success
              ? `Lookup successful. Account value ${result.data.account_value} dollars. ${result.automation.attempts} attempts.`
              : 'Lookup failed after three attempts.'
            : ''}
      </output>
      <DemoControls
        scenario={scenario}
        disabled={running || arming || !session}
        onArm={arm}
        message={message}
      />
      <LookupResult
        key={result?.request_id ?? 'waiting'}
        result={result}
        running={running}
        rawJson={rawJson}
        httpStatus={httpStatus}
        roundtrip={roundtrip}
      />
      <footer className="workspace-footer">
        <p>
          Simulated portal, synthetic data, real application flow.{' '}
          <a href="/architecture">
            Explore the architecture <ArrowUpRight size={13} />
          </a>
        </p>
        <span>Portal Lookup Demo</span>
      </footer>
    </main>
  );
}
