import { test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createHash, randomUUID } from 'node:crypto';
import { createServer } from 'node:http';
import { mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { ChatHistory } from '../history.mjs';
import { createLibrary } from '../library.mjs';
import { createProvider } from '../provider.mjs';

function turn(id = randomUUID(), baseCount = 0) {
  return {
    id,
    baseCount,
    requestId: randomUUID(),
    model: 'test',
    mode: 'chat',
    label: 'test',
    message: { role: 'user', content: '今天走哪条山路？' },
  };
}

test('history keeps branches separate, finds full text and rejects stale turns', () => {
  const db = new ChatHistory(':memory:');
  const a = turn();
  const { answer, seq } = db.begin(a);
  db.update(a.id, seq, { ...answer, content: '沿山脊往北。', pending: false });
  assert.throws(() => db.begin(turn(a.id)), { status: 409 });
  const branchId = randomUUID();
  db.manage({ action: 'branch', id: a.id, branchId, endIndex: 1, answerId: a.requestId, messageCount: 2 });
  assert.equal(db.thread(branchId).messages.length, 2);
  assert.equal(db.search({ query: '山脊' }).hits.length, 2);
  db.truncate(branchId, 0);
  assert.equal(db.thread(a.id).messages.length, 2);
  db.db.close();
});

test('restart retains drafts and marks partial turns as interrupted', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'tide-test-'));
  const file = join(dir, 'history.sqlite3');
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const a = turn(),
    tab = randomUUID(),
    slot = 'draft.chat.new';
  const first = new ChatHistory(file);
  first.begin(a);
  first.setDraft({ tab, slot, value: '明天再写' });
  first.db.close();
  const second = new ChatHistory(file);
  assert.equal(second.drafts(tab)[slot], '明天再写');
  assert.equal(second.thread(a.id).messages[1].pending, false);
  second.db.close();
});

test('only selected notes and documents reach the prompt; stale file saves fail', async () => {
  const history = new ChatHistory(':memory:');
  const library = createLibrary(history.db, null);
  const { note } = library.editNote({ note: { title: '清单', content: '带上头灯' } });
  library.editNote({ note: { title: '未选中', content: '无关内容' } });
  const path = 'work/weekend/list.md';
  library.save({ path, content: '水' });
  assert.throws(() => library.save({ path, content: '覆盖' }), { status: 409 });
  library.save({ path, content: '雨衣', expectedSha256: createHash('sha256').update('水').digest('hex') });
  const text = await library.context([{ type: 'note', id: note.id }], [{ path }]);
  assert.match(text, /带上头灯/);
  assert.match(text, /雨衣/);
  assert.doesNotMatch(text, /无关内容/);
  assert.equal((await library.search({ path: 'work', query: '雨衣' })).total, 1);
  library.remove(path);
  assert.equal((await library.list('work')).items.length, 0);
  history.db.close();
});

test('a loopback provider streams text, usage and completion without external access', async (t) => {
  const upstream = createServer(async (req, res) => {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const body = JSON.parse(Buffer.concat(chunks));
    assert.equal(req.url, '/v1/chat/completions');
    assert.equal(body.model, 'test');
    assert.equal(body.stream, true);
    res.writeHead(200, { 'Content-Type': 'text/event-stream' });
    const data = Buffer.from('data: {"choices":[{"delta":{"content":"山路"}}]}\r\n\r\n');
    res.write(data.subarray(0, data.indexOf('山') + 1));
    res.write(data.subarray(data.indexOf('山') + 1));
    res.end('data: {"usage":{"total_tokens":23}}\n\ndata: [DONE]\n\n');
  });
  upstream.listen(0, '127.0.0.1');
  await once(upstream, 'listening');
  t.after(() => upstream.close());
  const provider = createProvider({
    TIDE_MODELS: 'test',
    TIDE_BASE_URL: 'http://127.0.0.1:' + upstream.address().port + '/v1',
  });
  const parts = [];
  for await (const event of provider.stream(
    { model: 'test', messages: [turn().message] },
    AbortSignal.timeout(3000),
  ))
    parts.push(event);
  assert.equal(parts[0].choices[0].delta.content, '山路');
  assert.equal(parts[1].usage.total, 23);
});
