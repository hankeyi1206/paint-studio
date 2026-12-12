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
