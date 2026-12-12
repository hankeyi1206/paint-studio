/* ---------------- 本地存储（IndexedDB） ---------------- */
const DB = {
  db:null,
  open(){ if (this.db) return Promise.resolve(this.db); return new Promise((res, rej) => { const r = indexedDB.open('paint-studio', 2);
    r.onupgradeneeded = () => { const d = r.result; if (!d.objectStoreNames.contains('docs')) d.createObjectStore('docs', {keyPath:'id'}); if (!d.objectStoreNames.contains('meta')) d.createObjectStore('meta', {keyPath:'id'});
      if (!d.objectStoreNames.contains('frames')){ const f = d.createObjectStore('frames', {keyPath:'k'}); f.createIndex('doc', 'doc'); } };
    r.onsuccess = () => { this.db = r.result; res(this.db); }; r.onerror = () => rej(r.error); }); },
  async tx(store, mode, fn){ const d = await this.open(); return new Promise((res, rej) => { const t = d.transaction(store, mode), s = t.objectStore(store); const r = fn(s); t.oncomplete = () => res(r && r.result); t.onerror = () => rej(t.error); }); },
  put(store, v){ return this.tx(store, 'readwrite', s => s.put(v)); },
  get(store, k){ return this.tx(store, 'readonly', s => s.get(k)); },
  del(store, k){ return this.tx(store, 'readwrite', s => s.delete(k)); },
  all(store){ return this.tx(store, 'readonly', s => s.getAll()); },
  byDoc(id){ return this.tx('frames', 'readonly', s => s.index('doc').getAll(id)); },
  async delFrames(id){ const d = await this.open(); return new Promise(res => { const t = d.transaction('frames','readwrite'), ix = t.objectStore('frames').index('doc'); const c = ix.openKeyCursor(IDBKeyRange.only(id)); c.onsuccess = () => { const cur = c.result; if (cur){ t.objectStore('frames').delete(cur.primaryKey); cur.continue(); } }; t.oncomplete = res; t.onerror = res; }); },
};
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(()=>{});
const toBlob = (c, type='image/png', q) => new Promise(r => c.toBlob(r, type, q));

