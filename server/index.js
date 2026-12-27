import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { resolve, extname, sep } from 'node:path';
import { createSharedDataApi } from './sharedData.js';
import { createMatchingApi } from './matchingApi.js';

const root = resolve('dist');
if (!existsSync(resolve(root, 'index.html'))) throw new Error('Run npm run build first.');
const shared = createSharedDataApi();
const matching = createMatchingApi(process.env.OPENAI_API_KEY, process.env.OPENAI_MODEL);
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8',
  '.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp','.ico':'image/x-icon','.woff2':'font/woff2'};
const server = createServer((req,res) => {
  matching(req,res,() => shared.middleware(req,res,() => {
    let path;
    try { path = decodeURIComponent(new URL(req.url,'http://localhost').pathname); } catch { res.writeHead(400).end(); return; }
    if (path.startsWith('/api/')) { res.writeHead(404).end(); return; }
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405).end(); return; }
    let file = resolve(root, '.' + path);
    if (file !== root && !file.startsWith(root + sep)) { res.writeHead(404).end(); return; }
    if (!existsSync(file) || !statSync(file).isFile()) {
      if (extname(path)) { res.writeHead(404).end(); return; }
      file = resolve(root,'index.html');
    }
    res.writeHead(200, {'Content-Type':types[extname(file)] || 'application/octet-stream'});
    if (req.method === 'HEAD') res.end(); else createReadStream(file).pipe(res);
  }));
});
server.on('close', () => shared.close());
server.listen(Number(process.env.PORT || 3000), process.env.HOST || '127.0.0.1', () =>
  console.log('StayFinder shared demo server running. Account authentication is not connected.'));
