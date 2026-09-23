import { mutationAllowed, readJson, jsonError } from '@/lib/http';
import { PortalSessionManager } from '@/lib/portal/session-manager';
import { PortalAutomationService } from '@/lib/portal/service';
import { validateLookup } from '@/lib/portal/validation';
export async function POST(request: Request) {
  const requestId = `req_${crypto.randomUUID()}`;
  if (!mutationAllowed(request))
    return Response.json(
      {
        success: false,
        request_id: requestId,
        error: {
          code: 'FORBIDDEN',
          message: 'Use the demo from its own origin.',
        },
      },
      { status: 403 },
    );
  const started = performance.now();
  try {
    const validation = validateLookup(await readJson(request));
    if (!validation.input)
      return Response.json(
        {
          success: false,
          request_id: requestId,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Please check the highlighted fields.',
            fields: validation.fields,
          },
        },
        { status: 422, headers: { 'Cache-Control': 'no-store' } },
      );
    const session = new PortalSessionManager(request);
    const result = await new PortalAutomationService().lookup(
      validation.input,
      { requestId, session, signal: request.signal },
    );
    const overhead = Math.max(
      0,
      Math.round(performance.now() - started) - result.latency_ms,
    );
    result.timing.api_overhead_ms += overhead;
    result.latency_ms += overhead;
    return Response.json(result, {
      status: result.success ? 200 : 503,
      headers: {
        ...session.headers(request),
        'X-Request-ID': requestId,
        'Server-Timing': Object.entries(result.timing)
          .map(([k, v]) => `${k.replace('_ms', '')};dur=${v}`)
          .join(', '),
      },
    });
  } catch (error) {
    return jsonError(error, requestId);
  }
}
