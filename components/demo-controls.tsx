'use client';
import {
  FlaskConical,
  KeyRound,
  RotateCcw,
  ShieldAlert,
  TimerOff,
  Unplug,
  Check,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Scenario } from '@/lib/portal/types';
import { SCENARIO_LABELS } from '@/lib/portal/plan';
const controls = [
  { scenario: 'expired', title: 'Expire Portal Session', icon: KeyRound },
  { scenario: 'mfa', title: 'Simulate MFA Challenge', icon: ShieldAlert },
  { scenario: 'transient', title: 'Simulate Portal Failure', icon: TimerOff },
  { scenario: 'hard', title: 'Simulate Hard Failure', icon: Unplug },
] as const;
export function DemoControls({
  scenario,
  disabled,
  onArm,
  message,
}: {
  scenario: Scenario;
  disabled: boolean;
  onArm: (scenario: Scenario) => void;
  message: string;
}) {
  return (
    <section
      className="panel demo-panel"
      aria-labelledby="demo-controls-heading"
    >
      <div className="demo-header">
        <div>
          <div className="heading-label">
            <FlaskConical size={17} />
            <h2 id="demo-controls-heading">Test the unexpected</h2>
            <span className="meta-label">DEMO CONTROLS</span>
          </div>
          <p>
            Choose what happens on the next lookup. Recovery runs automatically.
          </p>
        </div>
        {scenario !== 'normal' && (
          <Button
            variant="ghost"
            onClick={() => onArm('normal')}
            disabled={disabled}
            className="reset-button"
          >
            <RotateCcw size={14} />
            Reset
          </Button>
        )}
      </div>
      <div className="scenario-buttons">
        {controls.map(({ scenario: value, title, icon: Icon }) => (
          <Button
            key={value}
            variant="outline"
            className={`scenario-button ${scenario === value ? 'selected' : ''}`}
            aria-pressed={scenario === value}
            disabled={disabled}
            onClick={() => onArm(value)}
          >
            {scenario === value ? <Check size={15} /> : <Icon size={15} />}
            {title}
          </Button>
        ))}
      </div>
      <div className="demo-caption">
        <output>
          {message ||
            (scenario === 'normal'
              ? 'No faults enabled. Your next lookup uses a warm session.'
              : `Next lookup: ${SCENARIO_LABELS[scenario]}.`)}
        </output>
        <span>
          Production MFA depends on the portal’s supported authentication
          methods.
        </span>
      </div>
    </section>
  );
}
