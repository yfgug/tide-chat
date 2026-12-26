import http from 'node:http';
import { createHmac, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { readFile, stat, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { ChatHistory, validId } from './history.mjs';
import { createLibrary } from './library.mjs';
import { createProvider, sseHeaders } from './provider.mjs';

const demo = process.argv.includes('--demo');
const port = Number(process.env.PORT || 3210);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT 必须是有效端口。');
const local = 'http://127.0.0.1:' + port;
const origin = new URL((!demo && process.env.TIDE_ORIGIN) || local).origin;
const secure = origin.startsWith('https://');
if (origin !== local && !secure) throw new Error('反向代理入口需要 HTTPS。');
const cookieName = secure ? '__Host-tide' : 'tide-' + port;
const cookieAttrs = (secure ? '; Secure' : '') + '; HttpOnly; SameSite=Strict; Path=/; Max-Age=';
const password = demo ? 'tide-demo' : process.env.TIDE_PASSWORD;
if (!password || password.trim().length < (demo ? 1 : 12) || password.length > 512) {
  throw new Error('请在 .env 中设置 12 至 512 位的 TIDE_PASSWORD，或使用 npm run demo 试用。');
}
const root = fileURLToPath(new URL('./public/', import.meta.url));
const derive = promisify(scrypt);
const loginTries = new Map();
const media = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/style.css', ['style.css', 'text/css; charset=utf-8']],
  ['/app.js', ['app.js', 'text/javascript; charset=utf-8']],
  ['/workspace.js', ['workspace.js', 'text/javascript; charset=utf-8']],
  ['/library.js', ['library.js', 'text/javascript; charset=utf-8']],
  ['/chat-search.js', ['chat-search.js', 'text/javascript; charset=utf-8']],
  ['/markdown.js', ['markdown.js', 'text/javascript; charset=utf-8']],
  ['/mark.svg', ['mark.svg', 'image/svg+xml']],
  ['/tide.webp', ['tide.webp', 'image/webp']],
]);
const secret = { salt: randomBytes(16).toString('hex'), sign: randomBytes(32).toString('hex') };
secret.hash = (await derive(password, Buffer.from(secret.salt, 'hex'), 32)).toString('hex');
const provider = createProvider(demo ? {} : process.env);
const dataDir = fileURLToPath(new URL('./data/', import.meta.url));
if (!demo) await mkdir(join(dataDir, 'source'), { recursive: true, mode: 0o700 });
const history = new ChatHistory(demo ? ':memory:' : join(dataDir, 'history.sqlite3'));
const library = createLibrary(history.db, demo ? null : join(dataDir, 'source'));
const running = new Map();

function fault(status, message) {
  return Object.assign(new Error(message), { status });
}
function json(res, status, obj) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(obj));
}
function sign(data) {
  return createHmac('sha256', Buffer.from(secret.sign, 'hex')).update(data).digest('hex');
}
function authorized(req) {
  const token = (req.headers.cookie || '')
    .split(';')
    .map((s) => s.trim())
    .find((s) => s.startsWith(cookieName + '='));
  const match = /^(\d{10})\.([a-f0-9]{32})\.([a-f0-9]{64})$/.exec(token?.slice(cookieName.length + 1) || '');
  if (!match || +match[1] <= Date.now() / 1000) return false;
  return timingSafeEqual(Buffer.from(match[3], 'hex'), Buffer.from(sign(match[1] + '.' + match[2]), 'hex'));
}
async function body(req, limit = 32 * 1024 * 1024) {
  if (req.headers.origin !== origin || !/^application\/json(?:;|$)/i.test(req.headers['content-type'] || ''))
    throw fault(403, '请从本站页面提交请求。');
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit)
      throw fault(
        413,
        limit === 4096
          ? '登录请求过大。'
          : limit === 8192
            ? '搜索请求过大。'
            : '对话超过网关的 32 MiB 请求上限。',
      );
    chunks.push(chunk);
  }
  try {
    const obj = JSON.parse(Buffer.concat(chunks));
    if (obj && typeof obj === 'object' && !Array.isArray(obj)) return obj;
  } catch {}
  throw fault(400, '请求格式有误。');
}
async function login(req, res, data) {
  const now = Date.now();
  for (const [ip, entry] of loginTries) if (entry.until < now) loginTries.delete(ip);
  const ip = req.socket.remoteAddress;
  let attempt = loginTries.get(ip);
  if (!attempt) {
    attempt = { n: 0, until: now + 180000 };
    loginTries.set(ip, attempt);
  }
  if (attempt.n >= 12) throw fault(429, '尝试次数过多，请三分钟后再试。');
  attempt.n++;
  if (typeof data.password !== 'string' || data.password.length > 512) throw fault(400, '请输入访问密码。');
  const hash = await derive(data.password, Buffer.from(secret.salt, 'hex'), 32);
  if (!timingSafeEqual(hash, Buffer.from(secret.hash, 'hex'))) throw fault(401, '访问密码不正确。');
  loginTries.delete(ip);
  const ttl = 7 * 86400;
  const token = Math.floor(now / 1000) + ttl + '.' + randomBytes(16).toString('hex');
  res.setHeader('Set-Cookie', cookieName + '=' + token + '.' + sign(token) + cookieAttrs + ttl);
  json(res, 200, { ok: true });
}

