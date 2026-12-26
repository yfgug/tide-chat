export function bindChatSearch(records, modeNames, visit, findArchive, api) {
  const $ = (id) => document.getElementById(id);
  const dialog = $('threadDialog');
  const input = $('threadTerm');
  const list = $('threadHits');
  const info = $('threadInfo');
  function text(tag, value, className) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    el.textContent = value;
    return el;
  }
  function excerpt(value, query) {
    const result = document.createElement('span');
    result.className = 'hit-excerpt';
    const at = query ? value.toLowerCase().indexOf(query) : -1;
    if (at < 0) {
      result.textContent = value.slice(0, 110);
      return result;
    }
    const start = Math.max(0, at - 34);
    result.append(
      (start ? '…' : '') + value.slice(start, at),
      text('mark', value.slice(at, at + query.length)),
      value.slice(at + query.length, at + query.length + 75),
    );
    return result;
  }
  let timer,
    controller,
    selectFirst = false,
    composing = false;
  function cancel() {
    clearTimeout(timer);
    controller?.abort();
    controller = null;
    selectFirst = false;
  }
  function addResult(thread, snippet, query, index) {
    const row = text('button', '', 'thread-hit');
    const header = text('span', '', 'hit-title');
    header.append(text('strong', thread.title), text('small', modeNames[thread.mode || 'chat']));
    row.append(header, excerpt(snippet, query));
    row.onclick = () => {
      dialog.close();
      const current = records.get(thread.id);
      const useCurrent = current && (current.updated === thread.updated || current.messages?.at(-1)?.pending);
      visit(useCurrent ? current : { id: thread.id, _summary: true }, index);
    };
    list.append(row);
  }
  function nextPage(load) {
    const more = text('button', '显示更多', 'project-back');
    more.onclick = async () => {
      const seen = list.childElementCount - 1;
      more.remove();
      await load(seen);
      list.children[seen]?.focus();
    };
    list.append(more);
  }
  function recent() {
    const threads = [...records.values()]
      .filter((t) => t.messages?.length || t.messageCount > 0)
      .sort((a, b) => b.updated - a.updated);
    info.textContent = threads.length ? '最近对话' : '还没有保存的对话。';
    function page(offset) {
      for (const thread of threads.slice(offset, offset + 28)) {
        const count = thread.messages?.length || thread.messageCount;
        addResult(thread, thread.messages?.at(-1)?.content || count + ' 条消息', '');
      }
      if (threads.length > offset + 28) nextPage(page);
    }
    page(0);
  }
  async function search(query, offset = 0) {
    const request = new AbortController();
    controller = request;
    try {
      const rsp = await api('history/manage', { action: 'search', query, offset }, request.signal);
      const { hits, more } = await rsp.json();
      if (request.signal.aborted || !dialog.open) return;
      for (const hit of hits) addResult(hit, hit.snippet, query, hit.index);
      const count = list.childElementCount;
      info.textContent = count
        ? '已保存的对话 · ' + count + (more ? '+' : '') + ' 条匹配'
        : '没有找到匹配的对话。';
      if (more) nextPage((seen) => search(query, seen));
      if (selectFirst && count) list.firstElementChild.click();
    } catch (err) {
      if (request.signal.aborted || !dialog.open) return;
      info.textContent = err.message;
      nextPage((seen) => search(query, seen));
      list.lastElementChild.textContent = '重新搜索';
    } finally {
      if (controller === request) {
        controller = null;
        selectFirst = false;
      }
    }
  }
  function show() {
    cancel();
    list.replaceChildren();
    list.scrollTop = 0;
    const query = input.value.trim().toLowerCase();
    if (!query) return recent();
    info.textContent = '正在搜索…';
    timer = setTimeout(() => search(query), 220);
  }
  input.oninput = () => {
    if (!composing) show();
  };
  input.oncompositionstart = () => {
    composing = true;
    cancel();
  };
  input.oncompositionend = () => {
    composing = false;
    show();
  };
  dialog.onclose = () => {
    if (dialog.open) return;
    cancel();
    composing = false;
    input.value = '';
    list.replaceChildren();
  };
  dialog.onkeydown = (e) => {
    if (e.isComposing || e.keyCode === 229) return;
    const options = [input, ...list.querySelectorAll('button'), $('searchArchive')];
    const index = options.indexOf(document.activeElement);
    if (e.key === 'Enter' && index === 0) {
      e.preventDefault();
      if (list.firstElementChild) list.firstElementChild.click();
      else selectFirst = true;
    } else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && index >= 0) {
      e.preventDefault();
      options[Math.max(0, Math.min(options.length - 1, index + (e.key === 'ArrowDown' ? 1 : -1)))].focus();
    }
  };
  function open() {
    input.value = '';
    if (!dialog.open) dialog.showModal();
    show();
    list.scrollTop = 0;
    input.focus();
  }
  $('threadClose').onclick = () => dialog.close();
  $('searchArchive').onclick = () => {
    dialog.close();
    findArchive(input.value.trim());
  };
  $('findThread').onclick = open;
  $('startSearch').onclick = open;
  if (/mac/i.test(navigator.platform)) $('findThread').querySelector('kbd').textContent = '⌘ K';
  return open;
}
