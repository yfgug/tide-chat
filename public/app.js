import { bindWorkspace } from './workspace.js';
import { bindChatSearch } from './chat-search.js';
import { bindLibrary } from './library.js';
const $ = (id) => document.getElementById(id);
const icons = {
  plus: '<path d="M12 5v14M5 12h14"/>',
  tools: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 10h18M12 10v10"/>',
  more: '<g stroke="none" fill="currentColor"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></g>',
  list: '<path d="M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1"/>',
  history: '<path d="M3 4v6h6M3 10a9 9 0 1 1 1 7M12 7v5l3 2"/>',
  collapse: '<path d="M3 9h6V3m6 0v6h6M3 15h6v6m6 0v-6h6"/>',
  meter: '<path d="M3 18a10 10 0 1 1 18 0H3zm9-5 5-5"/><circle cx="12" cy="13" r="1"/>',
  clip: '<path d="m8 13 7-7a3 3 0 0 1 4 4l-9 9a5 5 0 0 1-7-7l10-10m-8 12 9-9"/>',
  book: '<path d="M3 4h6a4 4 0 0 1 3 2 4 4 0 0 1 3-2h6v14h-6a4 4 0 0 0-3 2 4 4 0 0 0-3-2H3zM12 6v14"/>',
  downArrow: '<path d="M12 4v15m-6-6 6 6 6-6"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
  panel: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  compose: '<path d="M12 5H6a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-6M13 14l-4 1 1-4 8-8 3 3z"/>',
  bubble: '<path d="M21 11a8 8 0 0 1-8 8H9l-5 3v-5a8 8 0 1 1 17-6z"/>',
  code: '<path d="m7 7-5 5 5 5m10-10 5 5-5 5m-4-14-3 18"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19"/>',
  moon: '<path d="M20 15a9 9 0 0 1-11-11 9 9 0 1 0 11 11z"/>',
  logout: '<path d="M10 4H5v16h5m4-13 5 5-5 5M8 12h11"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5zM3 12l9 5 9-5m-18 4 9 5 9-5"/>',
  think:
    '<path d="M12 5a3 3 0 0 0-5-2 4 4 0 0 0-3 6 4 4 0 0 0 0 7 4 4 0 0 0 8 2V5zm0 0a3 3 0 0 1 5-2 4 4 0 0 1 3 6 4 4 0 0 1 0 7 4 4 0 0 1-8 2M7 8l2 2m6 5 2-2"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  send: '<path d="M12 20V5m-6 6 6-6 6 6"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" stroke="none"/>',
  pen: '<path d="m5 15 10-10 4 4L9 19l-5 1zM14 6l4 4"/>',
  bulb: '<path d="M8 15a7 7 0 1 1 8 0l-1 3H9zm2 6h4"/>',
  expand: '<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  terminal: '<rect x="2.5" y="4" width="19" height="16" rx="3"/><path d="m6.5 9 3 3-3 3m6 0h4"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  upRight: '<path d="M5 18 18 5M7 5h11v11"/>',
  sliders:
    '<path d="M4 7h7m4 0h5M4 17h2m4 0h10"/><circle cx="13" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
  person: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  image:
    '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.5"/><path d="m21 15-5-5-4 4-2-2-5 5"/>',
  summarize: '<path d="M4 6h16M4 12h10M4 18h7m7-4 2 2 4-4"/>',
  sparkle: '<path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z"/>',
  shield: '<path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6l7-3z"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  refresh: '<path d="M20 11a8 8 0 1 0 2 5.3M20 4v7h-7"/>',
  monitor: '<rect x="2.5" y="4" width="19" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
  danmaku: '<path d="M4 6h10M4 12h16M8 18h12"/><circle cx="18" cy="6" r="2"/>',
  mouse:
    '<circle cx="6.8" cy="7.2" r="3.1"/><circle cx="17.2" cy="7.2" r="3.1"/><path d="M6.3 10.3C5.4 11.8 5 13.6 5 15.4 5 18.7 8.1 21 12 21s7-2.3 7-5.6c0-1.8-.4-3.6-1.3-5.1-1.5-.9-3.5-1.4-5.7-1.4s-4.2.5-5.7 1.4z"/><circle cx="9.7" cy="14.5" r=".9" fill="currentColor" stroke="none"/><circle cx="14.3" cy="14.5" r=".9" fill="currentColor" stroke="none"/><path d="M10.8 17.4q1.2 1 2.4 0"/>',
};
function icon(name) {
  return '<svg aria-hidden="true" viewBox="0 0 24 24" class="icon-svg">' + icons[name] + '</svg>';
}
document.querySelectorAll('[data-icon]').forEach((el) => {
  el.innerHTML = icon(el.dataset.icon);
});
const md = window.markdownit({ html: false, linkify: false, breaks: true }).disable('image');
// Markdown table alignment must use the external stylesheet under the site's CSP.
function tableCell(tokens, index, options, env, renderer) {
  const cell = tokens[index];
  const style = cell.attrIndex('style');
  if (style >= 0) {
    const alignment = /^text-align:(left|center|right)$/.exec(cell.attrGet('style'));
    cell.attrs.splice(style, 1);
    if (alignment) cell.attrSet('data-align', alignment[1]);
  }
  return renderer.renderToken(tokens, index, options);
}
md.renderer.rules.th_open = tableCell;
md.renderer.rules.td_open = tableCell;
const modeNames = { chat: '潮汐' };
const lastAiMode = 'chat';
const levelNames = {
  off: '关闭',
  none: '关闭',
  minimal: '极低',
  fast: '精炼高能',
  low: '低',
  medium: '中',
  high: '高',
  xhigh: '超高',
  max: '最大',
  ultra: '极限',
};
const levelName = (id) => levelNames[id] || id;
const displayModelName = (name) => name;
const modelLabel = (entry) => entry.name;
const elem = (tag, cls, value) => {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (value !== undefined) el.textContent = value;
  return el;
};
const saved = (k) => {
  try {
    return localStorage.getItem('tide.' + k);
  } catch {
    return null;
  }
};
const remember = (k, v) => {
  try {
    localStorage.setItem('tide.' + k, v);
  } catch {}
};
let mode = 'chat',
  models = [],
  model = saved('model') || '',
  effort = saved('effort') || '',
  chooserKind = '';
let active = null,
  history = [],
  modeSeq = 0,
  paint = 0,
  lastPaintAt = 0;
const pageSize = 32;
let firstVisible = 0,
  afterVisible = 0;
const streamingText = new WeakMap();
const autoSizesPrompt = CSS.supports('field-sizing', 'content');
let stick = true,
  owner = false;
const records = new Map();
const streams = new Map();
const views = new Map();
let refs = [];
let draftImages = [];
const imageDrafts = new Map();
let imageSlot = '';
let navigation = 0;
let retryAfterPick = null;
let modelTab = 'all';
let pinnedModels = new Set(
  (() => {
    try {
      return JSON.parse(localStorage.getItem('tide.pinnedModels') || '[]');
    } catch {
      return [];
    }
  })(),
);
const volatileTabValues = new Map();
const draftChanges = new Map();
let draftTimer,
  draftWrites = Promise.resolve();
let historyCursor = 0,
  historyReads = Promise.resolve(),
  loginEpoch = 0;
function tabValue(key) {
  if (volatileTabValues.has(key)) return volatileTabValues.get(key);
  try {
    return sessionStorage.getItem('tide.' + key);
  } catch {
    return null;
  }
}
function tabSave(key, value) {
  if (key.startsWith('draft.')) {
    volatileTabValues.set(key, value);
    draftChanges.set(key, value);
    clearTimeout(draftTimer);
    draftTimer = setTimeout(flushDrafts, 350);
    return;
  }
  try {
    if (value) sessionStorage.setItem('tide.' + key, value);
    else sessionStorage.removeItem('tide.' + key);
    volatileTabValues.delete(key);
  } catch {
    volatileTabValues.set(key, value);
  }
}
const tabId = tabValue('tabId') || crypto.randomUUID();
tabSave('tabId', tabId);
function flushDrafts() {
  if (!owner || !draftChanges.size) return draftWrites;
  const batch = [...draftChanges];
  draftChanges.clear();
  const epoch = loginEpoch;
  draftWrites = draftWrites
    .catch(() => {})
    .then(async () => {
      for (const [slot, value] of batch) {
        if (!owner || loginEpoch !== epoch || volatileTabValues.get(slot) !== value) continue;
        try {
          await api('drafts', { tab: tabId, slot, value });
          try {
            sessionStorage.removeItem('tide.' + slot);
          } catch {}
        } catch (err) {
          if (owner && loginEpoch === epoch && volatileTabValues.get(slot) === value) {
            draftChanges.set(slot, value);
            $('notice').textContent = '草稿暂未同步到服务器。';
          }
        }
      }
    });
  return draftWrites;
}
const draftKey = () => 'draft.' + mode + '.' + (active?.id || 'new');
function storeDraft() {
  const text = $('prompt').value;
  tabSave(draftKey(), text || refs.length ? JSON.stringify({ text, refs }) : '');
}
function sizePrompt() {
  if (!autoSizesPrompt) {
    const ta = $('prompt');
    ta.style.height = 'auto';
    if (ta.value) ta.style.height = Math.min(ta.scrollHeight, innerHeight * 0.27) + 'px';
  }
  refreshSend();
}
function restoreDraft() {
  const next = draftKey();
  if (imageSlot !== next) {
    if (imageSlot && draftImages.length) imageDrafts.set(imageSlot, draftImages);
    draftImages = imageDrafts.get(next) || [];
    imageDrafts.delete(next);
    imageSlot = next;
    renderDraftImages();
  }
  let draft;
  try {
    draft = JSON.parse(tabValue(draftKey()));
  } catch {}
  refs = Array.isArray(draft?.refs) ? draft.refs : [];
  $('prompt').value = typeof draft?.text === 'string' ? draft.text : '';
  renderRefs();
  sizePrompt();
}
function fileCaption(ref) {
  const name = ref.path
    .split('/')
    .at(-1)
    .replace(/-[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}\.md$/i, '');
  return name + (ref.line ? ' · L' + ref.line : '');
}
function refButton(ref, onClick, label) {
  const b = elem('button', 'ref-chip');
  b.type = 'button';
  b.title = label + ' ' + ref.path + (ref.line ? ' 第 ' + ref.line + ' 行' : '');
  b.setAttribute('aria-label', b.title);
  b.append(elem('span', '', fileCaption(ref)));
  if (label === '移除') b.append(elem('span', 'ref-x', '×'));
  b.onclick = onClick;
  return b;
}
function renderRefs() {
  const tray = $('draftRefs');
  tray.hidden = !refs.length;
  tray.replaceChildren(
    ...refs.map((ref, i) =>
      refButton(
        ref,
        () => {
          refs.splice(i, 1);
          renderRefs();
          storeDraft();
          refreshSend();
          $('prompt').focus();
        },
        '移除',
      ),
    ),
  );
}
function messageForModel(m) {
  if (!m.refs?.length) return { role: m.role, content: m.content };
  const paths = m.refs.map((r) => '- ' + r.path + (r.line ? '（第 ' + r.line + ' 行）' : ''));
  return { role: m.role, content: m.content + '\n\n引用的工作区资料\n' + paths.join('\n') };
}
const streamFor = () =>
  streams.get(active?.id) || (active?.messages?.at(-1)?.pending ? active.messages.at(-1) : null);
const pref = (key) => (mode === 'chat' ? key : mode + '.' + key);
const contextLabel = (n) =>
  n ? (n % 10000 === 0 ? n / 10000 + ' 万' : n.toLocaleString('zh-CN')) + ' token' : '';
