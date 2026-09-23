import type { Scenario, Step, TimingKey } from './types';
export const SCENARIO_LABELS: Record<Scenario, string> = {
  normal: 'Warm session',
  expired: 'Expired session',
  mfa: 'MFA challenge',
  transient: 'Portal timeout',
  hard: 'Hard failure',
};
export const TIMING_LABELS: Record<TimingKey, string> = {
  session_acquisition_ms: 'Session acquisition',
  form_interaction_ms: 'Form interaction',
  portal_processing_ms: 'Portal processing',
  result_extraction_ms: 'Result extraction',
  retry_backoff_ms: 'Retry backoff',
  api_overhead_ms: 'API overhead',
};
/** Server executes this demo script; client animates its planned schedule.
 * Final trace comes from the server. This is not a browser event stream. */
export function createPlan(scenario: Scenario): Step[] {
  const steps: Step[] = [];
  const add = (
    id: string,
    label: string,
    detail: string,
    duration_ms: number,
    category: TimingKey,
    attempt = 1,
    extras: Partial<Step> = {},
  ) =>
    steps.push({
      id,
      label,
      detail,
      duration_ms,
      category,
      attempt,
      ...extras,
    });
  add(
    'received',
    'API request received',
    'POST /api/lookup · input validated',
    75,
    'api_overhead_ms',
  );
  add(
    'session',
    'Authenticated session located',
    'Session manager · isolated demo session',
    95,
    'session_acquisition_ms',
  );
  let attempt = 1;
  if (scenario === 'expired' || scenario === 'mfa') {
    add(
      'rejected',
      'Portal rejects session',
      'Existing session found · authentication required',
      180,
      'session_acquisition_ms',
      1,
      { outcome: 'warning', transition: 'expired' },
    );
    add(
      'expired',
      'Session expiration detected',
      'Recovery policy activated',
      120,
      'session_acquisition_ms',
    );
    add(
      'login',
      'Automatic authentication begins',
      'Login attempted through approved mechanism',
      250,
      'session_acquisition_ms',
      1,
      { transition: 'reauthenticating' },
    );
    if (scenario === 'mfa') {
      add(
        'mfa',
        'MFA challenge detected',
        'Approved verification required · simulated',
        150,
        'session_acquisition_ms',
        1,
        { outcome: 'warning' },
      );
      add(
        'mfa-provider',
        'Configured MFA provider invoked',
        'Simulated approved authentication mechanism',
        300,
        'session_acquisition_ms',
      );
      add(
        'verified',
        'Verification accepted',
        'Simulation only · no challenge bypass',
        150,
        'session_acquisition_ms',
      );
    }
    add(
      'refreshed',
      'Authentication successful',
      'Session refreshed · health restored',
      180,
      'session_acquisition_ms',
      1,
      { transition: 'authenticated' },
    );
    attempt = 2;
    add(
      'resumed',
      'Original lookup retried',
      scenario === 'mfa'
        ? 'Lookup resumed after MFA verification'
        : 'Attempt 2 · original input preserved',
      120,
      'retry_backoff_ms',
      attempt,
    );
  } else
    add(
      'reused',
      'Existing portal session reused',
      'Warm session · no login roundtrip',
      150,
      'session_acquisition_ms',
    );
  if (scenario === 'transient' || scenario === 'hard') {
    const failedAttempts = scenario === 'hard' ? 3 : 1;
    for (let index = 1; index <= failedAttempts; index++) {
      add(
        `fill-${index}`,
        'Lookup form populated',
        `Attempt ${index} · reference, ZIP, date of birth`,
        180,
        'form_interaction_ms',
        index,
      );
      add(
        `timeout-${index}`,
        'Portal request timeout',
        `Attempt ${index} · simulated response deadline exceeded`,
        550,
        'portal_processing_ms',
        index,
        { outcome: scenario === 'hard' && index === 3 ? 'error' : 'warning' },
      );
      if (index < 3)
        add(
          `retry-${index}`,
          'Retry scheduled',
          `Attempt ${index + 1} · exponential backoff ${180 * 2 ** (index - 1)} ms`,
          180 * 2 ** (index - 1),
          'retry_backoff_ms',
          index,
        );
    }
    if (scenario === 'hard') {
      add(
        'alert',
        'Operational alert generated',
        'Repeated portal failure · internal hook only',
        70,
        'api_overhead_ms',
        3,
        { outcome: 'error' },
      );
      add(
        'response',
        'Structured error returned',
        '503 PORTAL_UNAVAILABLE · retries exhausted',
        60,
        'api_overhead_ms',
        3,
      );
      return steps;
    }
    attempt = 2;
  }
  add(
    'filled',
    'Lookup form populated',
    `Attempt ${attempt} · reference, ZIP, date of birth`,
    240,
    'form_interaction_ms',
    attempt,
  );
  add(
    'submitted',
    'Portal lookup submitted',
    `Attempt ${attempt} · awaiting portal response`,
    180,
    'portal_processing_ms',
    attempt,
  );
  add(
    'loaded',
    'Result page loaded',
    'Synthetic account record matched',
    1000,
    'portal_processing_ms',
    attempt,
  );
  add(
    'extracted',
    'Value extracted',
    'Portal fields mapped to typed response',
    95,
    'result_extraction_ms',
    attempt,
  );
  add(
    'response',
    'JSON response returned',
    '200 OK · structured lookup result',
    65,
    'api_overhead_ms',
    attempt,
  );
  return steps;
}
