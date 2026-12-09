// Resolve local $ref with cycle protection
function resolveRef(spec, ref, seen = new Set()) {
  if (!ref || typeof ref !== 'string' || !ref.startsWith('#/')) return null;
  if (seen.has(ref)) return null;
  seen.add(ref);
  const parts = ref.slice(2).split('/');
  let cur = spec;
  for (const p of parts) {
    if (cur && Object.prototype.hasOwnProperty.call(cur, p)) cur = cur[p]; else return null;
  }
  if (cur && cur.$ref) return resolveRef(spec, cur.$ref, seen);
  return cur;
}
function deref(spec, schema) {
  if (!schema || typeof schema !== 'object') return schema;
  if (schema.$ref) { const r = resolveRef(spec, schema.$ref); return r ? deref(spec, r) : schema; }
  return schema;
}

function typeOf(s) { if (!s) return 'any'; if (s.type) return s.type; if (s.oneOf) return 'oneOf'; if (s.anyOf) return 'anyOf'; if (s.allOf) return 'allOf'; if (s.enum) return 'enum'; return 'object'; }

const FINDINGS = [];
function add(f) { FINDINGS.push(f); }

function schemaDiff(specOld, specNew, oldS, newS, ctx) {
  const o = deref(specOld, oldS) || {};
  const n = deref(specNew, newS) || {};
  const path = ctx.path;
  // type change
  const ot = typeOf(o), nt = typeOf(n);
  if (ot !== 'any' && nt !== 'any' && ot !== nt) {
    add({ code: 'schema-type-changed', severity: 'breaking', location: path, message: `type changed ${ot} -> ${nt}`, side: ctx.side, hint: `Update client parsing for ${path} to handle ${nt}.` });
  }
  // required additions (for request schemas, new required = breaking; for response, informational)
  const oldReq = new Set(o.required || []);
  const newReq = new Set(n.required || []);
  for (const r of newReq) if (!oldReq.has(r)) {
    add({ code: 'required-added', severity: ctx.side === 'request' ? 'breaking' : 'info', location: `${path}.required`, message: `property "${r}" became required`, side: ctx.side, hint: ctx.side === 'request' ? `Send "${r}" in requests.` : `Handle possibly-missing "${r}" in older clients.` });
  }
  for (const r of oldReq) if (!newReq.has(r)) {
    add({ code: 'required-removed', severity: 'non-breaking', location: `${path}.required`, message: `property "${r}" no longer required`, side: ctx.side, hint: '' });
  }
  // properties
  const oldProps = o.properties || {};
  const newProps = n.properties || {};
  for (const k of Object.keys(oldProps)) {
    if (!(k in newProps)) {
      add({ code: 'property-removed', severity: ctx.side === 'response' ? 'breaking' : 'non-breaking', location: `${path}.properties.${k}`, message: `property "${k}" removed`, side: ctx.side, hint: ctx.side === 'response' ? `Stop reading "${k}" or pin old version.` : `Server no longer accepts "${k}".` });
    } else {
      schemaDiff(specOld, specNew, oldProps[k], newProps[k], { path: `${path}.properties.${k}`, side: ctx.side });
    }
  }
  for (const k of Object.keys(newProps)) {
    if (!(k in oldProps)) {
      add({ code: 'property-added', severity: ctx.side === 'request' ? 'non-breaking' : 'non-breaking', location: `${path}.properties.${k}`, message: `property "${k}" added`, side: ctx.side, hint: '' });
    }
  }
  // enum narrowing
  if (Array.isArray(o.enum) && Array.isArray(n.enum)) {
    const oldSet = new Set(o.enum); const newSet = new Set(n.enum);
    for (const v of oldSet) if (!newSet.has(v)) {
      add({ code: 'enum-value-removed', severity: 'breaking', location: path, message: `enum value "${v}" removed`, side: ctx.side, hint: `Handle removed enum value "${v}".` });
    }
    for (const v of newSet) if (!oldSet.has(v)) {
      add({ code: 'enum-value-added', severity: 'non-breaking', location: path, message: `enum value "${v}" added`, side: ctx.side, hint: '' });
    }
  }
  // bounds
  for (const key of ['minLength','maxLength','minimum','maximum','minItems','maxItems','pattern']) {
    if (o[key] !== undefined && n[key] !== undefined && o[key] !== n[key]) {
      add({ code: 'constraint-changed', severity: 'breaking', location: `${path}.${key}`, message: `${key} changed ${o[key]} -> ${n[key]}`, side: ctx.side, hint: 'Review constraint change.' });
    } else if (o[key] === undefined && n[key] !== undefined) {
      add({ code: 'constraint-added', severity: 'breaking', location: `${path}.${key}`, message: `${key} added (${n[key]})`, side: ctx.side, hint: 'New constraint may reject previously valid values.' });
    }
  }
  // additionalProperties
  if (o.additionalProperties !== n.additionalProperties) {
    add({ code: 'additional-properties-changed', severity: 'info', location: path, message: `additionalProperties changed`, side: ctx.side, hint: '' });
  }
}

