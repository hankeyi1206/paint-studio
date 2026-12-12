/* =========================================================
   进阶功能（别人收费，这里免费）：速写成形、透视尺、液化、渐变、
   自定义笔刷、更多滤镜、缩时录像、配色推荐、2 倍导出
   ========================================================= */

/* ---------------- 速写成形 QuickShape ---------------- */
function quickShapeArm(p){
  if (!S.prefs.quickShape || !ST || ST.tool === 'smudge' || ST.gdir) return;
  if (ST.qsPos && Math.hypot(p.x-ST.qsPos.x, p.y-ST.qsPos.y)*V.s < 3) return;
  ST.qsPos = {x:p.x, y:p.y}; clearTimeout(ST.qsT); ST.qsT = setTimeout(quickShape, 650);
}
function restampPath(pts){
  const r = rectInt(ST.bbox); if (r) strokeCtx.clearRect(r.x, r.y, r.w, r.h);
  ST.nextD = 0; ST.lenBase = 0; ST.len = 0;
  stampAt(pts[0].x, pts[0].y, pts[0].pr);
  for (let i = 1; i < pts.length; i++) strokeSeg(pts[i-1], pts[i]);
  requestRender(ST.bbox);
}
function quickShape(){
  if (!ST || ST.quick || !ACT) return;
  const pts = ST.raw; if (pts.length < 4) return;
  let len = 0; for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i].x-pts[i-1].x, pts[i].y-pts[i-1].y);
  if (len*V.s < 60) return;
  const a = pts[0], b = pts[pts.length-1], pr = pts.reduce((s,p) => s+p.pr, 0)/pts.length;
  const closed = Math.hypot(b.x-a.x, b.y-a.y) < Math.max(24/V.s, len*.17);
  if (closed){
    let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; for (const p of pts){ x0=Math.min(x0,p.x); y0=Math.min(y0,p.y); x1=Math.max(x1,p.x); y1=Math.max(y1,p.y); }
    const cx=(x0+x1)/2, cy=(y0+y1)/2; let rx=(x1-x0)/2, ry=(y1-y0)/2; if (Math.abs(rx-ry) < Math.max(rx,ry)*.12) rx = ry = (rx+ry)/2;
    const e = []; for (let i = 0; i <= 120; i++){ const t = i/120*Math.PI*2; e.push({x:cx+rx*Math.cos(t), y:cy+ry*Math.sin(t), pr}); }
    ST.quick = {type:'ellipse'}; restampPath(e); toast(rx === ry ? '已变成正圆' : '已变成椭圆', 900);
  } else {
    ST.quick = {type:'line', a:{x:a.x, y:a.y, pr}, pr}; restampPath([ST.quick.a, {x:b.x, y:b.y, pr}]); toast('已变成直线，可继续拖动调整', 1100);
  }
  if (navigator.vibrate) navigator.vibrate(10);
}
function quickShapeMove(p){
  if (ST.quick.type !== 'line') return;
  const a = ST.quick.a; let q = {x:p.x, y:p.y, pr:ST.quick.pr};
  const ang = Math.atan2(q.y-a.y, q.x-a.x), sn = Math.round(ang/(Math.PI/12))*(Math.PI/12);
  if (Math.abs(ang - sn) < .03){ const l = Math.hypot(q.x-a.x, q.y-a.y); q = {x:a.x+Math.cos(sn)*l, y:a.y+Math.sin(sn)*l, pr:q.pr}; }
  restampPath([a, q]);
}

