import { portalAuthenticated } from '../auth/route';
import { mutationAllowed, readJson, jsonError } from '@/lib/http';
import { validateLookup } from '@/lib/portal/validation';
import { getFakeRecord } from '@/lib/portal/data';
export async function POST(request: Request) {
  const request_id = `req_${crypto.randomUUID()}`;
  if (!mutationAllowed(request))
    return Response.json({ error: 'Forbidden' }, { status: 403 });
  if (!portalAuthenticated(request))
    return Response.json(
      {
        success: false,
        error: {
          code: 'UNAUTHENTICATED',
          message: 'Sign in to the demo portal before searching.',
        },
      },
      { status: 401 },
    );
  try {
    const validation = validateLookup(await readJson(request));
    if (!validation.input)
      return Response.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Check the search fields.',
            fields: validation.fields,
          },
        },
        { status: 422 },
      );
    await new Promise((resolve) => setTimeout(resolve, 350));
    return Response.json(
      {
        success: true,
        data: getFakeRecord(validation.input.reference_id),
        demo: true,
      },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (error) {
    return jsonError(error, request_id);
  }
}
