# Portal Lookup Demo

A customer portal lookup prototype that makes an automation workflow visible. Submit a fictional account reference, follow the execution timeline, and explore session recovery, retries, and failure handling.

**[Open the live demo](https://portal-lookup-demo.mina299222.chatgpt.site/)** · [Developer guide](DEVELOPMENT.md)

## What you can explore

- A guided lookup form, results panel, source response, and execution timeline.
- Controls for expired sessions, MFA challenges, transient failures, and exhausted retries.
- A separate sample portal and an architecture walkthrough.
- A real HTTP API backed by deterministic simulated portal operations.

## Try the demo

1. Keep the prefilled fictional values and select **Run Portal Lookup**.
2. Inspect the result, timeline, attempts, and measured timings.
3. Select a recovery or failure scenario and run the lookup again. **Take a tour** introduces the workflow.

## Technology

React, TypeScript, Vinext with Next.js App Router conventions, Tailwind CSS, shadcn/ui, and Cloudflare Workers.

## Run locally

Use Node.js 24 and npm. No portal credentials, API keys, or external services are needed for this simulation.

```sh
git clone https://github.com/mena234/portal-lookup-demo.git
cd portal-lookup-demo
npm ci
npm run dev
```

Open the address printed by the server. `/` is the lookup workbench, `/portal` is the sample account portal, and `/architecture` explains the design. `npm run build` creates a Worker application; API routes require the server runtime.

## Checks

```sh
npx tsc --noEmit
npm run lint
npm run build
```

## Scope and limitations

All records, sign-in, MFA, and browser actions are simulated. The app does not connect to or scrape a real portal. Timings measure this simulation, not a vendor website. ZIP and date of birth are sample validation fields, not identity verification; use fictional inputs.

## More detail

The [developer guide](DEVELOPMENT.md) contains the API contract, scenarios, architecture, and requirements for a real integration. With the development server running, use `node scripts/test-api.mjs http://localhost:3000` (adjust the URL to its actual address). [TESTING.md](TESTING.md) records earlier verification.