/* ---------------- 透视尺 / 辅助线 ---------------- */
function guideVPs(){
  if (!D.guide) resetGuide();
  return D.guide;
}
function resetGuide(){ D.guide = {vp1:{x:D.w*.5, y:D.h*.38}, vp2:{x:D.w*1.15, y:D.h*.38}, vp3:{x:D.w*.5, y:D.h*2.2}, vpL:{x:-D.w*.15, y:D.h*.38}}; }
function guideDirs(s, mv){
  const g = guideVPs(), toward = v => { const dx = v.x-s.x, dy = v.y-s.y, l = Math.hypot(dx,dy)||1; return {x:dx/l, y:dy/l}; };
  switch(S.guide.mode){
    case 'line': { const l = Math.hypot(mv.x, mv.y)||1; return [{x:mv.x/l, y:mv.y/l}]; }
    case 'grid': return [{x:1,y:0},{x:0,y:1},{x:Math.SQRT1_2,y:Math.SQRT1_2},{x:Math.SQRT1_2,y:-Math.SQRT1_2}];
    case '1p': return [toward(g.vp1), {x:1,y:0}, {x:0,y:1}];
    case '2p': return [toward(g.vpL), toward(g.vp2), {x:0,y:1}];
    case '3p': return [toward(g.vpL), toward(g.vp2), toward(g.vp3)];
  }
  return [];
}
function guideConstrain(p){
  if (!ST || S.guide.mode === 'off' || ST.tool === 'smudge') return p;
  const s = ST.p0;
  if (!ST.gdir){
    const mv = {x:p.x-s.x, y:p.y-s.y}; if (Math.hypot(mv.x, mv.y)*V.s < 10) return {x:s.x, y:s.y, pr:p.pr};
    const l = Math.hypot(mv.x, mv.y); let best = null, bc = -1;
    for (const d of guideDirs(s, mv)){ const c = Math.abs((mv.x*d.x + mv.y*d.y)/l); if (c > bc){ bc = c; best = d; } }
    ST.gdir = best || {x:mv.x/l, y:mv.y/l};
  }
  const d = ST.gdir, t = (p.x-s.x)*d.x + (p.y-s.y)*d.y; return {x:s.x+d.x*t, y:s.y+d.y*t, pr:p.pr};
}
function guideActiveVPs(){ const g = guideVPs(); return S.guide.mode === '1p' ? [g.vp1] : S.guide.mode === '2p' ? [g.vpL, g.vp2] : S.guide.mode === '3p' ? [g.vpL, g.vp2, g.vp3] : []; }
function drawGuides(){
  if (!D || S.guide.mode === 'off') return; const c = vctx, k = 1/V.s, vps = guideActiveVPs();
  c.save(); c.lineWidth = k;
  if (S.guide.mode === 'grid'){ c.strokeStyle = 'rgba(61,210,255,.25)'; const st = Math.max(D.w,D.h)/12; c.beginPath(); for (let x = 0; x <= D.w; x += st){ c.moveTo(x,0); c.lineTo(x,D.h); } for (let y = 0; y <= D.h; y += st){ c.moveTo(0,y); c.lineTo(D.w,y); } c.stroke(); }
  const R = Math.hypot(D.w, D.h)*3;
  for (const v of vps){ c.strokeStyle = 'rgba(61,210,255,.35)'; c.beginPath(); for (let i = 0; i < 48; i++){ const a = i/48*Math.PI*2; c.moveTo(v.x, v.y); c.lineTo(v.x+Math.cos(a)*R, v.y+Math.sin(a)*R); } c.stroke(); }
  if (vps.length >= 2){ c.strokeStyle = 'rgba(255,194,61,.7)'; c.lineWidth = 1.5*k; c.beginPath(); c.moveTo(vps[0].x - R, vps[0].y - (vps[1].y-vps[0].y)/(vps[1].x-vps[0].x||1)*R); c.lineTo(vps[0].x + R, vps[0].y + (vps[1].y-vps[0].y)/(vps[1].x-vps[0].x||1)*R); c.stroke(); }
  for (const v of vps){ c.fillStyle = S.tool === 'guide' ? '#ffc23d' : '#3dd2ff'; c.strokeStyle = '#000'; c.lineWidth = 1.5*k; c.beginPath(); c.arc(v.x, v.y, (S.tool==='guide'?12:6)*k, 0, Math.PI*2); c.fill(); c.stroke(); }
  c.restore();
}
function updGuideChips(){ $$('#guideChips .chip').forEach(c => c.classList.toggle('on', c.dataset.g === S.guide.mode)); $('#bGuide').classList.toggle('on', S.guide.mode !== 'off'); $('#gEdit').classList.toggle('on', S.tool === 'guide'); }
$('#bGuide').onclick = () => { togglePanel('#pGuide'); updGuideChips(); };
$$('#guideChips .chip').forEach(c => c.onclick = () => { S.guide.mode = c.dataset.g; if (S.guide.mode === 'off' && S.tool === 'guide') setTool('brush'); updGuideChips(); requestRender('overlay'); toast(S.guide.mode === 'off' ? '辅助线已关闭' : '笔画会吸附到辅助线', 1200); });
$('#gEdit').onclick = () => { if (S.guide.mode === 'off' || S.guide.mode === 'line' || S.guide.mode === 'grid'){ S.guide.mode = '2p'; } closePanels(); setTool('guide'); updGuideChips(); fitViewLoose(); toast('拖动黄色圆点调整消失点，完成后点一下画笔', 2600); };
$('#gReset').onclick = () => { resetGuide(); requestRender('overlay'); };
function fitViewLoose(){ if (!D) return; const vps = guideActiveVPs(); if (!vps.length) return; let x0 = 0, y0 = 0, x1 = D.w, y1 = D.h; for (const v of vps){ x0 = Math.min(x0, v.x); y0 = Math.min(y0, v.y); x1 = Math.max(x1, v.x); y1 = Math.max(y1, v.y); }
  const w = view.clientWidth, h = view.clientHeight; V.s = Math.min((w-160)/(x1-x0), (h-140)/(y1-y0)); V.r = 0; V.flip = false; V.x = (w - (x1-x0)*V.s)/2 - x0*V.s; V.y = 70 + (h - 70 - (y1-y0)*V.s)/2 - y0*V.s; updMatrix(); requestRender('overlay'); }