let saveT = 0, saving = false;
function markChanged(){ if (!D) return; D.changed = true; clearTimeout(saveT); saveT = setTimeout(() => { if (ST || ACT) return markChanged(); saveDoc(); }, 6000); }
async function saveDoc(){
  if (!D || !D.changed || saving) return; saving = true; D.changed = false; const doc = D;
  try {
    if (FLOAT && doc === D) {} // 浮动内容在完成变换后才保存
    const layers = [];
    for (const L of doc.layers){
      if (!L.blob || L.blobVer !== (L.ver||0)){ L.blob = await toBlob(L.canvas); L.blobVer = L.ver||0; }
      layers.push({name:L.name, visible:L.visible, opacity:L.opacity, blend:L.blend, alphaLock:L.alphaLock, clip:L.clip, locked:L.locked, blob:L.blob});
    }
    fullDirty = true; renderFrame();
    const k = Math.min(1, 360/Math.max(doc.w, doc.h)), tc = newCanvas(Math.max(1,Math.round(doc.w*k)), Math.max(1,Math.round(doc.h*k))), tx = tc.getContext('2d');
    if (!doc.bg){ tx.fillStyle = '#fff'; tx.fillRect(0,0,tc.width,tc.height); } tx.imageSmoothingQuality = 'high'; tx.drawImage(comp, 0, 0, tc.width, tc.height);
    const thumb = await toBlob(tc, 'image/jpeg', .85), updated = Date.now();
    await DB.put('docs', {id:doc.id, name:doc.name, w:doc.w, h:doc.h, bg:doc.bg, active:doc.active, layers, updated});
    await DB.put('meta', {id:doc.id, name:doc.name, w:doc.w, h:doc.h, updated, thumb, created:doc.created||updated});
  } catch(err){ console.error(err); doc.changed = true; toast('保存失败：存储空间可能不足'); }
  saving = false;
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') saveDoc(); });
window.addEventListener('pagehide', () => saveDoc());
// 像素版本号，用于增量保存
const _pxEntry = pxEntry; pxEntry = function(L, b){ L.ver = (L.ver||0)+1; return _pxEntry(L, b); };
const _apply = applyEntry; applyEntry = function(e, dir){ if (e.t === 'px') e.L.ver = (e.L.ver||0)+1; return _apply(e, dir); };

/* ---------------- 画廊 ---------------- */
async function openGallery(){
  if (FLOAT) transformCommit();
  if (D){ D.changed = D.changed || false; await saveDoc(); }
  closePanels(); $('#editor').classList.add('hidden'); $('#gallery').classList.remove('hidden');
  D = null; HIST.undo = []; HIST.redo = []; HIST.bytes = 0; SEL = null;
  renderGallery();
}
let thumbURLs = [];
async function renderGallery(){
  const grid = $('#gGrid'); thumbURLs.forEach(u => URL.revokeObjectURL(u)); thumbURLs = [];
  let metas = []; try { metas = await DB.all('meta'); } catch(e){ toast('浏览器不支持本地存储（隐私模式？）'); }
  metas.sort((a,b) => b.updated - a.updated);
  grid.innerHTML = ''; $('#gEmpty').classList.toggle('hidden', metas.length > 0);
  for (const m of metas){
    const card = document.createElement('div'); card.className = 'card';
    const url = m.thumb ? URL.createObjectURL(m.thumb) : ''; if (url) thumbURLs.push(url);
    const d = new Date(m.updated);
    card.innerHTML = `<div class="thumb">${url?`<img src="${url}" alt="">`:''}</div><div class="meta"><b></b><small>${m.w}×${m.h}</small></div><button class="more">⋯</button>`;
    card.querySelector('b').textContent = m.name; card.title = `${m.name} · ${d.toLocaleString()}`;
    card.onclick = e => { if (e.target.closest('.more')) return docMenu(m); openDoc(m.id); };
    grid.appendChild(card);
  }
}
function docMenu(m){
  modal(`<h3></h3><div class="menu-list"><button id="dmRen">重命名</button><button id="dmDup">创建副本</button><button id="dmDel" style="color:#ff6b81">删除</button></div><div class="acts"><button class="btn" data-x>关闭</button></div>`);
  $('#modalCard h3').textContent = m.name;
  $('#dmRen').onclick = async () => { const n = prompt('作品名称', m.name); if (n && n.trim()){ const d = await DB.get('docs', m.id); d.name = m.name = n.trim().slice(0,40); await DB.put('docs', d); await DB.put('meta', m); } closeModal(); renderGallery(); };
  $('#dmDup').onclick = async () => { const d = await DB.get('docs', m.id), id = uid(), t = Date.now(); d.id = id; d.name = m.name + ' 副本'; d.updated = t; await DB.put('docs', d); await DB.put('meta', {...m, id, name:d.name, updated:t, created:t}); closeModal(); renderGallery(); };
  $('#dmDel').onclick = async () => { if (!confirm(`确定删除「${m.name}」？删除后无法恢复。`)) return; await DB.del('docs', m.id); await DB.del('meta', m.id); DB.delFrames(m.id); closeModal(); renderGallery(); };
}
function enterEditor(){
  $('#gallery').classList.add('hidden'); $('#editor').classList.remove('hidden');
  HIST.undo = []; HIST.redo = []; HIST.bytes = 0; SEL = null; FLOAT = null; updUndoBtns();
  resizeView(); fitView(); setTool(PAINT_TOOLS.includes(S.tool) ? S.tool : 'brush'); refreshLayers(); syncBgUI(); updSymChips(); setColor(S.color);
}
function newDoc(w, h, bg, name){
  D = {id:uid(), name: name || ('作品 ' + new Date().toLocaleDateString()), w, h, bg, layers:[], active:0, created:Date.now()};
  allocWork(); D.layers.push(makeLayer('图层 1')); enterEditor(); D.changed = true; saveDoc();
}
async function openDoc(id){
  const d = await DB.get('docs', id); if (!d) return toast('作品不存在');
  D = {id:d.id, name:d.name, w:d.w, h:d.h, bg:d.bg, layers:[], active:d.active||0};
  allocWork();
  for (const l of d.layers){ const L = makeLayer(l.name); Object.assign(L, {visible:l.visible, opacity:l.opacity, blend:l.blend, alphaLock:l.alphaLock, clip:l.clip, locked:l.locked});
    try { const bmp = await createImageBitmap(l.blob); L.ctx.drawImage(bmp, 0, 0); bmp.close && bmp.close(); } catch(e){ const img = await blobToImg(l.blob); L.ctx.drawImage(img, 0, 0); }
    L.blob = l.blob; L.blobVer = 0; L.ver = 0; D.layers.push(L); }
  if (!D.layers.length) D.layers.push(makeLayer('图层 1'));
  D.active = clamp(D.active, 0, D.layers.length-1);
  enterEditor();
}
function blobToImg(blob){ return new Promise((res, rej) => { const u = URL.createObjectURL(blob), i = new Image(); i.onload = () => { URL.revokeObjectURL(u); res(i); }; i.onerror = rej; i.src = u; }); }

const PRESETS = [
  ['方形', 2048, 2048], ['竖屏 9:16', 1080, 1920], ['横屏 16:9', 1920, 1080], ['头像', 1024, 1024],
  ['A4（150dpi）', 1240, 1754], ['手机壁纸', 1179, 2556], ['iPad 横屏', 2388, 1668], ['像素画', 64, 64],
];
$('#gNew').onclick = () => {
  modal(`<h3>新建画布</h3><div class="presets">${PRESETS.map((p,i) => `<button data-p="${i}">${p[0]}<small>${p[1]} × ${p[2]}</small></button>`).join('')}</div>
    <div class="fields"><input type="number" id="nW" value="2048" min="16" max="4096"><span>×</span><input type="number" id="nH" value="2048" min="16" max="4096"></div>
    <label class="tgl"><input type="checkbox" id="nTr"> 透明背景</label>
    <div class="acts"><button class="btn" data-x>取消</button><button class="btn primary" id="nOk">创建</button></div>`);
  $$('[data-p]').forEach(b => b.onclick = () => { const p = PRESETS[+b.dataset.p]; $('#nW').value = p[1]; $('#nH').value = p[2]; $$('[data-p]').forEach(x => x.classList.toggle('on', x === b)); });
  $('#nOk').onclick = () => { const w = clamp(+$('#nW').value|0, 16, 4096), h = clamp(+$('#nH').value|0, 16, 4096); const tr = $('#nTr').checked; closeModal();
    if (w*h > 9e6) toast('画布较大，图层上限会变少', 2500); newDoc(w, h, tr ? null : '#ffffff'); };
};
let fileCb = null;
function pickFile(cb){ fileCb = cb; $('#fileIn').value = ''; $('#fileIn').click(); }
$('#fileIn').onchange = async e => { const f = e.target.files[0]; if (!f || !fileCb) return; try { const img = await blobToImg(f); fileCb(img, f); } catch(err){ toast('无法读取这张图片'); } };
$('#gImport').onclick = () => pickFile(img => {
  let w = img.naturalWidth, h = img.naturalHeight; const k = Math.min(1, 4096/Math.max(w,h)); w = Math.round(w*k); h = Math.round(h*k);
  D = {id:uid(), name:'导入 ' + new Date().toLocaleDateString(), w, h, bg:'#ffffff', layers:[], active:0, created:Date.now()}; allocWork();
  const L = makeLayer('导入图片'); L.ctx.drawImage(img, 0, 0, w, h); D.layers.push(L, makeLayer('图层 2')); D.active = 1; enterEditor(); D.changed = true; saveDoc();
});

/* ---------------- 导出 ---------------- */
async function deliver(blob, filename){
  const file = new File([blob], filename, {type:blob.type});
  if (navigator.canShare && navigator.canShare({files:[file]}) && /iPad|iPhone|iPod|Android/.test(navigator.userAgent)){
    try { await navigator.share({files:[file], title:filename}); return; } catch(e){ if (e.name === 'AbortError') return; }
  }
  const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = filename; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
}
function flatCanvas(bgWhite){ fullDirty = true; renderFrame(); const c = newCanvas(D.w, D.h), x = c.getContext('2d'); if (bgWhite && !D.bg){ x.fillStyle = '#fff'; x.fillRect(0,0,D.w,D.h); } x.drawImage(comp, 0, 0); return c; }
const fname = ext => (D.name || '画境').replace(/[\\/:*?"<>|]/g,'_') + '.' + ext;

class W8 { constructor(n){ this.b = new Uint8Array(n); this.v = new DataView(this.b.buffer); this.p = 0; }
  need(n){ if (this.p + n <= this.b.length) return; let m = this.b.length*2; while (m < this.p+n) m *= 2; const nb = new Uint8Array(m); nb.set(this.b); this.b = nb; this.v = new DataView(nb.buffer); }
  u8(x){ this.need(1); this.b[this.p++] = x; } u16(x){ this.need(2); this.v.setUint16(this.p, x); this.p += 2; } i16(x){ this.need(2); this.v.setInt16(this.p, x); this.p += 2; }
  u32(x){ this.need(4); this.v.setUint32(this.p, x); this.p += 4; } i32(x){ this.need(4); this.v.setInt32(this.p, x); this.p += 4; }
  str(s){ for (const ch of s) this.u8(ch.charCodeAt(0)); } bytes(a){ this.need(a.length); this.b.set(a, this.p); this.p += a.length; }
  at32(pos, x){ this.v.setUint32(pos, x); } pad(m){ while (this.p % m) this.u8(0); } out(){ return this.b.slice(0, this.p); } }
function buildPSD(){
  const W = D.w, H = D.h, n = W*H, w = new W8(n*4*(D.layers.length+2) + 4096);
  const recs = [];
  if (D.bg){ const c = newCanvas(W,H), x = c.getContext('2d'); x.fillStyle = D.bg; x.fillRect(0,0,W,H); recs.push({name:'背景', canvas:c, opacity:1, blend:'source-over', visible:true, clip:false}); }
  D.layers.forEach(L => recs.push(L));
  w.str('8BPS'); w.u16(1); for (let i=0;i<6;i++) w.u8(0); w.u16(4); w.u32(H); w.u32(W); w.u16(8); w.u16(3);
  w.u32(0); w.u32(0); // 颜色模式数据、图像资源
  const lmPos = w.p; w.u32(0); const liPos = w.p; w.u32(0);
  w.i16(recs.length);
  const planes = recs.map(L => { const d = L.canvas.getContext('2d').getImageData(0,0,W,H).data, p = [new Uint8Array(n),new Uint8Array(n),new Uint8Array(n),new Uint8Array(n)];
    for (let i=0;i<n;i++){ p[0][i]=d[i*4]; p[1][i]=d[i*4+1]; p[2][i]=d[i*4+2]; p[3][i]=d[i*4+3]; } return p; });
  recs.forEach((L, idx) => {
    w.u32(0); w.u32(0); w.u32(H); w.u32(W); w.u16(4);
    for (const id of [-1,0,1,2]){ w.i16(id); w.u32(2+n); }
    w.str('8BIM'); w.str((BLENDS.find(b => b[0] === L.blend) || BLENDS[0])[2]);
    w.u8(Math.round(L.opacity*255)); w.u8(L.clip && idx > 0 ? 1 : 0); w.u8(L.visible ? 0 : 2); w.u8(0);
    const exPos = w.p; w.u32(0); const exStart = w.p;
    w.u32(0); w.u32(0);
    const ascii = 'Layer ' + (idx+1); w.u8(ascii.length); w.str(ascii); while ((w.p - exStart - 8) % 4) w.u8(0);
    // Unicode 图层名（中文）
    w.str('8BIM'); w.str('luni'); const lp = w.p; w.u32(0); const ls = w.p; w.u32(L.name.length); for (const ch of L.name) { const c = ch.charCodeAt(0); w.u16(c); }
    while ((w.p - ls) % 4) w.u8(0); w.at32(lp, w.p - ls);
    w.at32(exPos, w.p - exStart);
  });
  planes.forEach(p => { for (const ci of [3,0,1,2]){ w.u16(0); w.bytes(p[ci]); } });
  if ((w.p - liPos - 4) % 2) w.u8(0);
  w.at32(liPos, w.p - liPos - 4);
  w.u32(0); // 全局蒙版
  w.at32(lmPos, w.p - lmPos - 4);
  // 合并图像
  const fc = flatCanvas(false), fd = fc.getContext('2d').getImageData(0,0,W,H).data; w.u16(0);
  for (const ci of [0,1,2,3]){ const pl = new Uint8Array(n); for (let i=0;i<n;i++) pl[i] = fd[i*4+ci]; w.bytes(pl); }
  return new Blob([w.out()], {type:'image/vnd.adobe.photoshop'});
}

/* ---------------- 画布操作 ---------------- */
function transformDoc(nw, nh, draw){ // 用新图层对象重建，保证撤销安全
  docOp(() => {
    const old = D.layers; D.w = nw; D.h = nh;
    D.layers = old.map(L => { const N = makeLayer(L.name); for (const k of LPROPS) N[k] = L[k]; N.ctx.save(); draw(N.ctx, L.canvas); N.ctx.restore(); return N; });
    allocWork(); fitView();
  });
  SEL = null; updCtxbar();
}
$$('[data-m]').forEach(b => b.onclick = async () => {
  const m = b.dataset.m; closePanels(); if (FLOAT) transformCommit();
  switch(m){
    case 'exportPng': toast('正在导出…'); deliver(await toBlob(flatCanvas(false)), fname('png')); break;
    case 'exportJpg': toast('正在导出…'); deliver(await toBlob(flatCanvas(true), 'image/jpeg', .95), fname('jpg')); break;
    case 'exportPsd': toast('正在生成 PSD…'); setTimeout(() => { try { deliver(buildPSD(), fname('psd')); } catch(e){ console.error(e); toast('PSD 生成失败：画布可能太大'); } }, 50); break;
    case 'exportLayer': deliver(await toBlob(curLayer().canvas), (curLayer().name||'layer') + '.png'); break;
    case 'importLayer': pickFile(img => { if (D.layers.length >= maxLayers()) return toast('图层数量已达上限');
      docOp(() => { const L = makeLayer('导入图片'), k = Math.min(1, D.w/img.naturalWidth, D.h/img.naturalHeight), w = img.naturalWidth*k, h = img.naturalHeight*k;
        L.ctx.drawImage(img, (D.w-w)/2, (D.h-h)/2, w, h); D.layers.splice(D.active+1, 0, L); D.active++; }); toast('已导入，可用「变换」调整位置'); }); break;
    case 'rename': { const n = prompt('作品名称', D.name); if (n && n.trim()){ D.name = n.trim().slice(0,40); markChanged(); } break; }
    case 'flipH': transformDoc(D.w, D.h, (x, c) => { x.translate(D.w, 0); x.scale(-1, 1); x.drawImage(c, 0, 0); }); break;
    case 'flipV': transformDoc(D.w, D.h, (x, c) => { x.translate(0, D.h); x.scale(1, -1); x.drawImage(c, 0, 0); }); break;
    case 'rotCW': { const ow = D.w, oh = D.h; transformDoc(oh, ow, (x, c) => { x.translate(oh, 0); x.rotate(Math.PI/2); x.drawImage(c, 0, 0); }); break; }
    case 'resize': resizeDialog(); break;
    case 'viewFlip': { const c = toDoc(view.clientWidth/2, view.clientHeight/2); V.flip = !V.flip; updMatrix(); const p = toScreen(c.x, c.y); V.x += view.clientWidth/2 - p.x; V.y += view.clientHeight/2 - p.y; updMatrix(); requestRender('overlay'); toast(V.flip ? '镜像视图：开' : '镜像视图：关'); break; }
    case 'viewFit': fitView(); break;
    case 'view100': setView100(); break;
    case 'grid': S.grid = !S.grid; requestRender('overlay'); break;
    case 'ref': $('#refWin').classList.remove('hidden'); if (!$('#refImg').src) $('#refLoad').click(); break;
    case 'help': modal(`<h3>手势与快捷键</h3><p>
      <b>手势</b><br>双指捏合：缩放 · 双指旋转：旋转画布 · 双指拖动：平移<br>双指点按：撤销 · 三指点按：重做<br>长按画布：吸取颜色 · 再点一次当前笔刷：打开笔刷库<br><br>
      <b>键盘</b><br><kbd>B</kbd> 画笔 <kbd>E</kbd> 橡皮 <kbd>S</kbd> 涂抹 <kbd>G</kbd> 油漆桶 <kbd>I</kbd> 吸管 <kbd>M</kbd> 选区 <kbd>V</kbd> 变换 <kbd>U</kbd> 形状 <kbd>T</kbd> 文字<br>
      <kbd>[</kbd> <kbd>]</kbd> 调整笔刷大小 · <kbd>X</kbd> 切换前一个颜色 · 按住<kbd>空格</kbd>拖动画布<br><kbd>Ctrl/⌘+Z</kbd> 撤销 <kbd>Ctrl/⌘+Shift+Z</kbd> 重做 · <kbd>Ctrl/⌘+A</kbd> 全选 <kbd>Ctrl/⌘+D</kbd> 取消选区 · <kbd>0</kbd> 适应屏幕 · <kbd>Ctrl/⌘+S</kbd> 保存<br><br>
      作品自动保存在本机浏览器中。换设备前请先导出 PNG / PSD 备份。</p><div class="acts"><button class="btn primary" data-x>好的</button></div>`); break;
  }
});
function resizeDialog(){
  modal(`<h3>画布尺寸</h3><p>画面保持居中，超出部分会被裁掉。</p><div class="fields"><input type="number" id="rzW" value="${D.w}" min="16" max="4096"><span>×</span><input type="number" id="rzH" value="${D.h}" min="16" max="4096"></div>
    <div class="acts">${SEL ? '<button class="btn" id="rzSel">裁剪到选区</button>' : ''}<button class="btn" data-x>取消</button><button class="btn primary" id="rzOk">确定</button></div>`);
  $('#rzOk').onclick = () => { const nw = clamp(+$('#rzW').value|0,16,4096), nh = clamp(+$('#rzH').value|0,16,4096), ox = (nw-D.w)/2, oy = (nh-D.h)/2; closeModal(); transformDoc(nw, nh, (x, c) => x.drawImage(c, Math.round(ox), Math.round(oy))); };
  if (SEL) $('#rzSel').onclick = () => { const r = rectInt(selBounds()); closeModal(); if (!r) return; transformDoc(r.w, r.h, (x, c) => x.drawImage(c, -r.x, -r.y)); };
}

/* ---------------- 设置 ---------------- */
function syncPrefsUI(){ $('#prefQuick').checked = S.prefs.quickShape; $('#prefTl').checked = S.prefs.timelapse; $('#prefPen').checked = S.prefs.penOnly; $('#prefTap').checked = S.prefs.tapUndo; $('#prefLong').checked = S.prefs.longPick; $('#prefLeft').checked = S.prefs.leftHand; }
$('#prefQuick').onchange = e => { S.prefs.quickShape = e.target.checked; savePrefs(); };
$('#prefTl').onchange = e => { S.prefs.timelapse = e.target.checked; savePrefs(); };
$('#prefPen').onchange = e => { S.prefs.penOnly = e.target.checked; savePrefs(); };
$('#prefTap').onchange = e => { S.prefs.tapUndo = e.target.checked; savePrefs(); };
$('#prefLong').onchange = e => { S.prefs.longPick = e.target.checked; savePrefs(); };
$('#prefLeft').onchange = e => { S.prefs.leftHand = e.target.checked; applyHand(); savePrefs(); };
function applyHand(){ $('.sidebar').classList.toggle('right', S.prefs.leftHand); }
// 笔被检测到时自动提示开启「仅笔绘画」
let penHinted = false;
view.addEventListener('pointerdown', e => { if (e.pointerType === 'pen' && !S.prefs.penOnly && !penHinted && !localStorage.getItem('ps-penhint')){ penHinted = true; localStorage.setItem('ps-penhint','1'); setTimeout(() => toast('检测到手写笔：可在菜单里开启「仅手写笔绘画」', 3500), 800); } }, true);

/* ---------------- 参考图窗口 ---------------- */
(function(){
  const win = $('#refWin'); let drag = null;
  $('#refLoad').onclick = () => pickFile((img, f) => { $('#refImg').src = URL.createObjectURL(f); win.classList.remove('hidden'); });
  $('#refClose').onclick = () => win.classList.add('hidden');
  const bar = win.querySelector('.ref-bar'), rs = win.querySelector('.ref-resize');
  bar.addEventListener('pointerdown', e => { if (e.target.tagName === 'BUTTON') return; drag = {t:'m', x:e.clientX, y:e.clientY, l:win.offsetLeft, tp:win.offsetTop}; bar.setPointerCapture(e.pointerId); });
  rs.addEventListener('pointerdown', e => { drag = {t:'r', x:e.clientX, w:win.offsetWidth}; rs.setPointerCapture(e.pointerId); e.stopPropagation(); });
  const mv = e => { if (!drag) return; if (drag.t === 'm'){ win.style.left = (drag.l + e.clientX - drag.x)+'px'; win.style.top = (drag.tp + e.clientY - drag.y)+'px'; } else win.style.width = clamp(drag.w + e.clientX - drag.x, 120, 700)+'px'; };
  bar.addEventListener('pointermove', mv); rs.addEventListener('pointermove', mv);
  bar.addEventListener('pointerup', () => drag = null); rs.addEventListener('pointerup', () => drag = null);
})();

/* ---------------- 键盘 ---------------- */
document.addEventListener('keydown', e => {
  if (!D || $('#editor').classList.contains('hidden')) return;
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
  const mod = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
  if (mod && k === 'z'){ e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
  if (mod && k === 'y'){ e.preventDefault(); redo(); return; }
  if (mod && k === 's'){ e.preventDefault(); D.changed = true; saveDoc().then(() => toast('已保存')); return; }
  if (mod && k === 'a'){ e.preventDefault(); setSel({pts:[[0,0],[D.w,0],[D.w,D.h],[0,D.h]], inv:false}); return; }
  if (mod && k === 'd'){ e.preventDefault(); setSel(null); return; }
  if (mod) return;
  if (k === ' '){ spaceDown = true; e.preventDefault(); return; }
  const map = {b:'brush', e:'eraser', s:'smudge', g:'fill', i:'picker', m:'select', v:'transform', u:'shape', t:'text'};
  if (map[k]) return setTool(map[k]);
  if (k === '[' || k === ']'){ const t = sliderTarget(); t.size = clamp(Math.round(t.size * (k===']'?1.15:1/1.15)*10)/10, 1, 500); updSliders(); requestRender('overlay'); savePrefs(); }
  if (k === 'x') setColor(S.prevColor);
  if (k === '0') fitView();
  if (k === 'enter' && FLOAT){ transformCommit(); setTool('brush'); }
  if (k === 'escape'){ if (FLOAT){ transformCancel(); setTool('brush'); } else closePanels(); }
  if ((k === 'delete' || k === 'backspace') && SEL){ $('#ctxbar').querySelector('[data-c="del"]')?.click(); }
});
document.addEventListener('keyup', e => { if (e.key === ' ') spaceDown = false; });

