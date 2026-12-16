import { createServer } from 'node:http';
import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { readFileSync, mkdirSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { createRealViewAI } from './real-view-ai.mjs';

const port = Number(process.env.PORT || 8787);
const origin = new URL(process.env.STUDIO_ORIGIN || process.env.RENDER_EXTERNAL_URL || `http://localhost:${port}`);
const host = process.env.STUDIO_HOST || '127.0.0.1';
const dataDir = process.env.STUDIO_DATA_DIR || fileURLToPath(new URL('./.studio-data/', import.meta.url));
mkdirSync(dataDir, { recursive: true, mode: 0o700 });
const db = new DatabaseSync(join(dataDir, 'studio.sqlite'));
const html = new URL('./index.html', import.meta.url);
const realViewAI = createRealViewAI(db);
const derive = promisify(scrypt);
const sessionMs = 30 * 86400_000;
const secureCookie = origin.protocol === 'https:' ? '; Secure' : '';
const cookie = token => `studio_session=${token}; Path=/; HttpOnly; SameSite=Lax${secureCookie}; Max-Age=${token ? sessionMs / 1000 : 0}`;
const digest = token => createHash('sha256').update(token).digest('hex');
const attempts = new Map();
const dummySalt = randomBytes(16);
db.exec(`
  PRAGMA foreign_keys = ON;
  CREATE TABLE IF NOT EXISTS accounts (
    id INTEGER PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL DEFAULT '',
    salt BLOB NOT NULL, password BLOB NOT NULL
  );
  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY, account_id INTEGER NOT NULL REFERENCES accounts(id), expires INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS bikes (
    id INTEGER PRIMARY KEY, account_id INTEGER NOT NULL REFERENCES accounts(id), build TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS gallery_bikes (
    id INTEGER PRIMARY KEY AUTOINCREMENT, bike_id INTEGER NOT NULL UNIQUE REFERENCES bikes(id) ON DELETE CASCADE
  );
  CREATE TABLE IF NOT EXISTS gallery_likes (
    design TEXT NOT NULL, account_id INTEGER NOT NULL REFERENCES accounts(id),
    PRIMARY KEY(design, account_id)
  );
  CREATE TABLE IF NOT EXISTS feedback (
    id INTEGER PRIMARY KEY, account_id INTEGER REFERENCES accounts(id),
    message TEXT NOT NULL, created INTEGER NOT NULL
  );
  CREATE TRIGGER IF NOT EXISTS remove_gallery_likes AFTER DELETE ON gallery_bikes
  BEGIN
    DELETE FROM gallery_likes WHERE design='build-' || OLD.id;
  END;
`);
if (process.argv.includes('--feedback')) {
  const messages = db.prepare(`SELECT feedback.message, feedback.created, accounts.name AS author
    FROM feedback LEFT JOIN accounts ON accounts.id=feedback.account_id ORDER BY feedback.id DESC`).all();
  console.log(JSON.stringify(messages.map(({message,created,author})=>({
    message, receivedAt:new Date(created).toISOString(), author:author||'Guest'
  })),null,2));
  db.close();
  process.exit(0);
}

class RequestError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
function send(res, status, payload) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(payload));
}
async function readJson(req) {
  if (req.headers['content-type']?.split(';')[0] !== 'application/json') {
    throw new RequestError(415, 'Expected JSON.');
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 32768) throw new RequestError(413, 'This build is too large.');
    chunks.push(chunk);
  }
  try {
    const value = JSON.parse(Buffer.concat(chunks));
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error();
    return value;
  } catch {
    throw new RequestError(400, 'Invalid request.');
  }
}
function sessionToken(req) {
  return /(?:^|; )studio_session=([a-f0-9]{64})(?:;|$)/.exec(req.headers.cookie || '')?.[1];
}
function accountFor(token) {
  if (!token) return null;
  return db.prepare(`SELECT accounts.id, email, name FROM accounts JOIN sessions
    ON accounts.id=sessions.account_id WHERE token=? AND expires>?`).get(digest(token), Date.now());
}
function library(account) {
  const bikes = db.prepare(`SELECT bikes.id, build, gallery_bikes.id AS galleryId FROM bikes
    LEFT JOIN gallery_bikes ON bikes.id=gallery_bikes.bike_id WHERE account_id=? ORDER BY bikes.id DESC`).all(account.id)
    .map(({ id, build, galleryId }) => ({ ...JSON.parse(build), id, galleryId }));
  return { user: { email: account.email, name: account.name }, bikes };
}
const starterDesigns = ['current', 'cargoMini', 'chatgpt',
  'studio-velvet', 'studio-signal', 'studio-lichen', 'studio-glacier', 'studio-plum',
  'studio-sunburst', 'studio-seaglass', 'studio-afterglow'];
