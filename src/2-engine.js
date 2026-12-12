/* ---------------- 历史记录（撤销 / 重做） ---------------- */
const HIST = {undo:[], redo:[], bytes:0};
const HIST_MAX = 60, HIST_BYTES = 280e6;
function entryBytes(e){ return e.t==='px' ? (e.before.data.length + e.after.data.length) : 0; }
function pushHist(e){
  HIST.undo.push(e); HIST.bytes += entryBytes(e);
  for (const r of HIST.redo) HIST.bytes -= entryBytes(r); HIST.redo.length = 0;
  while (HIST.undo.length > HIST_MAX || (HIST.bytes > HIST_BYTES && HIST.undo.length > 1)){ const o = HIST.undo.shift(); HIST.bytes -= entryBytes(o); }
  updUndoBtns(); markChanged();
}
function applyEntry(e, dir){
  if (e.t === 'px'){ const img = dir < 0 ? e.before : e.after; e.L.ctx.putImageData(img, e.x, e.y); requestRender({x0:e.x,y0:e.y,x1:e.x+img.width,y1:e.y+img.height}); refreshThumb(e.L); }
  else if (e.t === 'doc'){ restoreDoc(dir < 0 ? e.before : e.after); }
  else if (e.t === 'multi'){ const list = dir < 0 ? e.list.slice().reverse() : e.list; list.forEach(x => applyEntry(x, dir)); }
  if (e.sel !== undefined) { SEL = dir < 0 ? e.sel.before : e.sel.after; requestRender('overlay'); }
}
function undo(){ if (busyAction()) return; const e = HIST.undo.pop(); if (!e) return toast('没有可撤销的操作'); applyEntry(e, -1); HIST.redo.push(e); updUndoBtns(); markChanged(); toast('撤销', 700); }
function redo(){ if (busyAction()) return; const e = HIST.redo.pop(); if (!e) return toast('没有可重做的操作'); applyEntry(e, 1); HIST.undo.push(e); updUndoBtns(); markChanged(); toast('重做', 700); }
function updUndoBtns(){ $('#bUndo').disabled = !HIST.undo.length; $('#bRedo').disabled = !HIST.redo.length; }

function snapLayer(L){ snapCtx.globalCompositeOperation='copy'; snapCtx.drawImage(L.canvas,0,0); snapCtx.globalCompositeOperation='source-over'; }
function rectInt(b){ if (!b) return null; const x0 = clamp(Math.floor(b.x0)-1,0,D.w), y0 = clamp(Math.floor(b.y0)-1,0,D.h), x1 = clamp(Math.ceil(b.x1)+1,0,D.w), y1 = clamp(Math.ceil(b.y1)+1,0,D.h); if (x1<=x0||y1<=y0) return null; return {x:x0,y:y0,w:x1-x0,h:y1-y0}; }
function pxEntry(L, b){ const r = rectInt(b); if (!r) return null; return {t:'px', L, x:r.x, y:r.y, before:snapCtx.getImageData(r.x,r.y,r.w,r.h), after:L.ctx.getImageData(r.x,r.y,r.w,r.h)}; }
const FULL = () => ({x0:0,y0:0,x1:D.w,y1:D.h});

const LPROPS = ['name','visible','opacity','blend','alphaLock','clip','locked'];
function snapDoc(){ return {layers:D.layers.map(L => ({L, p:Object.fromEntries(LPROPS.map(k=>[k,L[k]]))})), active:D.active, w:D.w, h:D.h, bg:D.bg}; }
function restoreDoc(s){
  const resized = s.w !== D.w || s.h !== D.h;
  D.w = s.w; D.h = s.h; D.bg = s.bg;
  D.layers = s.layers.map(o => Object.assign(o.L, o.p)); D.active = clamp(s.active, 0, D.layers.length-1);
  if (resized){ allocWork(); fitView(); }
  requestRender(); refreshLayers(); syncBgUI();
}
function docOp(fn, extra){ const before = snapDoc(); const r = fn(); if (r === false) return; const e = {t:'doc', before, after:snapDoc()}; if (extra) Object.assign(e, extra); pushHist(e); requestRender(); refreshLayers(); }

/* ---------------- 选区 ---------------- */
let SEL = null; // {pts:[[x,y],...], inv:bool}
function selPath(){ const p = new Path2D(); const pts = SEL.pts; p.moveTo(pts[0][0], pts[0][1]); for (let i=1;i<pts.length;i++) p.lineTo(pts[i][0], pts[i][1]); p.closePath(); if (SEL.inv) p.rect(0,0,D.w,D.h); return p; }
function clipToSel(ctx){ if (!SEL) return; ctx.clip(selPath(), 'evenodd'); }
function selBounds(){ if (!SEL) return FULL(); if (SEL.inv) return FULL(); let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; for (const [x,y] of SEL.pts){ x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);} return {x0,y0,x1,y1}; }
function setSel(s, record=true){ const before = SEL; SEL = s; if (record) pushHist({t:'multi', list:[], sel:{before, after:s}}); requestRender('overlay'); updCtxbar(); }

