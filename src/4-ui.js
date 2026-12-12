/* ---------------- 工具切换 ---------------- */
const PAINT_TOOLS = ['brush','eraser','smudge'];
function setTool(t){
  if (FLOAT && t !== 'transform') transformCommit();
  if (t !== 'picker' && S.tool !== 'picker') S.prevTool = S.tool; else if (t === 'picker' && S.tool !== 'picker') S.prevTool = S.tool;
  S.tool = t;
  if (t === 'transform' && !transformBegin()){ S.tool = S.prevTool; }
  $$('.ib.tool').forEach(b => b.classList.toggle('on', b.dataset.tool === S.tool));
  updSliders(); updCtxbar(); requestRender('overlay');
}
$$('.ib.tool').forEach(b => b.addEventListener('click', () => {
  const t = b.dataset.tool;
  if (S.tool === t && PAINT_TOOLS.includes(t)) return togglePanel('#pBrush');
  closePanels(); setTool(t);
}));

/* ---------------- 侧边滑条 ---------------- */
const sizeToV = s => Math.pow((s-1)/499, 1/2.2), vToSize = v => Math.max(1, Math.round((1 + 499*Math.pow(v, 2.2))*10)/10);
function sliderTarget(){ return S.tools[S.tool] || S.tools.brush; }
function updSliders(){
  const t = sliderTarget(); const sv = sizeToV(t.size);
  $('#sSize .fill').style.height = (sv*100)+'%'; $('#sSize .lbl').textContent = t.size >= 10 ? Math.round(t.size) : t.size.toFixed(1);
  $('#sOpac .fill').style.height = (t.opacity*100)+'%'; $('#sOpac .lbl').textContent = Math.round(t.opacity*100)+'%';
}
function bindVSlider(el, onv){
  let active = false;
  const set = e => { const r = el.getBoundingClientRect(); onv(clamp(1 - (e.clientY - r.top)/r.height, 0, 1)); };
  el.addEventListener('pointerdown', e => { e.preventDefault(); active = true; el.setPointerCapture(e.pointerId); set(e); });
  el.addEventListener('pointermove', e => { if (active) set(e); });
  const end = () => { if (!active) return; active = false; hideBubble(); savePrefs(); };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
}
bindVSlider($('#sSize'), v => { const t = sliderTarget(); t.size = vToSize(v); if (S.tool === 'brush') S.bset[t.brush] = Object.assign(S.bset[t.brush]||{}, {size:t.size}); updSliders(); const px = Math.min(120, t.size*V.s);
  showBubble(`<i style="width:${Math.max(2,px)}px;height:${Math.max(2,px)}px;background:${S.tool==='eraser'?'#fff':S.color}"></i><span>${t.size >= 10 ? Math.round(t.size) : t.size.toFixed(1)} px</span>`); });
bindVSlider($('#sOpac'), v => { const t = sliderTarget(); t.opacity = Math.max(.01, Math.round(v*100)/100); if (S.tool === 'brush') S.bset[t.brush] = Object.assign(S.bset[t.brush]||{}, {lastOpacity:t.opacity}); updSliders(); showBubble(`<span>不透明度 ${Math.round(t.opacity*100)}%</span>`); });
$('#bUndo').onclick = undo; $('#bRedo').onclick = redo;
$('#bPickQuick').onclick = () => setTool('picker');

/* ---------------- 面板开关 ---------------- */
function closePanels(except){ $$('.panel').forEach(p => { if (p.id !== except) p.classList.add('hidden'); }); }
function togglePanel(sel){ const p = $(sel), open = p.classList.contains('hidden'); closePanels(); if (open){ p.classList.remove('hidden'); if (sel==='#pLayers') refreshLayers(); if (sel==='#pBrush') renderBrushPanel(); if (sel==='#pColor') drawColorUI(); if (sel==='#pSym') updSymChips(); } }
$('#bLayers').onclick = () => togglePanel('#pLayers');
$('#bColor').onclick = () => togglePanel('#pColor');
$('#bMenu').onclick = () => { syncPrefsUI(); togglePanel('#pMenu'); };
$('#bAdjust').onclick = () => togglePanel('#pAdjust');
$('#bSym').onclick = () => togglePanel('#pSym');
$('#bGallery').onclick = () => openGallery();

