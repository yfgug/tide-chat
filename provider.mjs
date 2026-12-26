import { setTimeout as delay } from 'node:timers/promises';

export const sseHeaders = {
  'Content-Type': 'text/event-stream; charset=utf-8',
  'Cache-Control': 'private, no-store, no-transform',
  'X-Accel-Buffering': 'no',
};
export async function* events(body) {
  const decoder = new TextDecoder();
  let text = '',
    data = [];
  for await (const bytes of body) {
    text += decoder.decode(bytes, { stream: true });
    let end;
    while ((end = text.indexOf('\n')) !== -1) {
      const line = text.slice(0, end).replace(/\r$/, '');
      text = text.slice(end + 1);
      if (line.startsWith('data:')) data.push(line.slice(5).trimStart());
      if (!line && data.length) {
        yield data.join('\n');
        data = [];
      }
    }
  }
  text += decoder.decode();
  if (text.startsWith('data:')) data.push(text.slice(5).trimStart());
  if (data.length) yield data.join('\n');
}

const fail = (message) => Object.assign(new Error(message), { status: 502 });
const split = (value) => [
  ...new Set(
    (value || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  ),
];

export function createProvider(env) {
  const offline = !env.TIDE_BASE_URL;
  const ids = offline ? ['offline'] : split(env.TIDE_MODELS);
  if (!ids.length) throw new Error('请填写 TIDE_MODELS，可用逗号分隔多个模型 ID。');
  const models = ids.map((id) => ({
    id,
    name: offline ? '本地示例' : id,
    efforts: offline ? [] : split(env.TIDE_EFFORTS),
    contextLength: offline ? null : Number(env.TIDE_CONTEXT_LENGTH) || null,
  }));
  let endpoint;
  if (!offline) {
    endpoint = new URL(env.TIDE_BASE_URL);
    const local = ['localhost', '127.0.0.1', '[::1]'].includes(endpoint.hostname);
    if (
      endpoint.username ||
      endpoint.password ||
      endpoint.search ||
      endpoint.hash ||
      !(endpoint.protocol === 'https:' || (local && endpoint.protocol === 'http:'))
    )
      throw new Error('使用 HTTPS 接口或本机 HTTP 接口，密钥请单独配置。');
    endpoint.pathname = endpoint.pathname.replace(/\/+$/, '') + '/chat/completions';
  }

  async function* stream({ model, messages, effort }, signal) {
    if (offline) {
      const turns = messages.filter((m) => m.role === 'assistant').length + 1;
      const sample = [
        '**离线演示 · 第 ' + turns + ' 轮**\n\n',
        '这条示例由潮汐在本机生成，没有向外发送消息。\n\n',
        '你可以试试这些操作。\n\n',
        '1. 在这条回复下方创建一条对话分支。\n',
        '2. 按 **Ctrl + K**，搜索刚才的问题。\n',
        '3. 在知识图书馆写一篇笔记，回到输入框键入 `@` 引用它。',
      ];
      for (const content of sample) {
        await delay(125, undefined, { signal });
        yield { choices: [{ delta: { content } }] };
      }
      return;
    }
    const rsp = await fetch(endpoint, {
      method: 'POST',
      redirect: 'error',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'text/event-stream',
        ...(env.TIDE_API_KEY ? { Authorization: 'Bearer ' + env.TIDE_API_KEY } : {}),
      },
      body: JSON.stringify({
        model,
        messages,
        stream: true,
        ...(effort ? { reasoning_effort: effort } : {}),
      }),
      signal: AbortSignal.any([signal, AbortSignal.timeout(600000)]),
    });
    if (!rsp.ok || !rsp.headers.get('content-type')?.includes('text/event-stream')) {
      await rsp.body?.cancel();
      throw fail('未收到流式回复，请检查接口地址、模型和权限（HTTP ' + rsp.status + '）。');
    }
    let complete = false;
    for await (const line of events(rsp.body)) {
      if (line === '[DONE]') return;
      const part = JSON.parse(line);
      if (part.error) throw fail('模型服务返回了错误。');
      const choice = part.choices?.[0],
        delta = choice?.delta;
      if (choice?.finish_reason) complete = true;
      if (delta?.content || delta?.reasoning_content)
        yield {
          choices: [{ delta: { content: delta.content, reasoning_content: delta.reasoning_content } }],
        };
      const u = part.usage;
      if (u)
        yield { usage: { prompt: u.prompt_tokens, completion: u.completion_tokens, total: u.total_tokens } };
    }
    if (!complete) throw fail('回复流提前结束。');
  }

  async function summarize(model, transcript) {
    if (offline) return '离线演示 · 以下为最近的原文片段\n' + transcript.slice(-600);
    const messages = [
      {
        role: 'system',
        content: '为下一段对话总结当前目标、已确认结论、完成的工作和待办，保留关键数据，控制在 600 字以内。',
      },
      { role: 'user', content: transcript },
    ];
    let text = '';
    for await (const part of stream({ model, messages }, AbortSignal.timeout(60000)))
      text += part.choices?.[0]?.delta?.content || '';
    if (!text.trim()) throw fail('模型未返回摘要。');
    return text;
  }
  return { offline, models, stream, summarize };
}
