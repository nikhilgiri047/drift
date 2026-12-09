import test from 'node:test';
import assert from 'node:assert/strict';
import { diffSpecs } from '../src/diff/openapi.js';

test('detects removed path', () => {
  const old = {
    openapi: '3.0.0',
    info: { title: 'a', version: '1.0.0' },
    paths: { '/x': { get: { responses: { '200': {} } } } }
  };
  const neu = {
    openapi: '3.0.0',
    info: { title: 'a', version: '1.0.1' },
    paths: {}
  };
  const r = diffSpecs(old, neu);
  assert.ok(r.summary.breaking > 0);
  assert.ok(r.findings.some((f) => f.code === 'path-removed'));
});

test('semver policy major not bumped', () => {
  const old = {
    openapi: '3.0.0',
    info: { title: 'a', version: '1.0.0' },
    paths: { '/x': { get: { responses: { '200': {} } } } }
  };
  const neu = {
    openapi: '3.0.0',
    info: { title: 'a', version: '1.1.0' },
    paths: {}
  };
  const r = diffSpecs(old, neu);
  assert.equal(r.semver.policy, 'major-not-bumped');
});

test('no findings identical', () => {
  const s = {
    openapi: '3.0.0',
    info: { title: 'a', version: '1.0.0' },
    paths: { '/x': { get: { responses: { '200': {} } } } }
  };
  const r = diffSpecs(s, JSON.parse(JSON.stringify(s)));
  assert.equal(r.summary.breaking, 0);
});
