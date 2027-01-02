import { test } from 'node:test';
import assert from 'node:assert/strict';
import { errorHandler } from '../src/middleware/errorMiddleware.js';

test('error middleware returns a 400 JSON response for malformed JSON', () => {
  let status;
  let body;
  const response = {
    status(code) {
      status = code;
      return this;
    },
    json(value) {
      body = value;
      return this;
    },
  };

  errorHandler({ type: 'entity.parse.failed' }, {}, response, () => {});

  assert.equal(status, 400);
  assert.deepEqual(body, {
    success: false,
    message: 'Malformed JSON request body',
  });
});