/* ---------------- 笔刷面板 ---------------- */
function brushPreview(cv, id){
  const w = cv.width, h = cv.height, x = cv.getContext('2d'), bp = brushParams(id); x.clearRect(0,0,w,h);
  const base = bp.tip === 'square' ? 5 : Math.min(h*.5, Math.max(h*.22, Math.min(bp.size, 60)*.9));
  const col = bp.preview || '#ffffff'; let last = null, len = 0;
  for (let i = 0; i <= 160; i++){
    const t = i/160, px = 12 + t*(w-24), py = h/2 + Math.sin(t*Math.PI*2)*h*.2, pr = .25 + .75*Math.sin(t*Math.PI);
    const dir = Math.atan2(Math.cos(t*Math.PI*2)*h*.2*Math.PI*2, w-24);
    const {sz, a} = dabParams(bp, base, pr, t*200);
    if (last){ const d = Math.hypot(px-last[0], py-last[1]); if (d < Math.max(.7, sz*bp.spacing*(bp.neon?.6:1))) continue; len += d; } last = [px,py];
    let qx = px, qy = py; if (bp.scatter){ qx += (Math.random()-.5)*2*bp.scatter*sz*.5; qy += (Math.random()-.5)*2*bp.scatter*sz*.5; }
    stampInto(x, bp, qx, qy, sz, Math.min(1, a*1.4), col, dir, len*3, false);
  }
  x.globalAlpha = 1;
}
function renderBrushPanel(){
  const t = S.tool, ts = TS();
  $('#pBrushTitle').textContent = {brush:'画笔库', eraser:'橡皮擦笔刷', smudge:'涂抹笔刷'}[t] || '画笔库';
  let cats = $('#brushCats');
  if (!cats){ cats = document.createElement('div'); cats.id = 'brushCats'; cats.className = 'chips brush-cats'; $('#brushList').before(cats);
    const add = document.createElement('div'); add.className = 'chips'; add.id = 'brushTools'; add.innerHTML = '<button class="chip" id="bImportTip">＋ 用图片做笔刷</button><button class="chip hidden" id="bDelTip">删除这个自定义笔刷</button><button class="chip" id="bResetBrush">恢复默认参数</button>'; $('#brushList').after(add);
    $('#bImportTip').onclick = () => importCustomBrush();
    $('#bDelTip').onclick = () => deleteCustomBrush(TS().brush);
    $('#bResetBrush').onclick = () => { delete S.bset[TS().brush]; savePrefs(); renderBrushPanel(); toast('已恢复默认'); };
  }
  if (!S.brushCat) S.brushCat = (BR[ts.brush] || {}).cat || 'ink';
  cats.innerHTML = BRUSH_CATS.map(([k,n]) => `<button class="chip${S.brushCat===k?' on':''}" data-bc="${k}">${n}</button>`).join('');
  cats.querySelectorAll('[data-bc]').forEach(b => b.onclick = () => { S.brushCat = b.dataset.bc; renderBrushPanel(); });
  const list = $('#brushList'); list.innerHTML = '';
  const shown = BRUSHES.filter(b => b.cat === S.brushCat);
  if (!shown.length) list.innerHTML = '<p class="muted" style="grid-column:1/-1;margin:10px 0">还没有自定义笔刷。导入一张图片（黑色部分会变成笔尖），就能做出独一无二的笔刷。</p>';
  for (const b of shown){
    const it = document.createElement('button'); it.className = 'brush-item' + (ts.brush === b.id ? ' on' : '');
    const cv = newCanvas(260, 76); it.appendChild(cv); const sp = document.createElement('span'); sp.textContent = b.name; it.appendChild(sp);
    brushPreview(cv, b.id);
    it.onclick = () => { ts.brush = b.id; if (t === 'brush'){ ts.size = (S.bset[b.id]?.size) || b.size; ts.opacity = (S.bset[b.id]?.lastOpacity) ?? (b.opacity || 1); } updSliders(); savePrefs(); renderBrushPanel(); };
    list.appendChild(it);
  }
  $('#bDelTip').classList.toggle('hidden', !String(ts.brush).startsWith('c_'));
  const bp = brushParams(ts.brush);
  const bind = (id, key, fmt, target) => { const r = $('#r'+id), v = $('#v'+id); const get = () => target ? target[key] : bp[key];
    r.value = get(); v.textContent = fmt(+r.value);
    r.oninput = () => { const val = +r.value; if (target) target[key] = val; else { S.bset[ts.brush] = Object.assign(S.bset[ts.brush]||{}, {[key]:val}); } v.textContent = fmt(val); savePrefs(); };
    r.onchange = () => { if (!target) list.querySelectorAll('canvas').forEach((c,i) => { if (shown[i] && shown[i].id === ts.brush) brushPreview(c, ts.brush); }); }; };
  const pct = v => Math.round(v*100)+'%';
  bind('Smooth','smoothing',pct,S); bind('Spacing','spacing',pct); bind('Flow','flow',pct); bind('PSize','pSize',pct); bind('POpac','pOpac',pct); bind('Taper','taper',pct);
  $('#smudgeRow').classList.toggle('hidden', t !== 'smudge'); if (t === 'smudge'){ S.tools.smudge.strength ??= .6; bind('Strength','strength',pct,S.tools.smudge); }
}

/* ---------------- 颜色 ---------------- */
const PALETTE = ['#000000','#3b3b45','#7a7a85','#b9b9c2','#ffffff','#ffe3d3','#f5c2a8','#d99a7a','#a8664a','#5c3324',
  '#ff3b4f','#ff7a3d','#ffc23d','#ffe86b','#9be15d','#2ecc71','#1abc9c','#3dd2ff','#3b82f6','#1f3a93',
  '#7c6cff','#a855f7','#ff6cab','#ff9ecb','#f8d7ff','#ffd1dc','#c8f7dc','#cde7ff','#fff3c4','#e8e0d0'];
