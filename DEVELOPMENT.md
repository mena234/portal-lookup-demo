# Portal Lookup Demo: developer guide

[Back to the project overview](README.md) · [Live demo](https://portal-lookup-demo.mina299222.chatgpt.site/)

These notes retain implementation details and earlier verification records. Deployment identifiers and hosted configuration refer to the original deployment; configure your own project, resources, and secrets when deploying a fork. Historical test results are not a claim that a fresh installation was tested during this documentation update.

## Guided onboarding

First-time visitors see an optional seven-step product tour. It explains the customer request, runs the fictional ACC-28491 example through the real `/api/lookup` route, highlights the execution timeline and returned value, and introduces session reuse, recovery controls, and the two supporting pages.

Visitors can go back, skip, close with Escape, or finish. **Take a tour** reopens it anytime the app is idle. Skipping or finishing saves only a device-local `portal-lookup:tour:v1` preference; blocked browser storage does not prevent the tour from working. The guide works entirely within the hosted application, without additional services or runtime dependencies.

The example button explicitly replaces the form with fictional defaults and clears any pending failure scenario before running a normal lookup. The tour displays the returned API value and timing, waits for completion before progressing, and offers retry if the request fails. Closing the guide during a lookup lets that request finish normally.

The tour uses the existing accessible dialog primitive for keyboard focus and Escape handling. Desktop callouts highlight the relevant application panels; mobile uses a scrolling bottom sheet with persistent navigation buttons. The tour does not claim the simulated account data or portal are real.

A customer-facing proof of concept for an authorized third-party portal lookup. It demonstrates the customer experience, server API, typed provider boundary, session recovery, retry policy, and latency instrumentation without pretending to scrape a real website.

**All account data, portal authentication, browser interaction, and MFA are simulated. No real credentials or personal data are needed.**

## Try the demo

Open `/`, keep the prefilled `ACC-28491 / 90210 / 1988-06-14` values, and select **Run Portal Lookup**. The result includes a synthetic account value, recovery metadata, measured server timings, client roundtrip time, and the exact JSON response with its execution trace. Example reference buttons exercise all three fixtures.

Use `/portal` for an independent, interactive account portal with a fictional login, account lookup, results, and sign-out. `/architecture` explains the hosted demo and production implementation path.

## Stack and ChatGPT Sites compatibility

- Next.js **App Router conventions and APIs**, TypeScript, React 19, Tailwind CSS 4, server-side route handlers.
- ChatGPT Sites' generated **Vinext runtime** provides the Next.js-compatible App Router build for Cloudflare Workers. This is not a stock Node-only `next start` deployment. The source uses `app/`, `next/link`, `next/navigation`, metadata, and route handlers; the Sites build is intentionally preserved.
- The generated Sites starter includes its supported component catalog. The product uses the button, input, label, and empty-state primitives plus Lucide icons; it adds no browser automation SDKs or infrastructure dependencies.
- `sites()` is enabled in `vite.config.ts`. `.openai/hosting.json` identifies this Site, with no D1 or R2 bindings.
- No Docker, VPS, durable filesystem, Redis, PostgreSQL, external Chrome, Playwright/Patchright binaries, workers, queues, long-running jobs, OS packages, post-deployment shell commands, or environment variables are required for basic demo functionality.
- Each lookup runs as one short HTTP request. Delays are asynchronous timers, typically about 2 seconds on the normal path. No work is scheduled after the response.
- Fonts are bundled by the build. Core operation does not depend on external APIs.

### Local development only

Use Node.js 22.13+ and the committed npm lockfile:

```sh
npm ci
npm run dev
```

The developer tools run locally; none of these commands is needed after deployment. The deployment build is `npm run build`, which emits a Worker entry and client assets in `dist/`. Sites hosts the server and routes together; do not convert this application to a static export.

## Architecture

```text
Customer React UI
  → POST /api/lookup
  → validation / PortalAutomationService
  → PortalAutomationProvider
  → SimulatedPortalProvider + PortalSessionManager
  → synthetic portal record
  ← typed JSON + automation metadata + measured timings + trace
```

The separate `/portal` web interface accesses its own `/api/portal/*` routes. It shares deterministic fixtures with the adapter but has its own demo-login cookie. The customer application does not iframe, scrape, or programmatically navigate this internal portal. These are two conceptual systems hosted together for demonstration.

```text
app/
  page.tsx                       Customer workbench
  architecture/page.tsx          Diagram, reliability, security, production path
  portal/page.tsx                Interactive simulated portal
  api/lookup/route.ts            Typed lookup endpoint
  api/session/route.ts           Synthetic session status and demo controls
  api/portal/auth/route.ts       Fictional portal sign-in/sign-out
  api/portal/search/route.ts     Independent portal record search
components/                     Focused UI components
lib/portal/
  types.ts                      Contract, timing, session, and trace types
  provider.ts                   Replaceable automation provider interface
  service.ts                    Provider orchestration, deadline, safe logs
  simulated-provider.ts         Server-side simulation execution
  session-manager.ts            Request-scoped session state and cookie transport
  plan.ts                       Shared synthetic workflow script
  validation.ts                 Input normalization and validation
  data.ts                       Deterministic fictional records
lib/http.ts                     Bounded JSON parsing and safe HTTP errors
scripts/test-api.mjs            Integration tests against a running server
tokens.css                      Shared visual tokens
```

## API contract

### `POST /api/lookup`

Request content type: `application/json`. Same-origin browser use; there is no permissive CORS. Stateless API clients can omit cookies and get a new warm synthetic session each request. Retain response cookies to demonstrate session reuse and armed scenarios.

```json
{ "reference_id": "ACC-28491", "zip": "90210", "dob": "1988-06-14" }
```

Success, HTTP 200 (example timing values; each response measures its own runtime):

```json
{
  "success": true,
  "request_id": "req_78ee7c1c-4ca0-4a71-8f19-86d7bdf45bc2",
  "data": {
    "reference_id": "ACC-28491",
    "status": "verified",
    "account_value": 18450,
    "portal_status": "active"
  },
  "automation": {
    "session_reused": true,
    "reauthenticated": false,
    "attempts": 1,
    "retries": 0,
    "mfa_handled": false
  },
  "timing": {
    "session_acquisition_ms": 262,
    "form_interaction_ms": 251,
    "portal_processing_ms": 1189,
    "result_extraction_ms": 109,
    "retry_backoff_ms": 0,
    "api_overhead_ms": 158
  },
  "latency_ms": 1969,
  "session": {
    "id": "sim_325b33df-146",
    "phase": "authenticated",
    "refreshed_at": 1788701368579,
    "health": "healthy",
    "next_scenario": "normal"
  },
  "demo": true,
  "trace": []
}
```

The example omits trace entries for brevity. The live response includes every executed step, with `id`, `label`, `detail`, `category`, `attempt`, measured `duration_ms`, cumulative `elapsed_ms`, and optional warning/error outcome and session transition. `X-Request-ID` and `Server-Timing` headers expose the correlation ID and stage durations.

Validation normalizes reference IDs to uppercase. References accept 3–40 letters, numbers, and hyphens; postal codes accept 2–12 alphanumeric characters, spaces, and hyphens. DOB must be a real calendar date between 1900 and today. ZIP and DOB are validation demonstrations, **not** identity verification; fixture selection depends only on the reference.

| HTTP status | Meaning                                                   |
| ----------- | --------------------------------------------------------- |
| 200         | Lookup succeeded                                          |
| 400         | Malformed JSON                                            |
| 403         | Cross-origin browser mutation rejected                    |
| 405         | Unsupported HTTP method                                   |
| 413         | Body exceeds 8 KiB                                        |
| 415         | Content type is not JSON                                  |
| 422         | Validation failed; `error.fields` maps fields to messages |
| 503         | Simulated portal unavailable after 3 attempts             |
| 504         | Service exceeded the 8-second request deadline            |
| 500         | Unexpected error, with a safe customer message            |

Failures never expose stack traces. Hard failures return `success: false`, `error.code: "PORTAL_UNAVAILABLE"`, `error.message: "Portal lookup failed after 3 attempts."`, top-level `attempts: 3`, the normal operational metadata and timings, and `operational_alert: "Alert generated: repeated portal failure"`. No external notification is sent.

### Auxiliary demo endpoints

`GET /api/session` returns session metadata and the next scenario. `POST /api/session` accepts `{"scenario":"normal|expired|mfa|transient|hard"}`. `normal` resets the synthetic session to healthy. Each control replaces the previous scenario; scenarios do not stack.

`GET /api/portal/auth` returns the independent portal login state. `POST /api/portal/auth` accepts `{"action":"login"}` or `{"action":"logout"}`. Login fields are fixed fictional display values and are never sent as credentials. `POST /api/portal/search` accepts the lookup input and returns HTTP 401 before demo sign-in, or a fictional record afterward.

## Session recovery simulation

`PortalSessionManager` is instantiated per request; there is no global mutable session map. An HTTP-only, SameSite=Strict cookie (Secure on HTTPS) stores only a synthetic session ID, phase, timestamp, health, and one pending scenario. It is unsigned and explicitly has **no authentication authority**. Cookie values are bounded and schema-checked; malformed values reset to a new synthetic session. This approach avoids cross-visitor process memory and survives a server cold start without a durable store.

Fresh visitors start with a synthetic 12-minute-old authenticated session. The model expires sessions after 30 minutes. **Expire Portal Session** changes the next request to session rejection, expiration detection, reauthentication, then retry of the unchanged input. The final result reports refreshed, reauthenticated, and two attempts.

**Simulate MFA Challenge** follows login, challenge detection, a configured MFA provider invocation, verification accepted, session refreshed, and lookup resumed. Every event is simulated. Production MFA must use an automated/approved authentication mechanism supported by the portal. No MFA bypass is implemented.

Scenario state is consumed by a completed valid lookup, including exhausted-retry failures. Invalid inputs leave the armed scenario intact. The next valid request is normal after recovery or hard failure. The customer UI prevents overlapping requests in the same mounted view and disables controls during a request.

## Failure simulation

- **Simulate Portal Failure:** attempt 1 times out, waits 180 ms, then attempt 2 succeeds.
- **Simulate Hard Failure:** all 3 attempts time out; backoffs are 180 ms and 360 ms. Returns HTTP 503, a safe customer message, and an internal alert hook.
- **Reset:** clears the armed scenario, refreshes the synthetic session, and restores healthy status.
- The service applies an 8-second deadline and passes cancellation to the adapter; the UI stops waiting after 15 seconds. These are demo bounds, not measured third-party portal timeouts.

Structured logs contain only event name, request ID, success, attempt count, latency, and demo marker. They do not include the submitted DOB, ZIP, credentials, or page contents. Alert events are logged locally by the request; nothing is emailed or sent externally.

## Timeline and latency instrumentation

The UI animates the planned schedule in `plan.ts` while a real HTTP request runs the same script on the server. This is intentionally a **live-looking simulation**, not a streamed browser trace. Completed results replace the animation with actual server trace entries. Slow networks can extend the final waiting step; no result appears before the server responds.

Server timings use a monotonic clock around asynchronous synthetic operations. Timing categories sum exactly to `latency_ms`; route overhead is attributed to API overhead. The client roundtrip is separately measured and includes network and response handling. Server timings measure the simulation, **not** browser or vendor performance. Normal plans have about 1.9 seconds of deliberate delay and typically finish around 2 seconds; all standard scenarios stay well below 10 seconds.

## Production Implementation

Recommended API: Node.js + TypeScript. Recommended browser approach: Browserbase + Stagehand, subject to actual portal evaluation. An alternative is Patchright / Playwright on isolated browser workers hosted outside ChatGPT Sites. Use managed browser sessions plus encrypted credential/session storage, retries with exponential backoff, health checks, structured logs, timeouts, monitoring, and failure alerts.

The service constructor accepts a `PortalAutomationProvider`. Replace the default `SimulatedPortalProvider` with a production `BrowserbasePortalProvider`, `StagehandPortalProvider`, or `PlaywrightPortalProvider` that implements `lookup(input, context): Promise<PortalLookupResult>`. Keep the customer API stable; move real session references into a tenant-scoped production session store and remove public fault-injection controls. Real credential/session cookies must never be transported as the unsigned demo cookie.

Use portal-specific DOM selectors and extraction mappings; preserve the submitted input across safe retries. Keep logging hooks and timings around actual operations. Retry only appropriate failures and avoid repeating state-changing portal actions without idempotency safeguards. No real provider stub is disguised as a completed integration.

An already-running managed browser can avoid new browser startup on each request and improve session reuse. Browserbase documents reconnectable keep-alive sessions and persistence configuration; confirm plan limits, session lifetime, and compatibility for the chosen implementation. A retained browser connection still has overhead, and authentication can expire independently.

- [Browserbase long-session documentation](https://docs.browserbase.com/platform/browser/long-sessions/overview)
- [Stagehand browser configuration](https://docs.stagehand.dev/v3/configuration/browser)

Warm browser startup is 0 ms **only when an existing browser is already running**. Typical warm-session production lookups target 2–6 seconds, with a client requirement under 10 seconds. These are goals, not guarantees or vendor benchmarks. Actual latency depends on the portal’s response time, authentication flow, anti-automation behavior, and network conditions.

## Moving From Demo to Production

1. Inspect the actual portal.
2. Identify authentication/session behavior.
3. Confirm MFA requirements.
4. Implement the production portal adapter.
5. Create/reuse managed browser sessions.
6. Add encrypted credential storage.
7. Implement portal-specific selectors/extraction.
8. Add retries/timeouts.
9. Add monitoring and alerts.
10. Benchmark real-world latency.

## Security and limitations

The implementation assumes authorized access to the client’s own portal account. Production credentials would be encrypted and accessed only by the automation service. This demo implements no CAPTCHA bypass, anti-bot circumvention, proxy rotation, fingerprint spoofing, or stealth automation.

There is no actual portal connection, MFA integration, secret storage, browser session, SLA, or live health probe. Data is deterministic and fabricated. Cookie state is browser-local, expires, can be tampered with, and is not a durable store. Concurrent requests from multiple tabs can overwrite synthetic cookie state (last response wins); production requires per-session synchronization and tenant isolation. Closing a request before a cookie response can leave the scenario armed for the next request. The independent portal login gates only fake records and must not be treated as production authentication. API authentication, rate limits, abuse controls, audit retention, and credential management belong to the production integration.

## Verification

With the application running, execute:

```sh
node scripts/test-api.mjs http://localhost:3000
npx tsc --noEmit
npm run lint
npm run build
```

The integration suite covers all routes, all five scenarios, session reuse and one-shot consumption, invalid input preserving an armed scenario, deterministic fixtures and unknown references, body limits, methods, cross-origin checks, response timing sums, correlation headers, and the portal login/search/logout cycle. Browser checks cover loading, result display, controls, copy JSON, recovery traces, navigation, and desktop/mobile layouts. See `TESTING.md` for the completed verification record.
