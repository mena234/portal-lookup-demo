export const TOUR_STORAGE_KEY = 'portal-lookup:tour:v1';

export const TOUR_STEPS = [
  {
    title: 'One request. An account value.',
    label: 'Welcome',
    description:
      'Imagine a customer needs an account value from a separate portal. This application looks it up for them and returns a clear answer, without asking them to use that portal.',
    target: null,
    next: 'Show me how',
  },
  {
    title: 'Start with an account reference',
    label: 'Your request',
    description:
      'A customer enters a reference, postal code, and date of birth. We’ll use the prefilled fictional account so you can try the entire flow safely.',
    target: '.form-panel',
    next: 'Run example lookup',
  },
  {
    title: 'Watch the work happen',
    label: 'Behind the scenes',
    description:
      'The application sends your request to its API. The automation service reuses a signed-in portal session, fills the portal form, and reads the result. These steps are simulated here.',
    target: '.timeline-panel',
    next: 'See the result',
  },
  {
    title: 'A clear answer, with evidence',
    label: 'Your result',
    description:
      'The result shows the account value and verification status. Below it, the latency breakdown explains where time went, and the API response shows the exact JSON another application would receive.',
    target: '.account-result',
    next: 'What keeps it fast?',
  },
  {
    title: 'Stay signed in between lookups',
    label: 'Portal session',
    description:
      'Reusing a healthy portal session avoids logging in every time. This panel shows its age and health. If it expires, the service authenticates again and resumes the original lookup.',
    target: '.session-panel',
    next: 'What if something fails?',
  },
  {
    title: 'Try the unexpected, safely',
    label: 'Recovery controls',
    description:
      'Choose a scenario here, then run another lookup. It affects the next request only, so you can see how the application recovers or explains a failure.',
    target: '.demo-panel',
    next: 'Finish the tour',
  },
  {
    title: 'You’re ready to explore',
    label: 'Your next step',
    description:
      'Try another account, or expire the session and run a lookup to watch automatic recovery. You can reopen this guide anytime with Take a tour.',
    target: null,
    next: 'Start exploring',
  },
] as const;
