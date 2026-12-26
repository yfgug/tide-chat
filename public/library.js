// Tide Knowledge Library — unified full-pane reader, CRUD manager & mount selector

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = String(text);
  return node;
}

const renderer = window.markdownit({ html: false, linkify: false, breaks: true }).disable('image');
const renderMdSimple = (text) => renderer.render(String(text || ''));

function fmtTime(ts) {
  if (!ts) return '';
  const d = new Date(Number(ts));
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function bindLibrary({
  container,
  api,
  isMounted,
  onToggleMount,
  onClose,
  onOpenWorkspace,
  onDataChanged,
}) {
  let data = { notes: [] };
  let loaded = false;
  let shelf = 'all';
  let query = '';
  let selected = null; // { type, id }
  let editing = null; // null | { mode: 'create'|'edit', type, draft }
  let statusMsg = '';
  let statusErr = false;

  function setStatus(msg, isErr = false) {
    statusMsg = msg || '';
    statusErr = isErr;
    const bar = container.querySelector('.lib-toast');
    if (bar) {
      bar.textContent = statusMsg;
      bar.classList.toggle('err', statusErr);
      bar.hidden = !statusMsg;
    }
    if (msg && !isErr) {
      setTimeout(() => {
        if (statusMsg === msg) {
          statusMsg = '';
          const b = container.querySelector('.lib-toast');
          if (b) b.hidden = true;
        }
      }, 2600);
    }
  }

  async function refresh() {
    const res = await api('library');
    data = await res.json();
    loaded = true;
    if (onDataChanged) onDataChanged(data);
    render();
    return data;
  }

  function getCatalogItems() {
    const items = [];
    for (const n of data.notes || []) {
      items.push({
        type: 'note',
        id: n.id,
        shelf: 'all',
        icon: '📝',
        title: n.title,
        subtitle: n.summary || n.category || '知识笔记',
        badge: n.category || '笔记',
        tags: n.tags || [],
        search: `${n.title} ${n.category || ''} ${(n.tags || []).join(' ')} ${n.content || ''}`.toLowerCase(),
        raw: n,
      });
    }
    return items;
  }

  function filteredItems() {
    const q = query.trim().toLowerCase();
    return getCatalogItems().filter((it) => {
      if (shelf !== 'all' && it.shelf !== shelf) return false;
      if (q && !it.search.includes(q)) return false;
      return true;
    });
  }

  function findItem(sel) {
    if (!sel) return null;
    return getCatalogItems().find((it) => it.type === sel.type && it.id === sel.id) || null;
  }

  function buildScaffold() {
    if (container.dataset.libBuilt === '1') return;
    container.dataset.libBuilt = '1';
    container.replaceChildren();

    const header = el('div', 'lib-head');
    const titleWrap = el('div', 'lib-title-wrap');
    titleWrap.append(el('span', 'lib-icon', '📚'), el('strong', '', '知识图书馆'));

    const searchWrap = el('div', 'lib-search-wrap');
    const searchInput = el('input', 'lib-search');
    searchInput.type = 'search';
    searchInput.placeholder = '搜索标题、分类、标签与笔记正文';
    searchInput.oninput = () => {
      query = searchInput.value;
      renderList();
    };
    searchWrap.append(searchInput);

    const actions = el('div', 'lib-head-actions');
    const btnNewNote = el('button', 'lib-btn primary', '+ 新建笔记');
    btnNewNote.type = 'button';
    btnNewNote.onclick = () => startCreate('note');

    const btnBack = el('button', 'lib-btn subtle', '返回对话');
    btnBack.type = 'button';
    btnBack.onclick = () => onClose?.();

    actions.append(btnNewNote, btnBack);
    header.append(titleWrap, searchWrap, actions);

    const toast = el('div', 'lib-toast');
    toast.hidden = true;

    const body = el('div', 'lib-body');
    const rail = el('nav', 'lib-rail');
    rail.setAttribute('aria-label', '知识书架');

    const listCol = el('div', 'lib-list-col');
    const listTools = el('div', 'lib-list-tools');
    const listWrap = el('div', 'lib-list');
    listCol.append(listTools, listWrap);

    const detailCol = el('div', 'lib-detail-col');
    body.append(rail, listCol, detailCol);

    container.append(header, toast, body);
  }

  function renderRail() {
    const rail = container.querySelector('.lib-rail');
    if (!rail) return;
    const defs = [
      { id: 'all', icon: '📝', label: '知识笔记', count: data.notes?.length || 0 },
      { id: 'workspace', icon: '📁', label: '文件工作区', count: data.sourceFiles || 0 },
    ];
    rail.replaceChildren(
      ...defs.map((d) => {
        const b = el('button', 'lib-shelf' + (shelf === d.id ? ' active' : ''));
        b.type = 'button';
        b.append(
          el('span', 'lib-shelf-ic', d.icon),
          el('span', 'lib-shelf-name', d.label),
          el('span', 'lib-shelf-cnt', String(d.count)),
        );
        b.onclick = () => {
          shelf = d.id;
          editing = null;
          container.classList.remove('lib-mobile-detail');
          render();
        };
        return b;
      }),
    );
  }

  function renderList() {
    const tools = container.querySelector('.lib-list-tools');
    const listWrap = container.querySelector('.lib-list');
    if (!tools || !listWrap) return;
    tools.replaceChildren();

    if (shelf === 'workspace') {
      tools.hidden = true;
      listWrap.replaceChildren();
      const card = el('div', 'lib-ws-card');
      card.append(
        el('h3', '', '文件工作区'),
        el('p', '', '引用文件时，当前版本的全文会随本轮提问发送。也可以在这里新建或编辑工作文件。'),
      );
      const openBtn = el('button', 'lib-btn primary', '打开文件工作区');
      openBtn.type = 'button';
      openBtn.onclick = () => onOpenWorkspace?.();
      card.append(openBtn);
      listWrap.append(card);

      return;
    }

    tools.hidden = true;

    const items = filteredItems();
    if (!items.length) {
      const empty = el(
        'div',
        'lib-empty',
        query ? '没有匹配的资料。' : '当前书架还没有内容，点击上方按钮新建。',
      );
      listWrap.replaceChildren(empty);
      return;
    }

    const nodes = items.map((it) => {
      const activeCard = selected && selected.type === it.type && selected.id === it.id && !editing;
      const mounted = isMounted?.(it.type, it.id);
      const card = el('div', 'lib-card' + (activeCard ? ' active' : ''));
      card.tabIndex = 0;
      card.onclick = () => {
        editing = null;
        selected = { type: it.type, id: it.id };
        container.classList.add('lib-mobile-detail');
        renderList();
        renderDetail();
      };

      const top = el('div', 'lib-card-top');
      const nameSpan = el('span', 'lib-card-title', `${it.icon} ${it.title}`);
      const badge = el('span', 'lib-badge' + (it.phase ? ' phase-' + it.phase : ''), it.badge);
      top.append(nameSpan, badge);

      const sub = el('div', 'lib-card-sub', it.subtitle);

      const foot = el('div', 'lib-card-foot');
      const mBtn = el(
        'button',
        'lib-mount-btn' + (mounted ? ' mounted' : ''),
        mounted ? '✓ 已挂载' : '+ 挂载',
      );
      mBtn.type = 'button';
      mBtn.onclick = (e) => {
        e.stopPropagation();
        onToggleMount?.({ type: it.type, id: it.id, label: it.title, icon: it.icon });
        renderList();
        renderDetail();
      };
      foot.append(mBtn);
      card.append(top, sub, foot);
      return card;
    });
    listWrap.replaceChildren(...nodes);
  }

  function startCreate(type) {
    container.classList.add('lib-mobile-detail');
    if (type === 'note') {
      editing = {
        mode: 'create',
        type: 'note',
        draft: { title: '', category: '通用笔记', tags: '', content: '' },
      };
    }
    renderDetail();
  }

  function startEdit(item) {
    container.classList.add('lib-mobile-detail');
    if (item.type === 'note') {
      editing = {
        mode: 'edit',
        type: 'note',
        draft: {
          id: item.raw.id,
          title: item.raw.title || '',
          category: item.raw.category || '通用笔记',
          tags: (item.raw.tags || []).join(', '),
          content: item.raw.content || '',
        },
      };
    }
    renderDetail();
  }

  function renderEditor(detailCol) {
    const { mode, type, draft } = editing;
    const wrap = el('form', 'lib-editor');
    const titleText = mode === 'create' ? '新建知识笔记' : '编辑知识笔记';

    const head = el('div', 'lib-detail-head');
    const backMobile = el('button', 'lib-btn subtle lib-mobile-back', '← 列表');
    backMobile.type = 'button';
    backMobile.onclick = () => {
      editing = null;
      container.classList.remove('lib-mobile-detail');
      renderDetail();
    };
    head.append(backMobile, el('h2', '', titleText));
    wrap.append(head);

    if (type === 'note') {
      const fTitle = el('input', 'lib-input');
      fTitle.placeholder = '标题（例如：EV-Box 常用排查命令）';
      fTitle.value = draft.title;
      fTitle.required = true;

      const row = el('div', 'lib-form-row');
      const fCat = el('input', 'lib-input');
      fCat.placeholder = '分类（如：运维命令 / 算法笔记）';
      fCat.value = draft.category;
      const fTags = el('input', 'lib-input');
      fTags.placeholder = '标签（逗号分隔）';
      fTags.value = draft.tags;
      row.append(fCat, fTags);

      const fBody = el('textarea', 'lib-textarea');
      fBody.rows = 14;
      fBody.placeholder = '支持 Markdown 格式…';
      fBody.value = draft.content;
      fBody.required = true;

      wrap.append(
        el('label', 'lib-label', '标题'),
        fTitle,
        el('label', 'lib-label', '分类与标签'),
        row,
        el('label', 'lib-label', '正文内容（Markdown）'),
        fBody,
      );

      wrap.onsubmit = async (e) => {
        e.preventDefault();
        try {
          const rsp = await api('library/notes', {
            action: 'save',
            note: {
              ...(draft.id ? { id: draft.id } : {}),
              title: fTitle.value.trim(),
              category: fCat.value.trim() || '通用笔记',
              tags: fTags.value.trim(),
              content: fBody.value,
            },
          });
          const res = await rsp.json();
          editing = null;
          selected = { type: 'note', id: res.note.id };
          if (shelf !== 'all' && shelf !== 'notes') shelf = 'all';
          await refresh();
          setStatus('知识笔记已保存');
        } catch (err) {
          setStatus(err.message || '保存失败', true);
        }
      };
    }

    const foot = el('div', 'lib-editor-foot');
    const saveBtn = el('button', 'lib-btn primary', '保存');
    saveBtn.type = 'submit';
    const cancelBtn = el('button', 'lib-btn', '取消');
    cancelBtn.type = 'button';
    cancelBtn.onclick = () => {
      editing = null;
      renderDetail();
    };
    foot.append(saveBtn, cancelBtn);
    wrap.append(foot);
    detailCol.replaceChildren(wrap);
  }

  async function renderDetail() {
    const detailCol = container.querySelector('.lib-detail-col');
    if (!detailCol) return;
    if (editing) return renderEditor(detailCol);

    const item = findItem(selected);
    if (!item) {
      const placeholder = el('div', 'lib-detail-empty');
      placeholder.append(
        el('div', 'lib-detail-empty-ic', '📚'),
        el('h3', '', '潮汐知识图书馆'),
        el('p', '', '选择一篇笔记来阅读或编辑。点击挂载，可以把它作为当前对话的参考资料。'),
      );
      detailCol.replaceChildren(placeholder);
      return;
    }

    const mounted = isMounted?.(item.type, item.id);
    const wrap = el('article', 'lib-detail');

    const head = el('div', 'lib-detail-head');
    const backMobile = el('button', 'lib-btn subtle lib-mobile-back', '← 列表');
    backMobile.type = 'button';
    backMobile.onclick = () => container.classList.remove('lib-mobile-detail');

    const hTitle = el('h2', '', `${item.icon} ${item.title}`);
    const acts = el('div', 'lib-detail-actions');

    const mountBtn = el(
      'button',
      'lib-btn ' + (mounted ? 'mounted' : 'primary'),
      mounted ? '✓ 已挂载到当前对话' : '📌 挂载到当前对话',
    );
    mountBtn.type = 'button';
    mountBtn.onclick = () => {
      onToggleMount?.({ type: item.type, id: item.id, label: item.title, icon: item.icon });
      renderList();
      renderDetail();
    };
    acts.append(mountBtn);

    if (item.type === 'note') {
      const copyBtn = el('button', 'lib-btn', '复制正文');
      copyBtn.type = 'button';
      copyBtn.onclick = async () => {
        try {
          await navigator.clipboard.writeText(item.raw.content || '');
          setStatus('已复制笔记正文');
        } catch {
          setStatus('复制失败', true);
        }
      };
      const editBtn = el('button', 'lib-btn', '编辑');
      editBtn.type = 'button';
      editBtn.onclick = () => startEdit(item);
      const delBtn = el('button', 'lib-btn danger', '删除');
      delBtn.type = 'button';
      delBtn.onclick = async () => {
        if (!window.confirm(`确定删除知识笔记「${item.raw.title}」？`)) return;
        await api('library/notes', { action: 'delete', id: item.id });
        selected = null;
        await refresh();
        setStatus('已删除知识笔记');
      };
      acts.append(copyBtn, editBtn, delBtn);
    }

    head.append(backMobile, hTitle, acts);

    const meta = el('div', 'lib-detail-meta');
    meta.append(el('span', 'lib-badge' + (item.phase ? ' phase-' + item.phase : ''), item.badge));
    if (item.subtitle) meta.append(el('span', '', item.subtitle));
    if (item.raw?.updatedAt) meta.append(el('span', '', '更新于 ' + fmtTime(item.raw.updatedAt)));
    for (const tg of item.tags || []) meta.append(el('span', 'lib-tag', '#' + tg));

    const content = el('div', 'lib-detail-content reply');
    content.innerHTML = renderMdSimple(item.raw.content);

    wrap.append(head, meta, content);
    detailCol.replaceChildren(wrap);
  }

  function render() {
    buildScaffold();
    renderRail();
    renderList();
    renderDetail();
  }

  return {
    async open(opts = {}) {
      if (opts.shelf) shelf = opts.shelf;
      if (opts.select) {
        selected = opts.select;
        container.classList.add('lib-mobile-detail');
      } else {
        container.classList.remove('lib-mobile-detail');
      }
      editing = null;
      if (!loaded || opts.force) await refresh();
      else render();
    },
    refresh,
    reset() {
      data = { notes: [] };
      loaded = false;
      query = '';
      selected = editing = null;
      container.replaceChildren();
      delete container.dataset.libBuilt;
    },
    getData: () => data,
    getCatalogItems,
    renderMountsChanged() {
      if (loaded) {
        renderList();
        renderDetail();
      }
    },
  };
}