/* ---------------- 液化 ---------------- */
function liqApply(c, delta){
  const L = ACT.L, R = Math.max(4, S.tools.liquify.size/2), str = S.tools.liquify.opacity;
  const x0 = clamp(Math.floor(c.x - R - 2), 0, D.w), y0 = clamp(Math.floor(c.y - R - 2), 0, D.h), x1 = clamp(Math.ceil(c.x + R + 2), 0, D.w), y1 = clamp(Math.ceil(c.y + R + 2), 0, D.h);
  const w = x1-x0, h = y1-y0; if (w < 2 || h < 2) return;
  const img = L.ctx.getImageData(x0, y0, w, h), src = img.data, out = new Uint8ClampedArray(src), R2 = R*R, cx = c.x - x0, cy = c.y - y0, mode = S.liqMode;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++){
    const dx = i+.5-cx, dy = j+.5-cy, d2 = dx*dx+dy*dy; if (d2 >= R2) continue;
    const f = 1 - d2/R2, wgt = f*f*str; let sx, sy;
    if (mode === 'push'){ sx = i - delta.x*wgt; sy = j - delta.y*wgt; }
    else if (mode === 'bloat'){ const k = 1 - wgt*.08; sx = cx + dx*k - .5; sy = cy + dy*k - .5; }
    else if (mode === 'pinch'){ const k = 1 + wgt*.08; sx = cx + dx*k - .5; sy = cy + dy*k - .5; }
    else { const an = wgt*.1*(mode === 'twirlL' ? -1 : 1), cs = Math.cos(an), sn = Math.sin(an); sx = cx + dx*cs - dy*sn - .5; sy = cy + dx*sn + dy*cs - .5; }
    sx = clamp(sx, 0, w-1.001); sy = clamp(sy, 0, h-1.001);
    const ix = sx|0, iy = sy|0, fx = sx-ix, fy = sy-iy, q00 = (iy*w+ix)*4, q10 = q00+4, q01 = q00+w*4, q11 = q01+4, o = (j*w+i)*4;
    // 预乘 alpha 的双线性采样
    const a00 = src[q00+3]*(1-fx)*(1-fy), a10 = src[q10+3]*fx*(1-fy), a01 = src[q01+3]*(1-fx)*fy, a11 = src[q11+3]*fx*fy, A = a00+a10+a01+a11;
    out[o+3] = A; if (A > 0) for (let k = 0; k < 3; k++) out[o+k] = (src[q00+k]*a00 + src[q10+k]*a10 + src[q01+k]*a01 + src[q11+k]*a11)/A;
  }
  L.ctx.putImageData(new ImageData(out, w, h), x0, y0);
  const b = ACT.bbox; ACT.bbox = b ? {x0:Math.min(b.x0,x0), y0:Math.min(b.y0,y0), x1:Math.max(b.x1,x1), y1:Math.max(b.y1,y1)} : {x0,y0,x1,y1};
  requestRender({x0,y0,x1,y1});
}

