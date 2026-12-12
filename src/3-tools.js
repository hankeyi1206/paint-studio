/* ---------------- 油漆桶 ---------------- */
function floodFill(fx, fy){
  const L = curLayer(); if (!L.visible || L.locked) return toast('图层已隐藏或锁定');
  const W = D.w, H = D.h, x = Math.floor(fx), y = Math.floor(fy);
  if (x<0||y<0||x>=W||y>=H) return;
  if (S.fillAll) { fullDirty = true; renderFrame(); }
  const sd = (S.fillAll ? compCtx : L.ctx).getImageData(0,0,W,H).data;
  const i0 = (y*W+x)*4, tr = sd[i0], tg = sd[i0+1], tb = sd[i0+2], ta = sd[i0+3], t = S.fillTol*2.55;
  const mask = new Uint8Array(W*H);
  const match = p => { const q = p*4; return Math.abs(sd[q]-tr)<=t && Math.abs(sd[q+1]-tg)<=t && Math.abs(sd[q+2]-tb)<=t && Math.abs(sd[q+3]-ta)<=t; };
  const stack = [x, y];
  while (stack.length){
    const cy = stack.pop(), cx = stack.pop(), row = cy*W;
    if (mask[row+cx] || !match(row+cx)) continue;
    let lx = cx; while (lx > 0 && !mask[row+lx-1] && match(row+lx-1)) lx--;
    let rx = cx; while (rx < W-1 && !mask[row+rx+1] && match(row+rx+1)) rx++;
    for (let i = lx; i <= rx; i++) mask[row+i] = 1;
    for (const ny of [cy-1, cy+1]){ if (ny < 0 || ny >= H) continue; const nr = ny*W; let inSpan = false;
      for (let i = lx; i <= rx; i++){ const ok = !mask[nr+i] && match(nr+i); if (ok && !inSpan){ stack.push(i, ny); inSpan = true; } else if (!ok) inSpan = false; } }
  }
  // 扩展像素，消除描边内侧白边
  for (let g = 0; g < S.fillGap; g++){
    const m2 = mask.slice();
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++){ const p = j*W+i; if (mask[p]) continue;
      if ((i>0&&mask[p-1])||(i<W-1&&mask[p+1])||(j>0&&mask[p-W])||(j<H-1&&mask[p+W])) m2[p] = 1; }
    mask.set(m2);
  }
  const [r,gg,b] = hexToRgb(S.color), out = new ImageData(W,H), od = out.data;
  let x0=W,y0=H,x1=0,y1=0;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++){ const p = j*W+i; if (!mask[p]) continue; const q = p*4; od[q]=r; od[q+1]=gg; od[q+2]=b; od[q+3]=255; if(i<x0)x0=i; if(i>x1)x1=i; if(j<y0)y0=j; if(j>y1)y1=j; }
  if (x1 < x0) return;
  tmpCtx.clearRect(0,0,W,H); tmpCtx.putImageData(out, 0, 0);
  snapLayer(L);
  L.ctx.save(); clipToSel(L.ctx); L.ctx.globalAlpha = S.tools.brush.opacity; L.ctx.globalCompositeOperation = L.alphaLock ? 'source-atop' : 'source-over';
  L.ctx.drawImage(tmpC, 0, 0); L.ctx.restore();
  const box = {x0, y0, x1:x1+1, y1:y1+1}, e = pxEntry(L, box); if (e) pushHist(e);
  requestRender(box); refreshThumb(L); addRecent(S.color);
}

/* ---------------- 吸管 ---------------- */
function pickAt(x, y){
  x = Math.floor(x); y = Math.floor(y); if (x<0||y<0||x>=D.w||y>=D.h) return null;
  const d = compCtx.getImageData(x, y, 1, 1).data; if (d[3] === 0) return null;
  const a = d[3]/255; // 与白色混合显示
  return rgbToHex(d[0]*a + 255*(1-a), d[1]*a + 255*(1-a), d[2]*a + 255*(1-a));
}
function showBubble(html){ const b = $('#bubble'); b.innerHTML = html; b.classList.remove('hidden'); }
function hideBubble(){ $('#bubble').classList.add('hidden'); }