async function chat(res, input) {
  const { id, model, effort, requestId } = input;
  const selected = provider.models.find((item) => item.id === model);
  if (!selected || (effort && !selected.efforts.includes(effort)))
    throw fault(400, '模型或思考档位不在当前目录中。');
  const context = await library.context(input.mounts, input.message?.refs);
  if (running.has(id)) throw fault(409, '这段对话正在生成，请等待本轮结束。');
  const { answer, seq, messages } = history.begin(input);
  const cancel = new AbortController();
  running.set(id, { requestId, cancel });
  const send = (event) => {
    if (!res.destroyed && !res.writableEnded) {
      if (res.writableLength > 2 * 1024 * 1024) return res.destroy();
      res.write('data: ' + (typeof event === 'string' ? event : JSON.stringify(event)) + '\n\n');
    }
  };
  let lastWrite = Date.now();
  let heartbeat = null;
  try {
    res.writeHead(200, sseHeaders);
    res.flushHeaders();
    heartbeat = setInterval(() => {
      if (!res.destroyed && !res.writableEnded) res.write(': keepalive\n\n');
    }, 15000);
    if (context) messages.unshift({ role: 'user', content: context });
    const stream = provider.stream({ model, messages, effort }, cancel.signal);
    for await (const event of stream) {
      if (event.usage && typeof event.usage === 'object') {
        answer.usage = event.usage;
      }
      const delta = event.choices?.[0]?.delta;
      if (typeof delta?.content === 'string') answer.content += delta.content;
      if (typeof delta?.reasoning_content === 'string') answer.thinking += delta.reasoning_content;
      if (Date.now() - lastWrite >= 750) {
        history.update(id, seq, answer);
        lastWrite = Date.now();
      }
      send(event);
    }
    if (!answer.content) answer.error = '上游已结束，本次没有返回正文。';
  } catch (err) {
    answer.error = cancel.signal.aborted
      ? '已停止生成。'
      : err.status
        ? err.message
        : '生成中断，已保留收到的文字。';
  } finally {
    if (heartbeat) clearInterval(heartbeat);
    try {
      answer.pending = false;
      history.update(id, seq, answer);
      send(answer.error ? { error: { message: answer.error } } : '[DONE]');
      if (!res.destroyed) res.end();
    } finally {
      running.delete(id);
      cancel.abort();
    }
  }
}