// Toolbar menus live outside the scrolling chat and the mobile drawer.
let menuTrigger = null;
function closeMenu(restoreFocus = false) {
  if (!menuTrigger) return;
  const trigger = menuTrigger;
  menuTrigger = null;
  $(trigger.getAttribute('aria-controls')).hidden = true;
  trigger.setAttribute('aria-expanded', 'false');
  if (restoreFocus) trigger.focus({ preventScroll: true });
}
function toggleMenu(trigger) {
  const alreadyOpen = menuTrigger === trigger;
  closeMenu();
  if (alreadyOpen) return;
  const menu = $(trigger.getAttribute('aria-controls'));
  menuTrigger = trigger;
  trigger.setAttribute('aria-expanded', 'true');
  menu.hidden = false;
  const rect = trigger.getBoundingClientRect();
  const gap = 8;
  const left = trigger.closest('.thread-tools') ? rect.right - menu.offsetWidth : rect.left;
  const below = rect.bottom + gap;
  const top = below + menu.offsetHeight <= innerHeight - gap ? below : rect.top - menu.offsetHeight - gap;
  menu.style.left = Math.max(gap, Math.min(left, innerWidth - menu.offsetWidth - gap)) + 'px';
  menu.style.top = Math.max(gap, Math.min(top, innerHeight - menu.offsetHeight - gap)) + 'px';
  [...menu.querySelectorAll('button:enabled,a')]
    .find((item) => item.getClientRects().length)
    ?.focus({ preventScroll: true });
}
for (const menu of document.querySelectorAll('.flyout')) {
  const trigger = document.querySelector('[aria-controls="' + menu.id + '"]');
  trigger.onclick = () => toggleMenu(trigger);
  menu.addEventListener(
    'click',
    (event) => {
      if (!event.target.closest('button,a')) return;
      closeMenu(true);
      if (small() && $('desk').classList.contains('open')) side(false);
    },
    true,
  );
  menu.onkeydown = (event) => {
    if (!['ArrowUp', 'ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    const buttons = [...menu.querySelectorAll('button:enabled,a')].filter((b) => b.getClientRects().length);
    const next = buttons.indexOf(document.activeElement) + (event.key === 'ArrowDown' ? 1 : -1);
    buttons[(next + buttons.length) % buttons.length]?.focus();
  };
}
function dismissOutside(event) {
  if (menuTrigger && !menuTrigger.contains(event.target) && !event.target.closest('.flyout')) closeMenu();
}
document.addEventListener('pointerdown', dismissOutside);
document.addEventListener('focusin', dismissOutside);
window.addEventListener('resize', () => closeMenu());
document.querySelectorAll('[data-close]').forEach((button) => {
  button.onclick = () => button.closest('dialog').close();
});

function focusReading(enable) {
  const on = enable && !!active?.messages?.length && !$('work').hidden;
  if (on && small()) side(false);
  if (on) closeMenu();
  if ($('desk').classList.contains('reading') === on) return;
  $('desk').classList.toggle('reading', on);
  $('exitFocus').hidden = !on;
  if (on) $('exitFocus').focus({ preventScroll: true });
  else if ($('projectDialog').open) $('projectDialog').dispatchEvent(new Event('layout'));
  if (stick) $('scroll').scrollTop = $('scroll').scrollHeight;
  updateJump();
}
$('focusMode').onclick = () => focusReading(true);
$('exitFocus').onclick = () => focusReading(false);

function openOutline() {
  const thread = active;
  if (!thread?.messages?.length) return;
  const items = [];
  thread.messages.forEach((message, index) => {
    if (message.role !== 'user') return;
    const label = message.content?.trim() || message.refs?.[0]?.path || '图片消息';
    items.push({ index, label, number: items.length + 1 });
  });
  const query = $('outlineQuery');
  const list = $('outlineList');
  function filterQuestions() {
    const term = query.value.trim().toLowerCase();
    const rows = [];
    for (const { index, label, number } of items) {
      const position = label.toLowerCase().indexOf(term);
      if (position < 0) continue;
      const start = Math.max(0, position - 25);
      const row = elem('button', 'outline-row');
      row.append(
        elem('small', '', String(number)),
        elem('span', '', (start ? '…' : '') + label.slice(start, start + 150)),
      );
      row.onclick = () => {
        $('outlineDialog').close();
        if (active?.id !== thread.id) return;
        stick = false;
        showMessages(index);
        locateMessage($('messages'), index - firstVisible);
        updateJump();
      };
      rows.push(row);
    }
    list.replaceChildren(...(rows.length ? rows : [elem('p', 'project-empty', '没有匹配的提问')]));
    list.scrollTop = 0;
  }
  query.value = '';
  query.oninput = filterQuestions;
  query.onkeydown = (event) => {
    if (event.key === 'Enter' && !event.isComposing) list.querySelector('button')?.click();
  };
  $('outlineDialog').onclose = () => {
    query.oninput = query.onkeydown = null;
    list.replaceChildren();
  };
  filterQuestions();
  $('outlineDialog').showModal();
}
$('outlineOpen').onclick = $('outlineMobile').onclick = openOutline;
if ($('dockContextBtn')) $('dockContextBtn').onclick = showUsage;
if ($('summarizeQuick')) $('summarizeQuick').onclick = () => $('summarizeThread')?.click();
if ($('focusQuick')) $('focusQuick').onclick = () => focusReading(true);
if ($('exportQuick')) $('exportQuick').onclick = () => exportThread(active);
function syncTopTools() {
  const sumHidden = $('summarizeThread').hidden;
  const focusHidden = $('focusMode').hidden;
  const expHidden = $('exportThread').hidden;
  if ($('summarizeQuick')) {
    $('summarizeQuick').hidden = sumHidden;
    $('summarizeQuick').disabled = !!$('summarizeThread')?.disabled;
    const srcSpan = $('summarizeThread')?.querySelector('span');
    const dstSpan = $('summarizeQuick').querySelector('span');
    if (srcSpan && dstSpan) dstSpan.textContent = srcSpan.textContent;
  }
  if ($('focusQuick')) $('focusQuick').hidden = focusHidden;
  if ($('exportQuick')) $('exportQuick').hidden = expHidden;
}

function showUsage() {
  updateContextMeter();
  const panel = $('contextRefs');
  const files = new Map();
  for (const message of active?.messages || []) {
    for (const ref of message.refs || []) files.set(ref.path, ref);
  }
  for (const ref of refs) files.set(ref.path, ref);
  panel.replaceChildren(elem('strong', '', '对话及草稿引用 · ' + files.size));
  for (const ref of files.values()) {
    const button = elem('button', 'usage-file', fileCaption(ref));
    button.title = ref.path;
    button.onclick = () => {
      $('contextDialog').close();
      openWorkspace(ref.path.split('/')[0], '', ref);
    };
    panel.append(button);
  }
  $('contextDialog').showModal();
}
$('contextOpen').onclick = showUsage;
$('contextMemory').onclick = () => {
  $('contextDialog').close();
  openLibrary({ shelf: 'all' });
};

async function branchAt(button, index, reply) {
  const source = active;
  if (!source || source.messages[index] !== reply || streamFor()) return;
  button.disabled = true;
  button.textContent = '正在创建…';
  const branchId = (button.dataset.branchId ||= crypto.randomUUID());
  const epoch = loginEpoch;
  const ticket = navigation;
  try {
    await api('history/manage', {
      id: source.id,
      action: 'branch',
      branchId,
      endIndex: index,
      messageCount: source.messages.length,
      answerId: reply.requestId,
      updated: source.updated,
    });
    if (owner && epoch === loginEpoch) {
      if (ticket === navigation && active?.id === source.id) {
        focusReading(false);
        await visitThread({ id: branchId, _summary: true });
        if (!records.has(branchId)) await refreshHistory(true);
      } else {
        await refreshHistory(true);
      }
    }
  } catch (err) {
    if (epoch === loginEpoch && owner) {
      await refreshHistory(true).catch(() => {});
      if (ticket !== navigation) return;
      if (records.has(branchId) && active?.id === source.id) {
        focusReading(false);
        await visitThread(records.get(branchId));
      } else {
        $('notice').textContent = err.message;
      }
    }
  } finally {
    button.disabled = false;
    button.textContent = '从此分支';
  }
}

const small = () => matchMedia('(max-width:760px)').matches;
function theme(dark) {
  document.documentElement.classList.toggle('dark', dark);
  $('theme').innerHTML = icon(dark ? 'moon' : 'sun');
}
theme(saved('theme') ? saved('theme') === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches);
$('theme').onclick = () => {
  const dark = !document.documentElement.classList.contains('dark');
  theme(dark);
  remember('theme', dark ? 'dark' : 'light');
};
function side(open) {
  if (small()) {
    $('desk').classList.toggle('open', open);
    $('shade').hidden = !open;
    document.querySelector('main').inert = open;
    if (open) document.querySelector('.fold').focus();
  } else {
    $('desk').classList.toggle('folded', !open);
  }
  document.querySelector('.unfold').setAttribute('aria-expanded', String(open));
}
document.querySelector('.fold').onclick = () => side(false);
document.querySelector('.unfold').onclick = () => side(true);
$('shade').onclick = () => side(false);
matchMedia('(max-width:760px)').addEventListener('change', () => {
  $('desk').classList.remove('open');
  $('shade').hidden = true;
  document.querySelector('main').inert = false;
  document
    .querySelector('.unfold')
    .setAttribute('aria-expanded', String(!small() && !$('desk').classList.contains('folded')));
});
document.querySelector('.unfold').setAttribute('aria-expanded', String(!small()));
document.addEventListener('keydown', (event) => {
  if (!owner || document.querySelector('dialog:modal') || event.isComposing) return;
  if (event.key === 'Escape') {
    if (menuTrigger) return closeMenu(true);
    if ($('projectDialog').open && !$('desk').classList.contains('reading'))
      return $('projectDialog').close();
    if ($('desk').classList.contains('reading')) return focusReading(false);
  }
  if (event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey) {
    const modeKeys = { Digit1: 'chat' };
    if (modeKeys[event.code]) {
      event.preventDefault();
      closeMenu();
      if (small()) side(false);
      setMode(modeKeys[event.code]);
      if (!small()) setTimeout(() => $('prompt')?.focus(), 40);
      return;
    }
  }
  if (event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey && !$('work').hidden) {
    if (event.code === 'KeyM') {
      event.preventDefault();
      closeMenu();
      if (small()) side(false);
      pick('model');
      return;
    }
    if (event.code === 'KeyR' && active) {
      event.preventDefault();
      focusReading(!$('desk').classList.contains('reading'));
      return;
    }
  }
  if (
    (event.ctrlKey || event.metaKey) &&
    !event.altKey &&
    !event.shiftKey &&
    event.key.toLowerCase() === 'k'
  ) {
    event.preventDefault();
    openSearch();
    return;
  }
  if (event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey && event.code === 'KeyN') {
    event.preventDefault();
    closeMenu();
    $('new').click();
  }
  if (event.key === 'Escape' && $('desk').classList.contains('open')) {
    side(false);
    document.querySelector('.unfold').focus();
  }
});
function showAccess(message = '') {
  discardPrediction();
  closeMenu();
  navigation++;
  imageDrafts.clear();
  draftImages = [];
  imageSlot = '';
  renderDraftImages();
  $('contextRefs').replaceChildren();
  $('resumeTitle').textContent = '';
  $('resume').title = '';
  $('resume').onclick = null;
  $('exitFocus').hidden = true;
  mountsByThread.clear();
  libraryCtl.reset();
  draftPastes = [];
  renderDraftPastes();
  closeMountPopover();
  $('mountPopover').replaceChildren();
  $('mountBar').replaceChildren();
  $('modeDetail').textContent = '';
  history = [];
  $('desk').classList.remove('reading');
  document.querySelectorAll('dialog[open]').forEach((dialog) => dialog.close());
  owner = false;
  loginEpoch++;
  historyCursor = 0;
  records.clear();
  active = null;
  refs = [];
  draftChanges.clear();
  volatileTabValues.clear();
  $('prompt').value = '';
  renderRefs();
  $('messages').replaceChildren();
  $('history').replaceChildren();
  modeSeq++;
  for (const ac of streams.values()) ac.abort();
  $('desk').hidden = true;
  $('access').hidden = false;
  $('loginError').textContent = message;
  $('password').focus();
}
async function api(path, data, signal) {
  const payload = data === undefined ? undefined : JSON.stringify(data);
  let rsp;
  try {
    rsp = await fetch(
      '/api/' + path,
      data === undefined
        ? { signal }
        : {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: payload,
            keepalive: path === 'drafts' && new Blob([payload]).size < 60000,
            signal,
          },
    );
  } catch (err) {
    if (err?.name === 'AbortError' || err?.name === 'TimeoutError') {
      throw new Error('网络同步超时，稍后将自动重试。');
    }
    throw err;
  }
  if (!rsp.ok) {
    const reason = (await rsp.json().catch(() => ({}))).error || '请求失败（HTTP ' + rsp.status + '）。';
    if (rsp.status === 401 && path !== 'login') showAccess(reason);
    throw Object.assign(new Error(reason), { status: rsp.status });
  }
  return rsp;
}
async function ensureThreadLoaded(t) {
  if (!t || !t._summary) return t;
  const epoch = loginEpoch;
  const data = await (
    await api('history?id=' + encodeURIComponent(t.id), undefined, AbortSignal.timeout?.(30000))
  ).json();
  if (!owner || epoch !== loginEpoch || !data?.thread) throw new Error('请重新打开对话。');
  const full = data.thread;
  records.set(full.id, full);
  return full;
}
function refreshHistory(full = false) {
  const epoch = loginEpoch;
  historyReads = historyReads
    .catch(() => {})
    .then(async () => {
      if (!owner || epoch !== loginEpoch) return;
      const query =
        full || historyCursor === 0 ? 'history?since=0&summary=1' : 'history?since=' + historyCursor;
      const data = await (await api(query, undefined, AbortSignal.timeout?.(60000))).json();
      if (!owner || epoch !== loginEpoch) return;
      const isSummary = Boolean(data.summary);
      const received = new Set(data.threads.map((t) => t.id));
      let redraw = false;
      if (full || isSummary)
        for (const id of records.keys()) {
          if (!received.has(id) && !streams.has(id)) {
            records.delete(id);
            if (active?.id === id) {
              active = null;
              redraw = true;
            }
          }
        }
      for (const t of data.threads) {
        if (streams.has(t.id)) continue;
        if (isSummary) {
          const prev = records.get(t.id);
          if (prev && !prev._summary && prev.updated === t.updated) {
            continue;
          }
          t._summary = true;
        }
        if (active?.id === t.id) {
          if (t._summary) {
            try {
              const loaded = await ensureThreadLoaded(t);
              if (active?.id === t.id && !streams.has(t.id)) active = loaded;
              else continue;
              redraw = true;
              continue;
            } catch {}
          } else {
            active = t;
            redraw = true;
          }
        }
        records.set(t.id, t);
      }
      historyCursor = data.cursor;
      if (redraw) {
        showMessages();
        refreshSend();
      }
      if (data.threads.length || full) updateHistory();
    });
  return historyReads;
}
async function manageThread(t, action, payload = {}) {
  try {
    const res = await (await api('history/manage', { id: t.id, action, ...payload })).json();
    if (res.cursor) historyCursor = Math.max(historyCursor, res.cursor);
    if (action === 'rename') {
      t.title = res.title;
      if (active?.id === t.id) $('modeDetail').textContent = res.title;
    } else if (action === 'pin') {
      t.pinned = res.pinned;
    } else if (action === 'delete') {
      records.delete(t.id);
      if (active?.id === t.id) newChat();
    }
    updateHistory();
  } catch (err) {
    $('notice').textContent = err.message;
  }
}
function updateHistory() {
  $('summarizeThread').hidden = !active || active.messages.length < 2 || !!streamFor();
  syncTopTools();
  history = [...records.values()]
    .filter((t) => (t.messages?.length || t.messageCount > 0) && (t.mode || 'chat') === mode)
    .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) || b.updated - a.updated);
  const last = history.reduce(
    (latest, item) => (!latest || latest.updated < item.updated ? item : latest),
    null,
  );
  $('resume').hidden = !last || !!active;
  $('resumeTitle').textContent = last?.title || '';
  $('resume').title = last?.title || '';
  $('resume').onclick = last ? () => visitThread(last) : null;
  const nowDt = new Date();
  const startToday = new Date(nowDt.getFullYear(), nowDt.getMonth(), nowDt.getDate()).getTime();
  const startYesterday = startToday - 86400000;
  const start7Days = startToday - 6 * 86400000;
  const histTimeBucket = (t) => {
    if (t.pinned) return '置顶';
    const ts = Number(t.updated || 0);
    if (ts >= startToday) return '今天';
    if (ts >= startYesterday) return '昨天';
    if (ts >= start7Days) return '近 7 天';
    return '更早';
  };
  const nodes = [];
  let lastBucket = '';
  for (const t of history) {
    const bucket = histTimeBucket(t);
    if (bucket !== lastBucket) {
      nodes.push(elem('div', 'hist-group', bucket));
      lastBucket = bucket;
    }

    const row = elem('div', 'hist-row');
    const label = (t.pinned ? '★ ' : '') + t.title;
    const b = elem('button', 'hist-main' + (active?.id === t.id ? ' current' : ''), label);
    b.title = t.title;
    b.dataset.threadId = t.id;
    if (active?.id === t.id) b.setAttribute('aria-current', 'true');
    if (streams.has(t.id) || t.pending || t.messages?.at(-1)?.pending) {
      b.classList.add('generating');
      b.title += ' · 正在生成';
    }
    b.onclick = () => visitThread(t);
    const ops = elem('div', 'hist-ops');
    const pinBtn = elem('button', 'hist-op' + (t.pinned ? ' pinned' : ''), t.pinned ? '★' : '☆');
    pinBtn.type = 'button';
    pinBtn.title = t.pinned ? '取消置顶' : '置顶对话';
    pinBtn.onclick = (e) => {
      e.stopPropagation();
      manageThread(t, 'pin', { pinned: !t.pinned });
    };
    const renBtn = elem('button', 'hist-op', '✎');
    renBtn.type = 'button';
    renBtn.title = '重命名';
    renBtn.onclick = (e) => {
      e.stopPropagation();
      const next = window.prompt('输入新的对话标题', t.title);
      if (next && next.trim() && next.trim() !== t.title) manageThread(t, 'rename', { title: next.trim() });
    };
    const delBtn = elem('button', 'hist-op danger', '×');
    delBtn.type = 'button';
    delBtn.title = '删除对话';
    delBtn.onclick = (e) => {
      e.stopPropagation();
      if (window.confirm('确定删除对话「' + t.title + '」？')) manageThread(t, 'delete');
    };
    ops.append(pinBtn, renBtn, delBtn);
    row.append(b, ops);
    nodes.push(row);
  }
  $('history').replaceChildren(...(nodes.length ? nodes : [elem('p', '', '还没有对话')]));
}
function locateMessage(list, index) {
  const target = list.children[index];
  if (!target) return;
  target.classList.add('located');
  target.tabIndex = -1;
  target.focus({ preventScroll: true });
  target.scrollIntoView({ block: 'center' });
}
async function visitThread(t, index) {
  const ticket = ++navigation;
  if (t?._summary) {
    try {
      t = await ensureThreadLoaded(t);
    } catch (err) {
      $('notice').textContent = err.message;
      return;
    }
  }
  if (ticket !== navigation || !owner) return;
  const provider = t.mode || 'chat';
  if ($('work').hidden) closeLibrary();
  if (provider !== mode) setMode(provider, false, false);
  active = t;
  tabSave('active.' + mode, t.id);
  model = t.model;
  effort = t.effort || '';
  restoreDraft();
  updatePickers();
  stick = index == null;
  showMessages(index);
  updateHistory();
  if (small()) side(false);
  if (Number.isInteger(index)) locateMessage($('messages'), index - firstVisible);
}
function newChat() {
  if ($('work').hidden) closeLibrary();
  navigation++;
  focusReading(false);
  active = null;
  tabSave('active.' + mode, '');
  stick = true;
  if (small()) side(false);
  draftPastes = [];
  renderDraftPastes();
  clearNewMounts();
  renderMountBar();
  restoreDraft();
  $('notice').textContent = '';
  refreshSend();
  showMessages();
  updateHistory();
  if (!small()) $('prompt').focus();
}
$('new').onclick = () => {
  if ($('work').hidden) setMode(lastAiMode, false, false);
  newChat();
};
const displayWorkspace = bindWorkspace(api, (ref) => {
  if ($('work').hidden) {
    setMode(lastAiMode, false, false);
    newChat();
  }
  if (small()) side(false);
  if (!refs.some((r) => r.path === ref.path && r.line === ref.line)) refs.push(ref);
  renderRefs();
  storeDraft();
  refreshSend();
  $('prompt').focus();
});
function openWorkspace(...args) {
  if (small()) side(false);
  focusReading(false);
  return displayWorkspace(...args);
}
$('workspaceOpen').onclick = () => {
  if ($('desk').classList.contains('split')) $('projectDialog').close();
  else openWorkspace();
};
const openSearch = bindChatSearch(records, modeNames, visitThread, (q) => openWorkspace('source', q), api);
$('attachSource').onclick = () => openWorkspace('source');
$('quickNew').onclick = newChat;

