import type { LookupInput, PortalLookupResult, Step } from './types';
import type { PortalSessionManager } from './session-manager';
export interface LookupContext {
  requestId: string;
  session: PortalSessionManager;
  signal?: AbortSignal;
  onStep?: (step: Step, state: 'running' | 'complete') => void;
}
// BrowserbasePortalProvider / StagehandPortalProvider / PlaywrightPortalProvider
// can implement this boundary without changing the customer-facing contract.
export interface PortalAutomationProvider {
  lookup(
    input: LookupInput,
    context: LookupContext,
  ): Promise<PortalLookupResult>;
}
