/* Original hand-labelled spray paint can, constructed as a CSS 3D lathe.
   A tiny, self-closing detail in the footer area, no render loop or WebGL. */
(() => {
  'use strict';
  const mount = () => {
    const target = document.querySelector('#contato .contact-main');
    if (!target || target.querySelector('.street-3d-note')) return;
    const support = typeof CSS !== 'undefined' && CSS.supports('transform-style','preserve-3d');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const motionOff = () => reduced.matches || document.documentElement.classList.contains('motion-off');
    const note = document.createElement('aside');
    note.className = 'street-3d-note';
    const copy = document.createElement('div');
    copy.className = 'street-3d-copy';
    const edition = document.createElement('b'), hint = document.createElement('span');
    copy.append(edition,hint);
    const control = document.createElement('button');
    control.type='button';control.className='street-3d-look';
    control.dataset.render=support?'css':'static';
    if (!support) control.disabled=true;
    const ground=document.createElement('i'), scene=document.createElement('span'), solid=document.createElement('span');
    ground.className='street-3d-ground';scene.className='street-3d-scene';solid.className='street-3d-solid';
    ground.setAttribute('aria-hidden','true');scene.setAttribute('aria-hidden','true');scene.append(solid);
    const index=document.createElement('span');index.className='street-3d-index';index.setAttribute('aria-hidden','true');index.textContent='01 / 03';
    /* Print the actual UV strip around the facets; single SVG image reused by
       every face, so the physical art stays continuous as the can rotates. */
    const label = '<svg xmlns="http://www.w3.org/2000/svg" width="183" height="93" viewBox="0 0 183 93">'+
    '<rect width="183" height="93" fill="#e8ddc9"/><path d="M0 0H183V9H0Z" fill="#22201d"/>'+
    '<path d="M34 56L123 32l5 17L26 84Z" fill="#bd5438"/><path d="M119 10h64v46h-64z" fill="#bd5438"/>'+
    '<path d="M122 61h50M122 64h31M122 67h45" stroke="#25201d" stroke-width=".8"/>'+
    '<g fill="#25201d" font-family="Arial,sans-serif" font-weight="bold"><text x="6" y="19" font-size="5.6" letter-spacing="1">MARCAUMDEV</text>'+
    '<text x="6" y="50" font-size="28" letter-spacing="-2">MV.</text><text x="9" y="87" font-size="5.5" letter-spacing=".7">COR / 001</text>'+
    '<text x="125" y="24" font-size="10">SP</text><text x="126" y="31" font-size="4.3" letter-spacing=".5">SÃO PAULO — BR</text>'+
    '<text x="57" y="50" font-size="5">23° S / 46° W</text></g>'+
    '<g stroke="#2d2924" stroke-width="1.2"><path d="M122 73v12m3-12v12m3-12v12m2-12v12m4-12v12m2-12v12m5-12v12m2-12v12m5-12v12m3-12v12m2-12v12m4-12v12"/></g>'+
    '<path d="M0 91H183" stroke="#22201d" stroke-width="2.5"/><path d="M38 72l4 1m2 6 1 1m55-49 2 2m3 0 1 1m5-3 2 1m-74 49 2-3" stroke="#bd5438" stroke-width=".6" stroke-linecap="round"/></svg>';
    const labelURI = 'url("data:image/svg+xml,'+encodeURIComponent(label)+'")';
    const count=28;
    function shell(radius,top,height,base,withArt=false) {
      const width=2*radius*Math.tan(Math.PI/count);
      const circumference=width*count;
      for(let i=0;i<count;i++){
        const angle=360*i/count;
        const panel=document.createElement('i');panel.className='street-3d-facet';
        panel.style.cssText='width:'+(width+.35)+'px;height:'+height+'px;left:calc(50% - '+((width+.35)/2)+'px);top:'+top+'px;transform:rotateY('+angle+'deg) translateZ('+radius+'px);background-color:'+base;
        if(withArt){
          // Centre front label; adjacent facets form a continuous wrap.
          const horizontal=(i+Math.floor(count/7))%count;
          panel.style.backgroundImage=labelURI;
          panel.style.backgroundRepeat='no-repeat';
          panel.style.backgroundSize=circumference+'px '+height+'px';
          panel.style.backgroundPosition=(-horizontal*width)+'px 0px';
        }
        const light=Math.cos((angle+37)*Math.PI/180);
        panel.style.setProperty('--street-shade',light>.12?'rgba(255,255,255,'+(light*.12).toFixed(3)+')':'rgba(0,0,0,'+(-Math.min(0,light)*.36+.03).toFixed(3)+')');
        solid.append(panel);
      }
    }
    function disc(radius, y, color) {
      const d=document.createElement('i'); d.className='street-3d-disc';
      d.style.cssText='width:'+(radius*2)+'px;height:'+(radius*2)+'px;top:'+(y-radius)+'px;--street-disc:'+color;
      solid.append(d);
    }
    if(support){
      // Lipped tin bottom, printed cylinder, metal shoulder and button.
      shell(29,116,6,'#514b43'); disc(29,122,'#3f3830');
      shell(28,24,93,'#e8ddc9',true);
      shell(29,20,4,'#746958'); disc(29,20,'linear-gradient(125deg,#d6cebd 8%,#716b5f 51%,#b3aa95 90%)');
      shell(21,16,4,'#817666'); disc(21,16,'linear-gradient(140deg,#e3dbcc,#918777 68%)');
      shell(11,13,3,'#453e35'); disc(11,13,'#2e2b27');
      shell(7,0,13,'#bd5438'); disc(7,0,'#e47b59');
      const hole=document.createElement('i');hole.className='street-3d-nozzle';solid.append(hole);
    }
    // Compact SVG fallback for unsupported 3D; no network requests or images.
    const staticArt=document.createElementNS('http://www.w3.org/2000/svg','svg');
    staticArt.classList.add('street-3d-fallback'); staticArt.setAttribute('viewBox','0 0 100 130');staticArt.setAttribute('aria-hidden','true');
    staticArt.innerHTML='<defs><linearGradient id="mvCanShade"><stop stop-color="#c5b8a4"/><stop offset=".46" stop-color="#eee4d1"/><stop offset="1" stop-color="#7f7464"/></linearGradient></defs><g transform="rotate(-11 50 70)"><ellipse cx="50" cy="120" rx="27" ry="7" fill="#201e1a" opacity=".6"/><path d="M23 26q0-6 27-6t27 6v88q0 7-27 7t-27-7Z" fill="url(#mvCanShade)" stroke="#3c352d"/><path d="M23 66 77 49v15L23 86Z" fill="#bd5438"/><path d="M24 28h52v7H24Z" fill="#25211f"/><text x="30" y="45" font-size="5.5" font-weight="bold" fill="#25211f" font-family="Arial,sans-serif">MARCAUMDEV</text><text x="29" y="64" font-size="23" font-weight="bold" fill="#25211f" font-family="Arial,sans-serif">MV.</text><text x="30" y="110" font-size="5.5" fill="#332b22" font-family="monospace">COR / 001</text><ellipse cx="50" cy="26" rx="27" ry="6" fill="#a99e88"/><ellipse cx="50" cy="19" rx="19" ry="4" fill="#766c5f"/><path d="M43 8q0-2 7-2t7 2v12q0 2-7 2t-7-2Z" fill="#bd5438"/><ellipse cx="50" cy="8" rx="7" ry="2" fill="#e47b59"/><circle cx="50" cy="13" r="2.2" fill="#22201d"/></g>';
    control.append(ground,scene,staticArt,index);
    note.append(copy,control);
    target.append(note);
    let turns=0, hover=0;
    function setAngle(){
      solid.style.setProperty('--street-angle',String(-4+turns*120+(motionOff()?0:hover))+'deg');
    }
    const updateText=()=>{
      const language=document.documentElement.lang.toLowerCase();
      const en=language.startsWith('en'),es=language.startsWith('es');
      edition.textContent=en?'INK / 001':'TINTA / 001';
      hint.textContent=support?(en?'Turn the can · detail':es?'Gira el aerosol · detalle':'Gire a lata · detalhe'):(en?'Digital mural':'Mural digital');
      control.setAttribute('aria-label',en?'Turn the three-dimensional spray paint can':es?'Girar el aerosol de pintura tridimensional':'Girar a lata de tinta tridimensional');
      control.title=en?'Turn the can':es?'Girar el aerosol':'Girar a lata';
    };
    updateText();setAngle();
    if(support){
      control.addEventListener('click',()=>{turns++;hover=0;solid.classList.remove('is-looking');setAngle();index.textContent='0'+(turns%3+1)+' / 03'});
      control.addEventListener('pointermove',e=>{
        if(e.pointerType!=='mouse'||motionOff())return;
        const r=control.getBoundingClientRect();
        hover=Math.max(-17,Math.min(17,(e.clientX-r.left-r.width*.5)*.27));
        solid.classList.add('is-looking');setAngle();
      },{passive:true});
      control.addEventListener('pointerleave',()=>{hover=0;solid.classList.remove('is-looking');setAngle()},{passive:true});
      reduced.addEventListener?.('change',()=>{hover=0;setAngle()});
    }
    // The spray painter itself reports the active paint front; no autonomous loop.
    // This smaller instance has no button, hit area or keyboard focus.
    const follower=document.createElement('div'), pivot=document.createElement('div'), plume=document.createElement('i');
    follower.className='street-3d-follower';follower.setAttribute('aria-hidden','true');follower.setAttribute('inert','');
    pivot.className='street-3d-follower-pivot';plume.className='street-3d-follower-plume';
    if(support){
      const travelling=solid.cloneNode(true);
      travelling.classList.remove('is-looking');travelling.classList.add('street-3d-travelling');
      travelling.removeAttribute('style');pivot.append(travelling);
    }else{
      const fallback=staticArt.cloneNode(true);
      fallback.classList.remove('street-3d-fallback');fallback.classList.add('street-3d-travelling-static');
      fallback.querySelector('#mvCanShade')?.setAttribute('id','mvTravellingShade');
      fallback.querySelector('[fill="url(#mvCanShade)"]')?.setAttribute('fill','url(#mvTravellingShade)');
      pivot.append(fallback);
    }
    follower.append(plume,pivot);document.body.append(follower);
    // Position and nozzle use a short critically-damped hand motion. A single
    // bounded frame loop runs only while there is a moving paint destination.
    let desired=null, shown=null, followFrame=0, followAt=0, restTimer=0;
    const stopFrame=()=>{if(followFrame)cancelAnimationFrame(followFrame);followFrame=0;followAt=0};
    const clearRest=()=>{clearTimeout(restTimer);restTimer=0};
    function hideFollower(immediate=false){
      clearRest();
      if(immediate){
        stopFrame();desired=null;shown=null;
        follower.classList.add('is-paused');follower.classList.remove('is-active','is-carrying');
      }else{
        // The painter holds its leader first. A short additional grace period
        // leaves the upright can visible through the settled end of a stroke.
        restTimer=setTimeout(()=>{follower.classList.remove('is-active','is-carrying');stopFrame();desired=null;shown=null},240);
      }
    }
    const shortest=(from,to)=>((to-from+540)%360+360)%360-180;
    const approach=(from,to,amount,limit=Infinity)=>from+Math.max(-limit,Math.min(limit,(to-from)*amount));
    const place=(state,aim)=>{
      const tipX=aim.x-state.x,tipY=aim.y-state.y;
      const nozzleDX=state.nx-state.x,nozzleDY=state.ny-state.y;
      const vx=tipX-nozzleDX,vy=tipY-nozzleDY;
      const distance=Math.hypot(vx,vy);
      const carrying=Math.hypot(aim.nx-state.nx,aim.ny-state.ny)>Math.max(60,innerWidth*.07);
      follower.style.transform='translate3d('+state.x+'px,'+state.y+'px,0)';
      follower.style.setProperty('--street-tip-x',nozzleDX+'px');
      follower.style.setProperty('--street-tip-y',nozzleDY+'px');
      follower.style.setProperty('--street-nozzle-heading',state.angle+'deg');
      follower.style.setProperty('--street-can-scale',state.scale);
      follower.style.setProperty('--street-plume-size',Math.min(56,distance)+'px');
      follower.style.setProperty('--street-plume-angle',(Math.atan2(vy,vx)*180/Math.PI)+'deg');
      follower.style.setProperty('--street-plume-opacity',!aim.painting||carrying?0:distance>50?.16:.33);
      follower.classList.toggle('is-carrying',carrying);
    };
    function follow(now){
      followFrame=0;
      if(!desired||!shown||motionOff()||document.hidden){hideFollower(true);return}
      const dt=followAt?Math.min(35,Math.max(8,now-followAt)):16.7; followAt=now;
      // Time constant 130ms: near completion in ~390ms; velocity is capped
      // to avoid teleporting from one independently painted element to another.
      const amount=1-Math.exp(-dt/130);
      const limit=(innerWidth<560?.50:.70)*dt;
      shown.x=approach(shown.x,desired.x,amount,limit);shown.y=approach(shown.y,desired.y,amount,limit);
      shown.nx=approach(shown.nx,desired.nx,amount,limit);shown.ny=approach(shown.ny,desired.ny,amount,limit);
      shown.angle=Math.max(-14,Math.min(14,approach(shown.angle,shown.angle+shortest(shown.angle,desired.angle),amount,dt*.7)));
      shown.scale=approach(shown.scale,desired.scale,amount);
      const moving=Math.hypot(shown.x-desired.x,shown.y-desired.y,shown.nx-desired.nx,shown.ny-desired.ny)>.45
        ||Math.abs(shortest(shown.angle,desired.angle))>.5||Math.abs(shown.scale-desired.scale)>.003;
      if(!moving){shown={...desired};followAt=0}
      place(shown,desired);
      if(moving)followFrame=requestAnimationFrame(follow);
    }
    window.addEventListener('portfolio:spray-tip',event=>{
      const tip=event.detail||{};
      if(motionOff()||document.hidden){hideFollower(true);return}
      if(!tip.active){hideFollower();return}
      if(!Number.isFinite(tip.x)||!Number.isFinite(tip.y)||tip.x<0||tip.y<0||tip.x>innerWidth||tip.y>innerHeight){hideFollower();return}
      clearRest();
      const dir=tip.direction<0?-1:1;
      const hasLine=Number.isFinite(tip.lineTop)&&Number.isFinite(tip.lineBottom);
      const fontSize=hasLine?Math.max(12,tip.lineBottom-tip.lineTop):tip.target?.nodeType===1?parseFloat(getComputedStyle(tip.target).fontSize)||18:18;
      const scale=fontSize<24?(innerWidth<560?.28:.33):(innerWidth<560?.36:.42);
      const clearance=Math.min(36,Math.max(11,fontSize*.52));
      const top=hasLine?tip.lineTop:tip.y-clearance,bottom=hasLine?tip.lineBottom:tip.y+clearance;
      // Keep the body out of the active line, and maintain the same side over
      // most of a stroke. The tip is connected by a short physical spray plume.
      const bodyH=128*scale, bodyHalf=32*scale+10;
      const nozzleY=Math.max(8,Math.min(innerHeight-bodyH-9,bottom+5));
      const hasFloor=nozzleY>=bottom+3;
      const side=tip.x<bodyHalf+25?1:tip.x>innerWidth-bodyHalf-25?-1:(dir>0?-1:1);
      const nozzleX=Math.max(bodyHalf,Math.min(innerWidth-bodyHalf,tip.x+side*(hasFloor?13:bodyHalf+15)));
      const angle=Math.max(-14,Math.min(14,(tip.x-nozzleX)*.7));
      desired={x:tip.x,y:tip.y,nx:nozzleX,ny:nozzleY,angle,scale,painting:tip.moving!==false};
      if(typeof tip.color==='string'&&CSS.supports('color',tip.color))follower.style.setProperty('--street-pigment',tip.color);
      else follower.style.removeProperty('--street-pigment');
      if(!shown){
        shown={...desired};place(shown,desired);
        follower.classList.remove('is-paused','is-carrying');
      }
      follower.classList.add('is-active');
      if(!followFrame)followFrame=requestAnimationFrame(follow);
    },{passive:true});
    document.addEventListener('visibilitychange',()=>{if(document.hidden)hideFollower(true)});
    reduced.addEventListener?.('change',()=>{if(motionOff())hideFollower(true)});
    // Real research images are already laid out like pasted, loose print sheets.
    // Give their stack a purpose: turn it to see the second actual graph before
    // entering the project, on pointer, touchscreen or keyboard.
    const stack=document.querySelector('.feature-visual');
    let turnSheet=null;
    const syncSheetText=()=>{
      if(!turnSheet)return;
      const language=document.documentElement.lang.toLowerCase();
      const en=language.startsWith('en'),es=language.startsWith('es');
      const flipped=stack.classList.contains('street-sheet-reversed');
      turnSheet.textContent=flipped?(en?'Front sheet ↺':es?'Hoja anterior ↺':'Folha anterior ↺'):(en?'Next sheet ↻':es?'Siguiente hoja ↻':'Próxima folha ↻');
      turnSheet.setAttribute('aria-label',flipped?(en?'Return to the first research chart':es?'Volver al primer gráfico de la investigación':'Voltar ao primeiro gráfico da pesquisa'):(en?'Turn the paper to show the next research chart':es?'Girar la hoja para mostrar el siguiente gráfico':'Virar a folha para mostrar o próximo gráfico'));
    };
    if(stack?.querySelector('.visual-front')&&stack.querySelector('.visual-back')){
      stack.classList.add('street-sheet-stack');
      turnSheet=document.createElement('button');turnSheet.type='button';turnSheet.className='street-sheet-turn';
      turnSheet.setAttribute('aria-pressed','false');syncSheetText();stack.append(turnSheet);
      turnSheet.addEventListener('click',()=>{
        const flipped=stack.classList.toggle('street-sheet-reversed');
        turnSheet.setAttribute('aria-pressed',String(flipped));syncSheetText();
      });
    }
    // Give the full-size actual chart a paper-placement motion when its selected
    // image changes. This is presentation only; it never masks data or controls.
    const chart=document.querySelector('#researchFigure'), chartSheet=chart?.closest('.figure-border');
    let paperMotion=null;
    if(chart&&chartSheet&&typeof chartSheet.animate==='function'){
      new MutationObserver(records=>{
        if(motionOff()||!records.some(m=>m.attributeName==='src'))return;
        paperMotion?.cancel();
        paperMotion=chartSheet.animate([
          {transform:'perspective(1250px) translateY(8px) rotateX(6deg) rotateY(-5deg)'},
          {transform:'perspective(1250px) translateY(-2px) rotateX(-1deg) rotateY(1deg)',offset:.72},
          {transform:'perspective(1250px) translateY(0) rotateX(0deg) rotateY(0deg)'}
        ],{duration:520,easing:'cubic-bezier(.22,.73,.28,1)'});
      }).observe(chart,{attributes:true,attributeFilter:['src']});
    }
    new MutationObserver(()=>{updateText();syncSheetText();if(motionOff()){hover=0;setAngle();hideFollower(true);paperMotion?.cancel()}}).observe(document.documentElement,{attributes:true,attributeFilter:['class','lang']});
    reduced.addEventListener?.('change',()=>{if(motionOff())paperMotion?.cancel()});
  };
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
