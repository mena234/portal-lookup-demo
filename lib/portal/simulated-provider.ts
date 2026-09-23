import { getFakeRecord } from './data';
import { createPlan } from './plan';
import type { LookupContext, PortalAutomationProvider } from './provider';
import type {
  LookupInput,
  PortalLookupResult,
  Timing,
  TraceStep,
} from './types';
function delay(ms: number, signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    if (signal?.aborted)
      return reject(new DOMException('Request cancelled', 'AbortError'));
    const abort = () => {
      clearTimeout(timer);
      reject(new DOMException('Request cancelled', 'AbortError'));
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', abort);
      resolve();
    }, ms);
    signal?.addEventListener('abort', abort, { once: true });
  });
}
export class SimulatedPortalProvider implements PortalAutomationProvider {
  async lookup(
    input: LookupInput,
    context: LookupContext,
  ): Promise<PortalLookupResult> {
    const started = performance.now();
    const scenario = context.session.scenario();
    const plan = createPlan(scenario);
    const timing: Timing = {
      session_acquisition_ms: 0,
      form_interaction_ms: 0,
      portal_processing_ms: 0,
      result_extraction_ms: 0,
      retry_backoff_ms: 0,
      api_overhead_ms: 0,
    };
    const trace: TraceStep[] = [];
    context.session.consumeScenario();
    for (const step of plan) {
      if (performance.now() - started + step.duration_ms > 8000)
        throw new Error('LOOKUP_TIMEOUT');
      context.onStep?.(step, 'running');
      const before = performance.now();
      if (step.transition === 'reauthenticating')
        context.session.transition(step.transition);
      await delay(step.duration_ms, context.signal);
      if (step.transition && step.transition !== 'reauthenticating')
        context.session.transition(step.transition);
      const duration_ms = Math.round(performance.now() - before);
      timing[step.category] += duration_ms;
      trace.push({
        ...step,
        duration_ms,
        elapsed_ms: Math.round(performance.now() - started),
      });
      context.onStep?.(step, 'complete');
    }
    context.session.setHealth(scenario === 'hard' ? 'degraded' : 'healthy');
    const reauthenticated = scenario === 'expired' || scenario === 'mfa';
    const attempts = scenario === 'hard' ? 3 : scenario === 'normal' ? 1 : 2;
    const latency_ms = Math.max(
      Math.round(performance.now() - started),
      Object.values(timing).reduce((a, b) => a + b, 0),
    );
    timing.api_overhead_ms +=
      latency_ms - Object.values(timing).reduce((a, b) => a + b, 0);
    const base = {
      automation: {
        session_reused: !reauthenticated,
        reauthenticated,
        attempts,
        retries: attempts - 1,
        mfa_handled: scenario === 'mfa',
      },
      timing,
      latency_ms,
      session: context.session.snapshot(),
      demo: true as const,
      trace,
    };
    if (scenario === 'hard')
      return {
        success: false,
        request_id: context.requestId,
        error: {
          code: 'PORTAL_UNAVAILABLE',
          message: 'Portal lookup failed after 3 attempts.',
        },
        attempts,
        operational_alert: 'Alert generated: repeated portal failure',
        ...base,
      };
    return {
      success: true,
      request_id: context.requestId,
      data: getFakeRecord(input.reference_id),
      ...base,
    };
  }
}
