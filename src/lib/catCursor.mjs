// Original, dependency-free 2.5D cat. All movement is local to the browser.
const WIDTH = 76, HEIGHT = 62;
const editable = 'input,textarea,select,[contenteditable]:not([contenteditable="false"]),[role="textbox"],.pixel-cursor-settings,[data-cat-settings]';
const clamp = (n, lo, hi) => Math.min(Math.max(n, lo), Math.max(lo, hi));

function drawCat(ctx, state, phase, facing, elapsed) {
  const moving = state === 'walk' || state === 'run';
  const sitting = state === 'sit' || state === 'sleep';
  const jump = state === 'pounce' ? Math.sin(Math.PI * elapsed / 320) * 9 : 0;
  const bounce = moving ? Math.sin(phase * 2) * (state === 'run' ? 2.5 : 1.1) : 0;
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  ctx.save();
  ctx.fillStyle = 'rgba(16,18,29,.22)';
  ctx.beginPath(); ctx.ellipse(38, 53, 24 - jump * .5, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.translate(38, 0); ctx.scale(facing, 1); ctx.translate(-38, -jump + bounce);
  const fur = (x, y, rx, ry, c = '#262634') => {
    const gradient = ctx.createRadialGradient(x-rx*.32,y-ry*.4,1,x,y,Math.max(rx,ry));
    gradient.addColorStop(0,'#57576c'); gradient.addColorStop(.55,c); gradient.addColorStop(1,'#10111b');
    ctx.fillStyle=gradient;
    ctx.beginPath(); ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle='#83829a'; ctx.lineWidth=.65; ctx.stroke();
  };
  const tail = Math.sin(phase*.65) * (moving ? 6 : 3);
  ctx.lineCap='round'; ctx.strokeStyle='#77778d'; ctx.lineWidth=6;
  ctx.beginPath(); ctx.moveTo(19,37);
  ctx.bezierCurveTo(3,40,3,19+tail,14,13+tail); ctx.stroke();
  ctx.strokeStyle='#262634'; ctx.lineWidth=4.4; ctx.stroke();
  const leg = (x, side, front) => {
    const swing = moving ? Math.sin(phase + side + (front ? Math.PI : 0)) * (state==='run'?7:4) : 0;
    const lift = moving ? Math.max(0, Math.cos(phase+side+(front?Math.PI:0)))*4 : 0;
    ctx.strokeStyle=side ? '#1b1c28' : '#434357'; ctx.lineWidth=6;
    ctx.beginPath(); ctx.moveTo(x,39); ctx.quadraticCurveTo(x+swing*.35,46,x+swing,51-lift); ctx.stroke();
    fur(x+swing+1,51-lift,4,2.5);
  };
  if(!sitting){leg(26,Math.PI, false);leg(47,Math.PI,true);}
  fur(sitting?31:36,sitting?38:36,sitting?12:21,sitting?14:10);
  if(sitting){fur(25,47,10,5);fur(43,49,5,3);fur(49,50,5,3);}
  else{leg(24,0,false);leg(48,0,true);}
  const hx=sitting?40:49, hy=sitting?24:28;
  ctx.fillStyle='#272736';ctx.strokeStyle='#73738b';ctx.lineWidth=.8;
  for (const [a,b,c] of [[hx-11,hx-13,hx-2],[hx+3,hx+11,hx+13]]) {
    ctx.beginPath();ctx.moveTo(a,hy-5);ctx.lineTo(b,hy-17);ctx.lineTo(c,hy-7);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='#74546d';ctx.beginPath();ctx.moveTo(a+2,hy-7);ctx.lineTo(b,hy-13);ctx.lineTo(c-2,hy-8);ctx.closePath();ctx.fill();ctx.fillStyle='#272736';
  }
  fur(hx,hy,14,12);
  fur(hx+7,hy+6,7,5,'#303040');
  const blinking=state==='sleep'||(!moving&&phase%5.8>5.55);
  for(const ex of [hx-1,hx+8]){
    ctx.fillStyle='#f3cb70';ctx.beginPath();ctx.ellipse(ex,hy+1,3.1,blinking?.6:3.8,0,0,Math.PI*2);ctx.fill();
    if(!blinking){ctx.fillStyle='#11121a';ctx.beginPath();ctx.ellipse(ex+.6,hy+1,1.1,2.9,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff6cc';ctx.fillRect(ex-.9,hy-1.3,1.1,1.1);}
  }
  ctx.fillStyle='#c59ba4';ctx.beginPath();ctx.moveTo(hx+7,hy+5);ctx.lineTo(hx+11,hy+5);ctx.lineTo(hx+9,hy+7);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#aaa3b7';ctx.lineWidth=.65;
  for(let i=0;i<2;i++){ctx.beginPath();ctx.moveTo(hx+11,hy+7+i*2);ctx.lineTo(hx+17,hy+5+i*4);ctx.stroke();}
  ctx.fillStyle='#d3a75a';ctx.beginPath();ctx.arc(hx-5,hy+12,2.1,0,Math.PI*2);ctx.fill();
  ctx.restore();
}

/** @param {HTMLElement} root @param {() => boolean} enabled */
export function mountCatCursor(root, enabled) {
  const fine=window.matchMedia('(hover:hover) and (pointer:fine)');
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const canvas=document.createElement('canvas');
  const dpr=Math.min(2,window.devicePixelRatio||1);
  canvas.width=WIDTH*dpr;canvas.height=HEIGHT*dpr;
  const ctx=canvas.getContext('2d');
  if(!ctx)return ()=>{};
  ctx.scale(dpr,dpr);
  canvas.className='max-cat-cursor';
  canvas.setAttribute('aria-hidden','true');
  Object.assign(canvas.style,{position:'fixed',top:'0',left:'0',width:WIDTH+'px',height:HEIGHT+'px',pointerEvents:'none',zIndex:'110',display:'none'});
  document.body.append(canvas);
  let frame=0,x=0,y=0,tx=0,ty=0,facing=1,phase=0,last=0,lastMove=0,pressed=-Infinity,visible=false;
  const allowed=()=>enabled()&&fine.matches&&!reduced.matches&&!document.hidden;
  function hide(){
    visible=false;canvas.style.display='none';canvas.dataset.state='hidden';pressed=-Infinity;
    if(frame)cancelAnimationFrame(frame);frame=0;last=0;
  }
  function blockedTarget(e){
    const selection=window.getSelection();
    return !(e.target instanceof Element)||!!e.target.closest(editable)||!!(selection&&!selection.isCollapsed);
  }
  function tick(now){
    frame=0;
    if(!allowed()||!visible){hide();return;}
    const dt=last?Math.min(50,now-last):16;last=now;
    const dx=tx-x,dy=ty-y,distance=Math.hypot(dx,dy);
    if(Math.abs(dx)>1.5)facing=dx>0?1:-1;
    const ease=1-Math.exp(-dt/69);
    x+=dx*ease;y+=dy*ease;
    if(distance<.6){x=tx;y=ty;}
    const idle=now-lastMove, click=now-pressed;
    const state=click<320?'pounce':distance>24?'run':distance>1.5?'walk':idle>5500?'sleep':idle>650?'sit':'idle';
    phase+=dt*(state==='run'?.026:state==='walk'?.018:.003);
    canvas.dataset.state=state;
    canvas.style.transform='translate3d('+Math.round(x)+'px,'+Math.round(y)+'px,0)';
    drawCat(ctx,state,phase,facing,click);
    // Sleep freezes the canvas and releases the frame loop until the next input.
    if(state!=='sleep')frame=requestAnimationFrame(tick);
  }
  function wake(){if(!frame){last=0;frame=requestAnimationFrame(tick);}}
  function move(e){
    if(e.pointerType!=='mouse'||e.buttons||!allowed()||blockedTarget(e)){hide();return;}
    const w=window.innerWidth,h=window.innerHeight;
    tx=clamp(e.clientX+14+WIDTH>w?e.clientX-WIDTH-14:e.clientX+14,0,w-WIDTH);
    ty=clamp(e.clientY+14+HEIGHT>h?e.clientY-HEIGHT-14:e.clientY+14,0,h-HEIGHT);
    if(!visible){x=tx;y=ty;visible=true;canvas.style.display='block';}
    lastMove=performance.now();wake();
  }
  function down(e){
    if(e.pointerType!=='mouse'||e.button!==0||!allowed()||blockedTarget(e)||!visible){hide();return;}
    pressed=performance.now();wake();
  }
  function selectionChanged(){const s=window.getSelection();if(s&&!s.isCollapsed)hide();}
  function focus(e){if(e.target instanceof Element&&e.target.closest(editable))hide();}
  function environmentChanged(){if(!allowed())hide();}
  const observer=new MutationObserver(environmentChanged);
  observer.observe(root,{attributes:true,attributeFilter:['data-motion','data-desk-motion','data-desk-paused']});
  if(root!==document.body)observer.observe(document.body,{attributes:true,attributeFilter:['data-view']});
  const controller=new AbortController(),options={signal:controller.signal,passive:true};
  root.addEventListener('pointermove',move,options);
  root.addEventListener('pointerdown',down,options);
  root.addEventListener('pointerleave',hide,options);
  root.addEventListener('pointercancel',hide,options);
  root.addEventListener('focusin',focus,options);
  window.addEventListener('blur',hide,options);
  window.addEventListener('keydown',hide,options);
  window.addEventListener('resize',hide,options);
  window.addEventListener('scroll',hide,options);
  document.addEventListener('visibilitychange',hide,options);
  document.addEventListener('selectionchange',selectionChanged,options);
  fine.addEventListener('change',hide,options);reduced.addEventListener('change',hide,options);
  return ()=>{hide();controller.abort();observer.disconnect();canvas.remove();};
}
