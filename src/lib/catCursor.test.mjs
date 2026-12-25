// Deterministic event/frame harness: not a substitute for browser QA.
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
function harness(){
 let now=1000,id=0,selection=false,canvases=[];
 const queue=new Map(),observers=[];
 class Element extends EventTarget {
  constructor(){super();this.dataset={};this.style={};this.value='cat';this.blocked=false;}
  closest(){return this.blocked?this:null;}
  setAttribute(){}
  hasAttribute(){return false;}
  remove(){canvases=canvases.filter(x=>x!==this);}
  getContext(){return new Proxy({createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]??(()=>{})});}
  append(node){canvases.push(node);}
 }
 const root=new Element(),body=new Element(),toggle=new Element(),target=new Element(),input=new Element();input.blocked=true;
 root.dataset.deskMotion='full';root.dataset.motion='on';body.dataset.view='today';
 const fine=new EventTarget(),reduced=new EventTarget();fine.matches=true;reduced.matches=false;
 const doc=new EventTarget();Object.assign(doc,{body,documentElement:root,hidden:false,createElement:()=>new Element(),getElementById:()=>toggle});
 const win=new EventTarget();Object.assign(win,{matchMedia:q=>q.includes('reduced')?reduced:fine,devicePixelRatio:1,innerWidth:1200,innerHeight:800,getSelection:()=>({isCollapsed:!selection})});
 const saved=new Map();
 class MutationObserver{constructor(cb){this.cb=cb;observers.push(this);}observe(){}disconnect(){observers.splice(observers.indexOf(this),1);}}
 const ctx={document:doc,window:win,Element,MutationObserver,AbortController,performance:{now:()=>now},localStorage:{getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)},requestAnimationFrame:cb=>{queue.set(++id,cb);return id},cancelAnimationFrame:i=>queue.delete(i)};
 const event=(name,props={})=>{const e=new Event(name);for(const [k,v] of Object.entries(props))Object.defineProperty(e,k,{value:v});return e;};
 function move(x,y,element=target,pointerType='mouse',buttons=0){root.dispatchEvent(event('pointermove',{clientX:x,clientY:y,target:element,pointerType,buttons}));}
 function step(ms=16){now+=ms;const jobs=[...queue.values()];queue.clear();jobs.forEach(fn=>fn(now));}
 return {ctx,root,body,toggle,target,input,fine,reduced,saved,move,step,event,queue,canvas:()=>canvases[0],count:()=>canvases.length,change:()=>observers.forEach(o=>o.cb()),selection(v){selection=v;doc.dispatchEvent(event('selectionchange'));}};
}
function exercise(h){
 const c=h.canvas();assert.ok(c);
 h.move(200,150);h.step();assert.equal(c.style.display,'block');
 h.move(700,300);h.step();assert.equal(c.dataset.state,'run');
 for(let i=0;i<65;i++)h.step();
 assert.equal(c.dataset.state,'sit');
 h.root.dispatchEvent(h.event('pointerdown',{target:h.target,pointerType:'mouse',button:0}));h.step();assert.equal(c.dataset.state,'pounce');
 for(let i=0;i<370;i++)h.step();assert.equal(c.dataset.state,'sleep');assert.equal(h.queue.size,0);
 h.move(1199,799);for(let i=0;i<50;i++)h.step();assert.match(c.style.transform,/translate3d\(1109px,723px,0\)/);
 h.move(20,30,h.input);assert.equal(c.style.display,'none');
 h.move(120,100);h.step();h.selection(true);assert.equal(c.style.display,'none');h.selection(false);
 h.move(120,100,h.target,'touch');assert.equal(c.style.display,'none');
 h.reduced.matches=true;h.reduced.dispatchEvent(h.event('change'));h.move(10,10);assert.equal(c.style.display,'none');
 h.reduced.matches=false;h.move(10,10);h.step();assert.equal(c.style.display,'block');
 h.fine.matches=false;h.fine.dispatchEvent(h.event('change'));assert.equal(c.style.display,'none');h.fine.matches=true;
 h.move(100,100);h.step();assert.equal(c.style.display,'block');
}
test('Cat renderer follows, sleeps, respects motion and disposes resources',()=>{
 const h=harness();
 const source=readFileSync(new URL('./catCursor.mjs',import.meta.url),'utf8').replace('export function mountCatCursor','function mountCatCursor');
 runInNewContext(source+'\n globalThis.dispose=mountCatCursor(document.documentElement,()=>document.documentElement.dataset.motion==="on");',h.ctx);
 exercise(h);h.root.dataset.motion='off';h.change();assert.equal(h.canvas().style.display,'none');h.move(300,400);assert.equal(h.canvas().style.display,'none');
 h.ctx.dispose();assert.equal(h.count(),0);assert.equal(h.queue.size,0);
});
