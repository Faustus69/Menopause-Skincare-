import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { prefersMarkdown, registerAgentReadyRoutes, notFound } from './agent-ready.mjs';

const routes = new Map();
const app = Object.fromEntries(['get', 'post', 'all'].map(method => [method, (paths, ...handlers) => {
  for (const path of [paths].flat()) routes.set(`${method}:${path}`, handlers);
}]));
registerAgentReadyRoutes(app, (_req, _res, next) => next());

function invoke(method, path, headers = {}, body = undefined) {
  const req = { path, body, get: name => headers[name.toLowerCase()], is: () => 'application/json', accepts: () => 'application/json' };
  const res = { code: 200, headers: {}, body: undefined, next: false,
    set(key, val) { this.headers[key.toLowerCase()] = val; return this; },
    vary(val) { return this.set('Vary', val); },
    type(val) { return this.set('Content-Type', val); },
    status(val) { this.code = val; return this; },
    send(val) { this.body = val; return this; },
    json(val) { return this.type('application/json').send(val); },
    end() { return this; },
  };
  const handlers = routes.get(`${method}:${path}`) || [notFound];
  let position = 0;
  const next = () => {
    if (position >= handlers.length) { res.next = true; return; }
    const handler = handlers[position++];
    if (handler.length === 4) { res.next = true; return; }
    handler(req, res, next);
  };
  next();
  return res;
}

test('negotiates Markdown only when explicitly accepted', () => {
  assert.equal(prefersMarkdown('text/markdown'), true);
  assert.equal(prefersMarkdown('text/markdown;q=0'), false);
  assert.equal(prefersMarkdown('text/html,text/markdown;q=0.5'), false);
  assert.equal(prefersMarkdown('text/html;q=0.5,text/markdown'), true);
  assert.equal(prefersMarkdown('*/*'), false);
  const markdown = invoke('get', '/', { accept: 'text/markdown' });
  assert.equal(markdown.headers['content-type'], 'text/markdown');
  assert.match(markdown.body, /^# The Menopause Skincare Decoder/);
  assert.equal(markdown.headers.vary, 'Accept');
  assert.match(markdown.headers.link, /llms\.txt/);
  assert.equal(invoke('get', '/', { accept: 'text/html' }).next, true);
});

test('discovery text and sitemap are served separately', () => {
  const robots = invoke('get', '/robots.txt');
  assert.equal(robots.headers['content-type'], 'text/plain');
  assert.match(robots.body, /Sitemap: https:\/\/app\.wisebloom\.co\.uk\/sitemap\.xml/);
  assert.match(robots.body, /Content-Signal: search=yes, ai-input=yes, ai-train=no/);
  const llms = invoke('get', '/llms.txt');
  assert.equal(llms.headers['content-type'], 'text/plain');
  assert.match(llms.body, /^# .+\n\n> /);
  assert.match(llms.body, /\[Contact\]\(https:\/\/wisebloom\.co\.uk\/contact\.html\)/);
  assert.match(invoke('get', '/sitemap.xml').body, /<loc>https:\/\/app\.wisebloom\.co\.uk\/<\/loc>/);
});

test('public HTML has meaningful content and consistent structured data', () => {
  const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
  assert.equal((html.match(/<h1\b/g) || []).length, 1);
  assert.match(html, /rel="canonical" href="https:\/\/app\.wisebloom\.co\.uk\/"/);
  assert.match(html, /mailto:contact@wisebloom\.co\.uk/);
  for (const path of ['about.html', 'contact.html', 'terms.html', 'privacy.html']) assert.ok(html.includes(`https://wisebloom.co.uk/${path}`));
  const data = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
  const organisation = data['@graph'].find(node => node['@type'] === 'Organization');
  assert.equal(organisation.email, 'contact@wisebloom.co.uk');
  assert.ok(organisation.sameAs.includes('https://www.facebook.com/wisebloom.digital'));
  assert.equal(data['@graph'].length, 4);
});

test('MCP card matches an actual read-only JSON-RPC endpoint', () => {
  const card = invoke('get', '/.well-known/mcp/server-card.json');
  assert.equal(card.headers['content-type'], 'application/json');
  assert.equal(card.body.transport.endpoint, 'https://app.wisebloom.co.uk/mcp');
  const rpc = (method, params = {}, headers = {}) => invoke('post', '/mcp', headers, { jsonrpc: '2.0', id: 1, method, params });
  const init = rpc('initialize', { protocolVersion: '2025-11-25' }).body.result;
  assert.deepEqual(init.capabilities, card.body.capabilities);
  assert.deepEqual(init.serverInfo, card.body.serverInfo);
  const resources = rpc('resources/list').body.result.resources;
  assert.deepEqual(resources, card.body.resources);
  for (const resource of resources) {
    const read = rpc('resources/read', { uri: resource.uri }).body.result.contents[0];
    assert.equal(read.uri, resource.uri);
    assert.match(read.text, /^# /);
  }
  assert.equal(rpc('resources/read', { uri: 'file:///secret' }).body.error.code, -32002);
  assert.equal(rpc('tools/call').body.error.code, -32601);
  assert.equal(rpc('resources/list', {}, { origin: 'https://example.com' }).code, 403);
  assert.equal(invoke('all', '/mcp').code, 405);
});

test('missing routes return genuine 404s', () => {
  assert.equal(invoke('get', '/unavailable-page').code, 404);
  assert.equal(invoke('get', '/api/unknown').code, 404);
  assert.equal(invoke('get', '/api/unknown').headers['content-type'], 'application/json');
});

