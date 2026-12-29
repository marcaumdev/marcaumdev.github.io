/* Urban stencil painting: reveal actual glyphs using a rough, advancing paint
   front. Separate airborne pigments trace the same nozzle path. No canvas text,
   cloned copy, layout changes, or animation while outside the viewport. */
(()=>{
  'use strict';
  const root=document.documentElement, ns='http://www.w3.org/2000/svg';
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  if(!CSS.supports('mask-image','url("#test")')) return;

  const selector=[
    '[data-spray]','.name-line>span','.brand','.intro>p','.edition>span:first-child',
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
  let dpr=1, viewW=0, viewH=0, activeFrame=0, uid=0, lastFrame=0, pigment='#e98c68';
  const records=new Map(), particles=[];
  let lastDetail=null, lastScroll=scrollY, scrollChanged=false;
  let observedLocale=root.lang, localeResetPending=false;
  const localeChanging=()=>localeResetPending||root.lang!==observedLocale;
  let leaderTarget=null, leaderLastMotion=-Infinity, lastMotion=-Infinity;
  const HOLD_MS=340, HANDOFF_MS=170;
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
  function measurable(el,box){
    if(el.closest('[inert],[aria-hidden="true"],[hidden]'))return false;
    const b=box||el.getBoundingClientRect();
    return b.width>1&&b.height>1;
  }
  function measure(el,box=el.getBoundingClientRect()){
    const widths=[];
    if(box.width<1||box.height<1)return null;
    // SVG headings keep translated text for readers. Paint the artwork's full box.
    const artwork=el.matches('h2[data-spray="art"]');
    const nodes=artwork?null:document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
    let text;const range=document.createRange();
    while(nodes&&(text=nodes.nextNode())){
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
    rec.mask=mask;rec.path=path;rec.lastApplied=null; rec.el.style.setProperty('--spray-mask','url("#'+mask.id+'")');
  }
  function rectPath(y,b,h){return 'M-.04 '+num(y/h)+'H1.04V'+num(b/h)+'H-.04Z'}
  function maskAt(rec,progress,time){
    const {w,h,lines,length,font}=rec.metrics;let d='',point=null;
    const painted=length*progress;
    if(progress<=0){rec.path.setAttribute('d','');const l=lines[0];return {x:l.x,y:l.center,lineTop:l.y,lineBottom:l.bottom,height:l.bottom-l.y,edge:clamp(font*.12,3,15)}}
    const xval=x=>num(x/w), yval=y=>num(y/h);
    for (let i=0;i<lines.length;i++){
      const l=lines[i];
      if(painted>=l.offset+l.length){d+=rectPath(l.y,l.bottom,h);point={x:l.right,y:l.center,lineTop:l.y,lineBottom:l.bottom,height:l.bottom-l.y,edge:clamp(font*.12,3,15)};continue}
      if(painted<l.offset)break;
      const x=l.x+clamp((painted-l.offset)/l.length,0,1)*l.length;
      const rh=l.bottom-l.y, edge=clamp(font*.12,3,15);
      // Jagged wet edge with scattered stencil pinholes just ahead of it.
      // Keep the body opaque and vary the soft-looking outline, rather than a hard wipe.
      d+='M-.04 '+yval(l.y)+'H'+xval(x-edge*.2);
      const segments=Math.max(8,Math.min(24,Math.ceil(rh/4)));
      for(let s=0;s<=segments;s++){
        const ry=s/segments, wave=jitter(s,rec.seed+i*7+progress*6.5);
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
      point={x,y:l.center+Math.sin(progress*32+rec.seed)*Math.min(rh*.12,7),lineTop:l.y,lineBottom:l.bottom,height:rh,edge};
      break;
    }
    rec.path.setAttribute('d',d);
    return point;
  }
  function localInk(rec){
    const style=getComputedStyle(rec.el);
    return {accent:style.getPropertyValue('--accent').trim()||pigment,ink:style.color};
  }
  function emit(rec,point,dt,r,ink){
    if(!ctx||!point||particles.length>170)return;
    if(r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth)return;
    const x=r.left+point.x, y=r.top+point.y;
    if(dt>55)return;
    const spread=clamp(point.height*.55,9,47);
    const count=clamp(Math.round((point.edge+point.height*.09)*dt/16),4,14);
    const {ink:primary,accent:localAccent}=ink;
    for(let i=0;i<count;i++){
      const rand=Math.random(), angle=Math.random()*Math.PI*2, radial=Math.random()**.7;
      particles.push({x:x+Math.cos(angle)*point.edge*radial*1.6+point.edge*.34,y:y+Math.sin(angle)*spread*radial,
        vx:(Math.random()-.3)*point.edge*1.4,vy:(Math.random()-.48)*point.edge*2.8,
        age:0,life:180+Math.random()*230,r:clamp((.55+rand*point.edge*.13),.45,2.7),
        alpha:.17+Math.random()*.54,color:i%4===0?primary:localAccent});
    }
  }
  /* Scroll-linked state: every section paints as it reaches the lower reading
     band and unpaints along precisely the same path when you scroll back up.
     The intro also has a reversible exit through the top of the viewport. */
  function release(rec){
    if(rec.mask){
      rec.el.style.removeProperty('--spray-mask');rec.mask.remove();
    }
    if(rec.el.classList.contains('spray-active')||rec.el.classList.contains('spray-waiting'))rec.el.classList.remove('spray-active','spray-waiting');
    rec.mask=null;rec.path=null;
  }
  function getMetrics(rec,b){
    if(!rec.metrics||Math.abs(rec.metrics.w-b.width)>.8||Math.abs(rec.metrics.h-b.height)>.8||
      rec.copy!==rec.el.textContent){
      rec.copy=rec.el.textContent;rec.metrics=measure(rec.el,b);
      rec.lastApplied=null;
    }
    return rec.metrics;
  }
  function emitTip(detail){
    lastDetail=detail;
    window.dispatchEvent(new CustomEvent('portfolio:spray-tip',{detail}));
  }
  function quietTip(){
    if(lastDetail?.active)emitTip({...lastDetail,active:false,moving:false});
    leaderTarget=null;leaderLastMotion=-Infinity;lastMotion=-Infinity;
  }
  // A critically-damped, no-overshoot catch-up toward the exact scroll
  // target. Bound the stroke speed separately from the scroll wheel speed:
  // big sweeps never expose an entire headline in one browser frame.
  function easeProgress(rec,goal,dt,b,header){
    const prev=rec.progress;
    if(prev===null||!Number.isFinite(prev))return goal;
    if(prev>=.998&&goal>.976)return 1;
    if(prev<=.002&&goal<.016)return 0;
    if(Math.abs(goal-prev)<.004)return goal;
    const fontDuration=rec.stencil?2050:1000;
    const reading=!rec.burst&&!rec.hero&&goal===1&&b.top<header+Math.min(130,innerHeight*.19);
    const duration=reading?Math.min(fontDuration,650):fontDuration;
    const tau=reading?115:(rec.stencil?265:185);
    const maxStep=dt/duration, diff=goal-prev;
    return clamp(prev+Math.sign(diff)*Math.min(Math.abs(diff),Math.abs(diff)*(1-Math.exp(-dt/tau)),maxStep),0,1);
  }
  function wake(){
    if(activeFrame)return;
    lastFrame=performance.now();activeFrame=requestAnimationFrame(frame);
  }
  function scrollProgress(rec,b,header){
    if(rec.brand)return 1;
    if(rec.hero){
      // An intro above the fold cannot enter through the bottom initially.
      // Let its paint recede as it exits under the fixed header and repaint
      // when the visitor scrolls back to the beginning.
      const span=Math.min(Math.max(24,b.height*.9),92);
      return clamp((b.bottom-header+3)/span,0,1);
    }
    const start=innerHeight*.97;
    const band=clamp(innerHeight*(rec.stencil ? .24 : .165),rec.stencil?105:76,rec.stencil?200:145);
    return clamp((start-b.top)/band,0,1);
  }
  function prepare(rec,b,now){
    let progress=scrollProgress(rec,b,rec.header);
    let busy=false,direct=false;
    if(rec.burst&&enabled()){
      const f=clamp((now-rec.burst.start)/rec.burst.duration,0,1);
      direct=!!rec.burst.direct;
      if(f>=1){rec.burst=null;}
      else{progress*=f;busy=true}
    }
    return {progress,busy,direct};
  }
  function frame(now){
    activeFrame=0;
    if(!enabled()){finishAll();return}
    const delta=clamp(now-lastFrame,1,90);lastFrame=now;
    const movingScroll=scrollChanged;scrollChanged=false;
    // After translation, take one geometry snapshot and use the current
    // scroll state directly. Do not replay/erase the freshly translated copy.
    const resetLocale=localeResetPending;localeResetPending=false;
    const header=document.querySelector('.masthead')?.getBoundingClientRect().bottom||0;
    const passes=[],hidden=[];let busy=false;
    // Batch geometry reads before touching any SVG paths, to avoid layout
    // thrashing even on the narrow viewport.
    for(const rec of records.values()){
      if(!rec.el.isConnected)continue;
      const b=rec.el.getBoundingClientRect();
      if(!measurable(rec.el,b)){hidden.push({rec,invalid:true});rec.progress=null;continue}
      rec.header=header;
      if(movingScroll||resetLocale)rec.burst=null;
      const {progress:goal,busy:animating,direct}=prepare(rec,b,now);
      busy=busy||animating;
      // Keep a small overscan buffer so a wheel notch at the viewport edge
      // doesn't repeatedly destroy/recreate the same mask.
      const visible=(b.top<innerHeight+100&&b.bottom>header-115&&b.left<innerWidth+16&&b.right>-16)||rec.brand;
      const previous=resetLocale?null:rec.progress;
      if(!visible){
        rec.progress=goal;rec.point=null;
        hidden.push({rec,goal});
        continue;
      }
      const progress=resetLocale||direct?goal:easeProgress(rec,goal,delta,b,header);
      rec.progress=progress;
      /* Continue settling even when the next wheel event hasn't arrived yet.
         Dead-band near the endpoints prevents repeated mask toggling. */
      if(Math.abs(goal-progress)>.004&&!(progress>=.998&&goal>.976)&&!(progress<=.002&&goal<.016))busy=true;
      const metrics=(progress<.999||previous!==null&&Math.abs(progress-previous)>.001)?getMetrics(rec,b):null;
      passes.push({rec,b,progress,previous,metrics});
    }

    // No style/class writes in the measurement pass, including offscreen
    // elements. Commit masks only after all geometry has been read.
    for(const {rec,goal,invalid} of hidden){
      if(rec.mask)release(rec);
      if(!invalid&&rec.el.classList.contains('spray-painted')!==(goal>=.99))rec.el.classList.toggle('spray-painted',goal>=.99);
    }
    const candidates=[];
    for(const {rec,b,progress,previous,metrics} of passes){
      const changed=previous===null?0:progress-previous;
      if(progress>=.999){
        if(rec.mask)release(rec);
        if(!rec.el.classList.contains('spray-painted'))rec.el.classList.add('spray-painted');rec.lastApplied=1;
      }else if(metrics){
        if(!rec.mask){
          makeMask(rec);rec.el.classList.add('spray-active');rec.el.classList.remove('spray-waiting','spray-painted');
        }
        if(rec.lastApplied===null||Math.abs(rec.lastApplied-progress)>.001){
          rec.point=maskAt(rec,progress,now);rec.lastApplied=progress;
        }
      }
      if(Math.abs(changed)>.001&&rec.metrics){
        if(progress>=.999||!rec.point){
          const l=rec.metrics.lines[progress>=.999?rec.metrics.lines.length-1:0];
          rec.point={x:progress>=.999?l.right:l.x,y:l.center,lineTop:l.y,lineBottom:l.bottom,height:l.bottom-l.y,edge:clamp(rec.metrics.font*.12,3,15)};
        }
        const point=rec.point,x=b.left+point.x,y=b.top+point.y;
        if(y>=header-10&&y<innerHeight+8&&x>=-12&&x<=innerWidth+12){
          const direction=changed>0?1:-1;
          // Follow one physically coherent can; prioritize the biggest letter
          // or the line already receiving paint when multiple texts overlap.
          const weight=(rec.stencil?3.0:1)+(rec.hero?1.35:0)+(lastDetail?.target===rec.el ? .7 : 0)+Math.min(1,Math.abs(changed)*5);
          candidates.push({rec,b,point,weight,detail:{x,y,angle:direction>0?0:180,progress,active:true,moving:true,direction,target:rec.el,lineTop:b.top+point.lineTop,lineBottom:b.top+point.lineBottom}});
        }
      }
    }
    candidates.sort((a,b)=>b.weight-a.weight);
    // A real can can't split between two nozzles. Keep its current target
    // while that target still moves, then permit a brief handoff without
    // issuing an active:false/true flash between scroll events.
    let leader=candidates.find(c=>c.rec.el===leaderTarget);
    const previousPass=passes.find(p=>p.rec.el===leaderTarget);
    const previousPoint=previousPass?.rec.point;
    const holdVisible=previousPass&&previousPoint&&
      previousPass.b.top<innerHeight+45&&previousPass.b.bottom>header-20;
    if(!leader&&candidates.length&&(!holdVisible||now-leaderLastMotion>=HANDOFF_MS))leader=candidates[0];
    if(leader){
      leaderTarget=leader.rec.el;leaderLastMotion=now;lastMotion=now;
      const ink=localInk(leader.rec);
      emitTip({...leader.detail,color:ink.accent,inkColor:ink.ink});
      if(leader.detail.direction>0)emit(leader.rec,leader.point,delta,leader.b,ink);
    }else if(lastDetail?.active&&(now-lastMotion<HOLD_MS||busy)){
      // During wheel e.g. 60ms gaps and settling, the can holds its place on
      // the last glyph, follows the page coordinates, but emits no extra mist.
      if(holdVisible){
        const p=previousPass, pt=previousPoint;
        emitTip({...lastDetail,x:p.b.left+pt.x,y:p.b.top+pt.y,
          lineTop:p.b.top+pt.lineTop,lineBottom:p.b.top+pt.lineBottom,
          progress:p.progress,active:true,moving:false});
      }
      // A visible hold needs a frame to expire even if the wheel is quiet.
      if(now-lastMotion<HOLD_MS)busy=true;
      else if(!candidates.length)quietTip();
    }else quietTip();
    if(ctx&&(particles.length||canvas.classList.contains('spray-air-active'))){
      if(viewW!==innerWidth||viewH!==innerHeight)sizeCanvas();
      canvas.classList.toggle('spray-air-active',particles.length>0);ctx.clearRect(0,0,viewW,viewH);
      for(let i=particles.length-1;i>=0;i--){
        const p=particles[i];p.age+=delta;
        if(p.age>=p.life){particles.splice(i,1);continue}
        p.x+=p.vx*delta/1000;p.y+=(p.vy+4)*delta/1000;
        ctx.globalAlpha=p.alpha*(1-p.age/p.life)**1.3;ctx.fillStyle=p.color;
        // The mist has a mix of tiny particulate grains and round drops.
        if(p.r<1.05)ctx.fillRect(p.x,p.y,p.r,p.r);
        else {ctx.beginPath();ctx.ellipse(p.x,p.y,p.r*.64,p.r*.5,.22,0,Math.PI*2);ctx.fill()}
      }
      ctx.globalAlpha=1;
    }
    if(busy||particles.length||candidates.length||lastDetail?.active)activeFrame=requestAnimationFrame(frame);
    else canvas.classList.remove('spray-air-active');
  }
  function add(el){
    const art=el.matches('[data-spray="art"]');if(records.has(el)||(!art&&!el.textContent.trim()))return;
    const stencil=art||el.matches('[data-spray="display"],.name-line>span,.feature-copy>h2,.feature-work-copy>h2,.work-title>h2,.section-heading,.contact-main>h2,#routeContent>h2,.figure-annotation>h3');
    const rec={el,seed:uid+11+records.size,hero:!!el.closest('.identity'),brand:el.matches('.brand'),stencil,progress:null,metrics:null,lastApplied:null};
    if(stencil&&!art)el.classList.add('spray-stencil');
    else el.classList.add('spray-fine');
    records.set(el,rec);
  }
  function scan(scope=document){scope.querySelectorAll(selector).forEach(add)}
  function finishAll(){
    if(activeFrame)cancelAnimationFrame(activeFrame);activeFrame=0;
    for(const rec of records.values()){release(rec);rec.burst=null;rec.progress=1;if(!rec.el.classList.contains('spray-painted'))rec.el.classList.add('spray-painted')}
    clearAir();
  }
  function clearAir(){
    particles.length=0;canvas.classList.remove('spray-air-active');
    if(ctx)ctx.clearRect(0,0,viewW,viewH);quietTip();
  }
  function settleLocale(){
    // Language mutations and the app's dynamic route/figure update happen
    // in one batch. Release only real masks, invalidate cached geometry and
    // defer every measurement to one RAF, without re-triggering the spray.
    if(localeResetPending&&observedLocale===root.lang)return;
    observedLocale=root.lang;localeResetPending=true;
    if(activeFrame)cancelAnimationFrame(activeFrame);activeFrame=0;
    clearDetached();
    for(const rec of records.values()){
      if(rec.mask)release(rec);
      rec.burst=null;rec.metrics=null;rec.progress=null;rec.point=null;rec.lastApplied=null;
    }
    clearAir();
    if(enabled())wake();else{localeResetPending=false;finishAll()}
  }
  function clearDetached(){
    for(const [el,rec] of records)if(!el.isConnected){release(rec);records.delete(el)}
  }
  function repaintScope(scope,burst=true,baseDelay=0){
    if(!scope)return;
    scan(scope);clearDetached();if(!enabled())return;
    if(localeChanging()){settleLocale();return}
    let cascade=0;const now=performance.now();
    scope.querySelectorAll(selector).forEach(el=>{
      const rec=records.get(el);if(!rec)return;
      rec.metrics=null;
      const b=el.getBoundingClientRect();
      if(!measurable(el,b))return;
      if(b.top<innerHeight*.8&&b.bottom>0&&burst){
        rec.burst={start:now+baseDelay+Math.min(cascade,130),duration:rec.stencil?1480:780};
        rec.progress=0;cascade+=rec.stencil?180:40;
      }
    });wake();
  }
  const preferences=new MutationObserver(changes=>{
    if(changes.some(m=>m.attributeName==='data-theme'))pigment=color();
    if(changes.some(m=>m.attributeName==='lang')&&root.lang!==observedLocale){settleLocale();return}
    if(localeResetPending)return;
    if(!enabled())finishAll();else wake();
  });
  preferences.observe(root,{attributes:true,attributeFilter:['class','data-theme','lang']});
  reduce.addEventListener('change',()=>{if(!enabled())finishAll();else wake()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)finishAll();else wake()});
  addEventListener('scroll',()=>{
    if(Math.abs(scrollY-lastScroll)>0.25){scrollChanged=true;lastScroll=scrollY;}if(enabled())wake();
  },{passive:true});
  let resizeTimer;
  addEventListener('resize',()=>{finishAll();clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{
    sizeCanvas();for(const rec of records.values())rec.metrics=null;if(enabled())wake();
  },70)},{passive:true});
  if(document.fonts?.ready)document.fonts.ready.then(()=>{for(const rec of records.values())rec.metrics=null;if(enabled())wake()});
  const route=document.querySelector('#routeContent');
  if(route)new MutationObserver(()=>repaintScope(route)).observe(route,{childList:true});
  const feature=document.querySelector('#featureWindow');
  if(feature)new MutationObserver(()=>{const pane=feature.querySelector('[id^="feature"]:not([inert])');if(pane)repaintScope(pane,true,220)}).observe(feature,{attributes:true,attributeFilter:['data-view']});
  const caseBody=document.querySelector('#caseBody');
  if(caseBody)new MutationObserver(()=>{if(!caseBody.hidden)repaintScope(caseBody);else wake()}).observe(caseBody,{attributes:true,attributeFilter:['hidden']});
  for(const field of ['#figureTitle','#figureText']){
    const el=document.querySelector(field);if(el)new MutationObserver(()=>{
      const rec=records.get(el);if(!rec)return;rec.metrics=null;
      if(localeChanging()){settleLocale();return}
      if(enabled()){
        const b=el.getBoundingClientRect();
        if(measurable(el,b)&&b.top<innerHeight*.8&&b.bottom>0){rec.burst={start:performance.now(),duration:rec.stencil?1420:760};rec.progress=0}
        wake();
      }
    }).observe(el,{childList:true,characterData:true,subtree:true});
  }
  root.classList.add('spray-enhanced');pigment=color();sizeCanvas();scan();
  // Serialize the first strokes just enough that a single can has a believable
  // journey across the two name fragments and the short introductory copy.
  if(enabled()){
    const t=performance.now();let headingDelay=0,paragraphDelay=0;
    const nearTop=scrollY<30;
    for(const rec of records.values()){
      if(!measurable(rec.el))continue;
      const b=rec.el.getBoundingClientRect();
      if(!rec.hero&&!rec.brand)continue;
      if(!nearTop||b.top>=innerHeight*.85||b.bottom<=0)continue;
      if(rec.el.matches('.name-line>span,[data-spray="art"]')){
        // The greeting is a short stroke and the bespoke Marcão tag a
        // longer mural gesture. Keep the first pass slow without delaying
        // the navigation or explanatory copy until the entire intro ends.
        const duration=rec.el.matches('[data-spray="art"]')?1500:1250;
        rec.burst={start:t+headingDelay,duration,direct:true};headingDelay+=duration+145;
      }else if(rec.el.matches('.intro>p')){
        rec.burst={start:t+Math.min(headingDelay,2280)+paragraphDelay,duration:760,direct:true};paragraphDelay+=390;
      }else if(rec.brand)continue;
      else rec.burst={start:t,duration:470};
      rec.progress=0;
    }
    wake();
  }else finishAll();
})();
