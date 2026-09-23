import type { PortalSession, Scenario, SessionPhase } from './types';
const COOKIE = 'portal_demo_session';
const scenarios: Scenario[] = ['normal', 'expired', 'mfa', 'transient', 'hard'];
export const isScenario = (value: unknown): value is Scenario =>
  scenarios.includes(value as Scenario);
/** Request-scoped model. Replace cookie transport with an encrypted, tenant-scoped
 * SessionStore for production. This UNSIGNED cookie has NO authentication authority:
 * it stores only fake session metadata and a fault-injection preference. */
export class PortalSessionManager {
  private session: PortalSession;
  constructor(request: Request) {
    const now = Date.now();
    this.session = {
      id: `sim_${crypto.randomUUID().slice(0, 12)}`,
      phase: 'authenticated',
      refreshed_at: now - 12 * 60000,
      health: 'healthy',
      next_scenario: 'normal',
    };
    try {
      const encoded = request.headers
        .get('cookie')
        ?.split(';')
        .map((v) => v.trim())
        .find((v) => v.startsWith(`${COOKIE}=`))
        ?.slice(COOKIE.length + 1);
      if (!encoded || encoded.length > 2000) return;
      const raw = JSON.parse(decodeURIComponent(encoded));
      if (
        typeof raw.id !== 'string' ||
        !/^sim_[a-f0-9-]{12}$/.test(raw.id) ||
        !['authenticated', 'expired'].includes(raw.phase) ||
        !['healthy', 'degraded'].includes(raw.health) ||
        !isScenario(raw.next_scenario) ||
        !Number.isFinite(raw.refreshed_at) ||
        raw.refreshed_at > now ||
        raw.refreshed_at < now - 24 * 3600000
      )
        return;
      this.session = {
        id: raw.id,
        phase: raw.phase,
        refreshed_at: raw.refreshed_at,
        health: raw.health,
        next_scenario: raw.next_scenario,
      };
      if (now - raw.refreshed_at > 30 * 60000) this.session.phase = 'expired';
    } catch {
      /* Missing or malformed demo cookies start a fresh synthetic session. */
    }
  }
  snapshot(): PortalSession {
    return { ...this.session };
  }
  scenario(): Scenario {
    return this.session.next_scenario === 'normal' &&
      this.session.phase === 'expired'
      ? 'expired'
      : this.session.next_scenario;
  }
  arm(scenario: Scenario) {
    this.session.next_scenario = scenario;
    this.session.phase =
      scenario === 'expired' || scenario === 'mfa'
        ? 'expired'
        : 'authenticated';
    if (scenario === 'normal') {
      this.session.health = 'healthy';
      this.session.refreshed_at = Date.now();
    }
  }
  consumeScenario() {
    this.session.next_scenario = 'normal';
  }
  transition(phase: SessionPhase) {
    this.session.phase = phase;
    if (phase === 'authenticated') {
      this.session.refreshed_at = Date.now();
      this.session.health = 'healthy';
    }
  }
  setHealth(health: PortalSession['health']) {
    this.session.health = health;
  }
  headers(request: Request) {
    return {
      'Cache-Control': 'no-store',
      'Set-Cookie': `${COOKIE}=${encodeURIComponent(JSON.stringify(this.session))}; Path=/; HttpOnly; SameSite=Strict; Max-Age=3600${new URL(request.url).protocol === 'https:' ? '; Secure' : ''}`,
    };
  }
}