function paramDiff(specOld, specNew, oldParams, newParams, path, method) {
  const byKey = (p) => `${p.in}:${p.name}`;
  const oldMap = new Map((oldParams||[]).map((p)=>[byKey(p),p]));
  const newMap = new Map((newParams||[]).map((p)=>[byKey(p),p]));
  for (const [k, p] of oldMap) {
    if (!newMap.has(k)) {
      add({ code: 'parameter-removed', severity: 'breaking', location: `${method.toUpperCase()} ${path} param ${p.name}`, message: `parameter "${p.name}" (${p.in}) removed`, side: 'request', hint: `Remove usage of "${p.name}" from client calls.` });
    } else {
      const np = newMap.get(k);
      if (!!p.required !== !!np.required && np.required) {
        add({ code: 'parameter-became-required', severity: 'breaking', location: `${method.toUpperCase()} ${path} param ${p.name}`, message: `parameter "${p.name}" became required`, side: 'request', hint: `Always send "${p.name}".` });
      }
      if (p.schema || np.schema) schemaDiff(specOld, specNew, p.schema, np.schema, { path: `${method.toUpperCase()} ${path} param ${p.name}`, side: 'request' });
    }
  }
  for (const [k, p] of newMap) {
    if (!oldMap.has(k)) {
      add({ code: 'parameter-added', severity: p.required ? 'breaking' : 'non-breaking', location: `${method.toUpperCase()} ${path} param ${p.name}`, message: `parameter "${p.name}" (${p.in}) ${p.required?'required ':''}added`, side: 'request', hint: p.required ? `New required param; update clients.` : '' });
    }
  }
}

function responsesDiff(specOld, specNew, oldResps, newResps, path, method) {
  const oldKeys = Object.keys(oldResps || {});
  const newKeys = Object.keys(newResps || {});
  for (const code of oldKeys) {
    if (!newKeys.includes(code)) {
      add({ code: 'response-status-removed', severity: 'breaking', location: `${method.toUpperCase()} ${path} response ${code}`, message: `response status ${code} removed`, side: 'response', hint: `Handle missing ${code} response.` });
    } else {
      const o = oldResps[code], n = newResps[code];
      const oldSchema = extractResponseSchema(o);
      const newSchema = extractResponseSchema(n);
      if (oldSchema || newSchema) schemaDiff(specOld, specNew, oldSchema, newSchema, { path: `${method.toUpperCase()} ${path} response ${code}`, side: 'response' });
      // content type changes
      const oldCT = Object.keys(o.content || {});
      const newCT = Object.keys(n.content || {});
      for (const ct of oldCT) if (!newCT.includes(ct)) {
        add({ code: 'content-type-removed', severity: 'breaking', location: `${method.toUpperCase()} ${path} response ${code}`, message: `content type ${ct} removed`, side: 'response', hint: '' });
      }
    }
  }
  for (const code of newKeys) {
    if (!oldKeys.includes(code)) {
      add({ code: 'response-status-added', severity: 'non-breaking', location: `${method.toUpperCase()} ${path} response ${code}`, message: `response status ${code} added`, side: 'response', hint: '' });
    }
  }
}

function extractResponseSchema(resp) {
  if (!resp || !resp.content) return null;
  const ct = Object.keys(resp.content)[0];
  if (!ct) return null;
  const media = resp.content[ct];
  return media.schema || null;
}
function extractRequestSchema(op) {
  const rb = op && op.requestBody;
  if (!rb || !rb.content) return null;
  const ct = Object.keys(rb.content)[0];
  if (!ct) return null;
  return rb.content[ct].schema || null;
}