/* ---------------- 笔刷笔尖 ---------------- */
const TIPS = {};
function rng(seed){ let s = seed>>>0 || 1; return () => (s = (s*1664525 + 1013904223)>>>0) / 4294967296; }
function makeTip(kind){
  if (TIPS[kind]) return TIPS[kind];
  const N = 128, c = newCanvas(N,N), x = c.getContext('2d'), R = N/2, rnd = rng(kind.length*977+13);
  const radial = (stops) => { const g = x.createRadialGradient(R,R,0,R,R,R); stops.forEach(([o,a]) => g.addColorStop(o, `rgba(255,255,255,${a})`)); x.fillStyle = g; x.fillRect(0,0,N,N); };
  switch(kind){
    case 'hard': x.fillStyle='#fff'; x.beginPath(); x.arc(R,R,R-1,0,Math.PI*2); x.fill(); break;
    case 'hardsoft': radial([[0,1],[.82,1],[1,0]]); break;
    case 'soft': radial([[0,1],[.25,.75],[.6,.25],[1,0]]); break;
    case 'soft2': radial([[0,1],[.45,.8],[1,0]]); break;
    case 'square': x.fillStyle='#fff'; x.fillRect(0,0,N,N); break;
    case 'flat': x.fillStyle='#fff'; x.translate(R,R); x.rotate(-Math.PI/4); x.beginPath(); x.ellipse(0,0,R-2,R*.2,0,0,Math.PI*2); x.fill(); break;
    case 'star': { x.fillStyle='#fff'; x.beginPath(); for(let i=0;i<10;i++){ const r = i%2? R*.42 : R-2, a = -Math.PI/2 + i*Math.PI/5; x.lineTo(R+r*Math.cos(a), R+r*Math.sin(a)); } x.closePath(); x.fill(); break; }
    default: {
      const img = x.createImageData(N,N), d = img.data;
      for (let j=0;j<N;j++) for (let i=0;i<N;i++){
        const dx=(i-R+.5)/R, dy=(j-R+.5)/R, r=Math.sqrt(dx*dx+dy*dy); let a=0;
        if (kind==='pencil'){ if (r<1){ a = (r<.75?1:(1-r)/.25) * (.35 + .65*rnd()); } }
        else if (kind==='grain'){ if (r<1){ a = rnd() > .45 ? (r<.8?1:(1-r)/.2) : rnd()*.25; } }
        else if (kind==='chalk'){ if (r<1){ const n = rnd(); a = n > .3 ? (r<.85?.9:(1-r)/.15*.9) * (.4+.6*n) : 0; } }
        else if (kind==='wet'){ if (r<1){ a = .35 + .55*Math.pow(r,3); a *= r<.92?1:(1-r)/.08; a *= .8+.2*rnd(); } }
        else if (kind==='bristle'){ a = 0; }
        else if (kind==='spray'){ a = 0; }
        d[(j*N+i)*4] = d[(j*N+i)*4+1] = d[(j*N+i)*4+2] = 255; d[(j*N+i)*4+3] = Math.round(clamp(a,0,1)*255);
      }
      x.putImageData(img,0,0);
      if (kind==='bristle'){ x.fillStyle='#fff'; for (let k=0;k<70;k++){ const a=rnd()*Math.PI*2, r=Math.sqrt(rnd())*(R-8); x.globalAlpha=.4+.6*rnd(); x.beginPath(); x.arc(R+Math.cos(a)*r, R+Math.sin(a)*r, 3+rnd()*6, 0, Math.PI*2); x.fill(); } }
      if (kind==='spray'){ x.fillStyle='#fff'; for (let k=0;k<160;k++){ const a=rnd()*Math.PI*2, r=Math.abs((rnd()+rnd()+rnd())/1.5-1)*(R-3); x.globalAlpha=.5+.5*rnd(); x.beginPath(); x.arc(R+Math.cos(a)*r, R+Math.sin(a)*r, .8+rnd()*2.2, 0, Math.PI*2); x.fill(); } }
    }
  }
  TIPS[kind] = c; return c;
}
const tintCache = new Map();
function tinted(kind, color){
  const key = kind + color; let c = tintCache.get(key); if (c) return c;
  c = copyCanvas(makeTip(kind)); const x = c.getContext('2d'); x.globalCompositeOperation = 'source-in'; x.fillStyle = color; x.fillRect(0,0,c.width,c.height);
  if (tintCache.size > 40) tintCache.delete(tintCache.keys().next().value);
  tintCache.set(key, c); return c;
}