/* ---------------- 变换 ---------------- */
let FLOAT = null; // {L, canvas, cx, cy, w, h, sx, sy, rot, selPts}
function contentBounds(L){
  const d = L.ctx.getImageData(0,0,D.w,D.h).data; let x0=D.w,y0=D.h,x1=-1,y1=-1;
  for (let j=0;j<D.h;j++){ const row = j*D.w*4; for (let i=0;i<D.w;i++) if (d[row+i*4+3]){ if(i<x0)x0=i; if(i>x1)x1=i; if(j<y0)y0=j; if(j>y1)y1=j; } }
  return x1 < 0 ? null : {x0, y0, x1:x1+1, y1:y1+1};
}
function transformBegin(){
  if (FLOAT) return true;
  const L = curLayer(); if (L.locked || !L.visible){ toast('图层已隐藏或锁定'); return false; }
  let b = SEL ? rectInt(selBounds()) : null;
  if (!b){ const cb = contentBounds(L); if (!cb){ toast('当前图层是空的'); return false; } b = rectInt(cb); }
  b = {x:b.x, y:b.y, w:b.w, h:b.h};
  const c = newCanvas(b.w, b.h), x = c.getContext('2d');
  x.drawImage(L.canvas, b.x, b.y, b.w, b.h, 0, 0, b.w, b.h);
  if (SEL){ x.globalCompositeOperation = 'destination-in'; x.translate(-b.x, -b.y); x.fill(selPath(), 'evenodd'); }
  snapLayer(L);
  L.ctx.save(); if (SEL) { clipToSel(L.ctx); L.ctx.clearRect(b.x,b.y,b.w,b.h); } else L.ctx.clearRect(b.x,b.y,b.w,b.h); L.ctx.restore();
  FLOAT = {L, canvas:c, cx:b.x+b.w/2, cy:b.y+b.h/2, w:b.w, h:b.h, sx:1, sy:1, rot:0, sel:SEL, bx0:b.x, by0:b.y};
  requestRender(); updCtxbar(); return true;
}
function floatMatrix(f){ return new DOMMatrix().translate(f.cx, f.cy).rotate(f.rot*180/Math.PI).scale(f.sx, f.sy).translate(-f.w/2, -f.h/2); }
function transformCommit(){
  if (!FLOAT) return; const f = FLOAT, L = f.L, m = floatMatrix(f);
  L.ctx.save(); L.ctx.setTransform(m); L.ctx.imageSmoothingQuality = 'high'; L.ctx.drawImage(f.canvas, 0, 0); L.ctx.restore();
  const e = pxEntry(L, FULL());
  let newSel = null;
  if (f.sel && !f.sel.inv) newSel = {inv:false, pts: f.sel.pts.map(([x,y]) => { const q = m.transformPoint(new DOMPoint(x - f.bx0, y - f.by0)); return [q.x, q.y]; })};
  FLOAT = null;
  if (e){ if (f.sel) { e.sel = {before:f.sel, after:newSel}; SEL = newSel; } pushHist(e); }
  requestRender(); refreshThumb(L); updCtxbar();
}
function transformCancel(){ if (!FLOAT) return; const L = FLOAT.L; L.ctx.globalCompositeOperation='copy'; L.ctx.drawImage(snapC,0,0); L.ctx.globalCompositeOperation='source-over'; FLOAT = null; requestRender(); updCtxbar(); }
function floatHit(dp){
  const f = FLOAT, m = floatMatrix(f), mi = m.inverse(), lp = mi.transformPoint(new DOMPoint(dp.x, dp.y)), hs = 22/V.s;
  const corners = [[0,0],[f.w,0],[f.w,f.h],[0,f.h]].map(([x,y]) => m.transformPoint(new DOMPoint(x,y)));
  for (let i=0;i<4;i++) if (Math.hypot(corners[i].x-dp.x, corners[i].y-dp.y) < hs) return {type:'scale', i};
  const rh = rotHandle(); if (Math.hypot(rh.x-dp.x, rh.y-dp.y) < hs) return {type:'rotate'};
  if (lp.x>=0 && lp.y>=0 && lp.x<=f.w && lp.y<=f.h) return {type:'move'};
  return {type:'rotate'};
}
function rotHandle(){ const f = FLOAT, m = floatMatrix(f); const top = m.transformPoint(new DOMPoint(f.w/2, 0)), c = new DOMPoint(f.cx, f.cy); const dx = top.x-c.x, dy = top.y-c.y, l = Math.hypot(dx,dy)||1, off = 36/V.s; return {x: top.x + dx/l*off*Math.sign(f.sy||1), y: top.y + dy/l*off*Math.sign(f.sy||1)}; }

