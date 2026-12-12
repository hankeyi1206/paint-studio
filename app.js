/* 画境 Paint Studio — 永久免费的网页画板 (MIT) */
'use strict';
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const now = () => performance.now();
const DPR = Math.min(window.devicePixelRatio || 1, 2);

/* ---------------- 图标 ---------------- */
const IC = {
  grid:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
  wand:'<path d="M4 20 15 9M14 4l1 2 2 1-2 1-1 2-1-2-2-1 2-1zM19 11l.6 1.4L21 13l-1.4.6L19 15l-.6-1.4L17 13l1.4-.6z"/>',
  select:'<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3" /><path d="M10 4h4M10 20h4M4 10v4M20 10v4" stroke-dasharray="2 2"/>',
  move:'<path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/>',
  shape:'<circle cx="8" cy="9" r="5"/><rect x="11" y="11" width="9" height="9" rx="1.5"/>',
  text:'<path d="M5 6V4h14v2M12 4v16M9 20h6"/>',
  sym:'<path d="M12 3v18" stroke-dasharray="2 2"/><path d="M9 7 4 12l5 5M15 7l5 5-5 5"/>',
  brush:'<path d="M18.5 3.5a2.1 2.1 0 0 1 3 3L11 17l-4-4z"/><path d="M7 13c-2 0-4 1.5-4 4 0 1.5-.5 2.5-1.5 3 3 .5 7 0 8.5-3"/>',
  smudge:'<path d="M9 21v-8.5a1.5 1.5 0 0 1 3 0V12V5.5a1.5 1.5 0 0 1 3 0V12v-4a1.5 1.5 0 0 1 3 0v7c0 3.5-2.5 6-6 6H9zM9 13l-1.8-2.2a1.6 1.6 0 0 0-2.6 1.8L9 19"/>',
  eraser:'<path d="m7 21-4.3-4.3a1 1 0 0 1 0-1.4L13.3 4.7a1 1 0 0 1 1.4 0l5.6 5.6a1 1 0 0 1 0 1.4L11 21z"/><path d="M22 21H7M5.5 12.5l6 6"/>',
  bucket:'<path d="m19 11-8-8-8.6 8.6a2 2 0 0 0 0 2.8l5.2 5.2a2 2 0 0 0 2.8 0L19 11zM5 2l5 5M2 13h15"/><path d="M22 20a2 2 0 1 1-4 0c0-1.6 1.7-2.4 2-4 .3 1.6 2 2.4 2 4z"/>',
  picker:'<path d="m2 22 1-1h3l9-9M3 21v-3l9-9"/><path d="m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3z"/>',
  layers:'<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 12 10 5 10-5M2 17l10 5 10-5"/>',
  undo:'<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  redo:'<path d="m15 14 5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M4 16V5a1 1 0 0 1 1-1h11"/>',
  merge:'<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
  trash:'<path d="M3 6h18M8 6V4h8v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6"/>',
  liq:'<path d="M3 12c3-6 6 6 9 0s6 6 9 0"/><path d="M3 18c3-6 6 6 9 0s6 6 9 0" opacity=".5"/><path d="M3 6c3-6 6 6 9 0s6 6 9 0" opacity=".5"/>',
  grad:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7 3v18M11 3v18" opacity=".7"/><path d="M15 3v18" opacity=".4"/><path d="M18.5 3v18" opacity=".2"/>',
  persp:'<path d="M2 20 12 6l10 14"/><path d="M12 6v14M6.5 20 12 6M17.5 20 12 6" opacity=".5"/><path d="M2 20h20"/>',
  eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff:'<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3 3.9M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a10 10 0 0 0 5.4-1.6"/>',
};
function svg(name){ return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + (IC[name]||'') + '</svg>'; }
$$('[data-i]').forEach(b => b.innerHTML = svg(b.dataset.i));

