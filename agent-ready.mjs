// Public discovery endpoints. This module never accesses accounts, scans, or paid data.
const origin = 'https://app.wisebloom.co.uk';
const business = 'https://wisebloom.co.uk';
const title = 'The Menopause Skincare Decoder';
const contact = 'contact@wisebloom.co.uk';
const links = [
  ['About WiseBloom', `${business}/about.html`],
  ['Contact', `${business}/contact.html`],
  ['Terms and conditions', `${business}/terms.html`],
  ['Privacy policy', `${business}/privacy.html`],
  ['Digital products and refunds', `${business}/digital-policy.html`],
];
const linkList = links.map(([name, url]) => `- [${name}](${url})`).join('\n');
const description = 'A skincare ingredient decoder and routine-building app designed for women in perimenopause and menopause.';

const homepageMarkdown = `# ${title}\n\n> ${description}\n\nPublished by WiseBloom, an independent UK digital studio. Understand skincare ingredients, learn about your skin barrier and find skincare suited to your concerns.\n\n## What the app does\n\n- Scan or enter ingredient lists to understand what a skincare product contains.\n- Explore ingredients by name and skin concern.\n- Complete a skin barrier quiz and build a personalised morning and evening routine.\n\n## Access and pricing\n\n�12 one-time payment for access for the supported lifetime of the app; no subscription. Create an account, use the same email at checkout and allow up to 24 hours for manual activation. The app is educational and does not diagnose skin conditions or replace professional medical advice.\n\n- [Open the app](${origin}/)\n- [Learn more about the Skincare Decoder](${business}/skincare-decoder.html)\n\n## About, contact and policies\n\n${linkList}\n\nEmail: ${contact}\n- [WiseBloom on Facebook](https://www.facebook.com/wisebloom.digital)\n`;

const llms = `# ${title}\n\n> ${description} Published by WiseBloom. Public product information is available here; accounts, personal routines, scans and paid features are not public resources.\n\n## Product information\n\n- [App homepage](${origin}/): Features, access and pricing.\n- [Markdown homepage](${origin}/homepage.md): The same information in a compact format.\n- [Product information](${business}/skincare-decoder.html): Information on the main WiseBloom website.\n\n## Business and policies\n\n${linkList}\n\n## Agent discovery\n\n- [MCP server card](${origin}/.well-known/mcp/server-card.json): Read-only public documentation resources.\n- [Sitemap](${origin}/sitemap.xml): Public app pages.\n`;

const serverInfo = { name: 'uk.co.wisebloom/skincare-decoder', title, version: '1.0.0' };
const capabilities = { resources: { subscribe: false, listChanged: false } };
const protocols = ['2025-11-25', '2025-06-18'];
const resources = [
  { uri: `${origin}/homepage.md`, name: 'app-overview', title: 'Skincare Decoder overview', description: 'Public features, access, price and business contacts.', mimeType: 'text/markdown' },
  { uri: `${origin}/llms.txt`, name: 'public-links', title: 'WiseBloom public links', description: 'Agent-friendly links to product information and public policies.', mimeType: 'text/plain' },
];
const serverCard = {
  $schema: 'https://static.modelcontextprotocol.io/schemas/mcp-server-card/v1.json',
  version: '1.0',
  protocolVersion: protocols[0],
  serverInfo,
  description: 'Public, read-only information about the Skincare Decoder. No personal or paid data.',
  documentationUrl: `${origin}/llms.txt`,
  transport: { type: 'streamable-http', endpoint: `${origin}/mcp` },
  capabilities,
  authentication: { required: false, schemes: [] },
  resources,
};

const responseLinks = [
  `<${origin}/llms.txt>; rel="describedby"; type="text/plain"`,
  `<${origin}/homepage.md>; rel="alternate"; type="text/markdown"`,
  `<${origin}/.well-known/mcp/server-card.json>; rel="describedby"; type="application/json"`,
].join(', ');

// Choose Markdown only when explicitly requested and at least as preferred as HTML.
export function prefersMarkdown(accept = '') {
  const quality = new Map();
  for (const item of accept.split(',')) {
    const [media, ...params] = item.trim().toLowerCase().split(';');
    const q = params.map(p => p.trim()).find(p => p.startsWith('q='));
    const n = q === undefined ? 1 : Number(q.slice(2));
    if (Number.isFinite(n) && n >= 0 && n <= 1) quality.set(media.trim(), n);
  }
  const markdown = quality.get('text/markdown') ?? 0;
  const html = quality.get('text/html') ?? quality.get('text/*') ?? quality.get('*/*') ?? 0;
  return markdown > 0 && markdown >= html;
}

