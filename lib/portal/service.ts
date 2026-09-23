import type { LookupInput, PortalLookupResult } from './types';
import type { LookupContext, PortalAutomationProvider } from './provider';
import { SimulatedPortalProvider } from './simulated-provider';
export class PortalAutomationService {
  constructor(
    private readonly provider: PortalAutomationProvider = new SimulatedPortalProvider(),
  ) {}
  async lookup(
    input: LookupInput,
    context: LookupContext,
  ): Promise<PortalLookupResult> {
    // Safe operational fields only: no input values, credentials, or DOM.
    const deadline = new AbortController();
    const signal = context.signal
      ? AbortSignal.any([context.signal, deadline.signal])
      : deadline.signal;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        reject(new Error('LOOKUP_TIMEOUT'));
        deadline.abort();
      }, 8000);
    });
    try {
      const result = await Promise.race([
        this.provider.lookup(input, { ...context, signal }),
        timeout,
      ]);
      console.info(
        JSON.stringify({
          event: 'portal_lookup_finished',
          request_id: result.request_id,
          success: result.success,
          attempts: result.automation.attempts,
          latency_ms: result.latency_ms,
          demo: true,
        }),
      );
      if (!result.success)
        console.warn(
          JSON.stringify({
            event: 'portal_failure_alert',
            request_id: result.request_id,
            code: result.error.code,
            delivery: 'simulated',
          }),
        );
      return result;
    } finally {
      clearTimeout(timer);
    }
  }
}