/* ---------------- 画布工具函数 ---------------- */
function newCanvas(w, h){ const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function ctx2d(c, opts){ return c.getContext('2d', opts); }
function copyCanvas(src){ const c = newCanvas(src.width, src.height); c.getContext('2d').drawImage(src, 0, 0); return c; }
function hexToRgb(h){ h = h.replace('#',''); if (h.length === 3) h = h.split('').map(c=>c+c).join(''); const n = parseInt(h,16); return [(n>>16)&255,(n>>8)&255,n&255]; }
function rgbToHex(r,g,b){ return '#' + [r,g,b].map(v => clamp(Math.round(v),0,255).toString(16).padStart(2,'0')).join(''); }
function hsvToRgb(h,s,v){ const f=(n,k=(n+h/60)%6)=>v-v*s*Math.max(Math.min(k,4-k,1),0); return [f(5)*255,f(3)*255,f(1)*255]; }
function rgbToHsv(r,g,b){ r/=255;g/=255;b/=255; const mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn; let h=0;
  if(d){ if(mx===r) h=((g-b)/d)%6; else if(mx===g) h=(b-r)/d+2; else h=(r-g)/d+4; h*=60; if(h<0)h+=360; }
  return {h, s: mx?d/mx:0, v: mx}; }
function uid(){ return Date.now().toString(36) + Math.random().toString(36).slice(2,7); }

let toastT;
function toast(msg, ms=1600){ const t=$('#toast'); t.textContent=msg; t.classList.remove('hidden'); clearTimeout(toastT); toastT=setTimeout(()=>t.classList.add('hidden'), ms); }

/* ---------------- 状态 ---------------- */
const BLENDS = [
  ['source-over','正常','norm'],['multiply','正片叠底','mul '],['screen','滤色','scrn'],['overlay','叠加','over'],
  ['darken','变暗','dark'],['lighten','变亮','lite'],['color-dodge','颜色减淡','div '],['color-burn','颜色加深','idiv'],
  ['hard-light','强光','hLit'],['soft-light','柔光','sLit'],['difference','差值','diff'],['exclusion','排除','smud'],
  ['hue','色相','hue '],['saturation','饱和度','sat '],['color','颜色','colr'],['luminosity','明度','lum '],['lighter','线性减淡（添加）','lddg'],
];

const BRUSH_CATS = [['sketch','素描'],['ink','墨水'],['paint','绘画'],['art','艺术'],['nature','自然'],['fx','特效'],['custom','自定义']];
const BRUSHES = [
  {id:'pencil', cat:'sketch', name:'铅笔',   tip:'pencil',  spacing:.12, flow:.9,  pSize:.5,  pOpac:.7, taper:0,  rot:true,  size:6},
  {id:'hb',     cat:'sketch', name:'HB 自动铅笔', tip:'pencil', spacing:.1, flow:.6, pSize:.2, pOpac:.8, taper:0, rot:true, size:3},
  {id:'charcoal',cat:'sketch',name:'炭笔',   tip:'charcoal',spacing:.08, flow:.8,  pSize:.4,  pOpac:.5, taper:0,  rot:false, dir:true, size:24},
  {id:'crayon', cat:'sketch', name:'蜡笔',   tip:'grain',   spacing:.09, flow:.85, pSize:.4,  pOpac:.3, taper:0,  rot:true,  size:18},
  {id:'chalk',  cat:'sketch', name:'粉笔',   tip:'chalk',   spacing:.08, flow:.9,  pSize:.3,  pOpac:.3, taper:0,  rot:true,  size:20},
  {id:'gpen',   cat:'ink',    name:'G笔',    tip:'hard',    spacing:.04, flow:1,   pSize:.9,  pOpac:0,  taper:.3, rot:false, size:8},
  {id:'ink',    cat:'ink',    name:'勾线笔', tip:'hard',    spacing:.04, flow:1,   pSize:.6,  pOpac:0,  taper:.5, rot:false, size:5},
  {id:'mono',   cat:'ink',    name:'签字笔', tip:'hard',    spacing:.04, flow:1,   pSize:0,   pOpac:0,  taper:0,  rot:false, size:6},
  {id:'tech',   cat:'ink',    name:'针管笔', tip:'hard',    spacing:.03, flow:1,   pSize:.15, pOpac:0,  taper:0,  rot:false, size:2.5},
  {id:'callig', cat:'ink',    name:'书法',   tip:'flat',    spacing:.02, flow:1,   pSize:.7,  pOpac:0,  taper:.4, rot:false, size:22},
  {id:'brushpen',cat:'ink',   name:'毛笔',   tip:'dry',     spacing:.03, flow:.9,  pSize:.95, pOpac:.2, taper:.5, rot:false, dir:true, size:30},
  {id:'marker', cat:'paint',  name:'马克笔', tip:'hardsoft',spacing:.05, flow:1,   pSize:0,   pOpac:0,  taper:0,  rot:false, size:24, opacity:.55},
  {id:'air',    cat:'paint',  name:'喷枪',   tip:'soft',    spacing:.06, flow:.07, pSize:.2,  pOpac:.8, taper:0,  rot:false, size:90},
  {id:'softr',  cat:'paint',  name:'柔边圆', tip:'soft2',   spacing:.05, flow:.3,  pSize:.5,  pOpac:.5, taper:0,  rot:false, size:40},
  {id:'water',  cat:'paint',  name:'水彩',   tip:'wet',     spacing:.07, flow:.16, pSize:.4,  pOpac:.6, taper:0,  rot:true,  size:50, opacity:.8},
  {id:'oil',    cat:'paint',  name:'厚涂',   tip:'bristle', spacing:.05, flow:.7,  pSize:.4,  pOpac:.4, taper:0,  rot:true,  size:36},
  {id:'flatb',  cat:'paint',  name:'平头刷', tip:'charcoal',spacing:.03, flow:.9,  pSize:.3,  pOpac:.3, taper:0,  rot:false, dir:true, size:40},
  {id:'spray',  cat:'art',    name:'喷溅',   tip:'spray',   spacing:.25, flow:1,   pSize:.3,  pOpac:0,  taper:0,  rot:true,  size:60},
  {id:'tone',   cat:'art',    name:'网点',   tip:'tone',    spacing:.1,  flow:1,   pSize:0,   pOpac:.5, taper:0,  rot:false, size:60},
  {id:'hair',   cat:'art',    name:'毛发',   tip:'hair',    spacing:.25, flow:.8,  pSize:.4,  pOpac:.3, taper:0,  rot:true,  dir:true, size:40},
  {id:'pixel',  cat:'art',    name:'像素笔', tip:'square',  spacing:.5,  flow:1,   pSize:0,   pOpac:0,  taper:0,  rot:false, size:1},
  {id:'leaf',   cat:'nature', name:'树叶',   tip:'leaf',    spacing:.7,  flow:1,   pSize:.3,  pOpac:0,  taper:0,  rot:true,  size:40, scatter:.8, sizeJit:.5, hueJit:18, preview:'#7ed957'},
  {id:'grass',  cat:'nature', name:'草丛',   tip:'grass',   spacing:.35, flow:1,   pSize:.3,  pOpac:0,  taper:0,  rot:false, size:60, scatter:.25, sizeJit:.4, hueJit:12, preview:'#4fbf5a'},
  {id:'cloud',  cat:'nature', name:'云朵',   tip:'cloud',   spacing:.18, flow:.35, pSize:.3,  pOpac:.3, taper:0,  rot:true,  size:120, sizeJit:.3, preview:'#cde7ff'},
  {id:'snow',   cat:'nature', name:'雪花',   tip:'snow',    spacing:1.8, flow:1,   pSize:.2,  pOpac:0,  taper:0,  rot:true,  size:28, scatter:1.5, sizeJit:.6},
  {id:'neon',   cat:'fx',     name:'霓虹灯', tip:'hard',    spacing:.05, flow:1,   pSize:.3,  pOpac:0,  taper:0,  rot:false, size:10, neon:true, preview:'#ff6cab'},
  {id:'rainbow',cat:'fx',     name:'彩虹笔', tip:'hard',    spacing:.04, flow:1,   pSize:.5,  pOpac:0,  taper:0,  rot:false, size:16, hueCycle:.6},
  {id:'bokeh',  cat:'fx',     name:'光斑',   tip:'bokeh',   spacing:1.2, flow:.8,  pSize:.2,  pOpac:.3, taper:0,  rot:false, size:50, scatter:1.6, sizeJit:.7, hueJit:25, preview:'#ffc23d'},
  {id:'sparkle',cat:'fx',     name:'闪光',   tip:'sparkle', spacing:1.6, flow:1,   pSize:.2,  pOpac:0,  taper:0,  rot:false, size:36, scatter:1.4, sizeJit:.7, preview:'#fff3c4'},
  {id:'star',   cat:'fx',     name:'星星',   tip:'star',    spacing:1.6, flow:1,   pSize:.3,  pOpac:0,  taper:0,  rot:true,  size:24, scatter:1.2, sizeJit:.6, preview:'#ffe86b'},
  {id:'heart',  cat:'fx',     name:'爱心',   tip:'heart',   spacing:1.5, flow:1,   pSize:.3,  pOpac:0,  taper:0,  rot:false, size:26, scatter:1.2, sizeJit:.5, hueJit:10, preview:'#ff6cab'},
];
let BR = Object.fromEntries(BRUSHES.map(b => [b.id, b]));
function rebuildBR(){ BR = Object.fromEntries(BRUSHES.map(b => [b.id, b])); }

const S = {
  tool:'brush', prevTool:'brush',
  color:'#2b2b33', prevColor:'#ffffff', hsv:{h:240,s:.17,v:.2},
  tools:{
    brush:{brush:'gpen', size:8, opacity:1},
    eraser:{brush:'softr', size:40, opacity:1},
    smudge:{brush:'softr', size:40, opacity:1, strength:.6},
    liquify:{brush:'softr', size:160, opacity:.5},
  },
  bset:{}, // 每支笔刷的自定义参数
  smoothing:.35,
  sym:'off', fillTol:30, fillAll:true, fillGap:1,
  shape:'line', shapeFill:false, selMode:'rect', textSize:48,
  prefs:{penOnly:false, tapUndo:true, longPick:true, leftHand:false, quickShape:true, timelapse:true},
  guide:{mode:'off'}, liqMode:'push', grad:{type:'linear', mode:'fg2clear'}, brushCat:null,
  recent:[], favs:[], grid:false,
};
function loadPrefs(){ try{ const p = JSON.parse(localStorage.getItem('ps-prefs')||'{}');
  for (const k of ['color','tools','bset','smoothing','prefs','recent','favs','sym','fillTol','fillAll','shapeFill','textSize']) if (p[k]!==undefined) S[k] = (typeof S[k]==='object' && !Array.isArray(S[k])) ? Object.assign(S[k], p[k]) : p[k];
  S.sym = 'off'; S.hsv = rgbToHsv(...hexToRgb(S.color)); }catch(e){} }
let prefT; function savePrefs(){ clearTimeout(prefT); prefT = setTimeout(()=>{ try{ localStorage.setItem('ps-prefs', JSON.stringify({color:S.color,tools:S.tools,bset:S.bset,smoothing:S.smoothing,prefs:S.prefs,recent:S.recent,favs:S.favs,fillTol:S.fillTol,fillAll:S.fillAll,shapeFill:S.shapeFill,textSize:S.textSize})); }catch(e){} }, 400); }
function brushParams(id){ return Object.assign({}, BR[id] || BR.gpen, S.bset[id]||{}); }
function TS(){ return S.tools[S.tool] || S.tools.brush; } // 当前工具设置

/* ---------------- 文档 ---------------- */
let D = null; // {id,name,w,h,bg,layers:[],active}
let comp, compCtx, prevC, prevCtx, strokeC, strokeCtx, snapC, snapCtx, tmpC, tmpCtx;

function makeLayer(name){ const c = newCanvas(D.w, D.h); return {id:uid(), name, canvas:c, ctx:c.getContext('2d',{willReadFrequently:false}), visible:true, opacity:1, blend:'source-over', alphaLock:false, clip:false, locked:false}; }
function allocWork(){
  comp = newCanvas(D.w,D.h); compCtx = comp.getContext('2d');
  prevC = newCanvas(D.w,D.h); prevCtx = prevC.getContext('2d');
  strokeC = newCanvas(D.w,D.h); strokeCtx = strokeC.getContext('2d');
  snapC = newCanvas(D.w,D.h); snapCtx = snapC.getContext('2d');
  tmpC = newCanvas(D.w,D.h); tmpCtx = tmpC.getContext('2d');
}
function maxLayers(){ return Math.max(4, Math.floor(260e6 / (D.w*D.h*4)) - 5); }
function curLayer(){ return D.layers[D.active]; }
function layerIndex(id){ return D.layers.findIndex(l => l.id === id); }

/* ---------------- 视图 ---------------- */
const view = $('#view'); const vctx = view.getContext('2d');
const V = {s:1, r:0, x:0, y:0, flip:false};
let M = new DOMMatrix(), MI = new DOMMatrix();
function updMatrix(){ M = new DOMMatrix().translate(V.x, V.y).rotate(V.r).scale(V.flip?-V.s:V.s, V.s); MI = M.inverse(); }
function toDoc(cx, cy){ const p = MI.transformPoint(new DOMPoint(cx, cy)); return {x:p.x, y:p.y}; }
function toScreen(x, y){ const p = M.transformPoint(new DOMPoint(x, y)); return {x:p.x, y:p.y}; }
function resizeView(){ const r = view.getBoundingClientRect(); view.width = Math.round(r.width*DPR); view.height = Math.round(r.height*DPR); requestRender(); }
function fitView(){ const w = view.clientWidth, h = view.clientHeight; const top = (document.querySelector('.topbar')?.offsetHeight || 60), pad = 30;
  V.s = Math.min((w-pad*2-60)/D.w, (h-top-pad*2)/D.h); V.r = 0; V.flip = false;
  V.x = (w - D.w*V.s)/2 + 20; V.y = top + (h - top - D.h*V.s)/2; updMatrix(); requestRender(); }
function setView100(){ const c = toDoc(view.clientWidth/2, view.clientHeight/2); V.s = 1; V.r = 0; updMatrix(); const p = toScreen(c.x,c.y); V.x += view.clientWidth/2-p.x; V.y += view.clientHeight/2-p.y; updMatrix(); requestRender(); }

let checker = null;
function getChecker(){ if (checker) return checker; const c = newCanvas(16,16), x = c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,16,16); x.fillStyle='#dcdce2'; x.fillRect(0,0,8,8); x.fillRect(8,8,8,8); checker = vctx.createPattern(c,'repeat'); return checker; }