function pathItemDiff(specOld, specNew, path, oldItem, newItem) {
  const methods = ['get','post','put','patch','delete','options','head','trace'];
  for (const m of methods) {
    if (oldItem && oldItem[m] && !(newItem && newItem[m])) {
      add({ code: 'operation-removed', severity: 'breaking', location: `${m.toUpperCase()} ${path}`, message: `operation ${m.toUpperCase()} ${path} removed`, side: 'request', hint: `Remove calls to ${m.toUpperCase()} ${path} or pin old version.` });
    }
    if (!(oldItem && oldItem[m]) && newItem && newItem[m]) {
      add({ code: 'operation-added', severity: 'non-breaking', location: `${m.toUpperCase()} ${path}`, message: `operation ${m.toUpperCase()} ${path} added`, side: 'request', hint: '' });
    }
    if (oldItem && oldItem[m] && newItem && newItem[m]) {
      const oo = oldItem[m], no = newItem[m];
      paramDiff(specOld, specNew, oo.parameters, no.parameters, path, m);
      const oldReq = extractRequestSchema(oo), newReq = extractRequestSchema(no);
      if (oldReq || newReq) schemaDiff(specOld, specNew, oldReq, newReq, { path: `${m.toUpperCase()} ${path} requestBody`, side: 'request' });
      responsesDiff(specOld, specNew, oo.responses, no.responses, path, m);
      // security
      const oldSec = JSON.stringify(oo.security || specOld.security || []);
      const newSec = JSON.stringify(no.security || specNew.security || []);
      if (oldSec !== newSec) {
        add({ code: 'security-changed', severity: 'breaking', location: `${m.toUpperCase()} ${path}`, message: `security requirements changed`, side: 'request', hint: 'Review auth changes.' });
      }
    }
  }
}

export function diffSpecs(oldSpec, newSpec) {
  FINDINGS.length = 0;
  const oldPaths = (oldSpec && oldSpec.paths) || {};
  const newPaths = (newSpec && newSpec.paths) || {};
  for (const p of Object.keys(oldPaths)) {
    if (!(p in newPaths)) {
      add({ code: 'path-removed', severity: 'breaking', location: p, message: `path ${p} removed`, side: 'request', hint: `Remove calls to ${p}.` });
    } else {
      pathItemDiff(oldSpec, newSpec, p, oldPaths[p], newPaths[p]);
    }
  }
  for (const p of Object.keys(newPaths)) {
    if (!(p in oldPaths)) {
      add({ code: 'path-added', severity: 'non-breaking', location: p, message: `path ${p} added`, side: 'request', hint: '' });
    }
  }
  // servers
  const oldServers = JSON.stringify(oldSpec.servers || []);
  const newServers = JSON.stringify(newSpec.servers || []);
  if (oldServers !== newServers) {
    add({ code: 'servers-changed', severity: 'info', location: 'servers', message: 'servers changed', side: 'request', hint: '' });
  }
  // semver policy
  const oldV = oldSpec.info && oldSpec.info.version;
  const newV = newSpec.info && newSpec.info.version;
  const breakingCount = FINDINGS.filter((f) => f.severity === 'breaking').length;
  let semver = { oldVersion: oldV, newVersion: newV, breakingCount, policy: 'ok' };
  if (breakingCount > 0 && oldV && newV) {
    const oldMajor = String(oldV).split('.')[0];
    const newMajor = String(newV).split('.')[0];
    if (oldMajor === newMajor) {
      semver.policy = 'major-not-bumped';
      add({ code: 'api-major-version-not-bumped', severity: 'info', location: 'info.version', message: `breaking changes present but major version not bumped (${oldV} -> ${newV})`, side: 'request', hint: 'Bump major version for breaking changes.' });
    }
  }
  const findings = [...FINDINGS];
  const summary = {
    total: findings.length,
    breaking: findings.filter((f) => f.severity === 'breaking').length,
    nonBreaking: findings.filter((f) => f.severity === 'non-breaking').length,
    info: findings.filter((f) => f.severity === 'info').length,
    impactScore: findings.reduce((a, f) => a + (f.severity === 'breaking' ? 5 : f.severity === 'non-breaking' ? 1 : 0), 0),
  };
  return { findings, summary, semver };
}