function setColor(hex, fromHsv){
  hex = hex.toLowerCase(); if (hex !== S.color) S.prevColor = S.color; S.color = hex;
  if (!fromHsv) { const h0 = S.hsv.h; S.hsv = rgbToHsv(...hexToRgb(hex)); if (S.hsv.s === 0 || S.hsv.v === 0) S.hsv.h = h0; }
  $('#bColor span').style.background = hex; savePrefs();
  if (!$('#pColor').classList.contains('hidden')) drawColorUI();
}
function addRecent(c){ S.recent = [c, ...S.recent.filter(x => x !== c)].slice(0, 20); savePrefs(); }
function setHsv(h, s, v){ S.hsv = {h, s:clamp(s,0,1), v:clamp(v,0,1)}; setColor(rgbToHex(...hsvToRgb(S.hsv.h, S.hsv.s, S.hsv.v)), true); }
const WH = {R:236, r:194}; WH.side = WH.r*Math.SQRT2*.94;
function drawColorUI(){
  const {h, s, v} = S.hsv;
  // 色环
  const w = $('#cWheel'), x = w.getContext('2d'), C = 240; x.clearRect(0,0,480,480);
  for (let a = 0; a < 360; a += 1){ x.beginPath(); x.strokeStyle = `hsl(${a},100%,50%)`; x.lineWidth = WH.R - WH.r; x.arc(C, C, (WH.R+WH.r)/2, (a-1)*Math.PI/180, (a+1.5)*Math.PI/180); x.stroke(); }
  const sd = WH.side, sx = C - sd/2, sy = C - sd/2;
  x.fillStyle = `hsl(${h},100%,50%)`; x.fillRect(sx, sy, sd, sd);
  let g = x.createLinearGradient(sx,0,sx+sd,0); g.addColorStop(0,'#fff'); g.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(sx,sy,sd,sd);
  g = x.createLinearGradient(0,sy,0,sy+sd); g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(1,'#000'); x.fillStyle = g; x.fillRect(sx,sy,sd,sd);
  const ring = (px, py, r) => { x.lineWidth = 4; x.strokeStyle = '#fff'; x.beginPath(); x.arc(px,py,r,0,7); x.stroke(); x.lineWidth = 1.5; x.strokeStyle = '#000'; x.beginPath(); x.arc(px,py,r+2.5,0,7); x.stroke(); };
  const ha = h*Math.PI/180; ring(C + Math.cos(ha)*(WH.R+WH.r)/2, C + Math.sin(ha)*(WH.R+WH.r)/2, 14);
  ring(sx + s*sd, sy + (1-v)*sd, 11);
  // 色板
  const sv = $('#cSV'), y = sv.getContext('2d'), W = sv.width, H = sv.height;
  y.fillStyle = `hsl(${h},100%,50%)`; y.fillRect(0,0,W,H);
  g = y.createLinearGradient(0,0,W,0); g.addColorStop(0,'#fff'); g.addColorStop(1,'rgba(255,255,255,0)'); y.fillStyle = g; y.fillRect(0,0,W,H);
  g = y.createLinearGradient(0,0,0,H); g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(1,'#000'); y.fillStyle = g; y.fillRect(0,0,W,H);
  y.lineWidth = 4; y.strokeStyle = '#fff'; y.beginPath(); y.arc(s*W, (1-v)*H, 13, 0, 7); y.stroke();
  const hu = $('#cHue'), z = hu.getContext('2d'); g = z.createLinearGradient(0,0,hu.width,0); for (let i=0;i<=6;i++) g.addColorStop(i/6, `hsl(${i*60},100%,50%)`); z.fillStyle = g; z.fillRect(0,0,hu.width,hu.height);
  z.lineWidth = 4; z.strokeStyle = '#fff'; z.strokeRect(h/360*hu.width - 5, 2, 10, hu.height-4);
  $('#cCur').style.background = S.color; $('#cPrev').style.background = S.prevColor;
  if (document.activeElement !== $('#cHex')) $('#cHex').value = S.color.slice(1).toUpperCase();
  const sw = (el, arr) => { el.innerHTML = ''; arr.forEach(c => { const s2 = document.createElement('span'); s2.style.background = c; s2.onclick = () => setColor(c); el.appendChild(s2); }); };
  sw($('#cRecent'), S.recent.length ? S.recent : ['#2b2b33']); sw($('#cSwatches'), [...S.favs, ...PALETTE]);
}
(function bindColor(){
  const wheel = $('#cWheel'); let mode = null;
  const wp = e => { const r = wheel.getBoundingClientRect(); return {x:(e.clientX-r.left)*480/r.width, y:(e.clientY-r.top)*480/r.height}; };
  const upd = p => { const C = 240; if (mode === 'ring'){ let a = Math.atan2(p.y-C, p.x-C)*180/Math.PI; if (a<0) a+=360; setHsv(a, S.hsv.s, S.hsv.v); }
    else { const sd = WH.side, sx = C-sd/2; setHsv(S.hsv.h, (p.x-sx)/sd, 1-(p.y-sx)/sd); } };
  wheel.addEventListener('pointerdown', e => { e.preventDefault(); const p = wp(e), d = Math.hypot(p.x-240, p.y-240); mode = d > WH.r - 4 ? 'ring' : 'sq'; wheel.setPointerCapture(e.pointerId); upd(p); });
  wheel.addEventListener('pointermove', e => { if (mode) upd(wp(e)); });
  wheel.addEventListener('pointerup', () => { if (mode) addRecent(S.color); mode = null; });
  const sv = $('#cSV'), hu = $('#cHue'); let a1 = false, a2 = false;
  const svU = e => { const r = sv.getBoundingClientRect(); setHsv(S.hsv.h, (e.clientX-r.left)/r.width, 1-(e.clientY-r.top)/r.height); };
  const huU = e => { const r = hu.getBoundingClientRect(); setHsv(clamp((e.clientX-r.left)/r.width,0,1)*359.9, S.hsv.s, S.hsv.v); };
  sv.addEventListener('pointerdown', e => { a1 = true; sv.setPointerCapture(e.pointerId); svU(e); }); sv.addEventListener('pointermove', e => a1 && svU(e)); sv.addEventListener('pointerup', () => { a1 = false; addRecent(S.color); });
  hu.addEventListener('pointerdown', e => { a2 = true; hu.setPointerCapture(e.pointerId); huU(e); }); hu.addEventListener('pointermove', e => a2 && huU(e)); hu.addEventListener('pointerup', () => a2 = false);
  $$('.color-tabs button').forEach(b => b.onclick = () => { $$('.color-tabs button').forEach(x => x.classList.toggle('on', x === b)); $('#ctWheel').classList.toggle('hidden', b.dataset.ct !== 'wheel'); $('#ctBox').classList.toggle('hidden', b.dataset.ct !== 'box'); });
  $('#cHex').addEventListener('input', e => { const v = e.target.value.replace(/[^0-9a-f]/gi,''); if (v.length === 6 || v.length === 3) setColor('#'+v); });
  $('#cHex').addEventListener('keydown', e => e.stopPropagation());
  $('#cPrev').onclick = () => setColor(S.prevColor);
  $('#cAddSw').onclick = () => { S.favs = [S.color, ...S.favs.filter(c => c !== S.color)].slice(0, 20); savePrefs(); drawColorUI(); toast('已收藏到色卡'); };
})();

