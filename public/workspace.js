export function bindWorkspace(api, reference) {
  const $ = (id) => document.getElementById(id);
  const dialog = $('projectDialog'),
    content = $('projectContent'),
    info = $('projectInfo');
  const labels = { source: '参考资料', work: '工作文件' };
  const buttons = [...dialog.querySelectorAll('[data-project-tab]')];
  const term = $('projectTerm');
  let meta,
    serial = 0,
    tab = 'source',
    objectUrl,
    timer,
    controller;
  function node(tag, text, cls) {
    const el = document.createElement(tag);
    if (text !== undefined) el.textContent = text;
    if (cls) el.className = cls;
    return el;
  }
  function button(text, action, cls) {
    const el = node('button', text, cls);
    el.type = 'button';
    el.onclick = action;
    return el;
  }
  function release() {
    if (objectUrl) {
      URL.revokeObjectURL(objectUrl);
      objectUrl = undefined;
    }
  }
  function startView(previewing = false) {
    serial++;
    clearTimeout(timer);
    controller?.abort();
    controller = new AbortController();
    release();
    content.replaceChildren();
    content.scrollTop = 0;
    $('projectSearchWrap').hidden = previewing;
    info.textContent = '正在读取…';
    return serial;
  }
  function failure(e, id) {
    if (id === serial && e.name !== 'AbortError') info.textContent = e.message;
  }
  function fileUrl(path) {
    return 'workspace/file?' + new URLSearchParams({ path });
  }
  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {}
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
    (dialog.open ? dialog : document.body).appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {}
    ta.remove();
    return ok;
  }
  function flash(btn, text, orig) {
    btn.textContent = text;
    setTimeout(() => {
      btn.textContent = orig;
    }, 1600);
  }
  async function copyFilePath(path, btn) {
    const orig = btn.textContent;
    btn.disabled = true;
    btn.textContent = '复制中…';
    try {
      const rsp = await api(fileUrl(path));
      const bytes = await rsp.arrayBuffer();
      let text;
      try {
        text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
      } catch {
        flash(btn, '非文本', orig);
        return;
      }
      const ok = await copyText(text);
      flash(btn, ok ? '已复制' : '失败', orig);
    } catch {
      flash(btn, '失败', orig);
    } finally {
      btn.disabled = false;
    }
  }
  async function sha256Hex(text) {
    const data = new TextEncoder().encode(text);
    const buf = await crypto.subtle.digest('SHA-256', data);
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  function openWorkEditor(initialPath, initialContent, expectedSha256, back, isNew = false) {
    startView(true);
    info.textContent = isNew ? '新建工作文件' : '编辑 · ' + initialPath;
    const actions = node('div', undefined, 'project-actions');
    actions.append(button('‹ 取消', back));
    const saveBtn = button('保存文件', async () => {
      const rawPath = isNew ? pathInput.value.trim() : initialPath;
      if (!rawPath) {
        status.textContent = '请先输入文件名（例如 notes/test.md）。';
        return;
      }
      const fullPath = rawPath.startsWith('work/') ? rawPath : 'work/' + rawPath.replace(/^\/+/, '');
      saveBtn.disabled = true;
      status.textContent = '正在保存…';
      try {
        await api('workspace/work/save', {
          path: fullPath,
          content: area.value,
          ...(expectedSha256 ? { expectedSha256 } : {}),
        });
        preview(fullPath, fullPath.split('/').at(-1), () => directory('work'));
      } catch (e) {
        status.textContent = e.message || '保存失败。';
        saveBtn.disabled = false;
      }
    });
    saveBtn.className = 'ws-save-btn';
    actions.append(saveBtn);
    content.append(actions);

    const wrap = node('div', undefined, 'ws-editor');
    const pathInput = document.createElement('input');
    if (isNew) {
      pathInput.type = 'text';
      pathInput.placeholder = '输入路径，如 notes/周末徒步.md（自动存于 work/ 下）';
      pathInput.value = initialPath ? initialPath.replace(/^work\//, '') : '';
      wrap.append(pathInput);
    }
    const area = document.createElement('textarea');
    area.value = initialContent;
    area.rows = 16;
    area.placeholder = '在这里输入或粘贴文本内容…';
    const status = node('p', '', 'env-status');
    wrap.append(area, status);
    content.append(wrap);
    (isNew ? pathInput : area).focus();
  }
  function attach(ref) {
    if (dialog.matches(':modal')) dialog.close();
    reference(ref);
  }
  function addRow(text, description, action, ref, target = content) {
    const group = node('div', undefined, 'project-entry');
    const row = button('', action, 'project-row');
    const name = node('span', text);
    if (description) name.append(node('small', description));
    row.append(name, node('span', '›', 'project-next'));
    group.append(row);
    if (ref) {
      if (ref.path && (ref.path.startsWith('source/') || ref.path.startsWith('work/'))) {
        const cp = button('复制', () => copyFilePath(ref.path, cp), 'quick-ref');
        cp.setAttribute('aria-label', '复制 ' + ref.path + ' 全文');
        group.append(cp);
      }
      const add = button('引用', () => attach(ref), 'quick-ref');
      add.setAttribute('aria-label', '引用 ' + ref.path + (ref.line ? ' 第 ' + ref.line + ' 行' : ''));
      group.append(add);
    }
    target.append(group);
  }
  async function preview(path, title, back, match) {
    const id = startView(true);
    const selected = { path, line: match?.line };
    const actions = node('div', undefined, 'project-actions');
    actions.append(button('‹ 返回', back));
    const a = node('a', '下载原件');
    a.href = '/api/' + fileUrl(path);
    a.download = path.split('/').at(-1);
    actions.append(a);
    actions.append(button('在对话中引用', () => attach(selected)));
    content.append(actions);
    try {
      const rsp = await api(fileUrl(path), undefined, controller.signal);
      const bytes = await rsp.arrayBuffer();
      if (id !== serial) return;
      info.textContent = title;
      const ext = path.split('.').at(-1).toLowerCase();
      const types = {
        png: 'image/png',
        jpg: 'image/jpeg',
        jpeg: 'image/jpeg',
        webp: 'image/webp',
        mp4: 'video/mp4',
        webm: 'video/webm',
      };
      if (types[ext]) {
        objectUrl = URL.createObjectURL(new Blob([bytes], { type: types[ext] }));
        const media = node(types[ext].startsWith('video') ? 'video' : 'img');
        if (media.tagName === 'VIDEO') media.controls = true;
        else media.alt = title;
        media.src = objectUrl;
        content.append(media);
      } else {
        let text;
        try {
          text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
        } catch {
          content.append(node('p', '此文件可下载后打开。'));
          return;
        }
        const cpFull = button('复制全文', async () => {
          const ok = await copyText(text);
          flash(cpFull, ok ? '已复制' : '复制失败', '复制全文');
        });
        actions.append(cpFull);
        if (path.startsWith('work/')) {
          actions.append(
            button('编辑', async () => {
              const hex = await sha256Hex(text);
              openWorkEditor(path, text, hex, () => preview(path, title, back, match), false);
            }),
          );
          const delBtn = button('删除', async () => {
            if (!confirm('确认删除工作文件 ' + path + ' ？')) return;
            delBtn.disabled = true;
            try {
              await api('workspace/work/delete', { path });
              back();
            } catch (e) {
              info.textContent = e.message || '删除失败。';
              delBtn.disabled = false;
            }
          });
          delBtn.className = 'ws-del-btn';
          actions.append(delBtn);
        }
        const pre = node('pre', undefined, 'project-preview');
        content.append(pre);
        if (match?.query) {
          const needle = match.query.toLowerCase(),
            lower = text.toLowerCase(),
            positions = [];
          for (let at = lower.indexOf(needle); at >= 0; at = lower.indexOf(needle, at + needle.length))
            positions.push(at);
          if (positions.length) {
            const nav = node('div', undefined, 'match-nav');
            const count = node('span');
            count.setAttribute('role', 'status');
            const previous = button('‹', () => locate(current - 1));
            const next = button('›', () => locate(current + 1));
            previous.setAttribute('aria-label', '上一处匹配');
            next.setAttribute('aria-label', '下一处匹配');
            nav.append(previous, count, next);
            if (positions.length > 1) actions.append(nav);
            let current = 0;
            function locate(index) {
              current = index;
              const start = positions[index],
                end = start + needle.length;
              const mark = node('mark', text.slice(start, end));
              const before = text.slice(0, start);
              selected.line = before.split('\n').length;
              pre.replaceChildren(before, mark, text.slice(end));
              count.textContent = index + 1 + ' / ' + positions.length;
              previous.disabled = index === 0;
              next.disabled = index + 1 === positions.length;
              requestAnimationFrame(() => {
                if (id === serial) mark.scrollIntoView({ block: 'center' });
              });
            }
            locate(0);
            return;
          }
        }
        if (match?.line) {
          const lines = text.split('\n');
          const line = lines[match.line - 1];
          if (line !== undefined) {
            const at = match.query ? line.toLowerCase().indexOf(match.query.toLowerCase()) : -1;
            const start = at < 0 ? 0 : at;
            const end = at < 0 ? line.length : at + match.query.length;
            const mark = node('mark', line.slice(start, end) || ' ');
            const before = lines.slice(0, match.line - 1).join('\n');
            pre.append(
              (match.line > 1 ? before + '\n' : '') + line.slice(0, start),
              mark,
              line.slice(end) + (match.line < lines.length ? '\n' : '') + lines.slice(match.line).join('\n'),
            );
            requestAnimationFrame(() => {
              if (id === serial) mark.scrollIntoView({ block: 'center' });
            });
            return;
          }
        }
        pre.textContent = text;
      }
    } catch (e) {
      failure(e, id);
    }
  }
  const expanded = new Map();
  function folderRow(item, target, id) {
    const folder = node('details', undefined, 'project-folder');
    const name = node('summary', item.name);
    const children = node('div', undefined, 'project-children');
    folder.append(name, children);
    target.append(folder);
    folder.ontoggle = () => {
      if (id !== serial) return;
      if (!folder.open) {
        expanded.delete(item.path);
        return;
      }
      const offset = expanded.get(item.path) || 0;
      expanded.set(item.path, offset);
      if (!children.childElementCount) loadDirectory(item.path, offset, children, id);
    };
    folder.open = expanded.has(item.path);
  }
  async function loadDirectory(path, offset, target, id) {
    if (id !== serial) return;
    if (target !== content) expanded.set(path, offset);
    const loading = node('p', '正在读取…', 'project-empty');
    target.replaceChildren(loading);
    try {
      const rsp = await api(
        'workspace/list?' + new URLSearchParams({ path, offset }),
        undefined,
        controller.signal,
      );
      const list = await rsp.json();
      if (id !== serial || !loading.isConnected) return;
      loading.remove();
      if (path === 'work' || path.startsWith('work/')) {
        const prefix = path === 'work' ? '' : path.slice(5) + '/';
        const create = () => openWorkEditor(prefix, '', '', () => directory('work'), true);
        target.append(button('＋ 新建文件', create, 'project-back'));
      }
      for (const item of list.items) {
        if (item.directory) {
          folderRow(item, target, id);
          continue;
        }
        const openFile = () => {
          const scrollTop = content.scrollTop;
          preview(item.path, item.name, () => directory(rootPath, rootOffset, scrollTop));
        };
        addRow(item.name, formatBytes(item.size), openFile, { path: item.path }, target);
      }
      if (!list.items.length) target.append(node('p', '暂无文件', 'project-empty'));
      const page = (next) => {
        if (target === content) directory(path, next);
        else loadDirectory(path, next, target, id);
      };
      if (offset > 0) target.append(button('上一页', () => page(Math.max(0, offset - 100)), 'project-back'));
      if (list.next != null) target.append(button('下一页', () => page(list.next), 'project-back'));
      if (returnPosition) {
        content.scrollTop = returnPosition;
        if (content.scrollTop >= returnPosition) returnPosition = 0;
      }
    } catch (e) {
      if (id !== serial || e.name === 'AbortError') return;
      target.replaceChildren(
        node('p', e.message, 'project-empty'),
        button('重新读取', () => loadDirectory(path, offset, target, id), 'project-back'),
      );
    }
  }
  let rootPath, rootOffset, returnPosition;
  function directory(path, offset = 0, scrollTop = 0) {
    const id = startView();
    rootPath = path;
    rootOffset = offset;
    returnPosition = scrollTop;
    info.textContent =
      path === 'source' ? '参考资料 · ' + meta.sourceFiles + ' 个文件 · 只读' : '工作文件 · 可编辑';
    loadDirectory(path, offset, content, id);
  }
  function formatBytes(n) {
    return n < 1024
      ? n + ' B'
      : n < 1048576
        ? (n / 1024).toFixed(1) + ' KB'
        : (n / 1048576).toFixed(1) + ' MB';
  }
  async function search(query, offset = 0) {
    const id = startView();
    try {
      const rsp = await api('workspace/search', { path: tab, query, offset }, controller.signal);
      const result = await rsp.json();
      if (id !== serial) return;
      info.textContent = result.total
        ? labels[tab] + ' · ' + result.total + ' 个匹配文件'
        : '没有找到匹配文件，可以换个词或切换分类。';
      for (const item of result.items) {
        const label = item.path.split('/').at(-1);
        const where = item.path.split('/').slice(1, -1).join('/');
        const description = [where, item.line ? '第 ' + item.line + ' 行 · ' + item.excerpt.trim() : '']
          .filter(Boolean)
          .join(' / ');
        addRow(
          label,
          description,
          () => preview(item.path, label, () => search(query, offset), { line: item.line, query }),
          { path: item.path, line: item.line },
        );
      }
      if (offset)
        content.append(button('上一页', () => search(query, Math.max(0, offset - 32)), 'project-back'));
      if (result.next !== null)
        content.append(button('下一页', () => search(query, result.next), 'project-back'));
    } catch (e) {
      failure(e, id);
    }
  }
  function show(name) {
    tab = name;
    for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.projectTab === name));
    term.placeholder = '搜索文件名、路径或正文';
    const query = term.value.trim();
    if (query) search(query);
    else directory(name);
  }
  term.oninput = () => {
    if (!meta) return;
    startView();
    if (!term.value.trim()) show(tab);
    else timer = setTimeout(() => show(tab), 220);
  };
  const wide = matchMedia('(min-width: 1100px)');
  const desk = $('desk');
  const layout = $('projectLayout');
  let preferSplit = true;
  function placeWorkspace() {
    const split = wide.matches && preferSplit;
    layout.hidden = !wide.matches;
    layout.textContent = split ? '浮窗' : '分栏';
    if (dialog.open && split === desk.classList.contains('split')) return;
    const scrollTop = content.scrollTop;
    if (dialog.open) dialog.close();
    desk.classList.toggle('split', split);
    if (split) dialog.show();
    else dialog.showModal();
    content.scrollTop = scrollTop;
  }
  layout.onclick = () => {
    preferSplit = !preferSplit;
    placeWorkspace();
  };
  wide.onchange = () => {
    if (dialog.open && !desk.classList.contains('reading')) placeWorkspace();
  };
  dialog.addEventListener('layout', placeWorkspace);
  async function open(section = tab, query = '', file) {
    meta = undefined;
    tab = section;
    term.value = query;
    placeWorkspace();
    const id = startView();
    if (!file && matchMedia('(min-width:761px)').matches) term.focus();
    for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.projectTab === tab));
    try {
      const rsp = await api('workspace', undefined, controller.signal);
      const data = await rsp.json();
      if (id !== serial) return;
      meta = data;
      if (file) {
        preview(file.path, file.path.split('/').at(-1), () => show(tab), file);
      } else {
        show(tab);
      }
    } catch (e) {
      failure(e, id);
    }
  }
  for (const b of buttons)
    b.onclick = () => {
      if (meta) show(b.dataset.projectTab);
    };
  $('projectClose').onclick = () => dialog.close();
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    desk.classList.remove('split');
    expanded.clear();
    term.value = '';
    meta = undefined;
    serial++;
    clearTimeout(timer);
    controller?.abort();
    release();
    content.replaceChildren();
  });
  return open;
}