/* ---------------- 对称 ---------------- */
function symPoints(x, y){
  const cx = D.w/2, cy = D.h/2;
  switch(S.sym){
    case 'v': return [[x,y],[2*cx-x,y]];
    case 'h': return [[x,y],[x,2*cy-y]];
    case 'q': return [[x,y],[2*cx-x,y],[x,2*cy-y],[2*cx-x,2*cy-y]];
    case 'r6': case 'r8': case 'r12': {
      const n = +S.sym.slice(1), out = [], dx = x-cx, dy = y-cy;
      for (let k=0;k<n;k++){ const a = k*2*Math.PI/n, c = Math.cos(a), s = Math.sin(a); out.push([cx+dx*c-dy*s, cy+dx*s+dy*c]); if (k===0 && n>0){} }
      return out;
    }
  }
  return [[x,y]];
}

/* ---------------- 描边引擎 ---------------- */
let ST = null;
function strokeBegin(p){
  const L = curLayer();
  if (!L.visible) { toast('图层已隐藏'); return false; }
  if (L.locked) { toast('图层已锁定'); return false; }
  const ts = TS(), bp = brushParams(ts.brush);
  ST = {tool:S.tool, L, bp, size:ts.size, opacity:ts.opacity, strength:ts.strength||.6, color:S.color, nextD:0, len:0, bbox:null, t0:now(), last:{...p}, sm:{...p}, moved:0, lenBase:0};
  snapLayer(L);
  if (ST.tool === 'smudge'){
    const d = Math.max(2, Math.ceil(ST.size)); ST.sbuf = newCanvas(d,d); ST.sbx = ST.sbuf.getContext('2d'); ST.mask = newCanvas(d,d); ST.mx = ST.mask.getContext('2d'); ST.first = true;
    L.ctx.save(); clipToSel(L.ctx);
  } else {
    strokeCtx.setTransform(1,0,0,1,0,0); strokeCtx.globalAlpha = 1; strokeCtx.globalCompositeOperation='source-over';
    strokeCtx.clearRect(0,0,D.w,D.h); strokeCtx.save(); clipToSel(strokeCtx);
    ST.tint = bp.tip === 'square' ? null : tinted(bp.tip, ST.tool==='eraser' ? '#000000' : ST.color);
    live.layer = L; live.alpha = ST.opacity;
    live.mode = ST.tool === 'eraser' ? 'destination-out' : (L.alphaLock ? 'source-atop' : 'source-over');
  }
  stampAt(p.x, p.y, p.pr);
  return true;
}
function growBox(x0,y0,x1,y1){ const b = ST.bbox; if (!b) ST.bbox = {x0,y0,x1,y1}; else { if(x0<b.x0)b.x0=x0; if(y0<b.y0)b.y0=y0; if(x1>b.x1)b.x1=x1; if(y1>b.y1)b.y1=y1; } }
function stampAt(x, y, pr){
  const bp = ST.bp;
  let sz = ST.size * (1 - bp.pSize + bp.pSize*pr);
  if (bp.taper > 0){ const tl = ST.size*bp.taper*5 + 2; sz *= clamp(.12 + .88*ST.len/tl, .12, 1); }
  if (bp.sizeJit) sz *= 1 - bp.sizeJit*Math.random();
  let a = bp.flow * (1 - bp.pOpac + bp.pOpac*pr);
  if (sz < .6){ a *= sz/.6; sz = .6; }
  if (bp.scatter){ x += (Math.random()-.5)*2*bp.scatter*sz; y += (Math.random()-.5)*2*bp.scatter*sz; }
  const pts = symPoints(x, y), half = sz/2 + 1;
  if (ST.tool === 'smudge'){ smudgeAt(x, y, pr); return; }
  const c = strokeCtx;
  for (const [px,py] of pts){
    if (bp.tip === 'square'){
      const n = Math.max(1, Math.round(sz)); c.globalAlpha = 1; c.fillStyle = ST.tool==='eraser' ? '#000' : ST.color;
      const rx = Math.floor(px - n/2 + .5), ry = Math.floor(py - n/2 + .5); c.fillRect(rx, ry, n, n);
    } else {
      c.globalAlpha = a;
      if (bp.rot){ c.save(); c.translate(px,py); c.rotate(Math.random()*Math.PI*2); c.drawImage(ST.tint, -sz/2, -sz/2, sz, sz); c.restore(); }
      else c.drawImage(ST.tint, px-sz/2, py-sz/2, sz, sz);
    }
    growBox(px-half, py-half, px+half, py+half);
  }
  if (ST.bbox) requestRender(ST.bbox);
}
function smudgeAt(x, y, pr){
  const d = ST.sbuf.width, r = d/2, bx = Math.round(x - r), by = Math.round(y - r), L = ST.L;
  if (!ST.firsts) ST.firsts = new Map();
  // 每个对称点各自维护缓冲（简化：共用缓冲，主点有效）
  if (ST.first){ ST.sbx.clearRect(0,0,d,d); ST.sbx.drawImage(L.canvas, bx, by, d, d, 0, 0, d, d); ST.first = false; return; }
  const m = ST.mx; m.globalCompositeOperation = 'copy'; m.drawImage(ST.sbuf, 0, 0); m.globalCompositeOperation = 'destination-in'; m.drawImage(makeTip('soft2'), 0, 0, d, d); m.globalCompositeOperation = 'source-over';
  L.ctx.globalAlpha = clamp(ST.strength * (.4 + .6*pr), 0, 1); L.ctx.globalCompositeOperation = L.alphaLock ? 'source-atop' : 'source-over';
  L.ctx.drawImage(ST.mask, bx, by); L.ctx.globalAlpha = 1; L.ctx.globalCompositeOperation = 'source-over';
  ST.sbx.globalCompositeOperation = 'copy'; ST.sbx.drawImage(L.canvas, bx, by, d, d, 0, 0, d, d); ST.sbx.globalCompositeOperation = 'source-over';
  growBox(bx, by, bx+d, by+d); requestRender(ST.bbox);
}
function strokeSeg(a, b){
  const dx = b.x-a.x, dy = b.y-a.y, dist = Math.hypot(dx,dy); if (dist < 1e-3) return;
  const bp = ST.bp;
  let d = ST.nextD;
  while (d <= dist){
    const t = d/dist, pr = a.pr + (b.pr-a.pr)*t;
    ST.len = ST.lenBase + d;
    stampAt(a.x+dx*t, a.y+dy*t, pr);
    const sz = ST.size * (1 - bp.pSize + bp.pSize*pr);
    d += bp.tip === 'square' ? Math.max(1, Math.round(ST.size)*.5) : Math.max(.5, sz*bp.spacing);
  }
  ST.nextD = d - dist; ST.lenBase = (ST.lenBase||0) + dist;
}
function strokeMove(p){
  if (!ST) return;
  ST.lenBase = ST.lenBase || 0;
  const k = 1 - S.smoothing*.93;
  const sm = ST.sm, prev = {...sm};
  sm.x += (p.x - sm.x)*k; sm.y += (p.y - sm.y)*k; sm.pr += (p.pr - sm.pr)*Math.min(1, k*1.5);
  strokeSeg(prev, sm);
  ST.target = p;
}
function strokeEnd(){
  if (!ST) return;
  // 追上最后的笔尖位置
  if (ST.target && S.smoothing > 0){ const sm = ST.sm, t = ST.target; let guard = 0;
    while (Math.hypot(t.x-sm.x, t.y-sm.y) > .5 && guard++ < 60){ const prev = {...sm}; sm.x += (t.x-sm.x)*.35; sm.y += (t.y-sm.y)*.35; strokeSeg(prev, sm); } }
  const L = ST.L;
  if (ST.tool === 'smudge'){ L.ctx.restore(); }
  else {
    strokeCtx.restore();
    const r = rectInt(ST.bbox);
    if (r){ L.ctx.save(); L.ctx.globalCompositeOperation = live.mode; L.ctx.globalAlpha = live.alpha; L.ctx.drawImage(strokeC, r.x,r.y,r.w,r.h, r.x,r.y,r.w,r.h); L.ctx.restore(); }
    live.layer = null;
  }
  const e = pxEntry(L, ST.bbox); if (e) pushHist(e);
  requestRender(ST.bbox); refreshThumb(L);
  ST = null;
}
function strokeAbort(){
  if (!ST) return; const L = ST.L, r = rectInt(ST.bbox);
  if (ST.tool === 'smudge'){ L.ctx.restore(); if (r){ L.ctx.clearRect(r.x,r.y,r.w,r.h); L.ctx.drawImage(snapC, r.x,r.y,r.w,r.h, r.x,r.y,r.w,r.h); } }
  else { strokeCtx.restore(); live.layer = null; }
  requestRender(ST.bbox || FULL()); ST = null;
}