/* ---------------- 图层面板 ---------------- */
const thumbQ = new Set(); let thumbT = 0;
function refreshThumb(L){ thumbQ.add(L); if (!thumbT) thumbT = setTimeout(() => { thumbT = 0; for (const l of thumbQ){ const c = document.querySelector(`canvas[data-lid="${l.id}"]`); if (c) drawThumb(c, l); } thumbQ.clear(); }, 300); }
function drawThumb(c, L){ const x = c.getContext('2d'), k = Math.min(c.width/D.w, c.height/D.h), w = D.w*k, h = D.h*k; x.clearRect(0,0,c.width,c.height); x.imageSmoothingQuality = 'high'; x.drawImage(L.canvas, (c.width-w)/2, (c.height-h)/2, w, h); }
function blendName(b){ return (BLENDS.find(x => x[0] === b) || BLENDS[0])[1]; }
$('#lBlend').innerHTML = BLENDS.map(b => `<option value="${b[0]}">${b[1]}</option>`).join('');
function refreshLayers(){
  if (!D) return;
  const list = $('#layerList'); if ($('#pLayers').classList.contains('hidden')) { syncLayerProps(); return; }
  list.innerHTML = '';
  for (let i = D.layers.length-1; i >= 0; i--){
    const L = D.layers[i], row = document.createElement('div');
    row.className = 'layer' + (i === D.active ? ' on' : '') + (L.clip && i > 0 ? ' clip' : '');
    const c = newCanvas(104, 104); c.dataset.lid = L.id; drawThumb(c, L);
    const info = document.createElement('div'); info.className = 'ln';
    info.innerHTML = `<b></b><small>${blendName(L.blend)} · ${Math.round(L.opacity*100)}%${L.alphaLock?' · 🔒透明':''}${L.locked?' · 🔒':''}${L.clip?' · ↳剪贴':''}</small>`; info.querySelector('b').textContent = L.name;
    const eye = document.createElement('button'); eye.className = 'eye' + (L.visible ? '' : ' off'); eye.innerHTML = svg(L.visible ? 'eye' : 'eyeoff');
    eye.onclick = ev => { ev.stopPropagation(); docOp(() => { L.visible = !L.visible; }); };
    row.append(c, info, eye);
    row.onclick = () => { if (D.active === i){ const n = prompt('图层名称', L.name); if (n && n.trim()) docOp(() => { L.name = n.trim().slice(0,30); }); return; } D.active = i; refreshLayers(); };
    list.appendChild(row);
  }
  $('#layerCount').textContent = `${D.layers.length}/${maxLayers()}`;
  syncLayerProps();
}
function syncLayerProps(){
  const L = curLayer(); if (!L) return;
  $('#lOpac').value = Math.round(L.opacity*100); $('#vLOpac').textContent = Math.round(L.opacity*100)+'%'; $('#lBlend').value = L.blend;
  $('#lAlpha').classList.toggle('on', L.alphaLock); $('#lClip').classList.toggle('on', L.clip); $('#lLock').classList.toggle('on', L.locked);
}
let opacBefore = null;
$('#lOpac').addEventListener('input', e => { const L = curLayer(); if (!opacBefore) opacBefore = snapDoc(); L.opacity = +e.target.value/100; $('#vLOpac').textContent = e.target.value+'%'; requestRender(); });
$('#lOpac').addEventListener('change', () => { if (opacBefore){ pushHist({t:'doc', before:opacBefore, after:snapDoc()}); opacBefore = null; refreshLayers(); } });
$('#lBlend').onchange = e => docOp(() => { curLayer().blend = e.target.value; });
$('#lAlpha').onclick = () => docOp(() => { curLayer().alphaLock = !curLayer().alphaLock; });
$('#lClip').onclick = () => { if (D.active === 0) return toast('最底层不能做剪贴蒙版'); docOp(() => { curLayer().clip = !curLayer().clip; }); };
$('#lLock').onclick = () => docOp(() => { curLayer().locked = !curLayer().locked; });
$('#lAdd').onclick = () => addLayer();
function addLayer(){ if (D.layers.length >= maxLayers()) return toast(`图层已达上限（${maxLayers()}），画布越大上限越低`); docOp(() => { const L = makeLayer('图层 ' + (D.layers.length+1)); D.layers.splice(D.active+1, 0, L); D.active++; }); }
$('#lDup').onclick = () => { if (D.layers.length >= maxLayers()) return toast('图层数量已达上限'); docOp(() => { const S0 = curLayer(), L = makeLayer(S0.name + ' 副本'); L.ctx.drawImage(S0.canvas,0,0); for (const k of LPROPS) if (k!=='name') L[k] = S0[k]; D.layers.splice(D.active+1, 0, L); D.active++; }); };
$('#lDel').onclick = () => { if (D.layers.length <= 1) return toast('至少保留一个图层'); docOp(() => { D.layers.splice(D.active, 1); D.active = Math.max(0, D.active-1); if (D.layers[0]) D.layers[0].clip = false; }); };
$('#lMerge').onclick = () => {
  if (D.active === 0) return toast('下面没有图层可合并');
  docOp(() => { const up = D.layers[D.active], lo = D.layers[D.active-1], M2 = makeLayer(lo.name);
    for (const k of LPROPS) M2[k] = lo[k]; M2.visible = true;
    M2.ctx.drawImage(lo.canvas, 0, 0);
    if (up.visible){ if (up.clip){ M2.ctx.globalCompositeOperation = 'source-atop'; } else M2.ctx.globalCompositeOperation = up.blend; M2.ctx.globalAlpha = up.opacity; M2.ctx.drawImage(up.canvas,0,0); M2.ctx.globalAlpha = 1; M2.ctx.globalCompositeOperation='source-over'; }
    D.layers.splice(D.active-1, 2, M2); D.active--; });
};
$('#lClear').onclick = () => { const L = curLayer(); if (L.locked) return toast('图层已锁定'); snapLayer(L); L.ctx.save(); if (SEL) clipToSel(L.ctx); L.ctx.clearRect(0,0,D.w,D.h); L.ctx.restore(); const e = pxEntry(L, FULL()); pushHist(e); requestRender(); refreshLayers(); };
$('#lFillLayer').onclick = () => { const L = curLayer(); if (L.locked) return toast('图层已锁定'); snapLayer(L); L.ctx.save(); clipToSel(L.ctx); L.ctx.globalCompositeOperation = L.alphaLock ? 'source-atop' : 'source-over'; L.ctx.fillStyle = S.color; L.ctx.fillRect(0,0,D.w,D.h); L.ctx.restore(); pushHist(pxEntry(L, FULL())); requestRender(); refreshLayers(); };
$('#lUp').onclick = () => { if (D.active >= D.layers.length-1) return; docOp(() => { const i = D.active; [D.layers[i], D.layers[i+1]] = [D.layers[i+1], D.layers[i]]; D.active++; if (D.layers[0]) D.layers[0].clip = false; }); };
$('#lDown').onclick = () => { if (D.active <= 0) return; docOp(() => { const i = D.active; [D.layers[i], D.layers[i-1]] = [D.layers[i-1], D.layers[i]]; D.active--; D.layers[0].clip = false; }); };
function syncBgUI(){ $('#bgToggle').classList.toggle('on', !D.bg); $('#bgColor').value = D.bg || '#ffffff'; }
$('#bgColor').oninput = e => { D.bg = e.target.value; syncBgUI(); requestRender(); markChanged(); };
$('#bgToggle').onclick = () => docOp(() => { D.bg = D.bg ? null : ($('#bgColor').value || '#ffffff'); syncBgUI(); });

