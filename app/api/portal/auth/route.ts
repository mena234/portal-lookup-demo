import { mutationAllowed, readJson, jsonError } from '@/lib/http';
// No real authority: this cookie gates only the independent synthetic portal UI.
export function portalAuthenticated(request: Request) {
  return (
    request.headers
      .get('cookie')
      ?.split(';')
      .some((cookie) => cookie.trim() === 'demo_portal_login=1') ?? false
  );
}
export async function GET(request: Request) {
  return Response.json(
    { authenticated: portalAuthenticated(request), demo: true },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
export async function POST(request: Request) {
  if (!mutationAllowed(request))
    return Response.json({ error: 'Forbidden' }, { status: 403 });
  try {
    const body = (await readJson(request)) as { action?: string };
    if (!body || !['login', 'logout'].includes(body.action ?? ''))
      return Response.json(
        { error: 'Choose login or logout.' },
        { status: 422 },
      );
    const login = body.action === 'login';
    return Response.json(
      { authenticated: login, demo: true },
      {
        headers: {
          'Cache-Control': 'no-store',
          'Set-Cookie': `demo_portal_login=${login ? '1' : '0'}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${login ? 3600 : 0}${new URL(request.url).protocol === 'https:' ? '; Secure' : ''}`,
        },
      },
    );
  } catch (error) {
    return jsonError(error, `req_${crypto.randomUUID()}`);
  }
}
