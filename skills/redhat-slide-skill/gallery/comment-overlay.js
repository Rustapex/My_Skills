(function () {
  if (window.__rhCommentOverlay) return;
  window.__rhCommentOverlay = true;

  const SLIDE_PATH = decodeURI(location.pathname);
  const MARKER_RE = /^\s*@slide-comment\s+id="(c-[a-f0-9]+)"\s+ts="([^"]+)"\s+text="([A-Za-z0-9_\-]+={0,2})"\s*$/;

  let active = false;
  let currentHover = null;
  let currentSelected = null;

  const style = document.createElement('style');
  style.setAttribute('data-rh-co', '');
  style.textContent = `
    .__rh-co-hover { outline: 2px dashed #ee0000 !important; outline-offset: 2px !important; cursor: pointer !important; }
    .__rh-co-selected { outline: 2px solid #ee0000 !important; outline-offset: 2px !important; }
    .__rh-co-pin {
      position: absolute; width: 20px; height: 20px; background: #ee0000; color: #fff;
      border-radius: 50%; font: 700 11px -apple-system, sans-serif;
      display: flex; align-items: center; justify-content: center;
      cursor: pointer; z-index: 99998; box-shadow: 0 2px 6px rgba(0,0,0,.3);
      transform: translate(-50%, -50%);
    }
    .__rh-co-input-wrap {
      position: fixed; bottom: 16px; left: 50%; transform: translateX(-50%);
      background: #fff; border: 2px solid #ee0000; border-radius: 8px;
      padding: 12px; box-shadow: 0 6px 20px rgba(0,0,0,.25);
      z-index: 99999; width: min(420px, 92vw); font: 13px -apple-system, sans-serif;
    }
    .__rh-co-input-wrap .__rh-co-target { font-size: 11px; color: #666; margin-bottom: 6px; }
    .__rh-co-input-wrap textarea {
      width: 100%; min-height: 64px; border: 1px solid #ddd; border-radius: 4px;
      padding: 6px 8px; font: 13px inherit; resize: vertical; box-sizing: border-box;
    }
    .__rh-co-input-wrap .__rh-co-actions { display: flex; gap: 8px; justify-content: flex-end; margin-top: 8px; }
    .__rh-co-input-wrap button {
      padding: 6px 12px; border: none; border-radius: 4px; cursor: pointer;
      font: 600 12px inherit;
    }
    .__rh-co-input-wrap .__rh-co-save { background: #ee0000; color: #fff; }
    .__rh-co-input-wrap .__rh-co-cancel { background: #eee; color: #333; }
    .__rh-co-toast {
      position: fixed; top: 16px; right: 16px; background: #1a1a1a; color: #fff;
      padding: 8px 14px; border-radius: 4px; font: 12px -apple-system, sans-serif;
      z-index: 99999; box-shadow: 0 4px 12px rgba(0,0,0,.25);
    }
  `;
  document.documentElement.appendChild(style);

  function isCandidate(el) {
    if (!el || el.nodeType !== 1) return false;
    if (el === document.body || el === document.documentElement) return false;
    if (el.classList && el.classList.contains('__rh-co-pin')) return false;
    if (el.closest && el.closest('.__rh-co-input-wrap')) return false;
    return true;
  }

  function getSelector(el) {
    const parts = [];
    let cur = el;
    while (cur && cur !== document.body && cur !== document.documentElement) {
      let part = cur.nodeName.toLowerCase();
      if (cur.id) {
        parts.unshift(part + '#' + cur.id);
        break;
      }
      const parent = cur.parentNode;
      if (parent && parent.children) {
        const sibs = Array.from(parent.children).filter((c) => c.nodeName === cur.nodeName);
        if (sibs.length > 1) part += ':nth-of-type(' + (sibs.indexOf(cur) + 1) + ')';
      }
      parts.unshift(part);
      cur = cur.parentNode;
    }
    return parts.join(' > ');
  }

  function onMouseOver(e) {
    if (!active || !isCandidate(e.target)) return;
    if (currentHover && currentHover !== e.target) currentHover.classList.remove('__rh-co-hover');
    currentHover = e.target;
    currentHover.classList.add('__rh-co-hover');
    e.stopPropagation();
  }

  function onMouseOut(e) {
    if (!active || !e.target || !e.target.classList) return;
    e.target.classList.remove('__rh-co-hover');
  }

  function onClick(e) {
    if (!active || !isCandidate(e.target)) return;
    e.preventDefault();
    e.stopPropagation();
    select(e.target);
  }

  function select(el) {
    if (currentSelected) currentSelected.classList.remove('__rh-co-selected');
    currentSelected = el;
    el.classList.add('__rh-co-selected');
    showInput(el);
  }

  function showInput(el) {
    closeInput();
    const wrap = document.createElement('div');
    wrap.className = '__rh-co-input-wrap';
    const tag = el.nodeName.toLowerCase();
    const cls = el.className ? '.' + String(el.className).trim().split(/\s+/)[0] : '';
    wrap.innerHTML = `
      <div class="__rh-co-target">대상: <code>${tag}${cls}</code></div>
      <textarea placeholder="이 요소에 코멘트... (예: '빨갛게', '가운데 정렬', '폰트 키워')"></textarea>
      <div class="__rh-co-actions">
        <button class="__rh-co-cancel" type="button">취소 (Esc)</button>
        <button class="__rh-co-save" type="button">저장 (⌘↵)</button>
      </div>
    `;
    document.body.appendChild(wrap);
    const ta = wrap.querySelector('textarea');
    ta.focus();
    wrap.querySelector('.__rh-co-cancel').addEventListener('click', closeInput);
    wrap.querySelector('.__rh-co-save').addEventListener('click', () => save(el, ta.value));
    ta.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.preventDefault(); closeInput(); }
      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); save(el, ta.value); }
    });
  }

  function closeInput() {
    const wrap = document.querySelector('.__rh-co-input-wrap');
    if (wrap) wrap.remove();
    if (currentSelected) {
      currentSelected.classList.remove('__rh-co-selected');
      currentSelected = null;
    }
  }

  function relSlidePath() {
    return SLIDE_PATH.replace(/^\/+/, '');
  }

  function base64url(str) {
    return btoa(unescape(encodeURIComponent(str)))
      .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function genId() {
    const bytes = new Uint8Array(4);
    crypto.getRandomValues(bytes);
    return 'c-' + Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('');
  }

  function serializeCleaned() {
    const clone = document.documentElement.cloneNode(true);
    clone.querySelectorAll('[data-rh-co], [data-live-reload], .__rh-co-pin, .__rh-co-input-wrap, .__rh-co-toast').forEach((n) => n.remove());
    const docType = document.doctype
      ? '<!DOCTYPE ' + document.doctype.name + '>\n'
      : '<!DOCTYPE html>\n';
    return docType + clone.outerHTML;
  }

  async function save(el, note) {
    note = (note || '').trim();
    if (!note) { toast('코멘트 내용을 입력하세요'); return; }
    const id = genId();
    const ts = new Date().toISOString();
    const text = base64url(JSON.stringify({ note }));
    const marker = document.createComment(` @slide-comment id="${id}" ts="${ts}" text="${text}" `);
    el.insertBefore(marker, el.firstChild);
    try {
      const res = await fetch('/api/save-slide', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: relSlidePath(), content: serializeCleaned() }),
      });
      const data = await res.json();
      if (data.status !== 'ok') {
        marker.remove();
        toast('저장 실패: ' + (data.message || 'unknown'));
        return;
      }
      toast('코멘트 저장: ' + id);
      closeInput();
      try { parent.postMessage({ type: 'rh-comment-saved', id, path: SLIDE_PATH }, '*'); } catch (_) {}
      location.reload();
    } catch (e) {
      marker.remove();
      toast('네트워크 오류: ' + e.message);
    }
  }

  function listComments() {
    const list = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_COMMENT, null);
    let n;
    while ((n = walker.nextNode())) {
      const m = n.nodeValue.match(MARKER_RE);
      if (!m) continue;
      let note = '';
      try {
        const padded = m[3].replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((m[3].length + 3) % 4);
        const json = JSON.parse(decodeURIComponent(escape(atob(padded))));
        note = json.note || '';
      } catch (_) {}
      const target = n.parentElement;
      const tag = target ? target.nodeName.toLowerCase() : '';
      const cls = target && target.className ? '.' + String(target.className).trim().split(/\s+/)[0] : '';
      list.push({ id: m[1], ts: m[2], note, target: tag + cls });
    }
    return list;
  }

  async function deleteComment(id) {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_COMMENT, null);
    let n; let found = null;
    while ((n = walker.nextNode())) {
      const m = n.nodeValue.match(MARKER_RE);
      if (m && m[1] === id) { found = n; break; }
    }
    if (!found) return { status: 'error', message: 'marker not found' };
    found.remove();
    try {
      const res = await fetch('/api/save-slide', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: relSlidePath(), content: serializeCleaned() }),
      });
      const data = await res.json();
      if (data.status !== 'ok') return { status: 'error', message: data.message };
      try { parent.postMessage({ type: 'rh-comment-deleted', id, path: SLIDE_PATH }, '*'); } catch (_) {}
      location.reload();
      return { status: 'ok' };
    } catch (e) {
      return { status: 'error', message: e.message };
    }
  }

  function toast(msg) {
    const t = document.createElement('div');
    t.className = '__rh-co-toast';
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2500);
  }

  function renderPins() {
    document.querySelectorAll('.__rh-co-pin').forEach((p) => p.remove());
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_COMMENT, null);
    let n; let i = 1;
    while ((n = walker.nextNode())) {
      const m = n.nodeValue.match(MARKER_RE);
      if (!m) continue;
      const target = n.parentElement;
      if (!target) continue;
      const rect = target.getBoundingClientRect();
      const pin = document.createElement('div');
      pin.className = '__rh-co-pin';
      pin.textContent = String(i++);
      pin.title = 'Comment ' + m[1];
      pin.dataset.id = m[1];
      pin.style.left = (rect.left + window.scrollX) + 'px';
      pin.style.top = (rect.top + window.scrollY) + 'px';
      document.body.appendChild(pin);
    }
  }

  function enable() {
    active = true;
    document.addEventListener('mouseover', onMouseOver, true);
    document.addEventListener('mouseout', onMouseOut, true);
    document.addEventListener('click', onClick, true);
    renderPins();
    toast('Comment Mode ON - 요소를 클릭하세요');
  }

  function disable() {
    active = false;
    document.removeEventListener('mouseover', onMouseOver, true);
    document.removeEventListener('mouseout', onMouseOut, true);
    document.removeEventListener('click', onClick, true);
    closeInput();
    if (currentHover) currentHover.classList.remove('__rh-co-hover');
    currentHover = null;
    document.querySelectorAll('.__rh-co-pin').forEach((p) => p.remove());
  }

  function respond(reqId, payload) {
    try { parent.postMessage(Object.assign({ reqId }, payload), '*'); } catch (_) {}
  }

  window.addEventListener('message', (e) => {
    if (!e.data || typeof e.data !== 'object') return;
    const { type, reqId } = e.data;
    if (type === 'rh-comment-mode-on') enable();
    else if (type === 'rh-comment-mode-off') disable();
    else if (type === 'rh-comment-list') respond(reqId, { type: 'rh-comment-list-result', comments: listComments() });
    else if (type === 'rh-comment-delete' && e.data.id) deleteComment(e.data.id).then((r) => respond(reqId, { type: 'rh-comment-delete-result', id: e.data.id, ok: r.status === 'ok', message: r.message }));
  });

  try { parent.postMessage({ type: 'rh-comment-overlay-ready', path: SLIDE_PATH, comments: listComments() }, '*'); } catch (_) {}
})();