/* ---------------- 对称 ---------------- */
function updSymChips(){ $$('#symChips .chip').forEach(c => c.classList.toggle('on', c.dataset.sym === S.sym)); $('#bSym').classList.toggle('on', S.sym !== 'off'); }
$$('#symChips .chip').forEach(c => c.onclick = () => { S.sym = c.dataset.sym; updSymChips(); requestRender('overlay'); });

/* ---------------- 上下文工具条 ---------------- */
function updCtxbar(){
  const bar = $('#ctxbar'); let h = '';
  const chip = (txt, act, on, cls='') => `<button data-c="${act}" class="${on?'on ':''}${cls}">${txt}</button>`;
  if (S.tool === 'select'){
    h = chip('矩形','m:rect',S.selMode==='rect') + chip('椭圆','m:ellipse',S.selMode==='ellipse') + chip('套索','m:lasso',S.selMode==='lasso') + '<span class="sep"></span>' +
      chip('全选','all') + chip('反选','inv') + chip('取消选区','none') + '<span class="sep"></span>' + chip('删除内容','del') + chip('填充','fill') + chip('复制到新图层','copy') + chip('剪切到新图层','cut') + chip('变换','tf');
  } else if (S.tool === 'transform' && FLOAT){
    h = chip('水平翻转','fh') + chip('垂直翻转','fv') + chip('旋转 90°','r90') + chip('重置','reset') + '<span class="sep"></span>' + chip('取消','tcancel') + chip('✓ 完成','tok',false,'ok');
  } else if (S.tool === 'fill'){
    h = chip('参考所有图层','fa',S.fillAll) + chip('仅当前图层','fl',!S.fillAll) + `<label>容差 <input type="range" min="0" max="100" value="${S.fillTol}" data-r="tol"><span>${S.fillTol}</span></label><label>扩展 <input type="range" min="0" max="4" value="${S.fillGap}" data-r="gap"><span>${S.fillGap}px</span></label>`;
  } else if (S.tool === 'shape'){
    h = chip('直线','s:line',S.shape==='line') + chip('矩形','s:rect',S.shape==='rect') + chip('椭圆','s:ellipse',S.shape==='ellipse') + chip('箭头','s:arrow',S.shape==='arrow') + chip('星形','s:star',S.shape==='star') + '<span class="sep"></span>' + chip('填充','sf',S.shapeFill);
  } else if (S.tool === 'text'){ h = '<label>点画布放置文字，颜色用当前色</label>'; }
  else if (S.tool === 'picker'){ h = '<label>按住拖动吸取颜色</label>'; }
  else if (SEL && PAINT_TOOLS.includes(S.tool)){ h = '<label>只在选区内绘画</label>' + chip('取消选区','none'); }
  bar.innerHTML = h; bar.classList.toggle('hidden', !h);
  bar.querySelectorAll('input[type=range]').forEach(r => r.oninput = () => { const v = +r.value; if (r.dataset.r==='tol') S.fillTol = v; else S.fillGap = v; r.nextElementSibling.textContent = r.dataset.r==='tol' ? v : v+'px'; savePrefs(); });
}
$('#ctxbar').addEventListener('click', e => {
  const b = e.target.closest('button[data-c]'); if (!b) return; const c = b.dataset.c, L = curLayer();
  if (c.startsWith('m:')) S.selMode = c.slice(2);
  else if (c.startsWith('s:')) S.shape = c.slice(2);
  else switch(c){
    case 'all': setSel({pts:[[0,0],[D.w,0],[D.w,D.h],[0,D.h]], inv:false}); break;
    case 'inv': if (SEL) setSel({pts:SEL.pts, inv:!SEL.inv}); break;
    case 'none': setSel(null); break;
    case 'del': if (!SEL) return toast('先画一个选区'); if (L.locked) return toast('图层已锁定'); snapLayer(L); L.ctx.save(); clipToSel(L.ctx); L.ctx.clearRect(0,0,D.w,D.h); L.ctx.restore(); pushHist(pxEntry(L, FULL())); requestRender(); refreshThumb(L); break;
    case 'fill': if (!SEL) return toast('先画一个选区'); $('#lFillLayer').onclick(); break;
    case 'copy': case 'cut': {
      if (!SEL) return toast('先画一个选区'); if (D.layers.length >= maxLayers()) return toast('图层数量已达上限');
      const list = [];
      if (c === 'cut'){ if (L.locked) return toast('图层已锁定'); }
      const N = makeLayer(L.name + (c==='cut'?' 剪切':' 复制')); N.ctx.save(); clipToSel(N.ctx); N.ctx.drawImage(L.canvas,0,0); N.ctx.restore();
      if (c === 'cut'){ snapLayer(L); L.ctx.save(); clipToSel(L.ctx); L.ctx.clearRect(0,0,D.w,D.h); L.ctx.restore(); list.push(pxEntry(L, FULL())); }
      const before = snapDoc(); D.layers.splice(D.active+1, 0, N); D.active++; list.push({t:'doc', before, after:snapDoc()});
      pushHist({t:'multi', list}); requestRender(); refreshLayers(); toast(c==='cut'?'已剪切到新图层':'已复制到新图层'); break; }
    case 'tf': setTool('transform'); return;
    case 'fh': FLOAT.sx *= -1; break; case 'fv': FLOAT.sy *= -1; break; case 'r90': FLOAT.rot += Math.PI/2; break;
    case 'reset': FLOAT.sx = Math.sign(FLOAT.sx)||1; FLOAT.sy = Math.sign(FLOAT.sy)||1; FLOAT.rot = 0; FLOAT.cx = FLOAT.bx0 + FLOAT.w/2; FLOAT.cy = FLOAT.by0 + FLOAT.h/2; break;
    case 'tok': transformCommit(); setTool(S.prevTool === 'transform' ? 'brush' : S.prevTool); return;
    case 'tcancel': transformCancel(); setTool(S.prevTool === 'transform' ? 'brush' : S.prevTool); return;
    case 'fa': S.fillAll = true; break; case 'fl': S.fillAll = false; break;
    case 'sf': S.shapeFill = !S.shapeFill; break;
  }
  savePrefs(); updCtxbar(); requestRender('overlay');
});

