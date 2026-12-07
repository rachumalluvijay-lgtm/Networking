const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const { parseJsonBody } = require('../../apps/api/src/utils/httpHelpers');

function emitBody(str) {
  const req = new EventEmitter();
  process.nextTick(() => {
    if (str !== null) req.emit('data', Buffer.from(str));
    req.emit('end');
  });
  return req;
}

describe('GeoNet parseJsonBody', () => {
  it('parses valid JSON and returns empty object on empty body', async () => {
    assert.deepEqual(await parseJsonBody(emitBody('{"ok":true}')), { ok: true });
    assert.deepEqual(await parseJsonBody(emitBody('')), {});
  });

  it('rejects malformed JSON with 400 and oversized payloads with 413', async () => {
    await assert.rejects(
      () => parseJsonBody(emitBody('{bad json')),
      (err) => err.statusCode === 400
    );
    await assert.rejects(
      () => parseJsonBody(emitBody('{"data":"abcdef"}'), 5),
      (err) => err.statusCode === 413
    );
  });
});
