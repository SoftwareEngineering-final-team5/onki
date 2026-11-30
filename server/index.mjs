import { createServer } from 'node:http';
import { randomBytes } from 'node:crypto';
import { readFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { callMockTool } from './mock-tools.mjs';

const port = Number(process.env.ONKI_PORT || 8765);
const dbPath = resolve(process.env.ONKI_DB_PATH || fileURLToPath(new URL('../.local/onki.sqlite', import.meta.url)));
mkdirSync(dirname(dbPath), { mode: 0o700, recursive: true });
const db = new DatabaseSync(dbPath);
db.exec(`
  PRAGMA journal_mode=WAL;
  CREATE TABLE IF NOT EXISTS household (
    id TEXT PRIMARY KEY, revision INTEGER NOT NULL DEFAULT 0, state TEXT
  );
  CREATE TABLE IF NOT EXISTS mock_calendar (
    household TEXT NOT NULL, event_id TEXT NOT NULL, title TEXT NOT NULL,
    date TEXT NOT NULL, time TEXT NOT NULL, PRIMARY KEY(household,event_id)
  );
  CREATE TABLE IF NOT EXISTS mock_device (
    household TEXT NOT NULL, device_id TEXT NOT NULL, powered INTEGER NOT NULL,
    PRIMARY KEY(household,device_id)
  );
`);
const app = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf-8')
  .replace('<script>', '<script src="/runtime.js"></script>\n<script>');
const staticFiles = new Map([
  ['/', ['text/html; charset=utf-8', app]],
  ['/index.html', ['text/html; charset=utf-8', app]],
  ['/theme.css', ['text/css; charset=utf-8', readFileSync(new URL('../dist/theme.css', import.meta.url))]],
  ['/runtime.js', ['text/javascript; charset=utf-8', readFileSync(new URL('./runtime.js', import.meta.url))]]
]);
const send = (res, status, body) => {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' });
  res.end(JSON.stringify(body));
};
class RequestError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
function session(req, res) {
  const cookie = req.headers.cookie?.match(/(?:^|;\s*)onki_session=([a-f0-9]{48})(?:;|$)/)?.[1];
  const current = cookie && db.prepare('SELECT id, revision, state FROM household WHERE id=?').get(cookie);
  if (current) return current;
  const id = randomBytes(24).toString('hex');
  db.prepare('INSERT INTO household (id) VALUES (?)').run(id);
  res.setHeader('set-cookie', `onki_session=${id}; Path=/; HttpOnly; SameSite=Strict`);
  return { id, revision: 0, state: null };
}
async function readJson(req) {
  if (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] || '')) {
    throw new RequestError(415, 'JSON 형식의 요청이 필요합니다.');
  }
  let size = 0;
  const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 8_000_000) {
      throw new RequestError(413, '저장 크기를 초과했습니다.');
    }
    chunks.push(chunk);
  }
  try {
    const value = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error();
    return value;
  } catch {
    throw new RequestError(400, '요청 내용을 읽을 수 없습니다.');
  }
}
function validState(state) {
  return state && !Array.isArray(state) && typeof state === 'object'
    && ['family', 'memories', 'health', 'events', 'devices', 'meds'].every(key =>
      Array.isArray(state[key]) && state[key].every(row => row && typeof row.id === 'string'))
    && typeof state.consents?.healthShare === 'boolean';
}

async function handle(req, res) {
  if (![`127.0.0.1:${port}`, `localhost:${port}`].includes(req.headers.host)) {
    throw new RequestError(400, 'localhost 주소를 사용해 주세요.');
  }
  const url = new URL(req.url, `http://${req.headers.host}`);
  const { pathname } = url;
  const file = staticFiles.get(pathname);
  if (file && req.method === 'GET') {
    res.writeHead(200, { 'content-type': file[0], 'cache-control': 'no-store' });
    return res.end(file[1]);
  }
  if (!pathname.startsWith('/api/')) throw new RequestError(404, '요청한 경로가 없습니다.');
  if (req.headers.origin && req.headers.origin !== url.origin) throw new RequestError(403, '같은 사이트에서 요청해 주세요.');

  const record = session(req, res);
  const state = record.state && JSON.parse(record.state);
  if (pathname === '/api/state' && req.method === 'GET') {
    return send(res, 200, { state, revision: record.revision });
  }
  if (pathname === '/api/state' && req.method === 'PUT') {
    const payload = await readJson(req);
    if (!validState(payload.state) || !Number.isInteger(payload.revision)) throw new RequestError(400, '저장 데이터 형식을 확인해 주세요.');
    const update = db.prepare('UPDATE household SET state=?, revision=revision+1 WHERE id=? AND revision=?')
      .run(JSON.stringify(payload.state), record.id, payload.revision);
    if (!update.changes) throw new RequestError(409, '다른 탭에서 기록이 바뀌었습니다. 새로고침해 주세요.');
    return send(res, 200, { revision: payload.revision + 1 });
  }
  if (!state) throw new RequestError(409, '초기 데이터를 먼저 저장해 주세요.');

  if (pathname === '/api/family-records' && req.method === 'GET') {
    const member = state.family.find(person => person.accepted === true && person.id === url.searchParams.get('memberId'));
    if (!member) throw new RequestError(403, '연결이 수락된 보호자만 조회할 수 있습니다.');
    const memories = member.memories ? state.memories.filter(item => item.share === '가족과 공유') : [];
    const health = member.health && state.consents.healthShare ? state.health : [];
    return send(res, 200, { memories, health });
  }

  if (req.method === 'POST' && ['/api/calendar/approve', '/api/home/set'].includes(pathname)) {
    const action = await readJson(req);
    if (action.role !== 'resident' || action.confirmed !== true) throw new RequestError(403, '입주민의 확인이 필요합니다.');
    let name, args;
    if (pathname === '/api/calendar/approve') {
      const event = state.events.find(row => row.id === action.id && row.type === '가족 일정');
      if (!event) throw new RequestError(404, '현재 세대에 방문 일정이 없습니다.');
      const registered = db.prepare('SELECT event_id, title, date, time FROM mock_calendar WHERE household=? AND event_id=?')
        .get(record.id, event.id);
      if (registered) return send(res, 200, { event: registered, mode: 'mock' });
      if (event.status !== '확인 대기') throw new RequestError(409, '승인 대기 중인 일정만 등록할 수 있습니다.');
      name = 'calendar_register_visit';
      args = { id: event.id, title: event.title, date: event.date, time: event.time };
    } else {
      if (typeof action.on !== 'boolean') throw new RequestError(400, '전원 상태를 확인해 주세요.');
      if (!state.devices.some(device => device.id === action.id)) throw new RequestError(404, '현재 세대에 연결된 가상 기기가 없습니다.');
      name = 'home_set_device';
      args = { id: action.id, on: action.on };
    }
    try {
      return send(res, 200, await callMockTool(db, record.id, name, args, process.env.ONKI_MOCK_OFFLINE === '1'));
    } catch (error) {
      throw new RequestError(502, error.message);
    }
  }
  throw new RequestError(404, '요청한 경로가 없습니다.');
}

createServer((req, res) => {
  handle(req, res).catch(error => {
    if (error instanceof RequestError) return send(res, error.status, { error: error.message });
    console.error(error);
    send(res, 500, { error: '로컬 서버에서 요청을 처리하지 못했습니다.' });
  });
}).listen(port, '127.0.0.1', () => console.log(`온기 로컬 서버 http://127.0.0.1:${port}`));