function publicText(res, type, body) {
  return res.set('Cache-Control', 'public, max-age=300').type(type).send(body);
}

export function registerAgentReadyRoutes(app, jsonParser) {
  app.get(['/', '/index.html'], (req, res, next) => {
    res.vary('Accept');
    res.set('Link', responseLinks);
    res.set('Cache-Control', 'no-store');
    if (prefersMarkdown(req.get('Accept') || '')) return res.type('text/markdown').send(homepageMarkdown);
    next();
  });
  app.get('/homepage.md', (_req, res) => publicText(res, 'text/markdown', homepageMarkdown));
  app.get('/llms.txt', (_req, res) => publicText(res, 'text/plain', llms));
  app.get('/robots.txt', (_req, res) => publicText(res, 'text/plain', `User-agent: *\nAllow: /\nDisallow: /api/\nContent-Signal: search=yes, ai-input=yes, ai-train=no\nSitemap: ${origin}/sitemap.xml\n`));
  app.get('/sitemap.xml', (_req, res) => publicText(res, 'application/xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${origin}/</loc></url></urlset>\n`));
  app.get('/.well-known/mcp/server-card.json', (_req, res) => res.set('Cache-Control', 'public, max-age=300').json(serverCard));
  // Stateless Streamable HTTP, compatible with the two declared legacy protocol versions.
  app.post('/mcp', (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    // Browser requests from other origins must not read or invoke the endpoint.
    const requestOrigin = req.get('Origin');
    if (requestOrigin && requestOrigin !== origin) return res.status(403).end();
    const protocol = req.get('MCP-Protocol-Version');
    if (protocol && !protocols.includes(protocol)) return res.status(400).json({ jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Unsupported MCP protocol version' } });
    if (!req.is('application/json')) return res.status(415).end();
    if (!req.accepts('application/json')) return res.status(406).end();
    next();
  }, jsonParser, (req, res) => {
    const message = req.body;
    const id = message?.id;
    const hasId = typeof id === 'string' || (typeof id === 'number' && Number.isFinite(id));
    const error = (code, messageText, status = 200) => res.status(status).json({ jsonrpc: '2.0', id: hasId ? id : null, error: { code, message: messageText } });
    const result = value => res.json({ jsonrpc: '2.0', id, result: value });
    if (!message || Array.isArray(message) || message.jsonrpc !== '2.0' || typeof message.method !== 'string') return error(-32600, 'Invalid JSON-RPC request', 400);
    if (!hasId) {
      if (message.method.startsWith('notifications/') && id === undefined) return res.status(202).end();
      return error(-32600, 'Missing or invalid request ID', 400);
    }
    const params = message.params || {};
    switch (message.method) {
      case 'initialize':
        if (typeof params.protocolVersion !== 'string') return error(-32602, 'protocolVersion is required');
        return result({ protocolVersion: protocols.includes(params.protocolVersion) ? params.protocolVersion : protocols[0], capabilities, serverInfo, instructions: 'Read public product information only. This server does not access accounts, scans, or paid features.' });
      case 'ping': return result({});
      case 'resources/list': return result({ resources });
      case 'resources/templates/list': return result({ resourceTemplates: [] });
      case 'resources/read': {
        const resource = resources.find(item => item.uri === params.uri);
        if (!resource) return error(-32002, 'Unknown public resource');
        return result({ contents: [{ uri: resource.uri, mimeType: resource.mimeType, text: resource.name === 'app-overview' ? homepageMarkdown : llms }] });
      }
      default: return error(-32601, 'Method not supported');
    }
  }, (err, _req, res, _next) => {
    if (err?.type === 'entity.too.large') return res.status(413).end();
    return res.status(400).json({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Invalid JSON' } });
  });
  app.all('/mcp', (_req, res) => res.set('Allow', 'POST').status(405).end());
}

export function notFound(req, res) {
  res.set('Cache-Control', 'no-store');
  if (req.path.startsWith('/api/') || req.path === '/api') return res.status(404).json({ error: 'Not found' });
  return res.status(404).type('html').send('<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Page not found | WiseBloom</title></head><body><main><h1>Page not found</h1><p>This page does not exist.</p><p><a href="/">Return to the Skincare Decoder</a></p></main></body></html>');
}