/* ---------------- 文字 ---------------- */
function textAt(x, y){
  modal(`<h3>添加文字</h3><textarea id="tTxt" rows="3" placeholder="输入文字…"></textarea>
    <div class="fields"><span style="white-space:nowrap">字号</span><input type="number" id="tSize" value="${S.textSize}" min="6" max="1000">
    <select id="tFont" style="background:#2b2b35;border:1px solid rgba(255,255,255,.08);border-radius:9px;padding:9px;color:#fff">
      <option value='-apple-system,"PingFang SC","Microsoft YaHei",sans-serif'>黑体</option>
      <option value='"Songti SC","SimSun",serif'>宋体</option>
      <option value='"Kaiti SC","STKaiti","KaiTi",serif'>楷体</option>
      <option value='"Snell Roundhand","Brush Script MT",cursive'>手写（英文）</option>
      <option value='"Courier New",monospace'>等宽</option></select></div>
    <label class="tgl"><input type="checkbox" id="tBold"> 粗体</label>
    <div class="acts"><button class="btn" data-x>取消</button><button class="btn primary" id="tOk">添加为新图层</button></div>`);
  setTimeout(()=>$('#tTxt').focus(), 50);
  $('#tOk').onclick = () => {
    const txt = $('#tTxt').value; if (!txt.trim()) return closeModal();
    const size = clamp(+$('#tSize').value || 48, 6, 1000); S.textSize = size; savePrefs();
    const font = ($('#tBold').checked ? 'bold ' : '') + size + 'px ' + $('#tFont').value;
    closeModal();
    if (D.layers.length >= maxLayers()) return toast('图层数量已达上限');
    docOp(() => { const L = makeLayer('文字 ' + txt.slice(0,6)); L.ctx.font = font; L.ctx.fillStyle = S.color; L.ctx.textBaseline = 'top';
      txt.split('\n').forEach((line, i) => L.ctx.fillText(line, x, y + i*size*1.25));
      D.layers.splice(D.active+1, 0, L); D.active++; });
    addRecent(S.color);
  };
}

/* ---------------- 形状 ---------------- */
let SHAPE = null; // {a, b}
function shapePath(ctx, a, b){
  ctx.beginPath();
  if (S.shape === 'line'){ ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); }
  else if (S.shape === 'rect'){ ctx.rect(Math.min(a.x,b.x), Math.min(a.y,b.y), Math.abs(b.x-a.x), Math.abs(b.y-a.y)); }
  else if (S.shape === 'ellipse'){ ctx.ellipse((a.x+b.x)/2, (a.y+b.y)/2, Math.abs(b.x-a.x)/2, Math.abs(b.y-a.y)/2, 0, 0, Math.PI*2); }
  else if (S.shape === 'arrow'){ const ang = Math.atan2(b.y-a.y, b.x-a.x), hl = Math.max(12, S.tools.brush.size*4); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y);
    ctx.moveTo(b.x - hl*Math.cos(ang-.45), b.y - hl*Math.sin(ang-.45)); ctx.lineTo(b.x,b.y); ctx.lineTo(b.x - hl*Math.cos(ang+.45), b.y - hl*Math.sin(ang+.45)); }
  else if (S.shape === 'star'){ const cx=(a.x+b.x)/2, cy=(a.y+b.y)/2, rx=Math.abs(b.x-a.x)/2, ry=Math.abs(b.y-a.y)/2; for(let i=0;i<10;i++){ const k=i%2?.42:1, an=-Math.PI/2+i*Math.PI/5; ctx.lineTo(cx+rx*k*Math.cos(an), cy+ry*k*Math.sin(an)); } ctx.closePath(); }
}
function shapeStyle(ctx){ ctx.strokeStyle = ctx.fillStyle = S.color; ctx.lineWidth = Math.max(1, S.tools.brush.size); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; }
function shapeCommit(){
  if (!SHAPE) return; const {a, b} = SHAPE; SHAPE = null;
  if (Math.hypot(b.x-a.x, b.y-a.y) < 2) return requestRender('overlay');
  const L = curLayer(); if (L.locked || !L.visible) return toast('图层已隐藏或锁定');
  snapLayer(L); const c = L.ctx; c.save(); clipToSel(c); c.globalAlpha = S.tools.brush.opacity; c.globalCompositeOperation = L.alphaLock ? 'source-atop' : 'source-over';
  shapeStyle(c); shapePath(c, a, b); (S.shapeFill && S.shape!=='line' && S.shape!=='arrow') ? c.fill() : c.stroke(); c.restore();
  const pad = S.tools.brush.size + 40; const e = pxEntry(L, {x0:Math.min(a.x,b.x)-pad, y0:Math.min(a.y,b.y)-pad, x1:Math.max(a.x,b.x)+pad, y1:Math.max(a.y,b.y)+pad}); if (e) pushHist(e);
  requestRender(); refreshThumb(L); addRecent(S.color);
}

