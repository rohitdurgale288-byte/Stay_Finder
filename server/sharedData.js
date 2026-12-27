import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { initialProperties } from '../src/data.js';

const collections = new Set(['properties','bookings','messages','enquiries','activity']);
export function createSharedDataApi(filename = process.env.STAYFINDER_DB || 'data/stayfinder.sqlite') {
  if (filename !== ':memory:') mkdirSync(dirname(resolve(filename)), {recursive:true});
  const db = new DatabaseSync(filename);
  db.exec('CREATE TABLE IF NOT EXISTS collections (name TEXT PRIMARY KEY, revision INTEGER NOT NULL, items TEXT NOT NULL)');
  const seed = db.prepare('INSERT OR IGNORE INTO collections VALUES (?, 0, ?)');
  for (const name of collections) seed.run(name, JSON.stringify(name === 'properties' ? initialProperties : []));
  const read = db.prepare('SELECT revision, items FROM collections WHERE name = ?');
  const write = db.prepare('UPDATE collections SET revision = revision + 1, items = ? WHERE name = ? AND revision = ?');
  function snapshot(name) {
    const row = read.get(name);
    return {revision:row.revision, items:JSON.parse(row.items)};
  }
  function middleware(req, res, next) {
    const path = new URL(req.url, 'http://localhost').pathname;
    if (!path.startsWith('/api/shared/')) return next();
    const name = path.slice('/api/shared/'.length);
    const reply = (status, body) => { res.writeHead(status, {'Content-Type':'application/json'}); res.end(JSON.stringify(body)); };
    if (!collections.has(name)) return reply(404, {error:'Unknown collection.'});
    if (req.method === 'GET') return reply(200, snapshot(name));
    if (req.method !== 'PUT') return reply(405, {error:'Method not supported.'});
    let body = '';
    req.on('data', chunk => { body += chunk; if (body.length > 2000000) req.destroy(); });
    req.on('end', () => {
      try {
        const {revision,items} = JSON.parse(body);
        if (!Number.isSafeInteger(revision) || !Array.isArray(items) || items.length > 2000 ||
            items.some(item => !item || !['string','number'].includes(typeof item.id))) return reply(400, {error:'Invalid collection.'});
        const result = write.run(JSON.stringify(items), name, revision);
        if (!result.changes) return reply(409, snapshot(name));
        reply(200, snapshot(name));
      } catch { reply(400, {error:'Invalid request.'}); }
    });
  }
  return {middleware, close:() => db.close()};
}
