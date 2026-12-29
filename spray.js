/* Urban stencil painting: reveal actual glyphs using a rough, advancing paint
   front. Separate airborne pigments trace the same nozzle path. No canvas text,
   cloned copy, layout changes, or animation while outside the viewport. */
(()=>{
  'use strict';
  const root=document.documentElement, ns='http://www.w3.org/2000/svg';
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  if(!('IntersectionObserver' in window)||!CSS.supports('mask-image','url("#test")')) return;

  const selector=[
    '.name-line>span','.brand','.intro>p','.edition>span:first-child',
    '.section-index>b','.section-index>p','.section-index>span',
    '.feature-kicker','.feature-copy>h2','.feature-copy>p','.feature-work-copy>h2','.feature-work-copy>p',
    '#routeContent>h2','#routeContent>p','#routeContent li',
    '.work-title>h2','.case-summary>p','.field-label','.figure-annotation>h3','.figure-annotation>p',
    '#caseBody li>b','#caseBody li>p','.other-work>h3','.other-work>p',
    '.section-heading','.timeline h3','.timeline p','.timeline .year',
    '.pub-list h3:not(:has(a))','.pub-list p','.education-line h3','.education-line b','.education-line p',
    '.contact-main>h2','.contact-lines a>span:first-child'
  ].join(',');
  const make=name=>document.createElementNS(ns,name);
  const defsSvg=make('svg'); defsSvg.classList.add('spray-definitions'); defsSvg.setAttribute('aria-hidden','true');
  defsSvg.setAttribute('focusable','false');
  const defs=make('defs');defsSvg.append(defs);document.body.append(defsSvg);
  const canvas=document.createElement('canvas'); canvas.className='spray-air';canvas.setAttribute('aria-hidden','true');document.body.append(canvas);
  const ctx=canvas.getContext('2d');
  let dpr=1, viewW=0, viewH=0, activeFrame=0, uid=0, lastFrame=0, pigment='#d68a68';
  const records=new Map(), active=new Set(), particles=[];
  const enabled=()=>!reduce.matches&&!root.classList.contains('motion-off')&&!document.hidden;
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  const num=n=>Number(n.toFixed(4));
  const jitter=(a,b)=>Math.sin(a*12.9898+b*78.233)*.67+Math.sin(a*7.31-b*19.2)*.33;
  const color=()=>getComputedStyle(root).getPropertyValue('--accent').trim()||'#e98c68';

  function sizeCanvas(){
    if(!ctx)return;
    dpr=Math.min(devicePixelRatio||1,1.5);viewW=innerWidth;viewH=innerHeight;
    canvas.width=Math.round(viewW*dpr);canvas.height=Math.round(viewH*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  function measurable(el){
    return !el.closest('[inert],[aria-hidden="true"],[hidden]')&&el.getClientRects().length&&el.getBoundingClientRect().width>1;
  }
  function measure(el){
    const box=el.getBoundingClientRect(), widths=[];
    if(box.width<1||box.height<1)return null;
    const nodes=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
    let text;const range=document.createRange();
    while(text=nodes.nextNode()){
      if(!text.textContent.trim())continue;
      range.selectNodeContents(text);
      for(const rect of range.getClientRects()){
        if(rect.width<.5||rect.height<1)continue;
        const item={x:rect.left-box.left,right:rect.right-box.left,y:rect.top-box.top,bottom:rect.bottom-box.top};
        const previous=widths.find(a=>Math.abs((a.y+a.bottom-item.y-item.bottom)/2)<Math.min(a.bottom-a.y,item.bottom-item.y)*.55);
        if(previous){previous.x=Math.min(previous.x,item.x);previous.right=Math.max(previous.right,item.right);previous.y=Math.min(previous.y,item.y);previous.bottom=Math.max(previous.bottom,item.bottom)}else widths.push(item);
      }
    }
    widths.sort((a,b)=>a.y-b.y||a.x-b.x);
    if(!widths.length)widths.push({x:0,right:box.width,y:0,bottom:box.height});
    const lines=widths.map((l,i)=>({
      x:clamp(l.x-2,0,box.width),right:clamp(l.right+2,0,box.width),
      y:i===0?0:clamp((widths[i-1].bottom+l.y)/2,0,box.height),
      bottom:i===widths.length-1?box.height:clamp((l.bottom+widths[i+1].y)/2,0,box.height),
      center:clamp((l.bottom+l.y)/2,0,box.height)
    })).filter(l=>l.right>l.x&&l.bottom>l.y);
    let length=0;lines.forEach(l=>{l.offset=length;l.length=Math.max(10,l.right-l.x);length+=l.length+12});
    const font=parseFloat(getComputedStyle(el).fontSize)||16;
    return lines.length?{w:box.width,h:box.height,lines,length,font}:null;
  }
  function makeMask(rec){
    const mask=make('mask'), path=make('path');
    mask.id='spray-mask-'+(++uid);mask.setAttribute('maskUnits','objectBoundingBox');
    mask.setAttribute('maskContentUnits','objectBoundingBox');mask.setAttribute('mask-type','alpha');
    mask.setAttribute('x','-0.04');mask.setAttribute('y','-0.04');mask.setAttribute('width','1.08');mask.setAttribute('height','1.08');
    path.setAttribute('fill','#fff');mask.append(path);defs.append(mask);
    rec.mask=mask;rec.path=path; rec.el.style.setProperty('--spray-mask','url("#'+mask.id+'")');
  }
  function rectPath(y,b,h){return 'M-.04 '+num(y/h)+'H1.04V'+num(b/h)+'H-.04Z'}
  function maskAt(rec,progress,time){
    const {w,h,lines,length,font}=rec.metrics;let d='',point=null;
    const painted=length*progress;
    const xval=x=>num(x/w), yval=y=>num(y/h);
    for (let i=0;i<lines.length;i++){
      const l=lines[i];
      if(painted>=l.offset+l.length){d+=rectPath(l.y,l.bottom,h);continue}
      if(painted<l.offset)break;
      const x=l.x+clamp((painted-l.offset)/l.length,0,1)*l.length;
      const rh=l.bottom-l.y, edge=clamp(font*.12,3,15);
      // Jagged wet edge with scattered stencil pinholes just ahead of it.
      // Keep the body opaque and vary the soft-looking outline, rather than a hard wipe.
      d+='M-.04 '+yval(l.y)+'H'+xval(x-edge*.2);
      const segments=Math.max(8,Math.min(24,Math.ceil(rh/4)));
      for(let s=0;s<=segments;s++){
        const ry=s/segments, wave=jitter(s,rec.seed+i*7+Math.floor(time/38));
        const bell=1-Math.abs(2*ry-1);
        const px=x+(bell*.52+.06+wave*.52)*edge;
        d+='L'+xval(px)+' '+yval(l.y+ry*rh);
      }
      d+='L-.04 '+yval(l.bottom)+'Z';
      for(let n=0;n<20;n++){
        let ry=(n+.8)/21;
        let px=x+edge*(.43+(1-ry)*.35+Math.abs(jitter(n,rec.seed+i))*1.55);
        let py=l.y+ry*rh+edge*jitter(rec.seed,n+3)*.25;
        let r=clamp(edge*(.07+.12*Math.abs(jitter(n+2,rec.seed))),.65,2.6),rx=xval(r),rY=yval(r);
        d+='M'+xval(px-r)+' '+yval(py)+'a'+rx+' '+rY+' 0 1 0 '+num(2*rx)+' 0a'+rx+' '+rY+' 0 1 0 '+num(-2*rx)+' 0Z';
      }
      point={x,y:l.center+Math.sin(time*.027+rec.seed)*Math.min(rh*.15,8),height:rh,edge};
      break;
    }
    rec.path.setAttribute('d',d);
    return point;
  }
  function emit(rec,point,dt){
    if(!ctx||!point||particles.length>170)return;
    const r=rec.el.getBoundingClientRect();
    if(r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth)return;
    const x=r.left+point.x, y=r.top+point.y;
    if(dt>55)return;
    const spread=clamp(point.height*.55,9,47);
    const count=clamp(Math.round((point.edge+point.height*.09)*dt/16),4,14);
    const primary=rec.pigment;
    for(let i=0;i<count;i++){
      const rand=Math.random(), angle=Math.random()*Math.PI*2, radial=Math.random()**.7;
      particles.push({x:x+Math.cos(angle)*point.edge*radial*1.6+point.edge*.34,y:y+Math.sin(angle)*spread*radial,
        vx:(Math.random()-.3)*point.edge*1.4,vy:(Math.random()-.48)*point.edge*2.8,
        age:0,life:180+Math.random()*230,r:clamp((.55+rand*point.edge*.13),.45,2.7),
        alpha:.17+Math.random()*.54,color:i%5===0?primary:pigment});
    }
  }
  function clean(rec){
    active.delete(rec);
    rec.el.classList.remove('spray-active','spray-waiting');rec.el.classList.add('spray-painted');
    rec.el.style.removeProperty('--spray-mask');
    if(rec.mask)rec.mask.remove();
    rec.mask=null;rec.path=null;rec.started=true;rec.done=true;
  }
  function start(rec,delay=0){
    if(!enabled()||!measurable(rec.el)){rec.el.classList.remove('spray-waiting');return;}
    if(rec.started)return;
    rec.metrics=measure(rec.el);
    if(!rec.metrics)return;
    const hero=rec.el.matches('.name-line>span');
    const font=rec.metrics.font;
    const natural=rec.metrics.length/(font>35?1.1:1.85);
    rec.duration=hero?clamp(natural,540,810):clamp(natural,font>29?390:260,font>29?850:610);
    rec.startAt=performance.now()+delay;
    rec.pigment=getComputedStyle(rec.el).color;
    rec.started=true;rec.done=false;
    makeMask(rec);rec.el.classList.remove('spray-waiting','spray-painted');rec.el.classList.add('spray-active');
    maskAt(rec,0,0);active.add(rec);
    if(!activeFrame){lastFrame=performance.now();activeFrame=requestAnimationFrame(frame);}
  }
  function frame(now){
    activeFrame=0;
    if(!enabled()){finishAll();return}
    const delta=clamp(now-lastFrame,1,90);lastFrame=now;
    for(const rec of active){
      if(!rec.el.isConnected||!measurable(rec.el)){clean(rec);continue}
      const t=clamp((now-rec.startAt)/rec.duration,0,1);
      if(t>=1){clean(rec);continue}
      if(t<=0)continue;
      const motion=t<.92?t*.98:t*.75+.23; // nearly even, slight final settling
      const point=maskAt(rec,motion,now);
      emit(rec,point,delta);
    }
    if(ctx&&(particles.length||canvas.classList.contains('spray-air-active'))){
      if(viewW!==innerWidth||viewH!==innerHeight)sizeCanvas();
      canvas.classList.toggle('spray-air-active',particles.length>0);ctx.clearRect(0,0,viewW,viewH);
      for(let i=particles.length-1;i>=0;i--){
        const p=particles[i];p.age+=delta;
        if(p.age>=p.life){particles.splice(i,1);continue}
        p.x+=p.vx*delta/1000;p.y+=(p.vy+4)*delta/1000;
        ctx.globalAlpha=p.alpha*(1-p.age/p.life)**1.3;ctx.fillStyle=p.color;ctx.fillRect(p.x,p.y,p.r,p.r*.83);
      }
      ctx.globalAlpha=1;
    }
    if(active.size||particles.length)activeFrame=requestAnimationFrame(frame);else canvas.classList.remove('spray-air-active');
  }
  const observer=new IntersectionObserver(entries=>{
    if(!enabled())return;
    let cascade=0;
    const showing=entries.filter(e=>e.isIntersecting&&measurable(e.target));
    showing.sort((a,b)=>a.boundingClientRect.top-b.boundingClientRect.top||a.boundingClientRect.left-b.boundingClientRect.left);
    for(const entry of showing){
      const rec=records.get(entry.target);if(!rec||rec.started)continue;
      observer.unobserve(entry.target);start(rec,Math.min(cascade,175));cascade+=entry.target.matches('.name-line>span')?150:46;
    }
  },{threshold:0.12,rootMargin:'0px 0px -22px 0px'});
  function add(el){
    if(records.has(el)||!el.textContent.trim())return;
    const rec={el,seed:uid+11+records.size,started:false,done:false};
    records.set(el,rec);observer.observe(el);
    if(enabled()&&measurable(el)){
      const b=el.getBoundingClientRect();
      // Only queue currently visible noninteractive paint targets; do not hide
      // a focusable link or an entire offscreen page waiting for an observer.
      if(b.top>=0&&b.top<innerHeight&&b.bottom>0&&!el.closest('a,button')&&b.height<innerHeight)el.classList.add('spray-waiting');
    }
  }
  function scan(scope=document){scope.querySelectorAll(selector).forEach(add)}
  function finishAll(){
    if(activeFrame)cancelAnimationFrame(activeFrame);activeFrame=0;
    for(const rec of active)clean(rec);
    records.forEach(rec=>rec.el.classList.remove('spray-waiting'));
    particles.length=0;canvas.classList.remove('spray-air-active');if(ctx)ctx.clearRect(0,0,viewW,viewH);
  }
  function repaintScope(scope){
    if(!scope||!enabled())return;
    scan(scope);
    scope.querySelectorAll(selector).forEach(el=>{
      const rec=records.get(el);if(!rec)return;
      if(rec.started&&!active.has(rec)){
        rec.started=false;rec.done=false;el.classList.remove('spray-painted');observer.observe(el);
      }
      if(measurable(el)){const b=el.getBoundingClientRect();if(b.bottom>0&&b.top<innerHeight)start(rec,60)}
    });
  }
  // CSS classes set by the host toggle are the single source of truth.
  const preferences=new MutationObserver(changes=>{
    pigment=color();
    // A language switch can replace text and wrap it differently. Release any
    // old geometry immediately, then let the new localized content be painted
    // on later intersections; never hold an outdated mask across a translation.
    if(changes.some(m=>m.attributeName==='lang')){finishAll();}
    if(!enabled())finishAll();else records.forEach(rec=>{if(!rec.started)observer.observe(rec.el)});
  });
  preferences.observe(root,{attributes:true,attributeFilter:['class','data-theme','lang']});
  reduce.addEventListener('change',()=>{if(!enabled())finishAll();else records.forEach(rec=>{if(!rec.started)observer.observe(rec.el)})});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)finishAll();else records.forEach(rec=>{if(!rec.started)observer.observe(rec.el)})});
  let resizeTimer;addEventListener('resize',()=>{finishAll();clearTimeout(resizeTimer);resizeTimer=setTimeout(sizeCanvas,100)},{passive:true});
  const route=document.querySelector('#routeContent');
  if(route)new MutationObserver(()=>{for(const [el,rec] of records)if(!el.isConnected){if(rec.mask)rec.mask.remove();active.delete(rec);observer.unobserve(el);records.delete(el)}scan(route)}).observe(route,{childList:true});
  const feature=document.querySelector('#featureWindow');
  if(feature)new MutationObserver(()=>{const pane=feature.querySelector('[id^="feature"]:not([inert])');if(pane)repaintScope(pane)}).observe(feature,{attributes:true,attributeFilter:['data-view']});
  const caseBody=document.querySelector('#caseBody');
  if(caseBody)new MutationObserver(()=>{if(!caseBody.hidden)repaintScope(caseBody)}).observe(caseBody,{attributes:true,attributeFilter:['hidden']});
  for(const field of ['#figureTitle','#figureText']){
    const el=document.querySelector(field);if(el)new MutationObserver(()=>{const rec=records.get(el);if(!rec)return;clean(rec);rec.started=false;rec.done=false;observer.observe(el);if(enabled())start(rec,40)}).observe(el,{childList:true,characterData:true,subtree:true});
  }
  root.classList.add('spray-enhanced');
  pigment=color();sizeCanvas();scan();
  // fail-open if IO misses an initially queued inline fragment.
  setTimeout(()=>records.forEach(rec=>{if(!rec.started)rec.el.classList.remove('spray-waiting')}),900);
})();