/* ---------------- 叠加层绘制 ---------------- */
let selDraft = null, hover = null, dashOff = 0;
function drawOverlays(){
  const k = 1/V.s, c = vctx;
  if (S.grid){ c.save(); c.strokeStyle = 'rgba(124,108,255,.35)'; c.lineWidth = k; const step = Math.max(D.w, D.h)/16; c.beginPath();
    for (let x = step; x < D.w; x += step){ c.moveTo(x,0); c.lineTo(x,D.h); } for (let y = step; y < D.h; y += step){ c.moveTo(0,y); c.lineTo(D.w,y); } c.stroke(); c.restore(); }
  if (S.sym !== 'off'){ c.save(); c.strokeStyle = 'rgba(255,108,171,.8)'; c.lineWidth = 1.5*k; c.setLineDash([8*k,6*k]); c.beginPath(); const cx = D.w/2, cy = D.h/2;
    if (S.sym==='v'||S.sym==='q'){ c.moveTo(cx,0); c.lineTo(cx,D.h); } if (S.sym==='h'||S.sym==='q'){ c.moveTo(0,cy); c.lineTo(D.w,cy); }
    if (S.sym[0]==='r'){ const n = +S.sym.slice(1), R = Math.hypot(D.w,D.h); for (let i=0;i<n;i++){ const a = i*Math.PI*2/n - Math.PI/2; c.moveTo(cx,cy); c.lineTo(cx+R*Math.cos(a), cy+R*Math.sin(a)); } }
    c.stroke(); c.restore(); }
  const drawPts = (pts, close) => { if (!pts || pts.length < 2) return; c.save(); c.lineWidth = 1.2*k; c.beginPath(); c.moveTo(pts[0][0],pts[0][1]); for (const p of pts) c.lineTo(p[0],p[1]); if (close) c.closePath();
    c.strokeStyle = '#000'; c.setLineDash([]); c.stroke(); c.strokeStyle = '#fff'; c.setLineDash([5*k,5*k]); c.lineDashOffset = dashOff*k; c.stroke(); c.restore(); };
  if (SEL && !FLOAT){ drawPts(SEL.pts, true); if (SEL.inv){ c.save(); c.strokeStyle='rgba(255,255,255,.6)'; c.setLineDash([5*k,5*k]); c.lineWidth=k; c.strokeRect(0,0,D.w,D.h); c.restore(); } }
  if (selDraft) drawPts(selDraft, S.selMode !== 'lasso' || true);
  if (SHAPE){ c.save(); c.globalAlpha = S.tools.brush.opacity; shapeStyle(c); shapePath(c, SHAPE.a, SHAPE.b); (S.shapeFill && S.shape!=='line' && S.shape!=='arrow') ? c.fill() : c.stroke(); c.restore(); }
  if (FLOAT){ const f = FLOAT, m = floatMatrix(f); c.save(); c.transform(m.a,m.b,m.c,m.d,m.e,m.f); c.globalAlpha = f.L.opacity; c.drawImage(f.canvas,0,0); c.restore();
    const pts = [[0,0],[f.w,0],[f.w,f.h],[0,f.h]].map(([x,y]) => { const q = m.transformPoint(new DOMPoint(x,y)); return [q.x,q.y]; });
    c.save(); c.lineWidth = 1.5*k; c.strokeStyle = '#7c6cff'; c.beginPath(); pts.forEach((p,i)=> i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])); c.closePath(); c.stroke();
    const rh = rotHandle(), top = m.transformPoint(new DOMPoint(f.w/2,0)); c.beginPath(); c.moveTo(top.x,top.y); c.lineTo(rh.x,rh.y); c.stroke();
    c.fillStyle = '#fff'; for (const p of pts){ c.beginPath(); c.arc(p[0],p[1],7*k,0,Math.PI*2); c.fill(); c.stroke(); }
    c.fillStyle = '#ff6cab'; c.beginPath(); c.arc(rh.x,rh.y,8*k,0,Math.PI*2); c.fill(); c.restore(); }
  if (hover && ['brush','eraser','smudge'].includes(S.tool) && !ST){ c.save(); c.lineWidth = k; c.strokeStyle = 'rgba(0,0,0,.6)'; c.beginPath(); c.arc(hover.x, hover.y, Math.max(1, TS().size/2), 0, Math.PI*2); c.stroke(); c.strokeStyle='rgba(255,255,255,.8)'; c.beginPath(); c.arc(hover.x, hover.y, Math.max(1, TS().size/2)+k, 0, Math.PI*2); c.stroke(); c.restore(); }
}
setInterval(() => { if (D && (SEL || selDraft) && !$('#editor').classList.contains('hidden')){ dashOff = (dashOff + 1) % 10; requestRender('overlay'); } }, 120);