/* ---------------- 对话框 ---------------- */
function modal(html){ $('#modalCard').innerHTML = html; $('#modal').classList.remove('hidden'); $$('#modalCard [data-x]').forEach(b => b.onclick = closeModal); }
function closeModal(){ $('#modal').classList.add('hidden'); $('#modalCard').innerHTML = ''; }
$('#modal').addEventListener('pointerdown', e => { if (e.target.id === 'modal' && !$('#modal').dataset.lock) closeModal(); });
$('#modalCard').addEventListener('keydown', e => e.stopPropagation());

/* ---------------- 调整（滤镜） ---------------- */
const ADJ = {
  hsl:{name:'色相 / 饱和度 / 明度', p:[['色相',-180,180,0],['饱和度',-100,100,0],['明度',-100,100,0]]},
  bc:{name:'亮度 / 对比度', p:[['亮度',-100,100,0],['对比度',-100,100,0]]},
  blur:{name:'高斯模糊', p:[['半径',0,60,4]]},
  sharpen:{name:'锐化', p:[['强度',0,300,80]]},
  noise:{name:'杂色', p:[['数量',0,100,20]]},
  mosaic:{name:'马赛克', p:[['格子',2,100,12]]},
};
function rgb2hsl(r,g,b){ r/=255;g/=255;b/=255; const mx=Math.max(r,g,b),mn=Math.min(r,g,b); let h=0,s=0; const l=(mx+mn)/2; if(mx!==mn){ const d=mx-mn; s=l>.5?d/(2-mx-mn):d/(mx+mn); h = mx===r?((g-b)/d+(g<b?6:0)):mx===g?((b-r)/d+2):((r-g)/d+4); h/=6; } return [h,s,l]; }
function hsl2rgb(h,s,l){ if(!s) return [l*255,l*255,l*255]; const q=l<.5?l*(1+s):l+s-l*s, p=2*l-q; const f=t=>{ if(t<0)t+=1; if(t>1)t-=1; return t<1/6?p+(q-p)*6*t:t<.5?q:t<2/3?p+(q-p)*(2/3-t)*6:p; }; return [f(h+1/3)*255,f(h)*255,f(h-1/3)*255]; }
function boxBlur(src, W, H, r){
  // 预乘 alpha 的三次盒式模糊 ≈ 高斯
  const n = W*H, ch = [new Float32Array(n),new Float32Array(n),new Float32Array(n),new Float32Array(n)];
  for (let i=0;i<n;i++){ const a = src[i*4+3]/255; ch[0][i]=src[i*4]*a; ch[1][i]=src[i*4+1]*a; ch[2][i]=src[i*4+2]*a; ch[3][i]=src[i*4+3]; }
  const tmp = new Float32Array(n), rr = Math.max(1, Math.round(r/1.7));
  const pass = (a, b, horiz) => { const len = horiz?W:H, lines = horiz?H:W, step = horiz?1:W, ls = horiz?W:1, iarr = 1/(2*rr+1);
    for (let l=0;l<lines;l++){ const base = l*ls; let acc = 0;
      for (let k=-rr;k<=rr;k++) acc += a[base + clamp(k,0,len-1)*step];
      for (let i=0;i<len;i++){ b[base+i*step] = acc*iarr; acc += a[base + Math.min(i+rr+1,len-1)*step] - a[base + Math.max(i-rr,0)*step]; } } };
  for (const c of ch){ for (let k=0;k<3;k++){ pass(c, tmp, true); pass(tmp, c, false); } }
  const out = new Uint8ClampedArray(n*4);
  for (let i=0;i<n;i++){ const a = ch[3][i]; out[i*4+3] = a; const k = a > 0 ? 255/a : 0; out[i*4]=ch[0][i]*k; out[i*4+1]=ch[1][i]*k; out[i*4+2]=ch[2][i]*k; }
  return out;
}
function runAdj(kind, vals, src, W, H){
  const out = new Uint8ClampedArray(src), n = W*H;
  switch(kind){
    case 'hsl': { const [dh, ds, dl] = vals; for (let i=0;i<n;i++){ const q=i*4; if(!src[q+3]) continue; let [h,s,l] = rgb2hsl(src[q],src[q+1],src[q+2]); h=(h+dh/360+1)%1; s=clamp(s*(1+ds/100),0,1); l = dl>0 ? l+(1-l)*dl/100 : l*(1+dl/100); const [r,g,b]=hsl2rgb(h,s,l); out[q]=r; out[q+1]=g; out[q+2]=b; } break; }
    case 'bc': { const [b, c] = vals, f = (259*(c*1.275+255))/(255*(259-c*1.275)); for (let i=0;i<n*4;i++){ if (i%4===3) continue; out[i] = f*(src[i]-128)+128 + b*1.5; } break; }
    case 'blur': if (vals[0] > 0) return boxBlur(src, W, H, vals[0]); break;
    case 'sharpen': { const bl = boxBlur(src, W, H, 2), a = vals[0]/100; for (let i=0;i<n*4;i++){ if (i%4===3) continue; out[i] = src[i] + a*(src[i]-bl[i]); } break; }
    case 'noise': { const a = vals[0]*1.6; for (let i=0;i<n;i++){ const q=i*4; if(!src[q+3]) continue; const r = (Math.random()-.5)*a; out[q]+=r; out[q+1]+=r; out[q+2]+=r; } break; }
    case 'mosaic': { const s = Math.max(2, vals[0]|0); for (let by=0;by<H;by+=s) for (let bx=0;bx<W;bx+=s){ let r=0,g=0,b=0,a=0,c=0; const ex=Math.min(bx+s,W), ey=Math.min(by+s,H);
      for (let y=by;y<ey;y++) for (let x=bx;x<ex;x++){ const q=(y*W+x)*4, al=src[q+3]; r+=src[q]*al; g+=src[q+1]*al; b+=src[q+2]*al; a+=al; c++; }
      const k = a ? 1/a : 0; for (let y=by;y<ey;y++) for (let x=bx;x<ex;x++){ const q=(y*W+x)*4; out[q]=r*k; out[q+1]=g*k; out[q+2]=b*k; out[q+3]=a/c; } } break; }
    case 'invert': for (let i=0;i<n;i++){ const q=i*4; out[q]=255-src[q]; out[q+1]=255-src[q+1]; out[q+2]=255-src[q+2]; } break;
    case 'gray': for (let i=0;i<n;i++){ const q=i*4, y = .299*src[q]+.587*src[q+1]+.114*src[q+2]; out[q]=out[q+1]=out[q+2]=y; } break;
    case 'lineart': for (let i=0;i<n;i++){ const q=i*4; const a0 = src[q+3]/255, lum = (.299*src[q]+.587*src[q+1]+.114*src[q+2]); const a = (1 - lum/255)*a0;
      if (a < .004){ out[q+3]=0; continue; } for (let k=0;k<3;k++) out[q+k] = clamp((src[q+k] - 255*(1-a))/a, 0, 255); out[q+3] = a*255; } break;
    case 'colorize': { const [r,g,b] = hexToRgb(S.color); for (let i=0;i<n;i++){ const q=i*4; out[q]=r; out[q+1]=g; out[q+2]=b; } break; }
  }
  return out;
}
function applyAdjPreview(kind, vals, L, srcImg){
  const res = runAdj(kind, vals, srcImg.data, D.w, D.h), img = new ImageData(res, D.w, D.h);
  if (SEL){ tmpCtx.putImageData(img, 0, 0); L.ctx.globalCompositeOperation='copy'; L.ctx.drawImage(snapC,0,0); L.ctx.globalCompositeOperation='source-over'; L.ctx.save(); clipToSel(L.ctx); L.ctx.globalCompositeOperation = 'copy'; L.ctx.drawImage(tmpC,0,0); L.ctx.restore(); }
  else L.ctx.putImageData(img, 0, 0);
  requestRender();
}
$$('[data-adj]').forEach(b => b.onclick = () => {
  closePanels(); const kind = b.dataset.adj, L = curLayer();
  if (L.locked || !L.visible) return toast('图层已隐藏或锁定');
  snapLayer(L); const srcImg = snapCtx.getImageData(0,0,D.w,D.h);
  if (!ADJ[kind]){ applyAdjPreview(kind, [], L, srcImg); pushHist(pxEntry(L, FULL())); refreshThumb(L); toast('已应用'); return; }
  const A = ADJ[kind];
  modal(`<h3>${A.name}</h3>` + A.p.map((p,i) => `<label class="row">${p[0]} <input type="range" min="${p[1]}" max="${p[2]}" value="${p[3]}" data-ai="${i}"><span>${p[3]}</span></label>`).join('') +
    `<div class="acts"><button class="btn" id="aCancel">取消</button><button class="btn primary" id="aOk">应用</button></div>`);
  $('#modal').dataset.lock = '1'; $('#modal').style.background = 'rgba(0,0,0,.15)'; $('#modal').style.alignItems = 'flex-end';
  let raf = 0; const vals = () => $$('#modalCard [data-ai]').map(r => +r.value);
  const go = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => applyAdjPreview(kind, vals(), L, srcImg)); };
  $$('#modalCard [data-ai]').forEach(r => r.oninput = () => { r.nextElementSibling.textContent = r.value; go(); });
  if (kind === 'blur' || kind === 'noise' || kind === 'mosaic' || kind === 'sharpen') go();
  const done = ok => { cancelAnimationFrame(raf); delete $('#modal').dataset.lock; $('#modal').style.background = ''; $('#modal').style.alignItems = '';
    if (ok){ applyAdjPreview(kind, vals(), L, srcImg); pushHist(pxEntry(L, FULL())); refreshThumb(L); }
    else { L.ctx.globalCompositeOperation='copy'; L.ctx.drawImage(snapC,0,0); L.ctx.globalCompositeOperation='source-over'; requestRender(); }
    closeModal(); };
  $('#aCancel').onclick = () => done(false); $('#aOk').onclick = () => done(true);
});
