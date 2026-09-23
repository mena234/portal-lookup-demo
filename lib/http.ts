export function mutationAllowed(request: Request): boolean {
  const origin = request.headers.get('origin');
  return (
    (!origin || origin === new URL(request.url).origin) &&
    request.headers.get('sec-fetch-site') !== 'cross-site'
  );
}
export async function readJson(request: Request): Promise<unknown> {
  if (
    !request.headers
      .get('content-type')
      ?.toLowerCase()
      .startsWith('application/json')
  )
    throw new Error('CONTENT_TYPE');
  const reader = request.body?.getReader();
  if (!reader) throw new Error('INVALID_JSON');
  const decoder = new TextDecoder();
  let bytes = 0,
    text = '';
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > 8192) {
      await reader.cancel();
      throw new Error('BODY_TOO_LARGE');
    }
    text += decoder.decode(value, { stream: true });
  }
  try {
    return JSON.parse(text + decoder.decode());
  } catch {
    throw new Error('INVALID_JSON');
  }
}
export function jsonError(error: unknown, requestId: string): Response {
  const code = error instanceof Error ? error.message : 'INTERNAL_ERROR';
  const errors: Record<string, [number, string]> = {
    CONTENT_TYPE: [415, 'Send the request as application/json.'],
    INVALID_JSON: [400, 'The request body must contain valid JSON.'],
    BODY_TOO_LARGE: [413, 'The request body is too large.'],
    LOOKUP_TIMEOUT: [
      504,
      'The lookup exceeded its time limit. Please try again.',
    ],
  };
  const [status, message] = errors[code] ?? [
    500,
    'The lookup could not be completed. Please try again.',
  ];
  return Response.json(
    {
      success: false,
      request_id: requestId,
      error: { code: errors[code] ? code : 'INTERNAL_ERROR', message },
    },
    { status, headers: { 'Cache-Control': 'no-store' } },
  );
}