/* ---------------- 输入：笔、手指、鼠标 ---------------- */
const touches = new Map();
let ACT = null;   // 当前单指 / 笔操作
let G = null;     // 手势
let spaceDown = false;
function busyAction(){ return !!ST || !!ACT; }
function evPt(e){ return {cx:e.clientX, cy:e.clientY}; }
function pressureOf(e){ if (e.pointerType === 'pen'){ const p = e.pressure; return p > 0 ? clamp(Math.pow(p, .9), .02, 1) : .3; } return 1; }

function actionStart(e){
  const sc = evPt(e), dp = toDoc(sc.cx, sc.cy), pr = pressureOf(e);
  const t = S.tool; ACT = {id:e.pointerId, type:t, t0:now(), sx:sc.cx, sy:sc.cy, dp0:dp, moved:0, pen:e.pointerType==='pen'};
  if (spaceDown || e.button === 1 || (e.pointerType==='touch' && S.prefs.penOnly)){ ACT.type = 'pan'; ACT.v0 = {...V}; return; }
  if (t==='brush' || t==='eraser' || t==='smudge'){
    if (!strokeBegin({x:dp.x, y:dp.y, pr})) { ACT = null; return; }
    if (S.prefs.longPick) ACT.lp = setTimeout(() => { if (ACT && ACT.moved < 8 && ST){ strokeAbort(); ACT.type = 'picker'; doPick(ACT.lastDp || dp); } }, 480);
  } else if (t==='picker'){ doPick(dp); }
  else if (t==='select'){ selDraft = [[dp.x,dp.y]]; }
  else if (t==='transform'){ if (!transformBegin()){ ACT = null; return; } ACT.hit = floatHit(dp); ACT.f0 = {...FLOAT}; }
  else if (t==='shape'){ SHAPE = {a:dp, b:dp}; }
}
function doPick(dp){ const c = pickAt(dp.x, dp.y); if (c){ ACT.picked = c; showBubble(`<i style="width:34px;height:34px;background:${c}"></i><span>${c.toUpperCase()}</span>`); } }
function actionMove(e){
  const A = ACT; if (!A) return; const sc = evPt(e); A.moved = Math.max(A.moved, Math.hypot(sc.cx-A.sx, sc.cy-A.sy));
  if (A.lp && A.moved >= 8){ clearTimeout(A.lp); A.lp = 0; }
  if (A.type === 'pan'){ V.x = A.v0.x + sc.cx - A.sx; V.y = A.v0.y + sc.cy - A.sy; updMatrix(); requestRender('overlay'); return; }
  const evs = (e.getCoalescedEvents && A.pen) ? e.getCoalescedEvents() : [e];
  for (const ev of (evs.length ? evs : [e])){
    const p = toDoc(ev.clientX, ev.clientY); A.lastDp = p;
    switch(A.type){
      case 'brush': case 'eraser': case 'smudge': strokeMove({x:p.x, y:p.y, pr:pressureOf(ev)}); break;
      case 'picker': doPick(p); break;
      case 'select': selMove(p); break;
      case 'shape': SHAPE.b = p; requestRender('overlay'); break;
      case 'transform': floatDrag(p); break;
    }
  }
}
function selMove(p){
  const a = ACT.dp0;
  if (S.selMode === 'lasso'){ const last = selDraft[selDraft.length-1]; if (Math.hypot(p.x-last[0], p.y-last[1]) > 2/V.s) selDraft.push([p.x,p.y]); }
  else if (S.selMode === 'rect'){ selDraft = [[a.x,a.y],[p.x,a.y],[p.x,p.y],[a.x,p.y]]; }
  else { const cx=(a.x+p.x)/2, cy=(a.y+p.y)/2, rx=Math.abs(p.x-a.x)/2, ry=Math.abs(p.y-a.y)/2; selDraft = []; for (let i=0;i<72;i++){ const t=i/72*Math.PI*2; selDraft.push([cx+rx*Math.cos(t), cy+ry*Math.sin(t)]); } }
  requestRender('overlay');
}
function floatDrag(p){
  const A = ACT, f = FLOAT, f0 = A.f0, h = A.hit, a = A.dp0;
  if (h.type === 'move'){ f.cx = f0.cx + p.x - a.x; f.cy = f0.cy + p.y - a.y; }
  else if (h.type === 'rotate'){ const a0 = Math.atan2(a.y-f0.cy, a.x-f0.cx), a1 = Math.atan2(p.y-f0.cy, p.x-f0.cx); let r = f0.rot + a1 - a0; const deg = r*180/Math.PI, sn = Math.round(deg/45)*45; if (Math.abs(deg - sn) < 3) r = sn*Math.PI/180; f.rot = r; }
  else if (h.type === 'scale'){ const d0 = Math.hypot(a.x-f0.cx, a.y-f0.cy), d1 = Math.hypot(p.x-f0.cx, p.y-f0.cy); const k = d0 > 0 ? d1/d0 : 1; f.sx = f0.sx*k; f.sy = f0.sy*k; }
  requestRender('overlay');
}
function actionEnd(e, cancel){
  const A = ACT; if (!A) return; ACT = null; if (A.lp) clearTimeout(A.lp);
  if (cancel){ if (ST) strokeAbort(); selDraft = null; SHAPE = null; hideBubble(); requestRender('overlay'); return; }
  switch(A.type){
    case 'brush': case 'eraser': case 'smudge': strokeEnd(); if (A.type==='brush') addRecent(S.color); break;
    case 'picker': hideBubble(); if (A.picked){ setColor(A.picked); addRecent(A.picked); } if (S.tool==='picker') setTool(S.prevTool); break;
    case 'select': {
      const d = selDraft; selDraft = null;
      if (!d || d.length < 3 || A.moved < 6){ if (SEL) setSel(null); else requestRender('overlay'); }
      else setSel({pts:d.map(p=>[clamp(p[0],-1,D.w+1), clamp(p[1],-1,D.h+1)]), inv:false});
      break; }
    case 'shape': shapeCommit(); break;
    case 'text': break;
  }
  if (S.tool === 'fill' && A.type === 'fill' && A.moved < 10) floodFill(A.dp0.x, A.dp0.y);
  if (S.tool === 'text' && A.type === 'text' && A.moved < 10) textAt(A.dp0.x, A.dp0.y);
}