function gallery(account) {
  const builds = db.prepare(`SELECT gallery_bikes.id, bikes.build, accounts.name AS designer FROM gallery_bikes
    JOIN bikes ON bikes.id=gallery_bikes.bike_id JOIN accounts ON accounts.id=bikes.account_id
    ORDER BY gallery_bikes.id DESC`).all().map(({id, build, designer}) => {
      const {name, preset, settings, paint, environment} = JSON.parse(build);
      return {key:'build-'+id, name, designer:designer||'Studio rider', preset, settings, paint, environment};
    });
  const votes = db.prepare(`SELECT design, COUNT(*) AS count,
    MAX(account_id=?) AS liked FROM gallery_likes GROUP BY design`).all(account?.id ?? 0);
  return {builds, votes:Object.fromEntries(votes.map(({design,count,liked}) => [design,{count,liked:Boolean(liked)}]))};
}
function limitAuth(address) {
  const now = Date.now();
  for (const [key, window] of attempts) {
    if (window.expires <= now) attempts.delete(key);
  }
  const window = attempts.get(address) || { count: 0, expires: now + 15 * 60_000 };
  if (window.count >= 20) throw new RequestError(429, 'Too many attempts. Try again in a few minutes.');
  window.count++;
  attempts.set(address, window);
}
async function authenticate(req, res, signup, oldToken) {
  limitAuth(req.socket.remoteAddress);
  const data = await readJson(req);
  const email = typeof data.email === 'string' ? data.email.trim().toLowerCase() : '';
  const password = typeof data.password === 'string' ? data.password : '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || password.length > 256 ||
      (signup ? password.length < 12 : !password.length)) {
    throw new RequestError(400, signup ? 'Enter a valid email and a password of at least 12 characters.' : 'Enter your email and password.');
  }
  let account = db.prepare('SELECT * FROM accounts WHERE email=?').get(email);
  if (signup) {
    const salt = randomBytes(16);
    const key = await derive(password, salt, 64);
    const result = db.prepare('INSERT OR IGNORE INTO accounts(email,salt,password) VALUES(?,?,?)').run(email, salt, key);
    if (!result.changes) throw new RequestError(409, 'Unable to create this account. Try signing in.');
    account = { id: result.lastInsertRowid, email, name: '' };
  } else {
    const key = await derive(password, account?.salt || dummySalt, 64);
    if (!account || !timingSafeEqual(key, account.password)) {
      throw new RequestError(401, 'Email or password is incorrect.');
    }
  }
  const token = randomBytes(32).toString('hex');
  db.prepare('DELETE FROM sessions WHERE expires<=?').run(Date.now());
  if (oldToken) db.prepare('DELETE FROM sessions WHERE token=?').run(digest(oldToken));
  db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(digest(token), account.id, Date.now() + sessionMs);
  res.setHeader('Set-Cookie', cookie(token));
  send(res, signup ? 201 : 200, library(account));
}

