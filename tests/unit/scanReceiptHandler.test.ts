import assert from 'node:assert/strict';
import test from 'node:test';
import handler from '../../api/scan-receipt';

test('returns 401 when the bearer token payload is malformed JSON', async () => {
  const previousApiKey = process.env.GEMINI_API_KEY;
  const previousProjectId = process.env.VITE_FIREBASE_PROJECT_ID;
  process.env.GEMINI_API_KEY = 'test-key';
  process.env.VITE_FIREBASE_PROJECT_ID = 'test-project';

  let statusCode: number | undefined;
  let responseBody: unknown;
  const response = {
    setHeader: () => response,
    status(code: number) {
      statusCode = code;
      return response;
    },
    json(body: unknown) {
      responseBody = body;
    },
  };

  try {
    await handler(
      {
        method: 'POST',
        headers: { authorization: 'Bearer e30.not-json.sig' },
        body: { imageBase64: '/9j/AA==' },
      },
      response,
    );
  } finally {
    if (previousApiKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = previousApiKey;
    if (previousProjectId === undefined) delete process.env.VITE_FIREBASE_PROJECT_ID;
    else process.env.VITE_FIREBASE_PROJECT_ID = previousProjectId;
  }

  assert.equal(statusCode, 401);
  assert.deepEqual(responseBody, { error: 'Sesi login tidak valid. Silakan login ulang.' });
});