function gestureStart(){
  const ids = [...touches.keys()].slice(0,2), [a, b] = ids.map(i => touches.get(i));
  const c = {x:(a.x+b.x)/2, y:(a.y+b.y)/2};
  G = {ids, v0:{...V}, d0:Math.hypot(b.x-a.x, b.y-a.y)||1, a0:Math.atan2(b.y-a.y, b.x-a.x), c0:c, docC:toDoc(c.x, c.y), t0:G?.t0 ?? now(), maxN:Math.max(G?.maxN||0, touches.size), moved:G?.moved||false, start:new Map([...touches].map(([k,v])=>[k,{...v}]))};
}
function gestureMove(){
  if (!G) return; const a = touches.get(G.ids[0]), b = touches.get(G.ids[1]); if (!a || !b) return;
  for (const [k,v] of touches){ const s = G.start.get(k); if (s && Math.hypot(v.x-s.x, v.y-s.y) > 12) G.moved = true; }
  const c = {x:(a.x+b.x)/2, y:(a.y+b.y)/2}, d = Math.hypot(b.x-a.x, b.y-a.y)||1, an = Math.atan2(b.y-a.y, b.x-a.x);
  V.s = clamp(G.v0.s * d/G.d0, .02, 64);
  let r = G.v0.r + (an - G.a0)*180/Math.PI; r = ((r % 360) + 540) % 360 - 180; const sn = Math.round(r/90)*90; if (Math.abs(r-sn) < 4) r = sn; V.r = r;
  V.x = 0; V.y = 0; updMatrix(); const p = toScreen(G.docC.x, G.docC.y); V.x = c.x - p.x; V.y = c.y - p.y; updMatrix();
  if (G.moved) showBubble(`<span>${Math.round(V.s*100)}%</span><span style="color:#8b8b99">${Math.round(V.r)}°</span>`);
  requestRender('overlay');
}