async function handle(req, res) {
  const method = req.method;
  const { pathname: path, search } = new URL(req.url, origin);
  if (method === 'GET' && path === '/tano.html') {
    res.writeHead(308, { Location: '/index.html' + search });
    res.end();
    return;
  }
  if (method === 'GET' && path === '/LOCKLUG%20Studio.html') {
    res.writeHead(302, { Location: '/index.html' });
    res.end();
    return;
  }
  if (method === 'GET' && (path === '/' || path === '/index.html')) {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
    res.end(readFileSync(html));
    return;
  }
  if (method === 'GET' && ['/real-view.mjs','/studio-firebase.mjs'].includes(path)) {
    res.writeHead(200, {'Content-Type':'text/javascript; charset=utf-8','Cache-Control':'no-cache'});
    res.end(readFileSync(new URL('.'+path,import.meta.url)));
    return;
  }
  if (path === '/api/studio/real-view-ai') {
    const incoming=req.headers.origin;
    if(incoming!==origin.origin&&incoming!=='https://gnice.github.io') {
      throw new RequestError(403,'Request origin is not allowed.');
    }
    res.setHeader('Access-Control-Allow-Origin',incoming);
    res.setHeader('Vary','Origin');
    if(method==='OPTIONS'){
      res.writeHead(204,{'Access-Control-Allow-Methods':'GET, POST','Access-Control-Allow-Headers':'authorization, content-type','Access-Control-Max-Age':'600'});
      res.end();
      return;
    }
    if(method==='GET'||method==='POST')return realViewAI(req,res,send);
    throw new RequestError(405,'This endpoint accepts GET and POST requests.');
  }
  if (!path.startsWith('/api/studio/')) throw new RequestError(404, 'Page not found.');
  if (method !== 'GET' && req.headers.origin !== origin.origin) throw new RequestError(403, 'Request origin is not allowed.');
  const token = sessionToken(req);
  if (method === 'POST' && ['/api/studio/signup', '/api/studio/signin'].includes(path)) {
    return authenticate(req, res, path.endsWith('/signup'), token);
  }
  if (method === 'POST' && path === '/api/studio/signout') {
    if (token) db.prepare('DELETE FROM sessions WHERE token=?').run(digest(token));
    res.setHeader('Set-Cookie', cookie(''));
    send(res, 200, { user: null });
    return;
  }
  const account = accountFor(token);
  if (method === 'GET' && path === '/api/studio/session') {
    send(res, 200, account ? library(account) : { user: null });
    return;
  }
  if (method === 'GET' && path === '/api/studio/gallery') {
    send(res, 200, gallery(account));
    return;
  }
  if (method === 'POST' && path === '/api/studio/feedback') {
    limitAuth('feedback:'+req.socket.remoteAddress);
    const {message} = await readJson(req);
    if (typeof message !== 'string' || !message.trim() || message.length > 2000) {
      throw new RequestError(400,'Enter feedback up to 2,000 characters.');
    }
    db.prepare('INSERT INTO feedback(account_id,message,created) VALUES(?,?,?)').run(account?.id??null,message.trim(),Date.now());
    send(res,201,{received:true});
    return;
  }
  if (!account) throw new RequestError(401, 'Sign in to continue.');
  const like = /^\/api\/studio\/gallery\/([a-zA-Z-]+|build-\d+)\/like$/.exec(path);
  if (like && (method === 'PUT' || method === 'DELETE')) {
    const key = like[1];
    if (!starterDesigns.includes(key) && (!key.startsWith('build-') || !db.prepare('SELECT id FROM gallery_bikes WHERE id=?').get(key.slice(6)))) {
      throw new RequestError(404,'This design is no longer in the gallery.');
    }
    if (method === 'PUT') db.prepare('INSERT OR IGNORE INTO gallery_likes VALUES(?,?)').run(key,account.id);
    else db.prepare('DELETE FROM gallery_likes WHERE design=? AND account_id=?').run(key,account.id);
    send(res,200,gallery(account));
    return;
  }
  const publication = /^\/api\/studio\/bikes\/(\d+)\/publication$/.exec(path);
  if (publication && (method === 'PUT' || method === 'DELETE')) {
    const bike = db.prepare('SELECT id FROM bikes WHERE id=? AND account_id=?').get(publication[1],account.id);
    if (!bike) throw new RequestError(404,'Saved bike not found.');
    if (method === 'PUT') db.prepare('INSERT OR IGNORE INTO gallery_bikes(bike_id) VALUES(?)').run(bike.id);
    else db.prepare('DELETE FROM gallery_bikes WHERE bike_id=?').run(bike.id);
    send(res,200,library(account));
    return;
  }
  if (method === 'PATCH' && path === '/api/studio/profile') {
    const { name } = await readJson(req);
    if (typeof name !== 'string' || !name.trim() || name.length > 60) throw new RequestError(400, 'Enter a display name up to 60 characters.');
    account.name = name.trim();
    db.prepare('UPDATE accounts SET name=? WHERE id=?').run(account.name, account.id);
  } else if (method === 'POST' && path === '/api/studio/bikes') {
    const bike = await readJson(req);
    if (typeof bike.name !== 'string' || !bike.name.trim() || bike.name.length > 80 ||
        !bike.settings || typeof bike.settings !== 'object' || Array.isArray(bike.settings)) {
      throw new RequestError(400, 'Enter a bike name and valid build.');
    }
    db.prepare('INSERT INTO bikes(account_id,build) VALUES(?,?)').run(account.id, JSON.stringify(bike));
  } else if (method === 'DELETE' && /^\/api\/studio\/bikes\/\d+$/.test(path)) {
    db.prepare('DELETE FROM bikes WHERE id=? AND account_id=?').run(path.split('/').at(-1), account.id);
  } else {
    throw new RequestError(404, 'Page not found.');
  }
  send(res, 200, library(account));
}

createServer((req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  handle(req, res).catch(error => {
    if (res.destroyed) return;
    if (!error.status) console.error(error);
    send(res, error.status || 500, error.status ? error.message : 'Studio couldn’t complete the request.');
  });
}).listen(port, host, () => console.log(`LOCKLUG Studio is available at ${origin.origin}`));
