# Verification record

## Product tour — 11 September 2026

Checked the seven-step onboarding guide in an isolated headless browser using the locally installed Chrome. The guide opened on a first visit, ran ACC-28491 through the API, displayed the returned $18,450 value, and explained session reuse, recovery, and supporting pages. Back, Skip, close, completion, replay, Escape, focus return, and keyboard focus trapping were exercised. Dismissal persisted across reloads.

Desktop (1440 × 1000), mobile (390 × 844), and narrow mobile (320 × 720) screenshots were reviewed. The guide highlights real application panels. Mobile navigation remains visible while longer text scrolls inside the guide. No horizontal page overflow was observed.

Additional checks covered unavailable browser storage, a failed lookup request followed by retry, and closing the tour while the lookup is running. The request completed normally and replay remained available. The browser test tool and screenshots are local verification artifacts only; no browser runtime or new dependency is required by the hosted application.

Completed 6 September 2026. All data used was synthetic.

## Automated integration checks

`scripts/test-api.mjs` passed against the local server. Representative measured server timings:

| Scenario                        | HTTP | Attempts | Latency  |
| ------------------------------- | ---- | -------- | -------- |
| Normal warm session             | 200  | 1        | 1,993 ms |
| Expired session recovery        | 200  | 2        | 2,698 ms |
| Approved MFA simulation         | 200  | 2        | 3,323 ms |
| Transient timeout and retry     | 200  | 2        | 2,916 ms |
| Hard failure and internal alert | 503  | 3        | 3,285 ms |

The suite also checked:

- `/`, `/architecture`, and `/portal` return successful responses.
- Cookies preserve the same synthetic session ID, armed scenarios survive another request, and valid completed requests consume the scenario once.
- Invalid inputs do not consume a pending scenario. Impossible dates, future dates, empty fields, wrong types, arrays, and null are rejected.
- Timing categories sum to the total, UUID request IDs match correlation headers, and server timing headers exist.
- Unsupported methods, wrong content types, malformed JSON, oversized payloads, and cross-origin browser writes are rejected with the expected statuses.
- Known fixtures match the brief; unknown references remain deterministic after normalization.
- New visitors have independent demo sessions.
- Portal search returns 401 before fictional login, succeeds after login, and returns 401 again after logout.
- The request after a hard failure succeeds in one attempt and restores healthy state.

## Browser interaction checks

Completed through the rendered user interface:

- Normal lookup; form and controls disable during execution; steps move through pending/running/complete; result shows $18,450 and one attempt.
- Expired session → automatic authentication → unchanged lookup retry → refreshed session, reauthenticated yes, two attempts.
- MFA challenge → configured provider invocation → verification accepted → lookup resumed, two attempts.
- Transient portal timeout → scheduled retry → success on attempt two.
- Hard failure → three failed attempts → safe customer message and internal-only alert. No external notification.
- Example ACC-77102 → $31,720; portal ACC-99318 → $9,850, Pending, Review required.
- Empty reference rejected using normal keyboard input; example selection clears the validation error.
- JSON copy works and resets for each new response.
- Expire scenario survives reload; Reset clears it and restores a healthy synthetic session.
- Portal sign-in, search, alternate reference, and sign-out work through its separate interface.
- Navigation between all three routes works.

## Layout and accessibility

Reviewed desktop (1440 × 1000), laptop (1280 × 800), mobile (390 × 844), and narrow mobile (320 × 800) layouts. Fixed the narrow navigation fit and ensured the laptop lookup action is visible. Customer and portal layouts remain distinct. Forms have associated labels, invalid-field descriptions, loading/disabled states, visible keyboard focus, and live result announcements. Reduced-motion preferences disable animation. JSON scrolls within its own panel.

The architecture diagram, session explanations, reliability cards, production stack, latency caveats, and security notes were inspected in the rendered page. No broken images or unresolved asset placeholders are used.

## Code and deployment checks

- TypeScript strict checking passed.
- Application lint checks passed. The untouched Sites-generated UI catalog and unused generated mobile hook are excluded from lint because the starter includes existing rule violations; application code retains the configured correctness and accessibility rules.
- Worker-compatible Sites production build passed, emitting the server entry, route handlers, client assets, and bundled fonts.
- No external services or environment variables are needed by the deployed demo.

## Live Sites verification

The private deployed application was tested through normal ChatGPT sign-in. Normal lookup returned in 1,900 ms; expired-session recovery in 2,600 ms; configured MFA recovery in 3,200 ms; transient retry in 2,810 ms; and hard failure in 3,180 ms. The structured results, session metadata, attempt counts, and internal-only alert matched the intended scenarios.

Direct page requests worked. Initial client-side framework navigation did not transition reliably behind the hosted sign-in gate, so internal navigation uses ordinary document links. Session metadata survives navigation through the HTTP-only cookie.

The local production preview also passed all five lookup scenarios. Its development proxy returned an intermittent `Your worker restarted mid-request` response after early-rejected request bodies; the full validation suite passed on the development server. This preview proxy limitation is distinct from the intentionally simulated portal failures.

These checks verify a simulation. They do not benchmark or validate any production portal, browser vendor, authentication system, or MFA provider.