/* ---------------- 渐变 ---------------- */
let GRAD = null;
function gradFill(ctx, a, b){
  let g; if (S.grad.type === 'radial') g = ctx.createRadialGradient(a.x, a.y, 0, a.x, a.y, Math.max(1, Math.hypot(b.x-a.x, b.y-a.y))); else g = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
  const [r,gg,bb] = hexToRgb(S.color);
  if (S.grad.mode === 'fg2clear'){ g.addColorStop(0, S.color); g.addColorStop(1, `rgba(${r},${gg},${bb},0)`); }
  else if (S.grad.mode === 'fg2bg'){ g.addColorStop(0, S.color); g.addColorStop(1, S.prevColor); }
  else if (S.grad.mode === 'rainbow'){ for (let i = 0; i <= 6; i++) g.addColorStop(i/6, `hsl(${i*60},90%,60%)`); }
  else if (S.grad.mode === 'sunset'){ g.addColorStop(0,'#2b1055'); g.addColorStop(.45,'#d53369'); g.addColorStop(.75,'#ff8a3d'); g.addColorStop(1,'#ffd56b'); }
  else if (S.grad.mode === 'sky'){ g.addColorStop(0,'#1e3c72'); g.addColorStop(.6,'#6dd5ed'); g.addColorStop(1,'#e0f7ff'); }
  return g;
}
function gradCommit(){
  const {a, b} = GRAD; GRAD = null; if (Math.hypot(b.x-a.x, b.y-a.y) < 2) return requestRender('overlay');
  const L = curLayer(); if (L.locked || !L.visible) return toast('图层已隐藏或锁定');
  snapLayer(L); L.ctx.save(); clipToSel(L.ctx); L.ctx.globalAlpha = S.tools.brush.opacity; L.ctx.globalCompositeOperation = L.alphaLock ? 'source-atop' : 'source-over';
  L.ctx.fillStyle = gradFill(L.ctx, a, b); L.ctx.fillRect(0, 0, D.w, D.h); L.ctx.restore();
  pushHist(pxEntry(L, FULL())); requestRender(); refreshThumb(L);
}