const server = http.createServer(async (req, res) => {
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self'; frame-src 'none'; frame-ancestors 'none'; form-action 'self'; base-uri 'none'",
  );
  try {
    const url = new URL(req.url, 'http://localhost');
    const path = url.pathname;
    const owner = authorized(req);
    if (!secure && req.headers.host !== new URL(local).host) throw fault(403, '请使用启动时显示的地址。');
    if (req.method === 'GET') {
      if (path === '/api/session') return json(res, 200, { authenticated: owner, demo });
      if (media.has(path)) {
        const [name, type] = media.get(path);
        const full = join(root, name);
        const st = await stat(full);
        const etag = `W/"${st.size.toString(16)}-${Math.trunc(st.mtimeMs).toString(16)}"`;
        let entry = globalThis.__tideMediaCache?.get(name);
        if (!entry || entry.etag !== etag) {
          const bytes = await readFile(full);
          entry = { etag, bytes };
          if (!globalThis.__tideMediaCache) globalThis.__tideMediaCache = new Map();
          globalThis.__tideMediaCache.set(name, entry);
        }
        if (req.headers['if-none-match'] === etag) {
          res.writeHead(304, { ETag: etag });
          return res.end();
        }
        res.writeHead(200, { 'Content-Type': type, ETag: etag, 'Content-Length': entry.bytes.length });
        return res.end(entry.bytes);
      }
      if (!owner) throw fault(401, '请先登录潮汐。');
      if (path === '/api/models') return json(res, 200, { models: provider.models, demo: provider.offline });
      if (path === '/api/history' || path === '/api/drafts') {
        if (path === '/api/drafts') return json(res, 200, history.drafts(url.searchParams.get('tab')));
        const tid = url.searchParams.get('id');
        if (tid) return json(res, 200, { thread: history.thread(tid) });
        const since = Number(url.searchParams.get('since') || 0);
        if (!Number.isSafeInteger(since) || since < 0) throw fault(400, '历史游标无效。');
        if (url.searchParams.get('summary') === '1') return json(res, 200, history.summaryList(since));
        return json(res, 200, history.list(since));
      }
      if (path === '/api/library' || path === '/api/workspace')
        return json(res, 200, await library.catalog());
      if (path === '/api/workspace/list')
        return json(
          res,
          200,
          await library.list(url.searchParams.get('path'), Number(url.searchParams.get('offset'))),
        );
      if (path === '/api/workspace/file') {
        const file = await library.read(url.searchParams.get('path'));
        res.writeHead(200, {
          'Content-Type': 'application/octet-stream',
          'Content-Disposition': 'attachment',
        });
        return res.end(file);
      }
    }
    if (req.method === 'POST') {
      if (path === '/api/login') return await login(req, res, await body(req, 4096));
      if (!owner) throw fault(401, '登录已过期，请重新登录。');
      const data = await body(req);
      if (path === '/api/library/notes') return json(res, 200, library.editNote(data));
      if (path === '/api/workspace/search') return json(res, 200, await library.search(data));
      if (path === '/api/workspace/work/save') return json(res, 200, library.save(data));
      if (path === '/api/workspace/work/delete') return json(res, 200, library.remove(data.path));
      if (path === '/api/history/manage') {
        if (running.has(data.id)) throw fault(409, '该对话正在生成，请稍后再操作。');
        return json(res, 200, history.manage(data));
      }
      if (path === '/api/history/truncate') {
        if (running.has(data.id)) throw fault(409, '该对话正在生成，请稍后再操作。');
        return json(res, 200, history.truncate(data.id, data.keepCount));
      }
      if (path === '/api/chat/summarize') {
        if (!validId(data.id)) throw fault(400, '对话编号无效。');
        const t = history.thread(data.id);
        const transcript = t.messages
          .filter((m) => m.content && m.content.trim())
          .map((m) => (m.role === 'user' ? '用户：' : '助手：') + m.content.trim())
          .join('\n\n')
          .slice(-120000);
        if (!transcript) throw fault(400, '当前对话没有可总结的内容。');
        const model = provider.models.find((m) => m.id === t.model)?.id || provider.models[0].id;
        const summary = await provider.summarize(model, transcript);
        return json(res, 200, { summary, title: t.title, model });
      }
      if (path === '/api/drafts') {
        history.setDraft(data);
        return json(res, 200, { ok: true });
      }
      if (path === '/api/chat/stop') {
        if (!validId(data.id) || !validId(data.requestId)) throw fault(400, '无效的请求编号。');
        const job = running.get(data.id);
        if (job?.requestId === data.requestId) job.cancel.abort();
        return json(res, 200, { stopped: job?.requestId === data.requestId });
      }
      if (path === '/api/logout') {
        res.setHeader('Set-Cookie', cookieName + '=' + cookieAttrs + '0');
        return json(res, 200, { ok: true });
      }
      if (path === '/api/chat') return await chat(res, data);
    }
    throw fault(404, '页面不存在。');
  } catch (err) {
    if (res.destroyed || res.writableEnded) return;
    if (res.headersSent) return res.destroy();
    json(res, err.status || 502, { error: err.status ? err.message : '暂时无法连接上游服务。' });
  }
});

server.listen(port, '127.0.0.1', () => {
  console.log('Tide · ' + origin + (demo ? '  (临时演示，数据仅在内存中)' : ''));
});