/* ---------------- 合成与渲染 ---------------- */
let dirty = null, fullDirty = true, rafId = 0, overlayOnly = false;
const live = {layer:null, mode:null, alpha:1}; // 正在绘制的图层预览
function unionRect(r){ if (!r){ fullDirty = true; return; } if (!dirty) dirty = {x0:r.x0,y0:r.y0,x1:r.x1,y1:r.y1}; else { dirty.x0=Math.min(dirty.x0,r.x0); dirty.y0=Math.min(dirty.y0,r.y0); dirty.x1=Math.max(dirty.x1,r.x1); dirty.y1=Math.max(dirty.y1,r.y1);} }
function requestRender(r){ if (r !== 'overlay') unionRect(r); if (!rafId) rafId = requestAnimationFrame(renderFrame); }

function layerSrc(L){ return (live.layer === L) ? prevC : L.canvas; }
function updatePreview(x, y, w, h){
  const L = live.layer; prevCtx.clearRect(x,y,w,h);
  if (live.mode === 'direct') { prevCtx.drawImage(L.canvas, x,y,w,h, x,y,w,h); return; }
  prevCtx.globalCompositeOperation = 'source-over'; prevCtx.globalAlpha = 1;
  prevCtx.drawImage(L.canvas, x,y,w,h, x,y,w,h);
  prevCtx.globalCompositeOperation = live.mode; prevCtx.globalAlpha = live.alpha;
  prevCtx.drawImage(strokeC, x,y,w,h, x,y,w,h);
  prevCtx.globalCompositeOperation = 'source-over'; prevCtx.globalAlpha = 1;
}
function composite(x, y, w, h){
  compCtx.save(); compCtx.beginPath(); compCtx.rect(x,y,w,h); compCtx.clip();
  compCtx.clearRect(x,y,w,h);
  if (D.bg){ compCtx.fillStyle = D.bg; compCtx.fillRect(x,y,w,h); }
  const Ls = D.layers;
  for (let i = 0; i < Ls.length; i++){
    const L = Ls[i]; if (L.clip && i > 0) continue;
    let j = i+1; while (j < Ls.length && Ls[j].clip) j++;
    if (!L.visible) { i = j-1; continue; }
    let src = layerSrc(L);
    if (j > i+1){
      tmpCtx.save(); tmpCtx.beginPath(); tmpCtx.rect(x,y,w,h); tmpCtx.clip(); tmpCtx.clearRect(x,y,w,h);
      tmpCtx.drawImage(src, 0, 0);
      for (let k = i+1; k < j; k++){ const C = Ls[k]; if (!C.visible) continue; tmpCtx.globalCompositeOperation = 'source-atop'; tmpCtx.globalAlpha = C.opacity; tmpCtx.drawImage(layerSrc(C),0,0); }
      tmpCtx.restore(); src = tmpC;
    }
    compCtx.globalCompositeOperation = L.blend; compCtx.globalAlpha = L.opacity;
    compCtx.drawImage(src, 0, 0);
    i = j-1;
  }
  compCtx.restore();
}
function renderFrame(){
  rafId = 0; if (!D) return;
  let r;
  if (fullDirty){ r = {x:0,y:0,w:D.w,h:D.h}; }
  else if (dirty){ const x0 = clamp(Math.floor(dirty.x0)-2,0,D.w), y0 = clamp(Math.floor(dirty.y0)-2,0,D.h), x1 = clamp(Math.ceil(dirty.x1)+2,0,D.w), y1 = clamp(Math.ceil(dirty.y1)+2,0,D.h); if (x1>x0 && y1>y0) r = {x:x0,y:y0,w:x1-x0,h:y1-y0}; }
  if (r){ if (live.layer) updatePreview(r.x,r.y,r.w,r.h); composite(r.x,r.y,r.w,r.h); }
  dirty = null; fullDirty = false;
  // 画到屏幕
  vctx.setTransform(1,0,0,1,0,0); vctx.globalAlpha = 1; vctx.globalCompositeOperation='source-over';
  vctx.fillStyle = '#2a2a31'; vctx.fillRect(0,0,view.width,view.height);
  vctx.setTransform(M.a*DPR, M.b*DPR, M.c*DPR, M.d*DPR, M.e*DPR, M.f*DPR);
  vctx.shadowColor = 'rgba(0,0,0,.45)'; vctx.shadowBlur = 24; vctx.fillStyle = getChecker(); vctx.fillRect(0,0,D.w,D.h); vctx.shadowBlur = 0; vctx.shadowColor='transparent';
  vctx.imageSmoothingEnabled = V.s < 1.5; vctx.imageSmoothingQuality = 'high';
  vctx.drawImage(comp, 0, 0);
  drawOverlays();
}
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
    case 'heart': x.fillStyle='#fff'; x.beginPath(); x.moveTo(R, N*.86); x.bezierCurveTo(N*.05, N*.5, N*.12, N*.1, R, N*.3); x.bezierCurveTo(N*.88, N*.1, N*.95, N*.5, R, N*.86); x.fill(); break;
    case 'leaf': { x.fillStyle='#fff'; x.translate(R,R); x.beginPath(); x.moveTo(-R+6,0); x.quadraticCurveTo(0,-R*.62,R-4,0); x.quadraticCurveTo(0,R*.62,-R+6,0); x.fill();
      x.globalCompositeOperation='destination-out'; x.strokeStyle='#000'; x.lineWidth=2.2; x.beginPath(); x.moveTo(-R+10,0); x.lineTo(R-10,0); for(let i=-3;i<=3;i++){ x.moveTo(i*R*.22,0); x.lineTo(i*R*.22+R*.2,-R*.25); x.moveTo(i*R*.22,0); x.lineTo(i*R*.22+R*.2,R*.25);} x.stroke(); break; }
    case 'grass': { x.fillStyle='#fff'; for (let k=0;k<9;k++){ const bx = R + (rnd()-.5)*R*.9, lean = (rnd()-.5)*R*.9, h = N*(.45+.5*rnd()), w = 3+rnd()*4; x.globalAlpha=.7+.3*rnd(); x.beginPath(); x.moveTo(bx-w, N-1); x.quadraticCurveTo(bx+lean*.3, N-h*.5, bx+lean, N-h); x.quadraticCurveTo(bx+lean*.3+1, N-h*.5, bx+w, N-1); x.fill(); } break; }
    case 'cloud': { for (let k=0;k<9;k++){ const cx = R + (rnd()-.5)*R*.9, cy = R + (rnd()-.5)*R*.6, r = R*(.25+.25*rnd()); const g = x.createRadialGradient(cx,cy,0,cx,cy,r); g.addColorStop(0,'rgba(255,255,255,.9)'); g.addColorStop(.6,'rgba(255,255,255,.55)'); g.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle=g; x.fillRect(0,0,N,N); } break; }
    case 'bokeh': { const g = x.createRadialGradient(R,R,0,R,R,R); g.addColorStop(0,'rgba(255,255,255,.35)'); g.addColorStop(.78,'rgba(255,255,255,.5)'); g.addColorStop(.9,'rgba(255,255,255,.95)'); g.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle=g; x.fillRect(0,0,N,N); break; }
    case 'sparkle': { radial([[0,1],[.1,.6],[.35,.08],[1,0]]); x.fillStyle='#fff'; x.beginPath(); x.moveTo(R,2); x.quadraticCurveTo(R,R,N-2,R); x.quadraticCurveTo(R,R,R,N-2); x.quadraticCurveTo(R,R,2,R); x.quadraticCurveTo(R,R,R,2); x.fill(); break; }
    case 'snow': { x.strokeStyle='#fff'; x.lineCap='round'; x.lineWidth=5; x.translate(R,R); for (let k=0;k<6;k++){ x.rotate(Math.PI/3); x.beginPath(); x.moveTo(0,0); x.lineTo(0,-R+6); x.moveTo(0,-R*.5); x.lineTo(-R*.22,-R*.72); x.moveTo(0,-R*.5); x.lineTo(R*.22,-R*.72); x.stroke(); } break; }
    case 'hair': { x.strokeStyle='#fff'; x.lineCap='round'; for (let k=0;k<16;k++){ const y0 = R + (rnd()-.5)*N*.8; x.globalAlpha=.4+.6*rnd(); x.lineWidth=1+rnd()*1.6; x.beginPath(); x.moveTo(4+rnd()*R*.5, y0); x.lineTo(N-4-rnd()*R*.5, y0+(rnd()-.5)*6); x.stroke(); } break; }
    case 'dry': { const img = x.createImageData(N,N), d = img.data, rows = []; for (let j=0;j<N;j++) rows.push(rnd()); 
      for (let j=0;j<N;j++) for (let i=0;i<N;i++){ const dx=(i-R+.5)/(R*.32), dy=(j-R+.5)/R, r=dx*dx+dy*dy; let a = r<1 ? (rows[j] > .22 ? .55+.45*rows[j] : .05) * (r<.7?1:(1-r)/.3) : 0; const q=(j*N+i)*4; d[q]=d[q+1]=d[q+2]=255; d[q+3]=a*255; }
      x.putImageData(img,0,0); break; }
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
        else if (kind==='charcoal'){ const dx2=(i-R+.5)/R, dy2=(j-R+.5)/(R*.55), r2=dx2*dx2+dy2*dy2; a = r2<1 && rnd() > .35 ? (.5+.5*rnd())*(r2<.6?1:(1-r2)/.4) : 0; }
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
  if (tintCache.size > 240) tintCache.delete(tintCache.keys().next().value);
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
  ST = {tool:S.tool, L, bp, size:ts.size, opacity:ts.opacity, strength:ts.strength||.6, color:S.color, nextD:0, len:0, bbox:null, t0:now(), last:{...p}, sm:{...p}, moved:0, lenBase:0, p0:{...p}, raw:[{...p}]};
  snapLayer(L);
  if (ST.tool === 'smudge'){
    const d = Math.max(2, Math.ceil(ST.size)); ST.sbuf = newCanvas(d,d); ST.sbx = ST.sbuf.getContext('2d'); ST.mask = newCanvas(d,d); ST.mx = ST.mask.getContext('2d'); ST.first = true;
    L.ctx.save(); clipToSel(L.ctx);
  } else {
    strokeCtx.setTransform(1,0,0,1,0,0); strokeCtx.globalAlpha = 1; strokeCtx.globalCompositeOperation='source-over';
    strokeCtx.clearRect(0,0,D.w,D.h); strokeCtx.save(); clipToSel(strokeCtx);
    live.layer = L; live.alpha = ST.opacity;
    live.mode = ST.tool === 'eraser' ? 'destination-out' : (L.alphaLock ? 'source-atop' : 'source-over');
  }
  stampAt(p.x, p.y, p.pr);
  return true;
}
function growBox(x0,y0,x1,y1){ const b = ST.bbox; if (!b) ST.bbox = {x0,y0,x1,y1}; else { if(x0<b.x0)b.x0=x0; if(y0<b.y0)b.y0=y0; if(x1>b.x1)b.x1=x1; if(y1>b.y1)b.y1=y1; } }
function dabParams(bp, base, pr, len){
  let sz = base * (1 - bp.pSize + bp.pSize*pr);
  if (bp.taper > 0){ const tl = base*bp.taper*5 + 2; sz *= clamp(.12 + .88*len/tl, .12, 1); }
  if (bp.sizeJit) sz *= 1 - bp.sizeJit*Math.random();
  let a = bp.flow * (1 - bp.pOpac + bp.pOpac*pr);
  if (sz < .6){ a *= sz/.6; sz = .6; }
  return {sz, a};
}
const toneCache = new Map();
function tonePattern(c, color){
  const key = color + (c === strokeCtx ? 's' : 'o'); let p = toneCache.get(key); if (p && p.ctx === c) return p.pat;
  const t = newCanvas(8,8), x = t.getContext('2d'); x.fillStyle = color; x.beginPath(); x.arc(2,2,1.6,0,7); x.arc(6,6,1.6,0,7); x.fill();
  const pat = c.createPattern(t, 'repeat'); toneCache.set(key, {ctx:c, pat}); return pat;
}
function mixHex(c1, c2, t){ const a = hexToRgb(c1), b = hexToRgb(c2); return rgbToHex(a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t, a[2]+(b[2]-a[2])*t); }
function drawTipAt(c, tip, px, py, sz, a, ang){
  c.globalAlpha = clamp(a, 0, 1);
  if (ang){ c.save(); c.translate(px,py); c.rotate(ang); c.drawImage(tip, -sz/2, -sz/2, sz, sz); c.restore(); }
  else c.drawImage(tip, px-sz/2, py-sz/2, sz, sz);
}
function stampInto(c, bp, px, py, sz, a, color, dir, len, eraser){
  if (bp.tip === 'square'){
    const n = Math.max(1, Math.round(sz)); c.globalAlpha = 1; c.fillStyle = eraser ? '#000' : color;
    c.fillRect(Math.floor(px - n/2 + .5), Math.floor(py - n/2 + .5), n, n); return;
  }
  let col = eraser ? '#000000' : color;
  if (bp.tip === 'tone'){ c.globalAlpha = clamp(a,0,1); c.fillStyle = tonePattern(c, col); c.beginPath(); c.arc(px, py, sz/2, 0, Math.PI*2); c.fill(); return; }
  if (!eraser && bp.hueCycle){ col = rgbToHex(...hsvToRgb(Math.round((len*bp.hueCycle)%360/3)*3, .78, 1)); }
  if (!eraser && bp.hueJit){ const h = rgbToHsv(...hexToRgb(col)); const hh = (Math.round((h.h + (Math.random()-.5)*2*bp.hueJit)/4)*4 + 360) % 360, vv = clamp(Math.round((h.v*(1 + (Math.random()-.5)*.35))*12)/12, 0, 1); col = rgbToHex(...hsvToRgb(hh, h.s, vv)); }
  const ang = bp.dir ? dir + (bp.rot ? (Math.random()-.5)*.5 : 0) : (bp.rot ? Math.random()*Math.PI*2 : 0);
  if (bp.neon && !eraser){
    drawTipAt(c, tinted('soft', col), px, py, sz*2.6, a*.1, 0);
    drawTipAt(c, tinted('hard', mixHex(col, '#ffffff', .7)), px, py, sz*.45, a, 0); return;
  }
  drawTipAt(c, tinted(bp.tip, col), px, py, sz, a, ang);
}
function stampAt(x, y, pr){
  const bp = ST.bp;
  if (ST.tool === 'smudge'){ smudgeAt(x, y, pr); return; }
  const {sz, a} = dabParams(bp, ST.size, pr, ST.len);
  if (bp.scatter){ x += (Math.random()-.5)*2*bp.scatter*sz; y += (Math.random()-.5)*2*bp.scatter*sz; }
  const pts = symPoints(x, y), half = (bp.neon ? sz*1.35 : sz/2) + 1;
  for (const [px,py] of pts){
    stampInto(strokeCtx, bp, px, py, sz, a, ST.color, ST.dir || 0, ST.len, ST.tool === 'eraser');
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
  const bp = ST.bp; ST.dir = Math.atan2(dy, dx);
  let d = ST.nextD;
  while (d <= dist){
    const t = d/dist, pr = a.pr + (b.pr-a.pr)*t;
    ST.len = ST.lenBase + d;
    stampAt(a.x+dx*t, a.y+dy*t, pr);
    const sz = ST.size * (1 - bp.pSize + bp.pSize*pr);
    d += bp.tip === 'square' ? Math.max(1, Math.round(ST.size)*.5) : Math.max(.5, sz*bp.spacing*(bp.neon?.6:1));
  }
  ST.nextD = d - dist; ST.lenBase = (ST.lenBase||0) + dist;
}
function strokeMove(p){
  if (!ST) return;
  if (ST.quick){ quickShapeMove(p); return; }
  p = guideConstrain(p); ST.raw.push(p); quickShapeArm(p);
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
  clearTimeout(ST.qsT);
  if (ST.target && S.smoothing > 0 && !ST.quick){ const sm = ST.sm, t = ST.target; let guard = 0;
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
  if (!ST) return; clearTimeout(ST.qsT); const L = ST.L, r = rectInt(ST.bbox);
  if (ST.tool === 'smudge'){ L.ctx.restore(); if (r){ L.ctx.clearRect(r.x,r.y,r.w,r.h); L.ctx.drawImage(snapC, r.x,r.y,r.w,r.h, r.x,r.y,r.w,r.h); } }
  else { strokeCtx.restore(); live.layer = null; }
  requestRender(ST.bbox || FULL()); ST = null;
}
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
/* ---------------- 启动 ---------------- */
window.addEventListener('resize', () => { if (D) resizeView(); });
loadPrefs(); applyHand(); $('#bColor span').style.background = S.color;
renderGallery();
(function installTip(){
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const standalone = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  if (ios && !standalone && !localStorage.getItem('ps-install')) $('#installTip').classList.remove('hidden');
  $('#installClose').onclick = () => { localStorage.setItem('ps-install','1'); $('#installTip').classList.add('hidden'); };
})();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(()=>{});