/* ---------------- 接入输入系统 ---------------- */
{
  const _start = actionStart, _move = actionMove, _end = actionEnd;
  actionStart = function(e){
    const t = S.tool;
    if (!['liquify','gradient','guide'].includes(t) || spaceDown || e.button === 1 || (e.pointerType === 'touch' && S.prefs.penOnly)) return _start(e);
    const dp = toDoc(e.clientX, e.clientY);
    ACT = {id:e.pointerId, type:t, t0:now(), sx:e.clientX, sy:e.clientY, dp0:dp, moved:0, pen:e.pointerType === 'pen', last:dp, lastDp:dp};
    if (t === 'liquify'){
      const L = curLayer(); if (L.locked || !L.visible){ toast('图层已隐藏或锁定'); ACT = null; return; }
      ACT.L = L; snapLayer(L);
      if (S.liqMode !== 'push') ACT.timer = setInterval(() => { if (ACT && ACT.type === 'liquify') liqApply(ACT.lastDp, null); }, 40);
    } else if (t === 'gradient'){ GRAD = {a:dp, b:dp}; }
    else if (t === 'guide'){ const vps = guideActiveVPs(); let best = null, bd = 1e9; for (const v of vps){ const d = Math.hypot(v.x-dp.x, v.y-dp.y); if (d < bd){ bd = d; best = v; } } ACT.vp = bd*V.s < 60 ? best : null; if (!ACT.vp){ ACT.type = 'pan'; ACT.v0 = {...V}; } }
  };
  actionMove = function(e){
    const A = ACT; if (!A || !['liquify','gradient','guide'].includes(A.type)) return _move(e);
    A.moved = Math.max(A.moved, Math.hypot(e.clientX-A.sx, e.clientY-A.sy));
    const p = toDoc(e.clientX, e.clientY);
    if (A.type === 'liquify'){ if (S.liqMode === 'push'){ const d = {x:p.x-A.last.x, y:p.y-A.last.y}; if (Math.hypot(d.x,d.y) > .5){ liqApply(p, d); A.last = p; } } A.lastDp = p; }
    else if (A.type === 'gradient'){ GRAD.b = p; requestRender('overlay'); }
    else if (A.type === 'guide'){ A.vp.x = p.x; A.vp.y = p.y; requestRender('overlay'); }
  };
  actionEnd = function(e, cancel){
    const A = ACT; if (!A || !['liquify','gradient','guide'].includes(A.type)) return _end(e, cancel);
    ACT = null; if (A.timer) clearInterval(A.timer);
    if (A.type === 'liquify'){ if (A.bbox){ if (cancel){ const r = rectInt(A.bbox); A.L.ctx.clearRect(r.x,r.y,r.w,r.h); A.L.ctx.drawImage(snapC, r.x,r.y,r.w,r.h, r.x,r.y,r.w,r.h); requestRender(A.bbox); } else { pushHist(pxEntry(A.L, A.bbox)); refreshThumb(A.L); } } }
    else if (A.type === 'gradient'){ if (cancel){ GRAD = null; requestRender('overlay'); } else gradCommit(); }
    else if (A.type === 'guide'){ markChanged(); }
  };
  const _ov = drawOverlays;
  drawOverlays = function(){
    drawGuides();
    if (GRAD){ const c = vctx; c.save(); if (SEL) clipToSel(c); c.globalAlpha = S.tools.brush.opacity*.85; c.fillStyle = gradFill(c, GRAD.a, GRAD.b); c.fillRect(0,0,D.w,D.h); c.restore();
      c.save(); c.lineWidth = 2/V.s; c.strokeStyle = '#fff'; c.beginPath(); c.moveTo(GRAD.a.x, GRAD.a.y); c.lineTo(GRAD.b.x, GRAD.b.y); c.stroke(); for (const q of [GRAD.a, GRAD.b]){ c.beginPath(); c.arc(q.x, q.y, 6/V.s, 0, 7); c.fillStyle = '#7c6cff'; c.fill(); c.stroke(); } c.restore(); }
    if (hover && S.tool === 'liquify' && !ACT){ const c = vctx; c.save(); c.lineWidth = 1/V.s; c.strokeStyle = 'rgba(255,255,255,.8)'; c.setLineDash([4/V.s,4/V.s]); c.beginPath(); c.arc(hover.x, hover.y, S.tools.liquify.size/2, 0, 7); c.stroke(); c.restore(); }
    _ov();
  };
  const _ctx = updCtxbar;
  updCtxbar = function(){
    _ctx(); const bar = $('#ctxbar'); let h = '';
    const chip = (txt, act, on) => `<button data-q="${act}" class="${on?'on':''}">${txt}</button>`;
    if (S.tool === 'liquify') h = chip('推','l:push',S.liqMode==='push') + chip('膨胀','l:bloat',S.liqMode==='bloat') + chip('收缩','l:pinch',S.liqMode==='pinch') + chip('顺时针','l:twirlR',S.liqMode==='twirlR') + chip('逆时针','l:twirlL',S.liqMode==='twirlL') + '<label>左侧滑条：大小 / 强度</label>';
    else if (S.tool === 'gradient') h = chip('线性','g:linear',S.grad.type==='linear') + chip('径向','g:radial',S.grad.type==='radial') + '<span class="sep"></span>' + chip('当前色→透明','m:fg2clear',S.grad.mode==='fg2clear') + chip('当前色→上一个色','m:fg2bg',S.grad.mode==='fg2bg') + chip('彩虹','m:rainbow',S.grad.mode==='rainbow') + chip('日落','m:sunset',S.grad.mode==='sunset') + chip('天空','m:sky',S.grad.mode==='sky');
    else if (S.tool === 'guide') h = '<label>拖动圆点调整消失点</label><button data-q="done" class="ok">完成</button>';
    if (h){ bar.innerHTML = h; bar.classList.remove('hidden'); }
  };
  $('#ctxbar').addEventListener('click', e => {
    const b = e.target.closest('button[data-q]'); if (!b) return; const v = b.dataset.q;
    if (v.startsWith('l:')) S.liqMode = v.slice(2); else if (v.startsWith('g:')) S.grad.type = v.slice(2); else if (v.startsWith('m:')) S.grad.mode = v.slice(2); else if (v === 'done') return setTool('brush');
    savePrefs(); updCtxbar();
  });
  const _setTool = setTool;
  setTool = function(t){ _setTool(t); if (typeof updGuideChips === 'function') updGuideChips(); };
}

