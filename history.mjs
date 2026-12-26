import { chmodSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

const invalid = (status, message) => Object.assign(new Error(message), { status });
const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
export function validId(value) {
  return typeof value === 'string' && uuid.test(value);
}
const imageDataUrl = /^data:image\/(?:png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i;
function checkMessage(m) {
  if (
    !m ||
    !['user', 'assistant'].includes(m.role) ||
    typeof m.content !== 'string' ||
    (m.refs !== undefined &&
      (!Array.isArray(m.refs) ||
        m.refs.some(
          (r) => !r || typeof r.path !== 'string' || (r.line != null && !Number.isSafeInteger(r.line)),
        ))) ||
    (m.images !== undefined &&
      (!Array.isArray(m.images) ||
        m.images.length > 6 ||
        m.images.some(
          (img) =>
            !img ||
            typeof img.url !== 'string' ||
            img.url.length > 6 * 1024 * 1024 ||
            !imageDataUrl.test(img.url) ||
            (img.name !== undefined && typeof img.name !== 'string'),
        ))) ||
    ['thinking', 'error', 'label'].some((k) => m[k] !== undefined && typeof m[k] !== 'string')
  )
    throw invalid(400, '消息格式无效。');
}
export function forModel(m) {
  const refs = m.refs?.map((r) => '- ' + r.path + (r.line ? '（第 ' + r.line + ' 行）' : ''));
  const text = m.content + (refs?.length ? '\n\n引用的工作区资料\n' + refs.join('\n') : '');
  if (m.role === 'user' && Array.isArray(m.images) && m.images.length) {
    return {
      role: m.role,
      content: [
        ...(text.trim() ? [{ type: 'text', text }] : [{ type: 'text', text: '请查看附带的图片。' }]),
        ...m.images.map((img) => ({ type: 'image_url', image_url: { url: img.url } })),
      ],
    };
  }
  return { role: m.role, content: text };
}
export class ChatHistory {
  constructor(filename) {
    this.db = new DatabaseSync(filename);
    if (filename !== ':memory:') chmodSync(filename, 0o600);
    this.db.exec(`PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL; PRAGMA foreign_keys=ON;
      CREATE TABLE IF NOT EXISTS threads (
        id TEXT PRIMARY KEY, mode TEXT NOT NULL, title TEXT NOT NULL, updated INTEGER NOT NULL,
        model TEXT NOT NULL, effort TEXT NOT NULL, changed INTEGER NOT NULL,
        pinned INTEGER NOT NULL DEFAULT 0
      );
      CREATE INDEX IF NOT EXISTS threads_changed ON threads(changed);
      CREATE TABLE IF NOT EXISTS messages (
        thread_id TEXT NOT NULL REFERENCES threads(id), seq INTEGER NOT NULL,
        value TEXT NOT NULL, request_id TEXT UNIQUE, PRIMARY KEY(thread_id,seq)
      );
      CREATE TABLE IF NOT EXISTS drafts (tab TEXT NOT NULL, slot TEXT NOT NULL, value TEXT NOT NULL,
        PRIMARY KEY(tab,slot));`);
    this.change = this.db.prepare('SELECT COALESCE(MAX(changed),0) AS n FROM threads').get().n;
    // Only one website process owns this database. Finish partial turns left by a service restart.
    for (const row of this.db
      .prepare("SELECT thread_id,seq,value FROM messages WHERE json_extract(value,'$.pending')=1")
      .all()) {
      this.update(row.thread_id, row.seq, {
        ...JSON.parse(row.value),
        pending: false,
        error: '服务重启，上次回复已中断。',
      });
    }
  }
  transaction(fn) {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const result = fn();
      this.db.exec('COMMIT');
      return result;
    } catch (err) {
      this.db.exec('ROLLBACK');
      throw err;
    }
  }
  messages(id) {
    return this.db
      .prepare('SELECT value FROM messages WHERE thread_id=? ORDER BY seq')
      .all(id)
      .map((r) => JSON.parse(r.value));
  }
  list(since) {
    const rows = this.db
      .prepare(
        'SELECT id,mode,title,updated,model,effort,pinned FROM threads WHERE changed>? ORDER BY pinned DESC, updated DESC',
      )
      .all(since);
    return {
      cursor: this.change,
      threads: rows.map((t) => ({ ...t, pinned: Boolean(t.pinned), messages: this.messages(t.id) })),
    };
  }
  summaryList(since) {
    const rows = this.db
      .prepare(
        `
      SELECT t.id, t.mode, t.title, t.updated, t.model, t.effort, t.pinned,
             COUNT(m.seq) AS messageCount,
             COALESCE(MAX(CASE WHEN json_extract(m.value, '$.pending') = 1 THEN 1 ELSE 0 END), 0) AS pending
      FROM threads t
      LEFT JOIN messages m ON m.thread_id = t.id
      WHERE t.changed > ?
      GROUP BY t.id
      ORDER BY t.pinned DESC, t.updated DESC
    `,
      )
      .all(since);
    return {
      cursor: this.change,
      summary: true,
      threads: rows.map((r) => ({
        id: r.id,
        mode: r.mode,
        title: r.title,
        updated: r.updated,
        model: r.model,
        effort: r.effort,
        pinned: Boolean(r.pinned),
        messageCount: Number(r.messageCount) || 0,
        pending: Boolean(r.pending),
        messages: [],
      })),
    };
  }
  thread(id) {
    if (!validId(id)) throw invalid(400, '对话编号无效。');
    const row = this.db
      .prepare('SELECT id,mode,title,updated,model,effort,pinned FROM threads WHERE id=?')
      .get(id);
    if (!row) throw invalid(404, '未找到该对话。');
    return { ...row, pinned: Boolean(row.pinned), messages: this.messages(id) };
  }
  search({ query, offset = 0 }) {
    if (
      typeof query !== 'string' ||
      !query.trim() ||
      query.length > 300 ||
      !Number.isSafeInteger(offset) ||
      offset < 0
    )
      throw invalid(400, '搜索内容或起始位置无效。');
    const needle = query.trim().toLowerCase();
    const threads = this.db
      .prepare('SELECT id,title,mode,updated FROM threads ORDER BY updated DESC, id')
      .all();
    const messages = this.db.prepare(`
      SELECT seq, json_extract(value, '$.content') AS content, json_extract(value, '$.refs') AS refs
      FROM messages WHERE thread_id=? ORDER BY seq DESC`);
    const hits = [];
    let matched = 0;
    const collect = (thread, text, index) => {
      const at = text.toLowerCase().indexOf(needle);
      if (at < 0) return false;
      if (matched++ >= offset) {
        const snippet = text.slice(Math.max(0, at - 34), at + needle.length + 75);
        hits.push({ ...thread, index, snippet });
      }
      return true;
    };
    // Search only visible text and paths. Image payloads stay in SQLite.
    for (const thread of threads) {
      let found = false;
      for (const row of messages.iterate(thread.id)) {
        const hit =
          collect(thread, row.content || '', row.seq) ||
          (row.refs && JSON.parse(row.refs).some((ref) => collect(thread, ref.path, row.seq)));
        if (hit) found = true;
        if (hits.length > 28) break;
      }
      if (!found) collect(thread, thread.title);
      if (hits.length > 28) break;
    }
    return { hits: hits.slice(0, 28), more: hits.length > 28 };
  }
  manage(input) {
    const { id, action, title, pinned } = input || {};
    if (action === 'search') return this.search(input);
    if (!validId(id)) throw invalid(400, '对话编号无效。');
    const row = this.db.prepare('SELECT id,title,pinned FROM threads WHERE id=?').get(id);
    if (!row) throw invalid(404, '未找到该对话。');
    if (action === 'branch') return this.branch(input);
    if (action === 'rename') {
      const next = typeof title === 'string' ? title.trim().slice(0, 120) : '';
      if (!next) throw invalid(400, '标题不能为空。');
      const changed = ++this.change;
      this.db.prepare('UPDATE threads SET title=?, changed=? WHERE id=?').run(next, changed, id);
      return { ok: true, id, title: next, cursor: changed };
    }
    if (action === 'pin') {
      const val = pinned ? 1 : 0;
      const changed = ++this.change;
      this.db.prepare('UPDATE threads SET pinned=?, changed=? WHERE id=?').run(val, changed, id);
      return { ok: true, id, pinned: Boolean(val), cursor: changed };
    }
    if (action === 'delete') {
      return this.transaction(() => {
        this.db.prepare('DELETE FROM messages WHERE thread_id=?').run(id);
        this.db.prepare('DELETE FROM threads WHERE id=?').run(id);
        this.change++;
        return { ok: true, id, deleted: true, cursor: this.change };
      });
    }
    throw invalid(400, '未知的对话管理操作。');
  }
  branch({ id, branchId, endIndex, messageCount, answerId, updated }) {
    if (
      !validId(branchId) ||
      !Number.isSafeInteger(endIndex) ||
      endIndex < 1 ||
      !Number.isSafeInteger(messageCount) ||
      endIndex >= messageCount
    )
      throw invalid(400, '分支参数无效。');
    return this.transaction(() => {
      const source = this.db
        .prepare(
          `
        SELECT mode,title,updated,model,effort,
          (SELECT COUNT(*) FROM messages WHERE thread_id=threads.id) AS size,
          (SELECT json_extract(value,'$.pending') FROM messages WHERE thread_id=threads.id ORDER BY seq DESC LIMIT 1) AS pending
        FROM threads WHERE id=?`,
        )
        .get(id);
      if (!source || source.pending || source.size !== messageCount)
        throw invalid(409, '对话已更新，请重新打开再创建分支。');
      const selected = this.db
        .prepare('SELECT value FROM messages WHERE thread_id=? AND seq=?')
        .get(id, endIndex);
      const reply = selected && JSON.parse(selected.value);
      if (
        reply?.role !== 'assistant' ||
        !reply.content ||
        reply.pending ||
        (reply.requestId ? reply.requestId !== answerId : source.updated !== updated)
      )
        throw invalid(409, '所选回复已更新或尚未完成，请重新选择。');
      if (this.db.prepare('SELECT 1 FROM threads WHERE id=?').get(branchId))
        throw invalid(409, '分支已创建，请在最近对话中查看。');

      // A new provider thread must start from the selected transcript, never resume its parent.
      this.db
        .prepare('INSERT INTO threads(id,mode,title,updated,model,effort,changed) VALUES(?,?,?,?,?,?,?)')
        .run(
          branchId,
          source.mode,
          ('分支 · ' + source.title).slice(0, 120),
          Date.now(),
          source.model,
          source.effort,
          ++this.change,
        );
      this.db
        .prepare(
          `
        INSERT INTO messages(thread_id,seq,value)
        SELECT ?,seq,json_remove(value,'$.usage','$.requestId')
        FROM messages WHERE thread_id=? AND seq<=? ORDER BY seq`,
        )
        .run(branchId, id, endIndex);
      return { ok: true, id: branchId };
    });
  }
  truncate(id, keepCount) {
    if (!validId(id) || !Number.isSafeInteger(keepCount) || keepCount < 0)
      throw invalid(400, '截断参数无效。');
    return this.transaction(() => {
      const row = this.db
        .prepare('SELECT id,mode,title,updated,model,effort,pinned FROM threads WHERE id=?')
        .get(id);
      if (!row) throw invalid(404, '未找到该对话。');
      this.db.prepare('DELETE FROM messages WHERE thread_id=? AND seq>=?').run(id, keepCount);
      const changed = ++this.change;
      this.db.prepare('UPDATE threads SET changed=?, updated=? WHERE id=?').run(changed, Date.now(), id);
      return {
        ok: true,
        cursor: changed,
        thread: { ...row, pinned: Boolean(row.pinned), messages: this.messages(id) },
      };
    });
  }
  begin(input) {
    const { id, requestId, mode, model, effort = '', label, message, baseCount } = input;
    if (
      !validId(id) ||
      !validId(requestId) ||
      mode !== 'chat' ||
      !Number.isSafeInteger(baseCount) ||
      baseCount < 0 ||
      typeof model !== 'string' ||
      !model ||
      typeof effort !== 'string' ||
      typeof label !== 'string' ||
      label.length > 250
    )
      throw invalid(400, '对话参数无效。');
    checkMessage(message);
    if (message.role !== 'user' || (!message.content.trim() && !message.images?.length))
      throw invalid(400, '请输入消息或附带图片。');
    const user = {
      role: 'user',
      content: message.content,
      ...(message.refs?.length ? { refs: message.refs } : {}),
      ...(message.images?.length ? { images: message.images } : {}),
    };
    return this.transaction(() => {
      const row = this.db.prepare('SELECT mode FROM threads WHERE id=?').get(id);
      const prior = this.messages(id);
      if (
        this.db.prepare('SELECT 1 FROM messages WHERE request_id=?').get(requestId) ||
        (row && row.mode !== mode) ||
        prior.length !== baseCount ||
        prior.at(-1)?.pending
      )
        throw invalid(409, '此对话已更新，请查看最新消息后再发送。');
      const now = Date.now();
      if (row)
        this.db
          .prepare('UPDATE threads SET updated=?,model=?,effort=?,changed=? WHERE id=?')
          .run(now, model, effort, ++this.change, id);
      else
        this.db
          .prepare('INSERT INTO threads(id,mode,title,updated,model,effort,changed) VALUES(?,?,?,?,?,?,?)')
          .run(id, mode, user.content.slice(0, 42), now, model, effort, ++this.change);
      const insert = this.db.prepare('INSERT INTO messages(thread_id,seq,value,request_id) VALUES(?,?,?,?)');
      const answer = { role: 'assistant', content: '', thinking: '', label, pending: true, requestId };
      insert.run(id, baseCount, JSON.stringify(user), requestId);
      insert.run(id, baseCount + 1, JSON.stringify(answer), null);
      return {
        answer,
        seq: baseCount + 1,
        messages: [...prior.filter((m) => m.role === 'user' || m.content), user].map(forModel),
      };
    });
  }
  update(id, seq, message) {
    this.transaction(() => {
      this.db
        .prepare('UPDATE messages SET value=? WHERE thread_id=? AND seq=?')
        .run(JSON.stringify(message), id, seq);
      this.db.prepare('UPDATE threads SET updated=?,changed=? WHERE id=?').run(Date.now(), ++this.change, id);
    });
  }
  drafts(tab) {
    if (!validId(tab)) throw invalid(400, '标签页编号无效。');
    return Object.fromEntries(
      this.db
        .prepare('SELECT slot,value FROM drafts WHERE tab=?')
        .all(tab)
        .map((r) => [r.slot, r.value]),
    );
  }
  setDraft({ tab, slot, value }) {
    if (
      !validId(tab) ||
      typeof slot !== 'string' ||
      !/^draft\.chat\.(?:new|[0-9a-f-]{36})$/i.test(slot) ||
      typeof value !== 'string'
    )
      throw invalid(400, '草稿参数无效。');
    if (value)
      this.db.prepare('INSERT OR REPLACE INTO drafts(tab,slot,value) VALUES(?,?,?)').run(tab, slot, value);
    else this.db.prepare('DELETE FROM drafts WHERE tab=? AND slot=?').run(tab, slot);
  }
}