function openImagePreview(url, alt = '图片预览') {
  document.querySelector('.img-lightbox')?.remove();
  const overlay = document.createElement('div');
  overlay.className = 'img-lightbox';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  const close = () => {
    document.removeEventListener('keydown', onKey);
    overlay.remove();
  };
  const onKey = (e) => {
    if (e.key === 'Escape') close();
  };
  overlay.onclick = close;
  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'img-lightbox-close';
  closeBtn.setAttribute('aria-label', '关闭预览');
  closeBtn.textContent = '×';
  closeBtn.onclick = (e) => {
    e.stopPropagation();
    close();
  };
  const el = document.createElement('img');
  el.src = url;
  el.alt = alt;
  el.onclick = (e) => e.stopPropagation();
  overlay.append(closeBtn, el);
  document.body.append(overlay);
  document.addEventListener('keydown', onKey);
}

function messageNode(m, providerLabel = modeNames[mode], msgIndex = -1) {
  const article = elem('article', 'turn ' + m.role);
  if (msgIndex >= 0) article.dataset.msgIndex = String(msgIndex);
  if (m.role === 'user') {
    const bubble = elem('div', 'body', m.content || (m.images?.length ? '' : ''));
    if (m.images?.length) {
      const tray = elem('div', 'sent-images');
      for (const img of m.images) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'sent-image-btn';
        btn.setAttribute('aria-label', '查看大图');
        btn.onclick = () => openImagePreview(img.url, img.name || '上传的图片');
        const el = document.createElement('img');
        el.src = img.url;
        el.alt = img.name || '上传的图片';
        btn.append(el);
        tray.append(btn);
      }
      bubble.append(tray);
    }
    if (m.refs?.length) {
      const tray = elem('div', 'ref-list sent-refs');
      tray.append(
        ...m.refs.map((ref) => refButton(ref, () => openWorkspace(ref.path.split('/')[0], '', ref), '打开')),
      );
      bubble.append(tray);
    }
    article.append(bubble);
    if (msgIndex >= 0 && active && !streamFor()) {
      const bar = elem('div', 'msg-actions');
      const editBtn = elem('button', 'copy', '编辑重发');
      editBtn.type = 'button';
      editBtn.onclick = () => editAndResend(msgIndex);
      bar.append(editBtn);
      article.append(bar);
    }
    return article;
  }
  const by = elem('div', 'byline'),
    mark = elem('img');
  mark.src = '/mark.svg';
  mark.alt = '';
  by.append(mark, document.createTextNode(displayModelName(m.label || providerLabel)));
  article.append(by);
  updateAnswer(article, m, msgIndex);
  return article;
}
// Keep unchanged Markdown in place, including selections and scrolled code blocks.
function syncMarkdown(target, source) {
  let current = target.firstChild;
  for (const incoming of Array.from(source.childNodes)) {
    if (!current) {
      target.append(incoming);
      continue;
    }
    const following = current.nextSibling;
    if (!current.isEqualNode(incoming)) {
      if (current.nodeType === Node.TEXT_NODE && incoming.nodeType === Node.TEXT_NODE) {
        if (incoming.data.startsWith(current.data)) current.appendData(incoming.data.slice(current.length));
        else current.data = incoming.data;
      } else if (
        current.nodeType === Node.ELEMENT_NODE &&
        incoming.nodeType === Node.ELEMENT_NODE &&
        current.cloneNode(false).isEqualNode(incoming.cloneNode(false))
      ) {
        syncMarkdown(current, incoming);
      } else {
        current.replaceWith(incoming);
      }
    }
    current = following;
  }
  while (current) {
    const following = current.nextSibling;
    current.remove();
    current = following;
  }
}
function addCodeActions(reply) {
  for (const code of reply.querySelectorAll('pre > code')) {
    const block = code.parentElement;
    const wrap = elem('div', 'code-block');
    const bar = elem('div', 'code-bar');
    const language = [...code.classList].find((c) => c.startsWith('language-'))?.slice(9);
    const copy = elem('button', 'code-copy', '复制代码');
    copy.onclick = () => copyText(copy, code.textContent);
    bar.append(elem('span', '', language || '代码'), copy);
    const left = block.scrollLeft;
    block.replaceWith(wrap);
    wrap.append(bar, block);
    block.scrollLeft = left;
  }
}
function updateAnswer(article, m, msgIndex = Number(article.dataset.msgIndex ?? -1)) {
  let waiting = article.querySelector('.waiting');
  if (m.pending && !m.content && !m.thinking) {
    if (!waiting) {
      waiting = elem('div', 'waiting');
      article.append(waiting);
    }
    waiting.textContent = '正在等待回复…';
    return;
  }
  waiting?.remove();
  if (m.thinking) {
    let details = article.querySelector('.reason');
    if (!details) {
      details = elem('details', 'reason');
      const body = elem('div', 'reason-text');
      body.append(document.createTextNode(''));
      details.append(elem('summary'), body);
      article.querySelector('.byline').after(details);
    }
    const summary = m.pending && !m.content ? '思考中' : '思考过程';
    if (details.firstElementChild.textContent !== summary) details.firstElementChild.textContent = summary;
    const text = details.lastElementChild.firstChild;
    if (text.length < m.thinking.length) text.appendData(m.thinking.slice(text.length));
  }
  let reply = article.querySelector('.reply');
  if (m.content && streamingText.get(reply) !== m.content) {
    const html = md.render(m.content);
    if (!reply) {
      reply = elem('div', 'reply');
      reply.innerHTML = html;
      article.append(reply);
    } else {
      const fragment = document.createElement('template');
      fragment.innerHTML = html;
      syncMarkdown(reply, fragment.content);
    }
    if (m.pending) streamingText.set(reply, m.content);
  }
  if (m.pending) return;
  if (m.error) article.append(elem('p', 'error', m.error));
  if (reply) {
    streamingText.delete(reply);
    addCodeActions(reply);
  }
  if (!article.querySelector('.msg-actions') && (reply || m.error)) {
    const bar = elem('div', 'msg-actions');
    if (reply) {
      const copy = elem('button', 'copy', '复制回答');
      copy.type = 'button';
      copy.onclick = () => copyText(copy, m.content);
      bar.append(copy);
    }
    if (msgIndex > 0 && active && !streamFor()) {
      const regen = elem('button', 'copy', '重新生成');
      regen.type = 'button';
      regen.onclick = () => regenerateAt(msgIndex);
      const swap = elem('button', 'copy', '换模型重试');
      swap.type = 'button';
      swap.onclick = () => {
        retryAfterPick = msgIndex;
        pick('model');
      };
      bar.append(regen, swap);
      if (reply) {
        const branch = elem('button', 'copy', '从此分支');
        branch.type = 'button';
        branch.title = '从这条回复创建独立对话';
        branch.onclick = () => branchAt(branch, msgIndex, m);
        bar.append(branch);
      }
    }
    if (bar.childElementCount) article.append(bar);
  }
}
async function copyText(button, value) {
  const label = button.dataset.label || button.textContent;
  button.dataset.label = label;
  try {
    await navigator.clipboard.writeText(value);
    button.textContent = '已复制';
  } catch {
    button.textContent = '复制失败';
  }
  setTimeout(() => {
    button.textContent = label;
  }, 1700);
}
function exportThread(thread) {
  if (!thread?.messages.length) return;
  const title = thread.title || '潮汐对话';
  const parts = ['# ' + title.replace(/[\r\n]+/g, ' ')];
  for (const m of thread.messages) {
    const author = m.role === 'user' ? '你' : m.label || modeNames[thread.mode || 'chat'] || '潮汐';
    parts.push('## ' + author);
    if (m.thinking) parts.push('### 思考过程', m.thinking, '### 回答');
    if (m.content) parts.push(m.content);
    if (m.refs?.length)
      parts.push(
        '引用资料\n' + m.refs.map((r) => '- ' + r.path + (r.line ? ' · L' + r.line : '')).join('\n'),
      );
    if (m.error) parts.push('状态 · ' + m.error);
    else if (m.pending) parts.push('状态 · 正在生成');
  }
  const url = URL.createObjectURL(
    new Blob([parts.join('\n\n') + '\n'], { type: 'text/markdown;charset=utf-8' }),
  );
  const link = document.createElement('a');
  link.href = url;
  link.download =
    '潮汐-' +
    Array.from(title.replace(/[<>:"/\\|?*\u0000-\u001f]/g, '_'))
      .slice(0, 60)
      .join('') +
    '.md';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
$('exportThread').onclick = () => exportThread(active);
function renderRange(from, to) {
  const fragment = document.createDocumentFragment();
  for (let i = from; i < to; i++) fragment.append(messageNode(active.messages[i], modeNames[mode], i));
  return fragment;
}
function updatePageButtons() {
  const later = (active?.messages.length || 0) - afterVisible;
  $('earlierMessages').hidden = firstVisible === 0;
  $('laterMessages').hidden = later === 0;
  if (firstVisible)
    $('earlierMessages').textContent = '查看更早的 ' + Math.min(firstVisible, pageSize) + ' 条消息';
  if (later) $('laterMessages').textContent = '查看后续 ' + Math.min(later, pageSize) + ' 条消息';
}
function showMessages(index) {
  clearTimeout(paint);
  paint = 0;
  const list = active?.messages || [];
  const idle = !list.length;
  $('work').classList.toggle('idle', idle);
  if (idle) focusReading(false);
  $('modeDetail').textContent = idle ? '' : active.title;
  $('welcome').hidden = !idle;
  renderMountBar();
  $('resume').hidden = !idle || !history.length;
  $('outlineOpen').hidden = $('outlineMobile').hidden = $('focusMode').hidden = idle;
  $('exportThread').hidden = idle;
  $('summarizeThread').hidden = list.length < 2 || !!streamFor();
  syncTopTools();
  const latestPage = Math.max(0, list.length - pageSize);
  firstVisible = Number.isInteger(index)
    ? Math.max(0, Math.min(latestPage, index - Math.floor(pageSize / 2)))
    : latestPage;
  afterVisible = Math.min(list.length, firstVisible + pageSize);
  $('messages').replaceChildren(renderRange(firstVisible, afterVisible));
  updatePageButtons();
  if (stick) $('scroll').scrollTop = $('scroll').scrollHeight;
  updateJump();
  updateContextMeter();
}
$('earlierMessages').onclick = () => {
  if (!active || !firstVisible) return;
  const list = $('messages');
  const anchor = list.firstElementChild;
  const top = anchor.getBoundingClientRect().top;
  const focusWasOnButton = document.activeElement === $('earlierMessages');
  const start = Math.max(0, firstVisible - pageSize);
  list.prepend(renderRange(start, firstVisible));
  firstVisible = start;
  updatePageButtons();
  if (focusWasOnButton) {
    const newestAddition = anchor.previousElementSibling;
    newestAddition.tabIndex = -1;
    newestAddition.focus({ preventScroll: true });
  }
  $('scroll').scrollTop += anchor.getBoundingClientRect().top - top;
  updateJump();
};
$('laterMessages').onclick = () => {
  if (!active || afterVisible >= active.messages.length) return;
  const anchor = $('messages').lastElementChild;
  const top = anchor.getBoundingClientRect().top;
  const focusWasOnButton = document.activeElement === $('laterMessages');
  const end = Math.min(active.messages.length, afterVisible + pageSize);
  $('messages').append(renderRange(afterVisible, end));
  afterVisible = end;
  updatePageButtons();
  if (focusWasOnButton) {
    const firstAddition = anchor.nextElementSibling;
    firstAddition.tabIndex = -1;
    firstAddition.focus({ preventScroll: true });
  }
  $('scroll').scrollTop += anchor.getBoundingClientRect().top - top;
  updateJump();
};
function showLast(t) {
  if (active !== t || afterVisible !== t.messages.length) return;
  updateAnswer($('messages').lastElementChild, t.messages.at(-1));
  if (stick) $('scroll').scrollTop = $('scroll').scrollHeight;
  updateJump();
}
function paintLast(t) {
  if (paint || active !== t || afterVisible !== t.messages.length) return;
  const wait = Math.max(0, 48 - (performance.now() - lastPaintAt));
  paint = setTimeout(() => {
    requestAnimationFrame(() => {
      paint = 0;
      showLast(t);
      lastPaintAt = performance.now();
    });
  }, wait);
}
function updateJump() {
  const el = $('scroll');
  $('jumpLatest').hidden =
    !active ||
    (afterVisible === active.messages.length && el.scrollHeight - el.scrollTop - el.clientHeight < 90);
}
$('scroll').onscroll = () => {
  updateJump();
  stick = $('jumpLatest').hidden;
};
$('jumpLatest').onclick = () => {
  stick = true;
  if (active && afterVisible < active.messages.length) return showMessages();
  $('scroll').scrollTop = $('scroll').scrollHeight;
  updateJump();
};
function estimateTokens(text) {
  if (!text) return 0;
  let cjk = 0;
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if ((code >= 0x4e00 && code <= 0x9fff) || (code >= 0x3400 && code <= 0x4dbf)) cjk++;
  }
  return Math.ceil(cjk * 1.5 + (text.length - cjk) * 0.28);
}
function formatTokens(n) {
  if (!Number.isFinite(n) || n <= 0) return '0';
  if (n >= 1000000) return (n / 1000000).toFixed(n % 1000000 === 0 ? 0 : 2).replace(/\.?0+$/, '') + 'M';
  if (n >= 10000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
  if (n >= 1000) return (n / 1000).toFixed(2).replace(/\.?0+$/, '') + 'k';
  return String(Math.round(n));
}
const messageTokens = new WeakMap();
function messageCost(message) {
  if (messageTokens.has(message)) return messageTokens.get(message);
  let tokens = estimateTokens(message.content || '') + estimateTokens(message.thinking || '');
  for (const ref of message.refs || []) tokens += estimateTokens((ref.path || '') + (ref.text || ''));
  if (!message.pending) messageTokens.set(message, tokens);
  return tokens;
}
function computeContextUsage() {
  const msgs = active?.messages || [];
  let lastIdx = -1;
  let base = 0;
  for (let i = msgs.length - 1; i >= 0; i--) {
    const u = msgs[i]?.usage;
    if (u && (u.total > 0 || u.prompt > 0 || u.completion > 0)) {
      base = Number(u.total) || (Number(u.prompt) || 0) + (Number(u.completion) || 0);
      lastIdx = i;
      break;
    }
  }
  let extra = 0;
  for (let i = lastIdx + 1; i < msgs.length; i++) {
    const msg = msgs[i];
    if (!msg) continue;
    extra += messageCost(msg);
  }
  const draft = $('prompt')?.value?.trim() || '';
  const draftTok = estimateTokens(draft);
  const used = base + extra + draftTok;
  const exact = lastIdx >= 0 && extra === 0 && draftTok === 0;
  return { used, exact, hasBase: lastIdx >= 0 };
}
function syncDockTelemetry() {
  $('dockTelemetry').hidden = $('dockContextBtn').hidden;
}
function syncComposeMeta() {
  $('composeMeta').hidden = $('contextMeter').hidden;
  syncDockTelemetry();
  syncTopTools();
}
function updateContextMeter() {
  const wrap = $('contextMeter');
  const el = $('contextText');
  const fill = $('contextFill');
  if (!wrap || !el) return;
  const m = models.find((x) => x.id === model);
  const limit = m?.contextLength || 0;
  const { used, exact } = computeContextUsage();
  $('contextPercent').textContent = limit ? Math.round((100 * used) / limit) + '%' : '';
  const dCtxBtn = $('dockContextBtn');
  const dCtxFill = $('dockContextFill');
  const dCtxText = $('dockContextText');
  if (dCtxBtn && dCtxFill && dCtxText) {
    if (!limit && used === 0) {
      dCtxBtn.hidden = true;
    } else {
      const pct = limit ? Math.min(100, Math.round((100 * used) / limit)) : 0;
      const ratio = limit ? used / limit : 0;
      dCtxBtn.hidden = false;
      dCtxBtn.classList.toggle('warn-mid', ratio >= 0.75 && ratio < 0.9);
      dCtxBtn.classList.toggle('warn-high', ratio >= 0.9);
      dCtxFill.style.width = (limit ? Math.max(pct, used > 0 ? 3 : 0) : 0) + '%';
      const usedStr = formatTokens(used);
      const limStr = limit ? formatTokens(limit) : '';
      dCtxText.textContent = limit
        ? `上下文 ${pct}% (${exact ? '' : '~'}${usedStr}/${limStr})`
        : `上下文 ${exact ? '' : '~'}${usedStr}`;
      dCtxBtn.title = `上下文占用：${exact ? '' : '约 '}${usedStr}${limStr ? ' / ' + limStr : ''}（点击查看详情）`;
    }
  }
  syncDockTelemetry();
  syncTopTools();
  $('openMore').classList.toggle('warning', limit > 0 && used >= limit * 0.75);
  if (!limit && used === 0) {
    wrap.hidden = true;
    el.textContent = '';
    syncComposeMeta();
    return;
  }
  wrap.hidden = false;
  const prefix = used > 0 && !exact ? '~' : '';
  const usedLabel = prefix + formatTokens(used);
  const limitLabel = limit ? contextLabel(limit) : '';
  const ratio = limit > 0 ? used / limit : 0;
  const pct = limit > 0 ? Math.min(999, ratio * 100) : 0;
  const pctText = limit > 0 && used > 0 ? ` · ${pct >= 10 ? pct.toFixed(0) : pct.toFixed(1)}%` : '';
  el.textContent = limitLabel ? `上下文 ${usedLabel} / ${limitLabel}${pctText}` : `上下文 ${usedLabel}`;
  if (fill) fill.style.width = limit > 0 ? `${Math.min(100, used > 0 ? Math.max(2, pct) : 0)}%` : '0%';
  wrap.classList.toggle('warn-mid', limit > 0 && ratio >= 0.75 && ratio < 0.9);
  wrap.classList.toggle('warn-high', limit > 0 && ratio >= 0.9);
  const sourceNote = used === 0 ? '新对话' : exact ? '接口实测用量' : '含本地估算';
  wrap.title = limit
    ? `当前上下文：${used.toLocaleString()} / ${limit.toLocaleString()} tokens（${pct.toFixed(1)}%，${sourceNote}）`
    : `当前上下文：${used.toLocaleString()} tokens（${sourceNote}）`;
  syncComposeMeta();
}
function updatePickers() {
  if (models.length && !models.some((x) => x.id === model)) {
    model = (models.find((item) => item.isDefault) || models[0]).id;
    effort = '';
    remember(pref('model'), model);
    remember(pref('effort'), '');
  }
  const m = models.find((x) => x.id === model);
  if (m && effort && !m.efforts.includes(effort)) effort = '';
  const windowText = contextLabel(m?.contextLength);
  updateContextMeter();
  $('pickEffort').hidden = !m?.efforts?.length;
  $('modelName').textContent = m ? modelLabel(m, true) : $('pickModel').disabled ? '加载模型…' : '选择模型';
  $('pickModel').title = m
    ? [m.name, m.id, windowText && '最大上下文 ' + windowText, m.description].filter(Boolean).join(' · ')
    : '选择模型';
  $('pickModel').setAttribute('aria-label', '选择模型，当前' + (m?.name || '未选择'));
  const defaultLevel = m?.defaultEffort ? levelName(m.defaultEffort) : '';
  const level = effort ? levelName(effort) : defaultLevel || '默认';
  const effortPrefix = '思考 · ';
  $('effortName').textContent = effortPrefix + level;
  const description = !effort && defaultLevel ? '模型默认（' + level + '）' : level;
  const titlePrefix = '思考强度 · ';
  $('pickEffort').title = titlePrefix + description;
  $('pickEffort').setAttribute('aria-label', titlePrefix + description);
  refreshSend();
}
function showConnection(unavailable, detail = '') {
  $('webStatus').hidden = !unavailable;
  $('agentHint').hidden = true;
  $('compose').classList.toggle('draft-only', unavailable);
  const prompt = $('prompt');
  const placeholder = '写下你的问题…';
  prompt.placeholder = unavailable ? '先在这里保存草稿…' : placeholder;
  if (unavailable) {
    $('webStatusTitle').textContent = '暂时无法连接 ' + modeNames[mode];
    $('webStatusHint').textContent = detail;
    prompt.setAttribute('aria-describedby', 'webStatus');
  } else {
    prompt.removeAttribute('aria-describedby');
  }
}
const modeCatalogCache = new Map();
function applyModelsData(data) {
  models = data.models || [];
  showConnection(false);
  $('modeTitle').textContent = data.demo ? '离线演示' : '个人对话';
  $('modeDetail').textContent = data.demo ? '本地示例回复' : '';
  $('pickModel').disabled = !models.length;
  $('pickEffort').disabled = !models.length;
  updatePickers();
}
async function loadModels(force = false) {
  const seq = modeSeq;
  const targetMode = mode;
  if (!force) {
    const cached = modeCatalogCache.get(targetMode);
    if (cached && Date.now() - cached.at < 300000) {
      applyModelsData(cached.data);
      return;
    }
    if (cached) applyModelsData(cached.data);
  }
  const data = await (await api('models')).json();
  if (data && Array.isArray(data.models)) {
    modeCatalogCache.set(targetMode, { at: Date.now(), data });
  }
  if (seq !== modeSeq || !owner) return;
  applyModelsData(data);
}
function recentModels() {
  try {
    const ids = JSON.parse(saved(pref('recentModels')) || '[]');
    return Array.isArray(ids) ? ids : [];
  } catch {
    return [];
  }
}
function rememberModel(id) {
  const recent = recentModels().filter((item) => item !== id);
  remember(pref('recentModels'), JSON.stringify([id, ...recent].slice(0, 3)));
}
function choices() {
  const panel = $('choices');
  panel.replaceChildren();
  const add = (name, detail, id, chosen, fn) => {
    const b = elem('button', chosen ? 'selected' : '', name);
    if (detail) b.append(elem('small', '', detail));
    b.setAttribute('aria-pressed', String(chosen));
    b.onclick = () => {
      fn(id);
      $('chooser').close();
      updatePickers();
      remember(pref('model'), model);
      remember(pref('effort'), effort);
    };
    panel.append(b);
  };
  if (chooserKind === 'model') {
    const term = $('search').value.toLowerCase().trim();
    const showTabs = mode === 'chat' && models.length > 8;
    const tabsEl = $('modelTabs');
    if (tabsEl) {
      tabsEl.hidden = !showTabs;
      if (showTabs) {
        const defs = [['all', '全部 (' + models.length + ')']];
        const addTab = (id, title, count) => {
          if (count > 0 && count < models.length) defs.push([id, title + ' (' + count + ')']);
        };
        addTab('pinned', '★ 常用', models.filter((m) => pinnedModels.has(m.id)).length);
        tabsEl.hidden = defs.length === 1;
        if (!defs.some(([k]) => k === modelTab)) modelTab = 'all';
        tabsEl.replaceChildren(
          ...defs.map(([k, label]) => {
            const tb = elem('button', '', label);
            tb.type = 'button';
            tb.setAttribute('role', 'tab');
            tb.setAttribute('aria-selected', String(modelTab === k));
            tb.onclick = () => {
              modelTab = k;
              choices();
            };
            return tb;
          }),
        );
      }
    }
    const savePins = () => {
      try {
        localStorage.setItem('tide.pinnedModels', JSON.stringify([...pinnedModels]));
      } catch {}
    };
    const addModelRow = (m) => {
      const row = elem('div', 'choice-row');
      const chosen = m.id === model;
      const b = elem('button', 'choice-main' + (chosen ? ' selected' : ''));
      b.type = 'button';
      const head = elem('div', 'choice-head');
      head.append(document.createTextNode(modelLabel(m)));
      b.append(head);
      const detail = [
        m.name !== m.id && m.id,
        m.contextLength && '上下文 ' + contextLabel(m.contextLength),
        m.supportsImages && '识图',
      ]
        .filter(Boolean)
        .join(' · ');
      b.title = m.id;
      if (detail) b.append(elem('small', '', detail));
      if (m.description) b.append(elem('div', 'choice-desc', m.description));
      b.setAttribute('aria-pressed', String(chosen));
      b.onclick = () => {
        model = m.id;
        rememberModel(model);
        effort = '';
        $('chooser').close();
        updatePickers();
        remember(pref('model'), model);
        remember(pref('effort'), effort);
        if (retryAfterPick !== null) {
          const idx = retryAfterPick;
          retryAfterPick = null;
          regenerateAt(idx);
        }
      };
      const isPinned = pinnedModels.has(m.id);
      const pin = elem('button', 'pin-model' + (isPinned ? ' pinned' : ''), isPinned ? '★' : '☆');
      pin.type = 'button';
      pin.title = isPinned ? '取消常用置顶' : '置顶为常用模型';
      pin.onclick = (e) => {
        e.stopPropagation();
        if (pinnedModels.has(m.id)) pinnedModels.delete(m.id);
        else pinnedModels.add(m.id);
        savePins();
        choices();
      };
      row.append(b, pin);
      panel.append(row);
    };
    const matched = models.filter((m) => {
      if (!(m.id + ' ' + modelLabel(m) + ' ' + (m.description || '')).toLowerCase().includes(term))
        return false;
      if (term || !showTabs) return true;
      if (modelTab === 'pinned') return pinnedModels.has(m.id);
      return true;
    });
    const pinnedList = matched.filter((m) => pinnedModels.has(m.id));
    if (pinnedList.length && (!showTabs || modelTab !== 'pinned')) {
      panel.append(elem('h3', '', '★ 常用置顶'));
      for (const m of pinnedList) addModelRow(m);
    } else if (showTabs && modelTab === 'pinned') {
      for (const m of pinnedList) addModelRow(m);
    }
    if (!showTabs || modelTab !== 'pinned') {
      const recent = new Set();
      if (!term && (!showTabs || modelTab === 'all')) {
        for (const id of recentModels()) {
          const item = matched.find((m) => m.id === id);
          if (!item || pinnedModels.has(id)) continue;
          if (!recent.size) panel.append(elem('h3', '', '最近使用'));
          recent.add(id);
          addModelRow(item);
        }
      }
      const other = matched.filter((m) => !recent.has(m.id) && !pinnedModels.has(m.id));
      if (other.length) {
        panel.append(elem('h3', '', modeNames[mode]));
        for (const m of other) addModelRow(m);
      }
    }
    if (!panel.childElementCount) panel.append(elem('p', 'waiting', '没有匹配的模型'));
  } else {
    if ($('modelTabs')) $('modelTabs').hidden = true;
    const m = models.find((x) => x.id === model);
    add(
      '模型默认',
      m?.defaultEffort ? '上游默认 · ' + levelName(m.defaultEffort) : '使用上游默认设置',
      '',
      !effort,
      (id) => {
        effort = id;
      },
    );
    for (const l of m?.efforts || [])
      add(levelName(l), l, l, l === effort, (id) => {
        effort = id;
      });
  }
}
async function pick(kind) {
  const seq = modeSeq;
  if (!models.length) {
    try {
      await loadModels();
    } catch (e) {
      $('notice').textContent = e.message;
      return;
    }
  }
  if (seq !== modeSeq || !models.length) return;
  chooserKind = kind;
  modelTab = 'all';
  $('choiceTitle').textContent = kind === 'model' ? '选择模型' : '思考强度';
  $('searchWrap').hidden = kind !== 'model';
  $('search').value = '';
  choices();
  $('chooser').onclose = () => {
    retryAfterPick = null;
  };
  $('chooser').showModal();
  if (kind === 'model') $('search').focus();
}
$('pickModel').onclick = () => pick('model');
$('pickEffort').onclick = () => pick('effort');
$('search').oninput = choices;
document.querySelector('.close-choice').onclick = () => $('chooser').close();
$('chooser').onclick = (e) => {
  if (e.target === $('chooser')) {
    const r = $('chooser').getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      $('chooser').close();
  }
};
// Only the initiating tab owns a suggestion. It never becomes a draft until accepted.
let prediction = null;
let predictionsEnabled = saved('predictions') !== 'off';
const predictionToggle = $('togglePrediction');
predictionToggle.setAttribute('aria-checked', String(predictionsEnabled));
predictionToggle.onclick = () => {
  predictionsEnabled = !predictionsEnabled;
  remember('predictions', predictionsEnabled ? 'on' : 'off');
  predictionToggle.setAttribute('aria-checked', String(predictionsEnabled));
  if (!predictionsEnabled) discardPrediction();
};

function discardPrediction() {
  if (!prediction) return;
  prediction.controller.abort();
  prediction = null;
  $('prediction').hidden = true;
  $('prompt').parentElement.classList.remove('has-prediction');
  $('predictionText').textContent = $('predictionHint').textContent = '';
}

function offeredFollowup(content) {
  // Other providers can offer an explicit next step without another model call.
  const last = content.slice(-200).replace(/\*\*/g, '').trim();
  const offer =
    /(?:要不要我|需要我|要我|我(?:还|也)?可以)(?:再|继续|直接|帮你|给你|为你|顺便)*([^。？！!?\n，,]{2,32}?)(?:吗|么)?[。？！!?]?$/.exec(
      last,
    );
  if (
    !offer ||
    !/(?:示例|例子|解释|分析|说明|对比|比较|清单|图表|表格|总结|整理|步骤|思路|方案|演示|举例|代码|样例)/.test(
      offer[1],
    )
  )
    return '';
  const action = offer[1].replace(/^给你/, '').replace(/^帮你/, '');
  return /^(?:一|两|几|\d|个|更|详细的|完整的|具体的)/.test(action) ? '给我' + action : '请' + action;
}

async function showPrediction(job, reply) {
  job.started = true;
  const text = offeredFollowup(reply.content);
  if (prediction !== job) return;
  const value = typeof text === 'string' ? text.trim() : '';
  if (
    !value ||
    value.length > 120 ||
    /[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/.test(value) ||
    /^(?:NONE|N\/A|null|无|无需回复|同意|确认|批准|允许)[。.!]?$/i.test(value) ||
    /(?:密码|令牌|授权|验证码|私钥|删除|清空|转账|付款|密钥|https?:\/\/)/i.test(value) ||
    value === active?.messages?.at(-2)?.content
  )
    return discardPrediction();
  $('predictionText').textContent = value;
  $('predictionHint').textContent = '预回复：' + value + '。按 Tab 填入草稿，按 Esc 忽略。';
  $('prompt').parentElement.classList.add('has-prediction');
  $('prediction').hidden = false;
}

function syncPrediction(stream, hasDraft) {
  if (!prediction) return;
  const reply = active?.messages?.at(-1);
  if (
    !owner ||
    hasDraft ||
    !$('webStatus').hidden ||
    mode !== prediction.mode ||
    active?.id !== prediction.id ||
    reply?.requestId !== prediction.requestId ||
    reply.error ||
    stream?.stopRequested
  )
    return discardPrediction();
  if (!stream && !reply.pending && reply.content && !prediction.started) {
    void showPrediction(prediction, reply);
  }
}

function acceptPrediction() {
  const box = $('prompt');
  if (!prediction || $('prediction').hidden || box.value || streamFor()) return;
  const text = $('predictionText').textContent;
  discardPrediction();
  box.value = text;
  box.oninput();
  box.focus({ preventScroll: true });
  box.setSelectionRange(text.length, text.length);
}
$('acceptPrediction').onclick = acceptPrediction;
$('dismissPrediction').onclick = () => {
  discardPrediction();
  $('prompt').focus({ preventScroll: true });
};
$('prompt').addEventListener('compositionstart', discardPrediction);

function refreshSend() {
  const stream = streamFor();
  const needsGrant = !$('webStatus').hidden;
  const hasDraft = !!($('prompt').value || refs.length || draftImages.length || draftPastes.length);
  syncPrediction(stream, hasDraft);
  $('copyDraft').hidden = !needsGrant || !hasDraft || !!stream;
  $('webActions').hidden = !needsGrant || !!stream;
  $('send').hidden = needsGrant && !stream;
  $('send').disabled =
    !stream &&
    ((!$('prompt').value.trim() && !refs.length && !draftImages.length && !draftPastes.length) ||
      !models.some((m) => m.id === model));
  const label = stream ? '停止生成' : '发送消息';
  if ($('send').title !== label) {
    $('send').innerHTML = icon(stream ? 'stop' : 'send');
    $('send').setAttribute('aria-label', label);
    $('send').title = label;
  }
}
$('prompt').oninput = () => {
  updateContextMeter();
  storeDraft();
  sizePrompt();
};
$('prompt').onkeydown = (e) => {
  if (!$('webStatus').hidden) return;
  if (
    prediction &&
    !$('prediction').hidden &&
    !e.isComposing &&
    e.keyCode !== 229 &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.shiftKey &&
    !e.altKey &&
    (e.key === 'Tab' || e.key === 'Escape')
  ) {
    e.preventDefault();
    e.stopPropagation();
    if (e.key === 'Tab') acceptPrediction();
    else discardPrediction();
    return;
  }
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.keyCode !== 229 && !small()) {
    e.preventDefault();
    if (!streamFor()) $('compose').requestSubmit();
  }
};
async function consume(rsp, cb, onAccepted) {
  const reader = rsp.body.pipeThrough(new TextDecoderStream()).getReader();
  let pending = '',
    data = [],
    ended = false,
    finished = false;
  function line(value) {
    if (value.startsWith('data:')) data.push(value.slice(5).trimStart());
    if (value !== '' || !data.length) return;
    const text = data.join('\n');
    data = [];
    if (text === '[DONE]') {
      ended = true;
      return;
    }
    const chunk = JSON.parse(text);
    if (chunk.error)
      throw new Error(
        typeof chunk.error.message === 'string' ? chunk.error.message : '上游在生成时返回错误。',
      );
    if (chunk.usage && typeof chunk.usage === 'object') {
      cb({ __usage: chunk.usage });
    }
    const choice = chunk.choices?.[0];
    if (choice) {
      cb(choice.delta || {});
      if (choice.finish_reason) finished = true;
    }
  }
  try {
    while (!ended) {
      const part = await reader.read();
      if (part.done) break;
      pending += part.value;
      let n;
      while ((n = pending.indexOf('\n')) >= 0) {
        line(pending.slice(0, n).replace(/\r$/, ''));
        pending = pending.slice(n + 1);
      }
    }
    if (pending) line(pending.replace(/\r$/, ''));
    line('');
    if (!ended && !finished) throw new Error('连接提前结束，已保留收到的文字。');
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}
$('compose').onsubmit = async (e) => {
  e.preventDefault();
  const stream = streamFor();
  if (stream) {
    discardPrediction();
    stream.stopRequested = true;
    try {
      await api('chat/stop', { id: active.id, requestId: stream.requestId });
      if (!streams.has(active?.id)) await refreshHistory(true);
    } catch (err) {
      $('notice').textContent = err.message;
    }
    return;
  }
  const typedPrompt = $('prompt').value.trim();
  const pastedList = draftPastes.slice();
  const pastedBlock = pastedList
    .map((p, idx) => (pastedList.length > 1 ? `【粘贴内容 ${idx + 1}（${p.lines} 行）】\n${p.text}` : p.text))
    .join('\n\n');
  const prompt =
    [typedPrompt, pastedBlock].filter(Boolean).join('\n\n') ||
    (draftImages.length ? '请查看附带的图片。' : refs.length ? '请阅读所引用的工作区资料。' : '');
  if (!$('webStatus').hidden) {
    $('notice').textContent = '草稿已保留，网页连接恢复后可以发送。';
    $('prompt').focus();
    return;
  }
  if (!prompt || !models.some((m) => m.id === model)) return;
  navigation++;
  rememberModel(model);
  const requestMode = mode;
  const t = active || { id: crypto.randomUUID(), mode, title: prompt.slice(0, 42), messages: [] };
  // Move the draft's selected notes before rendering creates the new thread's empty bucket.
  const mounts = getActiveMountsPayload(t.id);
  const appendAtTail = active === t && afterVisible === t.messages.length;
  const baseCount = t.messages.length;
  const requestId = crypto.randomUUID();
  const selected = models.find((x) => x.id === model);
  const effectiveEffort = effort || selected?.defaultEffort;
  const m = {
    role: 'assistant',
    content: '',
    thinking: '',
    pending: true,
    requestId,
    label:
      displayModelName(selected?.name || model) + (effectiveEffort ? ' · ' + levelName(effectiveEffort) : ''),
  };
  const sentImages = draftImages.slice();
  const user = {
    role: 'user',
    content: prompt,
    ...(refs.length ? { refs: refs.slice() } : {}),
    ...(sentImages.length ? { images: sentImages } : {}),
  };
  draftImages = [];
  renderDraftImages();
  t.messages.push(user, m);
  t.updated = Date.now();
  t.model = model;
  t.effort = effort;
  tabSave(draftKey(), '');
  active = t;
  imageSlot = draftKey();
  tabSave('active.' + mode, t.id);
  records.set(t.id, t);
  const ac = new AbortController();
  ac.requestId = requestId;
  let rejected = false;
  streams.set(t.id, ac);
  stick = true;
  $('prompt').value = '';
  refs = [];
  renderRefs();
  draftPastes = [];
  renderDraftPastes();
  $('prompt').oninput();
  if (predictionsEnabled) {
    prediction = { id: t.id, requestId, mode: requestMode, controller: new AbortController() };
  }
  if (!small() && document.activeElement === $('send')) $('prompt').focus({ preventScroll: true });
  $('notice').textContent = '';
  updateHistory();
  if (appendAtTail) {
    $('messages').append(renderRange(afterVisible, t.messages.length));
    afterVisible = t.messages.length;
    updatePageButtons();
    $('scroll').scrollTop = $('scroll').scrollHeight;
    updateJump();
  } else {
    showMessages();
  }
  try {
    const rsp = await api(
      'chat',
      {
        mode: requestMode,
        model,
        effort,
        mounts,
        id: t.id,
        requestId,
        baseCount,
        label: m.label,
        message: user,
      },
      ac.signal,
    );
    if (ac.stopRequested) await api('chat/stop', { id: t.id, requestId });
    ac.lastChunkAt = Date.now();
    await consume(
      rsp,
      (d) => {
        ac.lastChunkAt = Date.now();
        if (typeof d.content === 'string') m.content += d.content;
        if (d.__usage) {
          m.usage = d.__usage;
          updateContextMeter();
        }
        if (typeof d.reasoning_content === 'string') m.thinking += d.reasoning_content;
        paintLast(t);
      },
      () => {
        m.agentAccepted = true;
        paintLast(t);
      },
    );
    if (!m.content) m.error = '上游已结束，本次没有返回正文。';
  } catch (err) {
    const isTransportDrop = !ac.signal.aborted && !ac.stopRequested && !err.status;
    if (isTransportDrop) {
      catchupThreads.add(t.id);
      m.error = '';
      m.pending = true;
      if ($('notice')) {
        $('notice').classList.add('info');
        $('notice').textContent = '连接中断，正在自动同步服务端回复…';
      }
      scheduleThreadCatchup(t.id, 1200);
    } else {
      m.error = ac.signal.aborted ? '已停止生成。' : err.message;
    }
    if (err.status && err.status !== 401) {
      rejected = true;
      const slot = 'draft.' + requestMode + '.' + (baseCount ? t.id : 'new');
      tabSave(slot, JSON.stringify({ text: prompt, refs: user.refs || [] }));
      $('notice').textContent = err.message;
    }
  } finally {
    if (!catchupThreads.has(t.id)) m.pending = false;
    t.updated = Date.now();
    if (streams.get(t.id) === ac) streams.delete(t.id);
    if (active === t) {
      clearTimeout(paint);
      paint = 0;
      showLast(t);
    }
    updateHistory();
    refreshSend();
    if (owner) {
      try {
        await refreshHistory(true);
      } catch (err) {
        $('notice').textContent = err.message;
      }
      if (rejected && (!active || active.id === t.id)) restoreDraft();
    }
  }
};
async function setMode(which, initial = false, restoreThread = true) {
  if (mode !== which) discardPrediction();
  predictionToggle.title = '根据回复末尾的明确提议，在本机生成下一句建议';
  navigation++;
  closeMenu();
  focusReading(false);
  const url = new URL(location.href);
  url.hash = which === 'chat' ? '' : which;
  if (url.href !== location.href) window.history.replaceState(null, '', url);
  if (mode !== which || initial) {
    if (!initial) views.set(mode, { model, effort });
    const restored = views.get(which);
    mode = which;
    const selected = records.get(tabValue('active.' + which));
    active = selected && !selected._summary && (selected.mode || 'chat') === which ? selected : null;
    model = restored?.model || active?.model || saved(pref('model')) || '';
    effort = restored?.effort ?? active?.effort ?? saved(pref('effort')) ?? '';
    restoreDraft();
    if ($('chooser').open) $('chooser').close();
  }
  mode = which;
  const turn = ++modeSeq;
  models = [];
  stick = true;
  showConnection(false);
  $('pickModel').disabled = true;
  $('pickEffort').disabled = true;
  $('modelName').textContent = '加载模型…';
  $('refreshConnection').disabled = false;
  $('notice').textContent = '';
  $('work').hidden = false;
  $('libraryPane').hidden = true;
  $('libraryOpen').classList.remove('active');
  if (small()) side(false);
  $('work').setAttribute('aria-label', modeNames[which] + ' 对话');
  $('history').setAttribute('aria-label', modeNames[which] + ' 对话历史');
  const restoredThread = records.get(tabValue('active.' + which));
  if (restoreThread && restoredThread?._summary && restoredThread.mode === which)
    await visitThread(restoredThread);
  if (turn !== modeSeq || !owner) return;
  showMessages();
  updateHistory();
  updatePickers();
  try {
    await loadModels();
  } catch (err) {
    if (turn === modeSeq) {
      showConnection(true, '暂时无法读取模型目录，可以稍后检查连接。');
      refreshSend();
      $('notice').textContent = err.message;
    }
  }
}
$('changeMode').onclick = () => pick('model');
async function checkWebConnection(manual = false) {
  if (!owner || $('webStatus').hidden || $('refreshConnection').disabled) return;
  const seq = modeSeq;
  $('refreshConnection').disabled = true;
  try {
    await loadModels(manual);
    if (seq !== modeSeq || !owner) return;
    if ($('webStatus').hidden) $('notice').textContent = '';
    else if (manual) $('notice').textContent = '网页连接仍不可用，草稿会保留。';
  } catch (err) {
    if (seq === modeSeq && owner) $('notice').textContent = err.message;
  } finally {
    if (seq === modeSeq) $('refreshConnection').disabled = false;
  }
}
$('refreshConnection').onclick = () => checkWebConnection(true);
window.addEventListener('focus', () => checkWebConnection());
function syncVisible() {
  if (owner && !document.hidden) {
    flushDrafts();
    refreshHistory().catch((err) => {
      if (owner) $('notice').textContent = err.message;
    });
  }
}
window.addEventListener('focus', syncVisible);
window.addEventListener('pagehide', flushDrafts);
setInterval(syncVisible, 6000);
const catchupThreads = new Set();
let catchupTimer = null;
let hiddenAt = 0;

async function catchupActiveThread() {
  if (!owner || document.hidden || !active?.id) return;
  const tid = active.id;
  // Rescue zombie SSE stream that stopped receiving chunks while device was locked/backgrounded
  const liveAc = streams.get(tid);
  if (liveAc && hiddenAt && Date.now() - (liveAc.lastChunkAt || 0) > 10000) {
    catchupThreads.add(tid);
    try {
      liveAc.abort();
    } catch {}
    streams.delete(tid);
  }
  const lastMsg = active.messages?.at(-1);
  if (!catchupThreads.has(tid) && !lastMsg?.pending) return;
  try {
    const loaded = await ensureThreadLoaded({ id: tid, _summary: true });
    if (!loaded || active?.id !== tid) return;
    records.set(tid, loaded);
    active = loaded;
    const stillPending = Boolean(loaded.messages?.at(-1)?.pending);
    if (!stillPending) {
      catchupThreads.delete(tid);
      if ($('notice') && /正在自动同步/.test($('notice').textContent || '')) {
        $('notice').textContent = '';
      }
    } else {
      scheduleThreadCatchup(tid, 2500);
    }
    showMessages();
    updateHistory();
    refreshSend();
  } catch {
    if (catchupThreads.has(tid)) scheduleThreadCatchup(tid, 3000);
  }
}

function scheduleThreadCatchup(tid, delay = 2000) {
  clearTimeout(catchupTimer);
  catchupTimer = setTimeout(() => {
    if (!document.hidden && active?.id === tid) catchupActiveThread();
  }, delay);
}

function onForegroundResume() {
  checkWebConnection();
  syncVisible();
  if (active?.id) {
    const lastMsg = active.messages?.at(-1);
    if (catchupThreads.has(active.id) || lastMsg?.pending || streams.has(active.id)) {
      scheduleThreadCatchup(active.id, 350);
    }
  }
}

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    onForegroundResume();
    hiddenAt = 0;
  } else {
    hiddenAt = Date.now();
    flushDrafts();
  }
});
window.addEventListener('pageshow', (e) => {
  if (e.persisted) onForegroundResume();
});
window.addEventListener('online', onForegroundResume);
$('copyDraft').onclick = () => {
  const draft = messageForModel({ role: 'user', content: $('prompt').value, refs });
  return copyText($('copyDraft'), draft.content);
};

function renderDraftImages() {
  const tray = $('draftImages');
  if (!tray) return;
  tray.replaceChildren();
  tray.hidden = !draftImages.length;
  draftImages.forEach((img, i) => {
    const box = elem('div', 'draft-thumb');
    const el = document.createElement('img');
    el.src = img.url;
    el.alt = img.name || '待发送图片';
    const del = elem('button', '', '×');
    del.type = 'button';
    del.title = '移除图片';
    del.onclick = () => {
      draftImages.splice(i, 1);
      renderDraftImages();
      refreshSend();
    };
    box.append(el, del);
    tray.append(box);
  });
}
function compressImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('读取图片失败。'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('无法解析图片格式。'));
      img.onload = () => {
        const maxSide = 1600;
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          const scale = maxSide / Math.max(width, height);
          width = Math.round(width * scale);
          height = Math.round(height * scale);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const mime = file.type === 'image/png' && file.size < 400000 ? 'image/png' : 'image/jpeg';
        const url = canvas.toDataURL(mime, 0.86);
        resolve({ name: file.name || 'screenshot.jpg', url });
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
async function addImageFiles(fileList) {
  const targetSlot = draftKey();
  const files = Array.from(fileList || []).filter((f) => f.type && f.type.startsWith('image/'));
  if (!files.length) return;
  for (const f of files) {
    if (draftImages.length >= 6) {
      $('notice').textContent = '单条消息最多附带 6 张图片。';
      break;
    }
    try {
      const item = await compressImageFile(f);
      if (targetSlot !== draftKey() || !owner) return;
      draftImages.push(item);
    } catch (err) {
      $('notice').textContent = err.message;
    }
  }
  renderDraftImages();
  refreshSend();
}
if ($('attachImage') && $('imageInput')) {
  $('attachImage').onclick = () => $('imageInput').click();
  $('imageInput').onchange = () => {
    addImageFiles($('imageInput').files);
    $('imageInput').value = '';
  };
}
if ($('work')) {
  $('work').addEventListener('dragover', (e) => {
    if (!e.dataTransfer?.types?.includes('Files')) return;
    e.preventDefault();
    $('compose')?.classList.add('drag-over');
  });
  $('work').addEventListener('dragleave', (e) => {
    if (!e.relatedTarget || !$('work').contains(e.relatedTarget)) $('compose')?.classList.remove('drag-over');
  });
  $('work').addEventListener('drop', (e) => {
    $('compose')?.classList.remove('drag-over');
    const files = e.dataTransfer?.files;
    if (files?.length && Array.from(files).some((f) => f.type?.startsWith('image/'))) {
      e.preventDefault();
      addImageFiles(files);
    }
  });
}
let draftPastes = [];
function renderDraftPastes() {
  const tray = $('draftPastes');
  if (!tray) return;
  tray.replaceChildren();
  tray.hidden = !draftPastes.length;
  draftPastes.forEach((item, idx) => {
    const chip = document.createElement('span');
    chip.className = 'ref-chip paste-chip';
    const label = document.createElement('button');
    label.type = 'button';
    label.className = 'paste-expand';
    const sizeText = item.chars >= 1000 ? (item.chars / 1000).toFixed(1) + 'k 字' : item.chars + ' 字';
    label.textContent = `📋 ${item.title} · ${item.lines} 行 · ${sizeText}`;
    label.title = '点击展开到输入框编辑';
    label.onclick = () => {
      const box = $('prompt');
      const cur = box.value;
      box.value = cur ? cur + (cur.endsWith('\n') ? '' : '\n\n') + item.text : item.text;
      draftPastes.splice(idx, 1);
      renderDraftPastes();
      box.oninput();
      refreshSend();
      box.focus();
    };
    const rm = document.createElement('button');
    rm.type = 'button';
    rm.className = 'ref-x';
    rm.textContent = '×';
    rm.title = '移除粘贴内容';
    rm.onclick = () => {
      draftPastes.splice(idx, 1);
      renderDraftPastes();
      updateContextMeter();
      refreshSend();
    };
    chip.append(label, rm);
    tray.append(chip);
  });
}
$('prompt').addEventListener('paste', (e) => {
  const items = e.clipboardData?.items;
  if (!items) return;
  const imgs = [];
  for (const it of items) {
    if (it.kind === 'file' && it.type.startsWith('image/')) {
      const f = it.getAsFile();
      if (f) imgs.push(f);
    }
  }
  if (imgs.length) {
    e.preventDefault();
    addImageFiles(imgs);
    return;
  }
  const text = e.clipboardData?.getData('text/plain') || '';
  if (!text) return;
  const lineCount = text.split(/\r?\n/).length;
  if (lineCount >= 12 || text.length >= 800) {
    e.preventDefault();
    const firstLine = (text.split(/\r?\n/).find((l) => l.trim()) || '粘贴文本').trim();
    const title = firstLine.length > 18 ? firstLine.slice(0, 18) + '…' : firstLine;
    draftPastes.push({ id: crypto.randomUUID(), title, lines: lineCount, chars: text.length, text });
    renderDraftPastes();
    updateContextMeter();
    refreshSend();
  }
});
async function editAndResend(userIdx) {
  if (!active || streams.has(active.id)) return;
  const target = active.messages[userIdx];
  if (!target || target.role !== 'user') return;
  focusReading(false);
  const ticket = ++navigation;
  try {
    const res = await (await api('history/truncate', { id: active.id, keepCount: userIdx })).json();
    if (ticket !== navigation || !owner) return;
    if (res.cursor) historyCursor = Math.max(historyCursor, res.cursor);
    if (res.thread) {
      records.set(res.thread.id, res.thread);
      active = res.thread;
    }
    $('prompt').value = target.content || '';
    refs = Array.isArray(target.refs) ? target.refs.slice() : [];
    draftImages = Array.isArray(target.images) ? target.images.slice() : [];
    renderRefs();
    renderDraftImages();
    showMessages();
    updateHistory();
    $('prompt').oninput();
    $('prompt').focus();
  } catch (err) {
    $('notice').textContent = err.message;
  }
}
async function regenerateAt(assistantIdx) {
  if (!active || streams.has(active.id)) return;
  let userIdx = assistantIdx - 1;
  while (userIdx >= 0 && active.messages[userIdx]?.role !== 'user') userIdx--;
  if (userIdx < 0) return;
  const userMsg = active.messages[userIdx];
  focusReading(false);
  const ticket = ++navigation;
  try {
    const res = await (await api('history/truncate', { id: active.id, keepCount: userIdx })).json();
    if (ticket !== navigation || !owner) return;
    if (res.cursor) historyCursor = Math.max(historyCursor, res.cursor);
    if (res.thread) {
      records.set(res.thread.id, res.thread);
      active = res.thread;
    }
    $('prompt').value = userMsg.content || '';
    refs = Array.isArray(userMsg.refs) ? userMsg.refs.slice() : [];
    draftImages = Array.isArray(userMsg.images) ? userMsg.images.slice() : [];
    renderRefs();
    renderDraftImages();
    showMessages();
    refreshSend();
    $('compose').requestSubmit();
  } catch (err) {
    $('notice').textContent = err.message;
  }
}
if ($('summarizeThread')) {
  $('summarizeThread').onclick = async () => {
    if (!active || streams.has(active.id)) return;
    const btn = $('summarizeThread');
    const labelEl = btn.querySelector('span');
    const oldText = labelEl ? labelEl.textContent : btn.textContent;
    btn.disabled = true;
    syncTopTools();
    if (labelEl) labelEl.textContent = '总结中…';
    $('notice').textContent = '';
    try {
      const ticket = navigation;
      const res = await (await api('chat/summarize', { id: active.id }, AbortSignal.timeout?.(65000))).json();
      if (ticket !== navigation || !owner) return;
      newChat();
      $('prompt').value =
        `【前情摘要 · 来自「${res.title || '上一段对话'}」】\n${res.summary}\n\n请基于以上前情继续：`;
      $('prompt').oninput();
      $('prompt').focus();
      $('notice').textContent = '已生成前情摘要并填入新对话，可直接发送或补充后发送。';
    } catch (err) {
      $('notice').textContent = err.message;
    } finally {
      btn.disabled = false;
      syncTopTools();
      if (labelEl) labelEl.textContent = oldText;
    }
  };
}

async function enter() {
  owner = true;
  $('desk').inert = false;
  $('pickModel').disabled = true;
  $('pickEffort').disabled = true;
  $('access').hidden = true;
  $('desk').hidden = false;
  const requested = location.hash.slice(1);
  const targetMode = 'chat';
  const epoch = ++loginEpoch;
  let historyError = '';
  const modePromise = setMode(targetMode, true);
  const draftsPromise = api('drafts?tab=' + encodeURIComponent(tabId))
    .then((r) => r.json())
    .then((drafts) => {
      if (!owner || epoch !== loginEpoch) return;
      for (const [slot, value] of Object.entries(drafts)) {
        if (!volatileTabValues.has(slot)) volatileTabValues.set(slot, value);
      }
      restoreDraft();
    })
    .catch(() => {});
  const historyPromise = refreshHistory(true).catch((err) => {
    historyError = err.message;
  });
  if (requested === 'workspace') openWorkspace();
  await Promise.all([modePromise, draftsPromise, historyPromise]);
  const restoredThread = records.get(tabValue('active.' + mode));
  if (owner && epoch === loginEpoch && !active && restoredThread?.mode === mode)
    await visitThread(restoredThread);
  if (!owner || epoch !== loginEpoch) return;
  if (historyError) $('notice').textContent = historyError;
}
$('loginForm').onsubmit = async (e) => {
  e.preventDefault();
  const submit = e.currentTarget.querySelector('button');
  submit.disabled = true;
  try {
    await api('login', { password: $('password').value });
    $('password').value = '';
    await enter();
  } catch (err) {
    $('loginError').textContent = err.message;
  } finally {
    submit.disabled = false;
  }
};
$('logout').onclick = async () => {
  try {
    await flushDrafts();
    await api('logout', {});
    showAccess();
  } catch (e) {
    $('notice').textContent = e.message;
  }
};
// === Knowledge Library & Per-Conversation Visual Mounting ===
const mountsByThread = new Map();
let mountPopQuery = '';
let mountPopIdx = 0;
let atTriggerRange = null;

function activeMountBucketKey(explicitId) {
  return explicitId || active?.id || '__new__';
}
function getActiveMountsMap(explicitId) {
  const k = activeMountBucketKey(explicitId);
  if (!mountsByThread.has(k)) mountsByThread.set(k, new Map());
  return mountsByThread.get(k);
}
function clearNewMounts() {
  mountsByThread.delete('__new__');
}
function getActiveMountsPayload(targetThreadId) {
  if (targetThreadId && !mountsByThread.has(targetThreadId) && mountsByThread.has('__new__')) {
    mountsByThread.set(targetThreadId, new Map(mountsByThread.get('__new__')));
    mountsByThread.delete('__new__');
  }
  const map = getActiveMountsMap(targetThreadId);
  return [...map.values()].map(({ type, id }) => ({ type, id }));
}
function isItemMounted(type, id) {
  return getActiveMountsMap().has(type + ':' + id);
}
function toggleMountItem(item) {
  const key = item.type + ':' + item.id;
  const map = getActiveMountsMap();
  if (map.has(key)) map.delete(key);
  else map.set(key, { type: item.type, id: item.id, label: item.label, icon: item.icon || '📌' });
  renderMountBar();
  libraryCtl?.renderMountsChanged();
}
function renderMountBar() {
  const bar = $('mountBar');
  const cntEl = $('mountCount');
  const navBadge = $('libraryMountBadge');
  const map = getActiveMountsMap();
  const list = [...map.values()];
  if (cntEl) {
    cntEl.hidden = !list.length;
    cntEl.textContent = String(list.length);
  }
  if (navBadge) {
    navBadge.hidden = !list.length;
    navBadge.textContent = String(list.length);
  }
  if ($('openMount')) $('openMount').classList.toggle('has-mounts', list.length > 0);
  if (!bar) return;
  bar.replaceChildren();
  bar.hidden = !list.length;
  for (const it of list) {
    const chip = document.createElement('span');
    chip.className = 'ref-chip mount-chip mount-type-' + it.type;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'mount-chip-open';
    btn.textContent = `${it.icon || '📌'} ${it.label}`;
    btn.title = '点击在知识图书馆中查看或编辑';
    btn.onclick = () => {
      openLibrary({ select: { type: it.type, id: it.id } });
    };
    const rm = document.createElement('button');
    rm.type = 'button';
    rm.className = 'ref-x';
    rm.textContent = '×';
    rm.title = '从当前对话卸载';
    rm.onclick = () => toggleMountItem(it);
    chip.append(btn, rm);
    bar.append(chip);
  }
}

const libraryCtl = $('libraryPane')
  ? bindLibrary({
      container: $('libraryPane'),
      api,
      isMounted: isItemMounted,
      onToggleMount: toggleMountItem,
      onClose: () => closeLibrary(),
      onOpenWorkspace: () => {
        closeLibrary();
        openWorkspace();
      },
      onDataChanged: () => {
        if ($('mountPopover') && !$('mountPopover').hidden) renderMountPopover();
      },
    })
  : null;

async function openLibrary(opts = {}) {
  if (!libraryCtl || !owner) return;
  closeMountPopover();
  closeMenu();
  if (small()) side(false);
  if ($('work')) $('work').hidden = true;
  if ($('libraryPane')) $('libraryPane').hidden = false;
  if ($('libraryOpen')) $('libraryOpen').classList.add('active');
  try {
    await libraryCtl.open(opts);
  } catch (err) {
    if ($('notice')) $('notice').textContent = err.message || '加载知识图书馆失败。';
  }
}
function closeLibrary() {
  if ($('libraryPane')) $('libraryPane').hidden = true;
  if ($('libraryOpen')) $('libraryOpen').classList.remove('active');
  $('work').hidden = false;
}

if ($('libraryOpen')) {
  $('libraryOpen').onclick = () => {
    if ($('libraryPane') && !$('libraryPane').hidden) closeLibrary();
    else openLibrary();
  };
}

function getMountCandidates(q) {
  const query = String(q || '')
    .trim()
    .toLowerCase();
  const out = [];
  const libItems = libraryCtl ? libraryCtl.getCatalogItems() : [];
  for (const it of libItems) {
    if (query && !it.search.includes(query)) continue;
    out.push({
      type: it.type,
      id: it.id,
      icon: it.icon,
      label: it.title,
      sub: it.subtitle,
      group: '知识笔记',
    });
  }
  return out.slice(0, 28);
}

function closeMountPopover() {
  const pop = $('mountPopover');
  if (pop) pop.hidden = true;
  if ($('openMount')) $('openMount').setAttribute('aria-expanded', 'false');
  atTriggerRange = null;
  mountPopQuery = '';
  mountPopIdx = 0;
}

function applyMountPick(cand) {
  toggleMountItem(cand);
  if (atTriggerRange) {
    const box = $('prompt');
    const v = box.value;
    box.value = v.slice(0, atTriggerRange.start) + v.slice(atTriggerRange.end);
    box.selectionStart = box.selectionEnd = atTriggerRange.start;
    box.oninput();
    closeMountPopover();
    box.focus();
  } else {
    renderMountPopover();
  }
}

function renderMountPopover() {
  const pop = $('mountPopover');
  if (!pop) return;
  const cands = getMountCandidates(mountPopQuery);
  if (mountPopIdx >= cands.length) mountPopIdx = Math.max(0, cands.length - 1);
  pop.replaceChildren();

  if (!atTriggerRange) {
    const searchWrap = document.createElement('div');
    searchWrap.className = 'mp-search-wrap';
    const inp = document.createElement('input');
    inp.className = 'mp-search';
    inp.type = 'search';
    inp.placeholder = '搜索知识笔记…';
    inp.value = mountPopQuery;
    inp.oninput = () => {
      mountPopQuery = inp.value;
      mountPopIdx = 0;
      renderMountPopoverList(listBox, getMountCandidates(mountPopQuery));
    };
    inp.onkeydown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeMountPopover();
      }
    };
    searchWrap.append(inp);
    pop.append(searchWrap);
    setTimeout(() => inp.focus(), 10);
  } else {
    const hint = document.createElement('div');
    hint.className = 'mp-at-hint';
    hint.textContent = mountPopQuery
      ? `正在筛选「@${mountPopQuery}」· 回车挂载`
      : '选择要挂载到当前对话的资料 · ↑↓ 选择 · 回车挂载';
    pop.append(hint);
  }

  const listBox = document.createElement('div');
  listBox.className = 'mp-list';
  renderMountPopoverList(listBox, cands);
  pop.append(listBox);

  const foot = document.createElement('div');
  foot.className = 'mp-foot';
  const libBtn = document.createElement('button');
  libBtn.type = 'button';
  libBtn.className = 'mp-lib-link';
  libBtn.textContent = '📚 打开知识图书馆管理 / 新增资料 →';
  libBtn.onclick = () => openLibrary();
  foot.append(libBtn);
  pop.append(foot);
}

function renderMountPopoverList(listBox, cands) {
  listBox.replaceChildren();
  if (!cands.length) {
    const empty = document.createElement('div');
    empty.className = 'mp-empty';
    empty.textContent = '没有匹配的资料，可在知识图书馆中新建。';
    listBox.append(empty);
    return;
  }
  cands.forEach((c, idx) => {
    const mounted = isItemMounted(c.type, c.id);
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'mp-row' + (idx === mountPopIdx ? ' active' : '') + (mounted ? ' mounted' : '');
    const left = document.createElement('span');
    left.className = 'mp-row-main';
    const title = document.createElement('strong');
    title.textContent = `${c.icon} ${c.label}`;
    const sub = document.createElement('small');
    sub.textContent = c.sub || c.group;
    left.append(title, sub);
    const right = document.createElement('span');
    right.className = 'mp-row-state';
    right.textContent = mounted ? '✓ 已挂载' : c.group;
    row.append(left, right);
    row.onmousedown = (e) => {
      e.preventDefault();
      applyMountPick(c);
    };
    listBox.append(row);
  });
}

async function openMountPopover(fromAt = false) {
  discardPrediction();
  const pop = $('mountPopover');
  if (!pop || !owner) return;
  if (!fromAt && !pop.hidden && !atTriggerRange) {
    closeMountPopover();
    return;
  }
  if (!fromAt) {
    atTriggerRange = null;
    mountPopQuery = '';
  }
  mountPopIdx = 0;
  pop.hidden = false;
  if ($('openMount')) $('openMount').setAttribute('aria-expanded', 'true');
  if (libraryCtl && !libraryCtl.getCatalogItems().length) {
    libraryCtl
      .refresh()
      .then(() => {
        if (!pop.hidden) renderMountPopover();
      })
      .catch(() => {});
  }
  renderMountPopover();
}

if ($('openMount')) {
  $('openMount').onclick = (e) => {
    e.stopPropagation();
    openMountPopover(false);
  };
}

$('prompt').addEventListener('input', () => {
  const box = $('prompt');
  const pos = box.selectionStart || 0;
  const before = box.value.slice(0, pos);
  const m = /(?:^|\s)@([^\s@]{0,24})$/.exec(before);
  if (m) {
    const start = pos - m[1].length - 1;
    atTriggerRange = { start, end: pos };
    mountPopQuery = m[1];
    mountPopIdx = 0;
    openMountPopover(true);
  } else if (atTriggerRange) {
    closeMountPopover();
  }
});

$('prompt').addEventListener(
  'keydown',
  (e) => {
    const pop = $('mountPopover');
    if (!pop || pop.hidden || !atTriggerRange) return;
    const cands = getMountCandidates(mountPopQuery);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      mountPopIdx = cands.length ? (mountPopIdx + 1) % cands.length : 0;
      renderMountPopover();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      mountPopIdx = cands.length ? (mountPopIdx - 1 + cands.length) % cands.length : 0;
      renderMountPopover();
    } else if (e.key === 'Enter' && !e.shiftKey && cands.length) {
      e.preventDefault();
      e.stopImmediatePropagation();
      applyMountPick(cands[mountPopIdx] || cands[0]);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      closeMountPopover();
    }
  },
  true,
);

document.addEventListener('click', (e) => {
  const pop = $('mountPopover');
  if (!pop || pop.hidden) return;
  if (pop.contains(e.target) || $('openMount')?.contains(e.target) || $('prompt')?.contains(e.target)) return;
  closeMountPopover();
});

setTimeout(() => {
  if (owner && libraryCtl) libraryCtl.refresh().catch(() => {});
}, 2500);

try {
  const session = await (await api('session')).json();
  if (session.demo) {
    $('password').value = 'tide-demo';
    document.querySelector('label[for="password"]').textContent = '离线演示 · 已填入临时密码';
  }
  if (session.authenticated) await enter();
  else showAccess();
} catch {
  showAccess('暂时无法连接网站，请稍后再试。');
}

(() => {
  const el = document.getElementById('notice');
  if (!el || el.__noticeInfoGuard) return;
  el.__noticeInfoGuard = true;
  new MutationObserver(() => {
    const txt = (el.textContent || '').trim();
    if (!txt) {
      el.classList.remove('info');
      return;
    }
    const isCalm = /^已选择|^已切换|^已保存|^已复制/.test(txt);
    el.classList.toggle('info', isCalm);
  }).observe(el, { childList: true, characterData: true, subtree: true });
})();
