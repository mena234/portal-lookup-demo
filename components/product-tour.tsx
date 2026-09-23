'use client';

import { useEffect, useRef, useState } from 'react';
import { Dialog as DialogPrimitive } from '@base-ui/react/dialog';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Compass,
  FileJson,
  Globe2,
  KeyRound,
  LoaderCircle,
  Play,
  ShieldCheck,
  TimerOff,
  Unplug,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
} from '@/components/ui/dialog';
import { TOUR_STEPS, TOUR_STORAGE_KEY } from '@/lib/tour';
import { formatMoney } from '@/lib/portal/data';
import type { PortalLookupResult } from '@/lib/portal/types';
import { useTourPosition } from './use-tour-position';

export function ProductTour({
  disabled,
  ready,
  onRunExample,
}: {
  disabled: boolean;
  ready: boolean;
  onRunExample: () => Promise<PortalLookupResult | null>;
}) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [sample, setSample] = useState<PortalLookupResult | null>(null);
  const [sampleStatus, setSampleStatus] = useState<
    'idle' | 'running' | 'done' | 'error'
  >('idle');
  const popup = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const autoOpenTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stepContent = TOUR_STEPS[step];
  const position = useTourPosition(open, stepContent.target, popup);

  useEffect(() => {
    // This is a device-local preference, never an account or portal credential.
    try {
      if (localStorage.getItem(TOUR_STORAGE_KEY)) return;
    } catch {
      /* Browsing without storage still permits the tour. */
    }
    autoOpenTimer.current = setTimeout(() => setOpen(true), 650);
    return () => {
      if (autoOpenTimer.current) clearTimeout(autoOpenTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() =>
      heading.current?.focus({ preventScroll: true }),
    );
    return () => cancelAnimationFrame(frame);
  }, [open, step]);

  function close() {
    if (autoOpenTimer.current) clearTimeout(autoOpenTimer.current);
    setOpen(false);
    try {
      localStorage.setItem(TOUR_STORAGE_KEY, 'seen');
    } catch {
      /* Optional preference. */
    }
  }
  function start() {
    if (autoOpenTimer.current) clearTimeout(autoOpenTimer.current);
    setStep(0);
    setSample(null);
    setSampleStatus('idle');
    setOpen(true);
  }
  async function runExample() {
    if (sampleStatus === 'running') return;
    setStep(2);
    setSample(null);
    setSampleStatus('running');
    try {
      const response = await onRunExample();
      setSample(response);
      setSampleStatus(response?.success ? 'done' : 'error');
    } catch {
      setSampleStatus('error');
    }
  }
  const working = sampleStatus === 'running';
  const nextDisabled = working || (step === 1 && (!ready || disabled));
  function next() {
    if (step === 1 || (step === 2 && sampleStatus === 'error')) {
      void runExample();
      return;
    }
    if (step === TOUR_STEPS.length - 1) {
      close();
      return;
    }
    setStep(step + 1);
  }

  return (
    <>
      <Button
        ref={trigger}
        variant="outline"
        className="tour-trigger"
        onClick={start}
        disabled={disabled}
      >
        <Compass size={16} /> Take a tour
      </Button>
      <Dialog
        open={open}
        onOpenChange={(value) => {
          if (!value) close();
        }}
        modal="trap-focus"
        disablePointerDismissal
      >
        <DialogPortal>
          <DialogOverlay
            className={`tour-backdrop ${stepContent.target && position.spotlight ? 'has-spotlight' : ''}`}
          />
          {stepContent.target && position.spotlight && (
            <div
              className="tour-spotlight"
              style={position.spotlight}
              aria-hidden="true"
            />
          )}
          <DialogPrimitive.Popup
            ref={popup}
            initialFocus={heading}
            finalFocus={trigger}
            className={`tour-card ${stepContent.target ? 'tour-anchored' : 'tour-centered'}`}
            style={
              stepContent.target && position.card ? position.card : undefined
            }
          >
            <div className="tour-topline">
              <span>
                <Compass size={15} /> QUICK WALKTHROUGH
              </span>
              <DialogClose
                render={<Button variant="ghost" size="icon" />}
                aria-label="Close tour"
              >
                <X size={18} />
              </DialogClose>
            </div>
            <div className="tour-scroll-body">
              <div
                className="tour-progress"
                aria-label={`Step ${step + 1} of ${TOUR_STEPS.length}`}
              >
                {TOUR_STEPS.map((item, index) => (
                  <span
                    key={item.label}
                    className={index <= step ? 'reached' : ''}
                  />
                ))}
              </div>
              <div className="tour-copy">
                <p className="tour-kicker">
                  {String(step + 1).padStart(2, '0')} / {stepContent.label}
                </p>
                <DialogTitle ref={heading} tabIndex={-1} className="tour-title">
                  {stepContent.title}
                </DialogTitle>
                <DialogDescription className="tour-description">
                  {stepContent.description}
                </DialogDescription>
              </div>
              {step === 0 && (
                <>
                  <div className="tour-flow">
                    <span>
                      <Compass />
                      Customer request
                    </span>
                    <ArrowRight />
                    <span>
                      <Globe2 />
                      Portal lookup
                    </span>
                    <ArrowRight />
                    <span>
                      <Check />
                      Clear result
                    </span>
                  </div>
                  <p className="tour-note">
                    <ShieldCheck size={17} />
                    <span>
                      <strong>A safe place to explore.</strong> The portal,
                      login, and account records are fictional. No real customer
                      information is needed.
                    </span>
                  </p>
                </>
              )}
              {step === 1 && (
                <div className="tour-example">
                  <div>
                    <span>EXAMPLE ACCOUNT</span>
                    <strong>ACC-28491</strong>
                    <small>90210 · June 14, 1988</small>
                  </div>
                  <Play size={22} />
                  <p>
                    This starts a normal lookup and clears any selected failure
                    scenario.
                  </p>
                </div>
              )}
              {step === 2 && (
                <div
                  className={`tour-run-status ${sampleStatus === 'error' ? 'is-error' : ''}`}
                  role="status"
                >
                  {working ? (
                    <LoaderCircle className="spin" size={19} />
                  ) : sampleStatus === 'done' ? (
                    <Check size={19} />
                  ) : (
                    <Unplug size={19} />
                  )}
                  <div>
                    <strong>
                      {working
                        ? 'Looking up the example account…'
                        : sampleStatus === 'done'
                          ? 'The API returned a result'
                          : 'The example couldn’t finish'}
                    </strong>
                    <p>
                      {working
                        ? 'Watch the highlighted timeline. This normally takes about 2 seconds.'
                        : sampleStatus === 'done'
                          ? 'Every completed step is now recorded in the response.'
                          : 'Check your connection and try again, or skip the tour and return later.'}
                    </p>
                  </div>
                </div>
              )}
              {step === 3 && sample?.success && (
                <div className="tour-answer">
                  <span>YOUR EXAMPLE RETURNED</span>
                  <strong>{formatMoney(sample.data.account_value)}</strong>
                  <p>
                    <Check size={15} /> Verified · Active account
                  </p>
                  <small>
                    {(sample.latency_ms / 1000).toFixed(2)}s server time ·{' '}
                    {sample.automation.attempts} attempt
                  </small>
                </div>
              )}
              {step === 4 && (
                <p className="tour-note">
                  <KeyRound size={18} />
                  <span>
                    <strong>Session = the portal’s signed-in state.</strong> In
                    production, credentials stay with the automation service.
                    Here, only synthetic session metadata is used.
                  </span>
                </p>
              )}
              {step === 5 && (
                <ul className="tour-recovery-list">
                  <li>
                    <KeyRound />
                    <span>
                      <strong>Expired session</strong>Sign in again, then retry
                      automatically.
                    </span>
                  </li>
                  <li>
                    <ShieldCheck />
                    <span>
                      <strong>MFA challenge</strong>Simulate an approved
                      verification provider.
                    </span>
                  </li>
                  <li>
                    <TimerOff />
                    <span>
                      <strong>Portal timeout</strong>Retry and succeed on the
                      second attempt.
                    </span>
                  </li>
                  <li>
                    <Unplug />
                    <span>
                      <strong>Hard failure</strong>Stop after 3 attempts with a
                      clear error.
                    </span>
                  </li>
                </ul>
              )}
              {step === 6 && (
                <div className="tour-explore-links">
                  <a href="/architecture" onClick={close}>
                    <FileJson size={20} />
                    <span>
                      <strong>Explore the architecture</strong>How a real portal
                      provider would connect.
                    </span>
                    <ArrowRight size={16} />
                  </a>
                  <a href="/portal" onClick={close}>
                    <Globe2 size={20} />
                    <span>
                      <strong>Visit the Demo Portal</strong>Try its fictional
                      login and account search.
                    </span>
                    <ArrowRight size={16} />
                  </a>
                </div>
              )}
            </div>
            <div className="tour-footer">
              <div className="tour-secondary-actions">
                {step > 0 && (
                  <Button
                    variant="ghost"
                    disabled={working}
                    onClick={() => setStep(step - 1)}
                    aria-label="Previous tour step"
                  >
                    <ArrowLeft size={16} />
                    <span>Back</span>
                  </Button>
                )}
                <DialogClose render={<Button variant="ghost" />}>
                  <span>{step === 6 ? 'Close' : 'Skip tour'}</span>
                </DialogClose>
              </div>
              <Button
                onClick={next}
                disabled={nextDisabled}
                className="tour-next"
              >
                {working
                  ? 'Running…'
                  : step === 1 && !ready
                    ? 'Connecting…'
                    : step === 2 && sampleStatus === 'error'
                      ? 'Try again'
                      : stepContent.next}
                {working ? (
                  <LoaderCircle className="spin" size={16} />
                ) : (
                  <ArrowRight size={16} />
                )}
              </Button>
            </div>
            <p className="tour-footnote">
              {step + 1} of {TOUR_STEPS.length} ·{' '}
              {step === 0
                ? 'About a minute. Skip anytime.'
                : 'Your place to learn, with fictional data.'}
            </p>
          </DialogPrimitive.Popup>
        </DialogPortal>
      </Dialog>
    </>
  );
}
