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
      const en=document.documentElement.lang.toLowerCase().startsWith('en');
      edition.textContent=en?'INK / 001':'TINTA / 001';
      hint.textContent=support?(en?'Turn the can · detail':'Gire a lata · detalhe'):(en?'Digital mural':'Mural digital');
      control.setAttribute('aria-label',en?'Turn the three-dimensional spray paint can':'Girar a lata de tinta tridimensional');
      control.title=en?'Turn the can':'Girar a lata';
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
    new MutationObserver(()=>{updateText();if(motionOff()){hover=0;setAngle()}}).observe(document.documentElement,{attributes:true,attributeFilter:['class','lang']});
  };
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
