import assert from 'node:assert/strict';
const base = process.argv[2] || 'http://localhost:3000';
const input = { reference_id: 'ACC-28491', zip: '90210', dob: '1988-06-14' };
function client() {
  const jar = new Map();
  return async (path, body, options = {}) => {
    const response = await fetch(base + path, {
      method: body === undefined ? 'GET' : 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: [...jar].map(([k, v]) => `${k}=${v}`).join('; '),
        ...options.headers,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      ...options,
    });
    for (const raw of response.headers.getSetCookie()) {
      const pair = raw.split(';')[0];
      const i = pair.indexOf('=');
      jar.set(pair.slice(0, i), pair.slice(i + 1));
    }
    const payload = response.headers
      .get('Content-Type')
      ?.includes('application/json')
      ? await response.json()
      : await response.text();
    return { response, payload };
  };
}
const call = client();
for (const path of ['/', '/architecture', '/portal']) {
  const { response } = await call(path);
  assert.equal(response.status, 200, path);
  console.log(`PASS route ${path}`);
}
const initial = await call('/api/session');
assert.equal(initial.payload.session.phase, 'authenticated');
const sessionId = initial.payload.session.id;
const results = [];
for (const scenario of ['normal', 'expired', 'mfa', 'transient', 'hard']) {
  const armed = await call('/api/session', { scenario });
  assert.equal(armed.response.status, 200);
  // A second GET models page refresh and proves scenario transport survives requests.
  const read = await call('/api/session');
  assert.equal(read.payload.scenario, scenario);
  const { response, payload: value } = await call('/api/lookup', input);
  assert.equal(response.status, scenario === 'hard' ? 503 : 200);
  assert.equal(
    value.automation.attempts,
    scenario === 'normal' ? 1 : scenario === 'hard' ? 3 : 2,
  );
  assert.equal(
    value.automation.reauthenticated,
    ['expired', 'mfa'].includes(scenario),
  );
  assert.equal(value.automation.mfa_handled, scenario === 'mfa');
  assert.equal(
    value.automation.session_reused,
    !['expired', 'mfa'].includes(scenario),
  );
  assert.equal(
    Object.values(value.timing).reduce((a, b) => a + b, 0),
    value.latency_ms,
  );
  assert.ok(value.latency_ms < 10000);
  assert.match(value.request_id, /^req_[a-f\d-]{36}$/);
  assert.equal(response.headers.get('x-request-id'), value.request_id);
  assert.ok(
    response.headers.get('server-timing').includes('portal_processing'),
  );
  assert.equal(value.session.id, sessionId);
  if (scenario !== 'hard') assert.equal(value.data.account_value, 18450);
  else {
    assert.equal(value.error.code, 'PORTAL_UNAVAILABLE');
    assert.equal(value.attempts, 3);
    assert.match(value.operational_alert, /repeated portal failure/);
    assert.equal(value.session.health, 'degraded');
  }
  if (scenario === 'mfa')
    for (const id of [
      'mfa',
      'mfa-provider',
      'verified',
      'refreshed',
      'resumed',
    ])
      assert.ok(value.trace.some((step) => step.id === id));
  if (scenario === 'transient')
    assert.ok(value.trace.some((step) => step.id === 'retry-1'));
  assert.equal(value.session.next_scenario, 'normal');
  results.push({
    scenario,
    status: response.status,
    attempts: value.automation.attempts,
    latency_ms: value.latency_ms,
  });
  console.log(`PASS ${scenario} (${value.latency_ms} ms)`);
}
const after = await call('/api/lookup', input);
assert.equal(after.payload.automation.attempts, 1);
assert.equal(after.payload.session.health, 'healthy');
await call('/api/session', { scenario: 'expired' });
for (const invalid of [
  { ...input, dob: '1988-02-30' },
  { ...input, dob: '2100-01-01' },
  { ...input, reference_id: '' },
  { ...input, zip: '' },
  null,
  [],
  { ...input, reference_id: { nested: true } },
]) {
  const res = await call('/api/lookup', invalid);
  assert.equal(res.response.status, 422);
}
assert.equal(
  (await call('/api/session')).payload.scenario,
  'expired',
  'Invalid inputs must not consume a scenario',
);
await call('/api/session', { scenario: 'normal' });
assert.equal(
  (await call('/api/lookup', input, { body: '{' })).response.status,
  400,
);
assert.equal(
  (await call('/api/lookup', input, { body: 'x'.repeat(9000) })).response
    .status,
  413,
);
assert.equal(
  (
    await call('/api/lookup', input, {
      headers: { 'Content-Type': 'text/plain' },
    })
  ).response.status,
  415,
);
assert.equal(
  (
    await call('/api/lookup', input, {
      headers: {
        'Content-Type': 'application/json',
        Origin: 'https://unrelated.example',
      },
    })
  ).response.status,
  403,
);
assert.equal((await call('/api/lookup')).response.status, 405);
assert.equal(
  (await call('/api/session', { scenario: 'not-valid' })).response.status,
  422,
);
console.log(
  'PASS validation, method handling, body bounds, and cross-origin rejection',
);
for (const [reference_id, value, status] of [
  ['ACC-77102', 31720, 'verified'],
  ['ACC-99318', 9850, 'review_required'],
]) {
  const res = await call('/api/lookup', { ...input, reference_id });
  assert.equal(res.payload.data.account_value, value);
  assert.equal(res.payload.data.status, status);
}
const unknown1 = await call('/api/lookup', {
  ...input,
  reference_id: 'NEW-123',
});
const unknown2 = await call('/api/lookup', {
  ...input,
  reference_id: ' new-123 ',
});
assert.deepEqual(unknown1.payload.data, unknown2.payload.data);
const isolated = client();
assert.equal((await isolated('/api/session')).payload.scenario, 'normal');
assert.equal(
  (await isolated('/api/portal/search', input)).response.status,
  401,
);
assert.equal(
  (await isolated('/api/portal/auth', { action: 'login' })).payload
    .authenticated,
  true,
);
assert.equal(
  (await isolated('/api/portal/search', input)).payload.data.account_value,
  18450,
);
assert.equal(
  (await isolated('/api/portal/search', { ...input, dob: 'no' })).response
    .status,
  422,
);
assert.equal(
  (await isolated('/api/portal/auth', { action: 'logout' })).payload
    .authenticated,
  false,
);
assert.equal(
  (await isolated('/api/portal/search', input)).response.status,
  401,
);
console.log(
  'PASS fixtures, deterministic unknown references, independent visitor, portal sign-in/search/sign-out',
);
console.table(results);