view.addEventListener('pointerdown', e => {
  e.preventDefault(); closePanels();
  try { view.setPointerCapture(e.pointerId); } catch(_){}
  if (e.pointerType === 'touch'){
    touches.set(e.pointerId, {x:e.clientX, y:e.clientY});
    if (touches.size === 1 && !G){ if (!ACT) actionStart(e); return; }
    if (touches.size >= 2){
      if (ACT && !ACT.pen){ const quick = now() - ACT.t0 < 300 && ACT.moved < 40; actionEnd(e, quick || ACT.type==='picker'); }
      if (touches.size === 2 || !G) gestureStart(); else G.maxN = Math.max(G.maxN, touches.size);
    }
    return;
  }
  if (e.pointerType === 'mouse' && e.button === 2) return;
  if (ACT) return;
  actionStart(e);
});
view.addEventListener('pointermove', e => {
  if (e.pointerType === 'mouse' && !ACT){ hover = toDoc(e.clientX, e.clientY); requestRender('overlay'); }
  if (e.pointerType === 'touch'){ const t = touches.get(e.pointerId); if (t){ t.x = e.clientX; t.y = e.clientY; } if (G) return gestureMove(); }
  if (ACT && ACT.id === e.pointerId){ e.preventDefault(); actionMove(e); if (e.pointerType==='mouse') hover = null; }
});
function onUp(e){
  if (e.pointerType === 'touch'){
    touches.delete(e.pointerId);
    if (G){
      if (touches.size === 0){ const quick = now() - G.t0 < 350 && !G.moved; if (quick && S.prefs.tapUndo){ if (G.maxN === 2) undo(); else if (G.maxN >= 3) redo(); } G = null; hideBubble(); }
      else if (touches.size === 1){ /* 剩一根手指：不作画 */ }
      return;
    }
  }
  if (ACT && ACT.id === e.pointerId) actionEnd(e, e.type === 'pointercancel' && ACT.type !== 'brush' && ACT.type !== 'eraser');
}
view.addEventListener('pointerup', onUp); view.addEventListener('pointercancel', onUp);
view.addEventListener('pointerleave', e => { if (e.pointerType==='mouse'){ hover = null; requestRender('overlay'); } });
view.addEventListener('contextmenu', e => e.preventDefault());
view.addEventListener('wheel', e => {
  e.preventDefault();
  if (e.ctrlKey || e.metaKey || (e.deltaMode === 1) || (Math.abs(e.deltaY) >= 50 && !e.deltaX)) zoomAt(e.clientX, e.clientY, Math.exp(-e.deltaY*(e.ctrlKey?0.01:0.0015)));
  else { V.x -= e.deltaX; V.y -= e.deltaY; updMatrix(); requestRender('overlay'); }
}, {passive:false});
function zoomAt(cx, cy, f){ const d = toDoc(cx, cy); V.s = clamp(V.s*f, .02, 64); updMatrix(); const p = toScreen(d.x, d.y); V.x += cx-p.x; V.y += cy-p.y; updMatrix(); requestRender('overlay'); }
['gesturestart','gesturechange','gestureend'].forEach(t => document.addEventListener(t, e => e.preventDefault()));
document.addEventListener('dblclick', e => { if (e.target === view) e.preventDefault(); });