/* ---------------- 自定义笔刷 ---------------- */
function customList(){ try { return JSON.parse(localStorage.getItem('ps-custom') || '[]'); } catch(e){ return []; } }
function registerCustom(c){
  return new Promise(res => { const img = new Image(); img.onload = () => { const t = newCanvas(128,128); t.getContext('2d').drawImage(img, 0, 0); TIPS['custom:'+c.id] = t;
    if (!BR[c.id]){ BRUSHES.push({id:c.id, cat:'custom', name:c.name, tip:'custom:'+c.id, spacing:c.spacing ?? .15, flow:1, pSize:.4, pOpac:.3, taper:0, rot:c.rot ?? true, size:40}); rebuildBR(); } res(); }; img.onerror = res; img.src = c.data; });
}
function importCustomBrush(){
  pickFile(img => {
    const N = 128, t = newCanvas(N,N), x = t.getContext('2d'), k = Math.min(N/img.naturalWidth, N/img.naturalHeight)*.94, w = img.naturalWidth*k, h = img.naturalHeight*k;
    x.drawImage(img, (N-w)/2, (N-h)/2, w, h);
    const d = x.getImageData(0,0,N,N), p = d.data; let hasAlpha = false; for (let i = 3; i < p.length; i += 4) if (p[i] < 250){ hasAlpha = true; break; }
    for (let i = 0; i < p.length; i += 4){ const lum = .299*p[i]+.587*p[i+1]+.114*p[i+2]; const a = hasAlpha ? p[i+3] : 255 - lum; p[i] = p[i+1] = p[i+2] = 255; p[i+3] = a; }
    x.putImageData(d, 0, 0);
    const list = customList(), c = {id:'c_'+uid(), name:'自定义 '+(list.length+1), data:t.toDataURL('image/png')};
    list.push(c); try { localStorage.setItem('ps-custom', JSON.stringify(list)); } catch(e){ return toast('存储空间不足'); }
    registerCustom(c).then(() => { TS().brush = c.id; S.brushCat = 'custom'; renderBrushPanel(); toast('自定义笔刷已添加'); });
  });
}
function deleteCustomBrush(id){
  if (!confirm('删除这个自定义笔刷？')) return;
  localStorage.setItem('ps-custom', JSON.stringify(customList().filter(c => c.id !== id)));
  const i = BRUSHES.findIndex(b => b.id === id); if (i >= 0) BRUSHES.splice(i, 1); rebuildBR();
  for (const t of Object.values(S.tools)) if (t.brush === id) t.brush = 'gpen';
  savePrefs(); renderBrushPanel(); updSliders();
}
customList().forEach(registerCustom);

