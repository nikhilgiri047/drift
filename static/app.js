(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);
  let currentFindings = [];
  let filter = 'all';

  function setStatus(t) { $('#status').textContent = t; }

  const SAMPLE_OLD = {
    openapi: '3.0.3',
    info: { title: 'Demo API', version: '1.2.0' },
    paths: {
      '/users': {
        get: {
          parameters: [{ name: 'limit', in: 'query', schema: { type: 'integer' } }],
          responses: { '200': { content: { 'application/json': { schema: { type: 'object', properties: { id: { type: 'string' }, name: { type: 'string' }, email: { type: 'string' } }, required: ['id','name'] } } } } }
        },
        post: {
          requestBody: { content: { 'application/json': { schema: { type: 'object', properties: { name: { type: 'string' }, email: { type: 'string' } }, required: ['name'] } } } },
          responses: { '201': { content: { 'application/json': { schema: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'] } } } } }
        }
      },
      '/users/{id}': {
        get: {
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { '200': { content: { 'application/json': { schema: { type: 'object', properties: { id: { type: 'string' }, name: { type: 'string' } }, required: ['id','name'] } } } }, '404': {} }
        }
      }
    }
  };
  const SAMPLE_NEW = {
    openapi: '3.0.3',
    info: { title: 'Demo API', version: '1.2.1' },
    paths: {
      '/users': {
        get: {
          parameters: [{ name: 'limit', in: 'query', required: true, schema: { type: 'integer', minimum: 1 } }, { name: 'q', in: 'query', schema: { type: 'string' } }],
          responses: { '200': { content: { 'application/json': { schema: { type: 'object', properties: { id: { type: 'string' }, displayName: { type: 'string' } }, required: ['id'] } } } } }
        }
      },
      '/users/{id}': {
        get: {
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { '200': { content: { 'application/json': { schema: { type: 'object', properties: { id: { type: 'string' }, name: { type: 'string' }, email: { type: 'string' } } } } } } }
        }
      }
    }
  };

  $('#loadSample').addEventListener('click', () => {
    $('#oldSpec').value = JSON.stringify(SAMPLE_OLD, null, 2);
    $('#newSpec').value = JSON.stringify(SAMPLE_NEW, null, 2);
  });

  async function runDiff() {
    let oldSpec, newSpec;
    try { oldSpec = JSON.parse($('#oldSpec').value); } catch (e) { setStatus('old spec invalid JSON'); return; }
    try { newSpec = JSON.parse($('#newSpec').value); } catch (e) { setStatus('new spec invalid JSON'); return; }
    setStatus('diffing…');
    try {
      const res = await fetch('/api/diff', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ old: oldSpec, new: newSpec }) });
      const data = await res.json();
      if (data.error) { setStatus('error: ' + data.error); return; }
      currentFindings = data.findings;
      renderSummary(data);
      renderFindings();
      $('#summarySection').hidden = false;
      $('#findingsSection').hidden = false;
      setStatus('ready');
    } catch (e) { setStatus('error: ' + e.message); }
  }

  function renderSummary(data) {
    $('#sTotal').textContent = data.summary.total;
    $('#sBreaking').textContent = data.summary.breaking;
    $('#sNon').textContent = data.summary.nonBreaking;
    $('#sInfo').textContent = data.summary.info;
    $('#sImpact').textContent = data.summary.impactScore;
    $('#sSemver').textContent = data.semver.policy;
  }

  function renderFindings() {
    const el = $('#findings');
    const list = filter === 'all' ? currentFindings : currentFindings.filter((f) => f.severity === filter);
    el.innerHTML = list.map((f) => `
      <div class="finding ${f.severity}">
        <div class="code">${f.code} · ${f.severity}</div>
        <div class="loc">${f.location}</div>
        <div class="msg">${f.message}</div>
        ${f.hint ? `<div class="hint">→ ${f.hint}</div>` : ''}
      </div>
    `).join('') || '<div class="hint">No findings.</div>';
  }

  document.querySelectorAll('.sev').forEach((b) => {
    b.addEventListener('click', () => {
      filter = b.dataset.sev;
      document.querySelectorAll('.sev').forEach((x) => x.classList.toggle('active', x === b));
      renderFindings();
    });
  });
  document.querySelector('.sev[data-sev="all"]').classList.add('active');
  $('#runDiff').addEventListener('click', runDiff);
  setStatus('ready');
})();
