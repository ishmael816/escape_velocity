(() => {
  const el = id => document.getElementById(id);
  const key = 'escape-velocity.review.v1.';
  const records = new Map();
  const blank = () => ({ verdict: '待审', note: '' });
  let accessible = true;
  function read(id) {
    try { return localStorage.getItem(key + id); }
    catch { accessible = false; return null; }
  }
  for (const card of catalog) {
    try {
      const record = JSON.parse(read(card.id));
      if (record && typeof record.note === 'string' && ['待审','需修改','保留'].includes(record.verdict)) records.set(card.id, record);
    } catch { /* A damaged entry does not block the rest of the deck. */ }
  }
  let active = catalog.find(c => c.id === read('current')) || catalog[0];
  let visible = [];
  const recordFor = c => records.get(c.id) || blank();
  const label = c => c.group === '查岗' ? c.name + ' · 行情' + c.pricePerBox : c.name;
  const identity = c => [c.group, c.faction, c.id].filter(Boolean).join('　/　');
  const color = c => schools[c.faction]?.ink || (c.group === '查岗' ? '#554259' : '#1c796a');
  function filtered() {
    const group = el('group').value, status = el('scope').value, search = el('search').value.trim().toLowerCase();
    return catalog.filter(c => (!group || group === c.group || group === c.faction) &&
      (!status || status === recordFor(c).verdict) && (label(c) + c.id).toLowerCase().includes(search));
  }
  function updateProgress() {
    const done = [...records.values()].filter(r => r.verdict !== '待审').length;
    el('progress').textContent = '已审 ' + done + ' / ' + catalog.length;
    el('bar').max = catalog.length; el('bar').value = done;
  }
  function renderList() {
    const list = el('list');
    list.replaceChildren();
    for (const c of visible) {
      const b = document.createElement('button'), swatch = document.createElement('i'), mini = document.createElement('span');
      b.type = 'button'; b.setAttribute('aria-current', String(active?.id === c.id)); b.dataset.id = c.id;
      swatch.className = 'swatch'; swatch.style.background = color(c);
      mini.className = 'mini'; const r = recordFor(c);
      mini.textContent = r.verdict === '待审' ? (r.note ? '有批注' : '') : r.verdict;
      b.append(swatch, document.createTextNode(label(c)), mini);
      b.onclick = () => { select(c); drawer(false); };
      list.append(b);
    }
    if (!visible.length) list.textContent = '没有符合条件的卡牌。';
    el('total').textContent = visible.length + ' 张';
  }
  function eventFace(c) {
    const check = c.group === '查岗';
    return '<article class="event ' + (check ? 'inspection' : '') + '">' +
      (check ? '<header><b>!</b>结算时</header>' : '<b>公共委托</b>') +
      '<h3>' + esc(c.name) + '</h3>' + (check ? '<p>' + esc(c.effect) + '</p>' : c.delivery) +
      '<footer>本周行情　' + c.pricePerBox + ' 金币／箱</footer></article>';
  }
  function moveControls() {
    const i = visible.indexOf(active);
    el('previous').disabled = i < 1; el('next').disabled = i < 0 || i + 1 >= visible.length;
    el('position').textContent = active ? '牌面　' + (i + 1) + ' / ' + visible.length : '牌面';
  }
  function select(c) {
    active = c;
    document.querySelector('.notes').hidden = !c;
    el('art').replaceChildren();
    if (c) {
      try { localStorage.setItem(key + 'current', c.id); } catch { accessible = false; }
      const r = recordFor(c);
      el('art').classList.toggle('long', c.tier === 2);
      el('art').innerHTML = c.tier ? face(c) : eventFace(c);
      el('kind').textContent = identity(c); el('name').textContent = c.name;
      el('reading').textContent = c.effect;
      const details = [];
      if (c.tier) {
        details.push('购价 ' + c.price + ' 金币', c.tier === 2 ? 'Ⅱ级 · 需任意两张归档' : (c.progress ? '归档 ' + c.progress + ' 次' : '常驻'));
        if (c.top) details.push('上槽 ' + c.top);
        if (c.bottom) details.push('下槽 ' + c.bottom);
      } else details.push('本周行情 ' + c.pricePerBox + ' 金币／箱');
      el('details').textContent = details.join(' · ') + (c.tier === 2 ? '\n' + c.materials.replace(/\n/g, ' ＋ ') + ' ＋ ' + c.fee + ' 金币 → ' + c.track + ' +' + c.points : '');
      el('note').value = r.note;
      for (const radio of document.querySelectorAll('[name=verdict]')) radio.checked = radio.value === r.verdict;
      el('saved').textContent = accessible ? '自动保存在此浏览器' : '本地存储不可用，请导出批注';
    }
    renderList(); moveControls(); updateProgress();
    const chosen = el('list').querySelector('[aria-current=true]');
    if (chosen) {
      const list = el('list'), delta = chosen.getBoundingClientRect().top - list.getBoundingClientRect().top;
      if (delta < 0 || delta + chosen.offsetHeight > list.clientHeight) list.scrollTop += delta;
    }
  }
  function save() {
    if (!active) return;
    const r = { note: el('note').value, verdict: document.querySelector('[name=verdict]:checked').value };
    records.set(active.id, r);
    try { localStorage.setItem(key + active.id, JSON.stringify(r)); accessible = true; }
    catch { accessible = false; }
    el('saved').textContent = accessible ? '已保存到此浏览器' : '暂存在此页，请导出批注';
    renderList(); updateProgress();
  }
  function applyFilters() {
    visible = filtered();
    select(visible.includes(active) ? active : visible[0]);
  }
  function step(direction) {
    const i = visible.indexOf(active), target = visible[i + direction];
    if (!target) return;
    visible = filtered(); select(visible.includes(target) ? target : visible[0]);
  }
  function drawer(open) {
    el('library').classList.toggle('open', open);
    el('drawer').setAttribute('aria-expanded', String(open));
    if (open) el('search').focus();
  }
  el('drawer').onclick = () => drawer(!el('library').classList.contains('open'));
  document.addEventListener('click', e => {
    if (!e.target.closest('#library,#drawer')) drawer(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && el('library').classList.contains('open')) {drawer(false); el('drawer').focus();}
  });
  el('previous').onclick = () => step(-1); el('next').onclick = () => step(1);
  el('search').oninput = applyFilters; el('scope').onchange = applyFilters; el('group').onchange = applyFilters;
  el('note').oninput = save;
  for (const radio of document.querySelectorAll('[name=verdict]')) radio.onchange = save;
  el('export').onclick = () => {
    const sections = catalog.filter(c => {const r = recordFor(c); return r.note.trim() || r.verdict !== '待审';}).map(c => {
      const r = recordFor(c);
      return '## ' + label(c) + '\n\n' + identity(c) + '　·　' + r.verdict + '\n\n' + r.note.trim();
    });
    if (!sections.length) { window.alert('写下批注或选择审阅结论后即可导出。'); return; }
    const url = URL.createObjectURL(new Blob(['# 逃逸计划 · 卡牌批注\n\n' + sections.join('\n\n') + '\n'], {type:'text/markdown;charset=utf-8'}));
    const a = document.createElement('a'); a.href = url; a.download = '逃逸计划-卡牌批注.md'; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };
  applyFilters();
})();
