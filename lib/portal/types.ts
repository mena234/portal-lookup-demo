export type LookupInput = { reference_id: string; zip: string; dob: string };
export type Scenario = 'normal' | 'expired' | 'mfa' | 'transient' | 'hard';
export type SessionPhase = 'authenticated' | 'expired' | 'reauthenticating';
export type PortalSession = {
  id: string;
  phase: SessionPhase;
  refreshed_at: number;
  health: 'healthy' | 'degraded';
  next_scenario: Scenario;
};
export type PortalData = {
  reference_id: string;
  status: 'verified' | 'review_required';
  account_value: number;
  portal_status: 'active' | 'pending';
};
export type TimingKey =
  | 'session_acquisition_ms'
  | 'form_interaction_ms'
  | 'portal_processing_ms'
  | 'result_extraction_ms'
  | 'retry_backoff_ms'
  | 'api_overhead_ms';
export type Timing = Record<TimingKey, number>;
export type Step = {
  id: string;
  label: string;
  detail: string;
  duration_ms: number;
  category: TimingKey;
  attempt: number;
  outcome?: 'warning' | 'error';
  transition?: SessionPhase;
};
export type TraceStep = Step & { elapsed_ms: number };
export type AutomationMetadata = {
  session_reused: boolean;
  reauthenticated: boolean;
  attempts: number;
  retries: number;
  mfa_handled: boolean;
};
type ResponseBase = {
  request_id: string;
  automation: AutomationMetadata;
  timing: Timing;
  latency_ms: number;
  trace: TraceStep[];
  session: PortalSession;
  demo: true;
};
export type LookupSuccess = ResponseBase & { success: true; data: PortalData };
export type LookupFailure = ResponseBase & {
  success: false;
  error: { code: 'PORTAL_UNAVAILABLE' | 'LOOKUP_TIMEOUT'; message: string };
  attempts: number;
  operational_alert: string;
};
export type PortalLookupResult = LookupSuccess | LookupFailure;
export type ValidationFailure = {
  success: false;
  request_id: string;
  error: {
    code: string;
    message: string;
    fields?: Partial<Record<keyof LookupInput, string>>;
  };
};
