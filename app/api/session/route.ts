import { PortalSessionManager, isScenario } from '@/lib/portal/session-manager';
import { mutationAllowed, readJson, jsonError } from '@/lib/http';
export async function GET(request: Request) {
  const manager = new PortalSessionManager(request);
  return Response.json(
    { session: manager.snapshot(), scenario: manager.scenario(), demo: true },
    { headers: manager.headers(request) },
  );
}
export async function POST(request: Request) {
  if (!mutationAllowed(request))
    return Response.json({ error: 'Forbidden' }, { status: 403 });
  try {
    const body = (await readJson(request)) as { scenario?: unknown };
    if (!body || !isScenario(body.scenario))
      return Response.json(
        { error: 'Choose a valid demo scenario.' },
        { status: 422 },
      );
    const manager = new PortalSessionManager(request);
    manager.arm(body.scenario);
    return Response.json(
      { session: manager.snapshot(), scenario: manager.scenario(), demo: true },
      { headers: manager.headers(request) },
    );
  } catch (error) {
    return jsonError(error, `req_${crypto.randomUUID()}`);
  }
}
