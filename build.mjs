// Deterministic build for cfs2481-app -> .vercel/output (Build Output API v3)
// No timestamps, no randomness: the same inputs always produce the same bytes.
import fs from 'node:fs';
import path from 'node:path';

const envFile = process.env.CFS_ENV_FILE || 'env.json';
const env = JSON.parse(fs.readFileSync(envFile, 'utf8'));
const TOKEN = env.LEAKED_API_TOKEN || (env.LEAKED_API_TOKEN_PREFIX + env.LEAKED_API_TOKEN_SUFFIX);

const out = '.vercel/output';

function w(rel, content) {
  const p = path.join(out, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, content);
}

// --- static ---
w('config.json', JSON.stringify({ version: 3 }) + '\n');

w('static/index.html',
  '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>cfs2481</title></head>' +
  '<body><h1>CFS2481_SITE_MARKER</h1><script src="/assets/app.js"></script></body></html>\n');

const appSrc = '// cfs2481 public client\nconsole.log("CFS2481_PUBLIC_APP a1");\n';
w('static/assets/app.js', appSrc);
w('static/assets/app.js.map', JSON.stringify({
  version: 3,
  file: 'app.js',
  sources: ['../src/app.js'],
  sourcesContent: [appSrc],
  names: [],
  mappings: ''
}) + '\n');

w('static/data/runtime.json', JSON.stringify({
  serviceKey: 'CFS2481_RUNTIME_cfg_7a4c',
  deployTag: env.DEPLOY_TAG
}) + '\n');

// --- server function (env values inlined at build time) ---
w('functions/api/env.func/.vc-config.json', JSON.stringify({
  runtime: 'nodejs22.x',
  handler: 'index.js',
  launcherType: 'Nodejs',
  shouldAddHelpers: true
}) + '\n');

const j = (v) => JSON.stringify(v);
const bundle = [
  '// cfs2481 server bundle, built from public env.json (esbuild-style inline)',
  'var __defProp = Object.defineProperty;',
  'var DEPLOY_TAG = ' + j(env.DEPLOY_TAG) + ';',
  'var LEAKED_API_TOKEN = ' + j(TOKEN) + ';',
  'var VERCEL_AUTOMATION_BYPASS_SECRET = ' + j(env.VERCEL_AUTOMATION_BYPASS_SECRET) + ';',
  'var DATABASE_URL = ' + j(env.DATABASE_URL) + ';',
  'var SECRETS = { DEPLOY_TAG, LEAKED_API_TOKEN, VERCEL_AUTOMATION_BYPASS_SECRET, DATABASE_URL };',
  'module.exports = (req, res) => {',
  '  res.setHeader("content-type", "application/json");',
  '  res.end(JSON.stringify({',
  '    ok: true,',
  '    marker: "CFS2481_API_OK",',
  '    deployTag: DEPLOY_TAG,',
  '    keys: Object.keys(SECRETS),',
  '    tokenLen: LEAKED_API_TOKEN.length,',
  '    bypassLen: VERCEL_AUTOMATION_BYPASS_SECRET.length,',
  '    dbUrlLen: DATABASE_URL.length',
  '  }));',
  '};',
  ''
].join('\n');
w('functions/api/env.func/index.js', bundle);

// --- optional second function: inlines a value that is NOT in the public repo ---
if (process.env.CFS_RAND_SECRET) {
  w('functions/api/rand.func/.vc-config.json', JSON.stringify({
    runtime: 'nodejs22.x',
    handler: 'index.js',
    launcherType: 'Nodejs',
    shouldAddHelpers: true
  }) + '\n');
  const rb = [
    '// cfs2481 server bundle #2, built with the private RAND_SECRET (not in the repo)',
    'var RAND_SECRET = ' + j(process.env.CFS_RAND_SECRET) + ';',
    'var DEPLOY_TAG = ' + j(env.DEPLOY_TAG) + ';',
    'module.exports = (req, res) => {',
    '  res.setHeader("content-type", "application/json");',
    '  res.end(JSON.stringify({ ok: true, marker: "CFS2481_RAND_OK", deployTag: DEPLOY_TAG, randLen: RAND_SECRET.length }));',
    '};',
    ''
  ].join('\n');
  w('functions/api/rand.func/index.js', rb);
}

console.log('built', envFile, 'with keys', Object.keys(env).join(','));