/* ---------------- 更多滤镜 ---------------- */
Object.assign(ADJ, {
  levels:{name:'色阶', p:[['黑场',0,254,0],['白场',1,255,255],['中间调 ×100',10,300,100]]},
  cbal:{name:'色彩平衡', p:[['青 ↔ 红',-100,100,0],['洋红 ↔ 绿',-100,100,0],['黄 ↔ 蓝',-100,100,0]]},
  posterize:{name:'色调分离', p:[['色阶数',2,16,5]]},
  threshold:{name:'阈值', p:[['阈值',0,255,128]]},
  glow:{name:'发光 / 泛光', p:[['半径',2,80,20],['强度',0,300,120],['亮部门槛',0,255,150]]},
  motion:{name:'动态模糊', p:[['角度',0,180,0],['距离',1,80,20]]},
  chroma:{name:'色差', p:[['偏移',0,40,6]]},
  halftone:{name:'半调网点', p:[['网格大小',3,40,8]]},
  vignette:{name:'暗角', p:[['强度',0,100,50]]},
  edges:{name:'照片转线稿', p:[['线条强度',10,400,140]]},
});
{
  const _run = runAdj;
  runAdj = function(kind, vals, src, W, H){
    const n = W*H, out = new Uint8ClampedArray(src);
    const lumAt = q => .299*src[q]+.587*src[q+1]+.114*src[q+2];
    switch(kind){
      case 'levels': { const [lo, hi, g] = vals, gm = 100/g, lut = new Uint8ClampedArray(256); for (let v = 0; v < 256; v++) lut[v] = 255*Math.pow(clamp((v-lo)/Math.max(1,hi-lo),0,1), gm); for (let i = 0; i < n*4; i++) if (i%4 !== 3) out[i] = lut[src[i]]; return out; }
      case 'cbal': { const [r,g,b] = vals.map(v => v*.9); for (let i = 0; i < n; i++){ const q = i*4; out[q] = src[q]+r; out[q+1] = src[q+1]+g; out[q+2] = src[q+2]+b; } return out; }
      case 'posterize': { const L = vals[0]-1; for (let i = 0; i < n*4; i++) if (i%4 !== 3) out[i] = Math.round(src[i]/255*L)/L*255; return out; }
      case 'threshold': { for (let i = 0; i < n; i++){ const q = i*4, v = lumAt(q) >= vals[0] ? 255 : 0; out[q] = out[q+1] = out[q+2] = v; } return out; }
      case 'gradmap': { const a = hexToRgb(S.prevColor), b = hexToRgb(S.color); for (let i = 0; i < n; i++){ const q = i*4, t = lumAt(q)/255; for (let k = 0; k < 3; k++) out[q+k] = a[k] + (b[k]-a[k])*t; } return out; }
      case 'glow': { const [r, st, th] = vals, bright = new Uint8ClampedArray(src); for (let i = 0; i < n; i++){ const q = i*4; if (lumAt(q) < th){ bright[q+3] = 0; } }
        const bl = boxBlur(bright, W, H, r), k = st/100; for (let i = 0; i < n; i++){ const q = i*4, ba = bl[q+3]/255*k; for (let c = 0; c < 3; c++) out[q+c] = src[q+c] + bl[q+c]*ba; out[q+3] = Math.max(src[q+3], Math.min(255, bl[q+3]*k)); if (src[q+3] === 0 && bl[q+3] > 0) for (let c = 0; c < 3; c++) out[q+c] = bl[q+c]; } return out; }
      case 'motion': { const an = vals[0]*Math.PI/180, dist = vals[1], steps = Math.min(32, Math.max(2, Math.round(dist))), dx = Math.cos(an)*dist/steps, dy = Math.sin(an)*dist/steps;
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ let r=0,g=0,b=0,a=0; for (let s = -steps/2; s <= steps/2; s++){ const sx = clamp(Math.round(x+dx*s),0,W-1), sy = clamp(Math.round(y+dy*s),0,H-1), q = (sy*W+sx)*4, al = src[q+3]; r+=src[q]*al; g+=src[q+1]*al; b+=src[q+2]*al; a+=al; }
          const o = (y*W+x)*4, c = steps+1; out[o+3] = a/c; if (a){ out[o] = r/a; out[o+1] = g/a; out[o+2] = b/a; } } return out; }
      case 'chroma': { const o = vals[0]|0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const q = (y*W+x)*4, qr = (y*W+clamp(x+o,0,W-1))*4, qb = (y*W+clamp(x-o,0,W-1))*4; out[q] = src[qr]; out[q+2] = src[qb+2]; out[q+3] = Math.max(src[q+3], src[qr+3], src[qb+3]); } return out; }
      case 'halftone': { const s = vals[0]|0; out.fill(0);
        for (let by = 0; by < H; by += s) for (let bx = 0; bx < W; bx += s){ let l = 0, a = 0, r = 0, g = 0, b = 0, c = 0; const ex = Math.min(bx+s,W), ey = Math.min(by+s,H);
          for (let y = by; y < ey; y++) for (let x = bx; x < ex; x++){ const q = (y*W+x)*4; l += lumAt(q); a += src[q+3]; r += src[q]; g += src[q+1]; b += src[q+2]; c++; }
          l /= c; a /= c; const rad = s/2*Math.sqrt(1 - l/255)*1.15, cx = bx+s/2, cy = by+s/2;
          for (let y = by; y < ey; y++) for (let x = bx; x < ex; x++){ const d = Math.hypot(x+.5-cx, y+.5-cy), q = (y*W+x)*4; const cov = clamp(rad - d + .5, 0, 1); if (cov > 0){ out[q] = r/c*.4; out[q+1] = g/c*.4; out[q+2] = b/c*.4; out[q+3] = cov*a; } } }
        return out; }
      case 'vignette': { const k = vals[0]/100, cx = W/2, cy = H/2, md = Math.hypot(cx, cy); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const q = (y*W+x)*4, d = Math.hypot(x-cx, y-cy)/md, f = 1 - k*Math.pow(clamp((d-.35)/.65,0,1), 1.6); out[q] = src[q]*f; out[q+1] = src[q+1]*f; out[q+2] = src[q+2]*f; } return out; }
      case 'edges': { const gray = new Float32Array(n); for (let i = 0; i < n; i++){ const q = i*4, a = src[q+3]/255; gray[i] = lumAt(q)*a + 255*(1-a); }
        const k = vals[0]/100; out.fill(0);
        for (let y = 1; y < H-1; y++) for (let x = 1; x < W-1; x++){ const i = y*W+x;
          const gx = -gray[i-W-1]-2*gray[i-1]-gray[i+W-1]+gray[i-W+1]+2*gray[i+1]+gray[i+W+1], gy = -gray[i-W-1]-2*gray[i-W]-gray[i-W+1]+gray[i+W-1]+2*gray[i+W]+gray[i+W+1];
          const m = Math.min(255, Math.hypot(gx, gy)*k*.35); out[i*4+3] = m < 18 ? 0 : m; }
        return out; }
    }
    return _run(kind, vals, src, W, H);
  };
}

