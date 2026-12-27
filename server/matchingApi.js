import { createOpenAIProvider } from './aiService.js';

export function createMatchingApi(apiKey, model) {
  const provider = apiKey ? createOpenAIProvider({apiKey, model:model || undefined}) : null;
  return (req, res, next) => {
    if (req.url?.split('?')[0] !== '/api/property-matches') return next();
    const reply = (status, body) => { res.writeHead(status, {'Content-Type':'application/json'}); res.end(JSON.stringify(body)); };
    if (req.method === 'GET') return reply(200, {configured:Boolean(provider)});
    if (req.method !== 'POST') return reply(405, {error:'Method not supported.'});
    if (!provider) return reply(503, {error:'AI matching is not configured.'});
    let body = '';
    req.on('data', chunk => { body += chunk; if (body.length > 200000) req.destroy(); });
    req.on('end', async () => {
      try {
        const {question, properties} = JSON.parse(body);
        if (typeof question !== 'string' || !Array.isArray(properties) || properties.length > 200) return reply(400, {error:'Invalid request.'});
        const ids = await provider.recommend({question, properties});
        reply(200, {ids});
      } catch { reply(502, {error:'AI matching is unavailable. Try local matching.'}); }
    });
  };
}