/* ---------------- 缩时录像 ---------------- */
let tlT = 0, tlLast = 0;
function scheduleFrame(){ if (!S.prefs.timelapse || !D) return; clearTimeout(tlT); tlT = setTimeout(captureFrame, Math.max(300, 700 - (now() - tlLast))); }
async function captureFrame(){
  if (!D || ST || ACT) return scheduleFrame(); tlLast = now(); const id = D.id;
  renderFrame(); const k = Math.min(1, 720/Math.max(D.w, D.h)), c = newCanvas(Math.round(D.w*k/2)*2 || 2, Math.round(D.h*k/2)*2 || 2), x = c.getContext('2d');
  x.fillStyle = '#ffffff'; x.fillRect(0,0,c.width,c.height); x.imageSmoothingQuality = 'high'; x.drawImage(comp, 0, 0, c.width, c.height);
  const blob = await toBlob(c, 'image/jpeg', .72); if (!blob) return;
  try { await DB.put('frames', {k:id + ':' + String(Date.now()).padStart(15,'0'), doc:id, blob}); } catch(e){}
}
{ const _ph = pushHist; pushHist = function(e){ _ph(e); scheduleFrame(); }; }
async function exportTimelapse(){
  if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) return toast('这个浏览器不支持生成视频，请更新系统 / 浏览器');
  saveDoc(); await captureFrame();
  const frames = (await DB.byDoc(D.id) || []).sort((a,b) => a.k < b.k ? -1 : 1);
  if (frames.length < 2) return toast('录像帧太少，多画几笔再来～');
  const first = await createImageBitmap(frames[0].blob), W = first.width, H = first.height;
  const c = newCanvas(W, H), x = c.getContext('2d'); x.drawImage(first, 0, 0);
  const types = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'], mime = types.find(t => MediaRecorder.isTypeSupported(t)) || '';
  const stream = c.captureStream(30), rec = new MediaRecorder(stream, mime ? {mimeType:mime, videoBitsPerSecond:6e6} : undefined), chunks = [];
  rec.ondataavailable = e => e.data.size && chunks.push(e.data);
  modal(`<h3>正在生成缩时录像</h3><p>共 ${frames.length} 帧，请保持页面打开…</p><div class="progress"><i id="tlBar"></i></div>`); $('#modal').dataset.lock = '1';
  const done = new Promise(r => rec.onstop = r); rec.start(500);
  const maxFrames = 30*25, step = Math.max(1, frames.length/maxFrames), fps = 30;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  for (let f = 0; f < frames.length; f += step){
    const fr = frames[Math.floor(f)]; try { const bmp = await createImageBitmap(fr.blob); x.drawImage(bmp, 0, 0, W, H); bmp.close && bmp.close(); } catch(e){}
    $('#tlBar').style.width = (f/frames.length*100)+'%'; await wait(1000/fps);
  }
  const last = await createImageBitmap(frames[frames.length-1].blob); for (let i = 0; i < fps*1.5; i++){ x.drawImage(last, 0, 0, W, H); await wait(1000/fps); }
  rec.stop(); await done; delete $('#modal').dataset.lock; closeModal();
  const type = (mime || 'video/webm').split(';')[0], blob = new Blob(chunks, {type});
  deliver(blob, fname(type.includes('mp4') ? 'mp4' : 'webm'));
}

/* ---------------- 配色推荐 ---------------- */
{
  const _dc = drawColorUI;
  drawColorUI = function(){ _dc(); const {h, s, v} = S.hsv, el = $('#cHarm'); if (!el) return;
    const ss = Math.max(s, .35), vv = Math.max(v, .45), hs = [h+180, h+30, h-30, h+120, h+240, h+150, h+210];
    const cols = hs.map(x => rgbToHex(...hsvToRgb(((x%360)+360)%360, ss, vv))).concat([rgbToHex(...hsvToRgb(h, s*.5, Math.min(1, v+.25))), rgbToHex(...hsvToRgb(h, Math.min(1, s+.15), v*.6)), rgbToHex(...hsvToRgb((h+20)%360, s*.85, Math.min(1, v*1.1)))]);
    el.innerHTML = ''; cols.forEach(c => { const sp = document.createElement('span'); sp.style.background = c; sp.title = c; sp.onclick = () => setColor(c); el.appendChild(sp); }); };
}

/* ---------------- 菜单新增项 ---------------- */
document.querySelector('[data-m="export2x"]').addEventListener('click', async () => {
  if (D.w*2*D.h*2 > 50e6) return toast('画布太大，无法 2 倍导出');
  toast('正在导出 2 倍高清…'); const f = flatCanvas(false), c = newCanvas(D.w*2, D.h*2), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(f, 0, 0, c.width, c.height);
  deliver(await toBlob(c), fname('png').replace('.png', '@2x.png'));
});
document.querySelector('[data-m="timelapse"]').addEventListener('click', () => setTimeout(exportTimelapse, 30));
