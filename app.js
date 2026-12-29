const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
let lang='pt',route=0,figure=0,motionDisabled=matchMedia('(prefers-reduced-motion: reduce)').matches;
const storyTurns=$$('.story-turn');
const texts=$$('[data-en]').map(el=>({el,pt:el.textContent,en:el.dataset.en}));
const routes=[
{pt:{title:'Software',desc:'Integrações de e-commerce e SQL: estoque, produtos e notas fiscais.',skills:['C# / ASP.NET Core','React / TypeScript','APIs REST / Git'],date:'AJD · Jul 2024 – Mar 2025',link:'Ler trajetória',href:'#trajetoria'},en:{title:'Software',desc:'E-commerce integrations and SQL: inventory, products and invoices.',skills:['C# / ASP.NET Core','React / TypeScript','REST APIs / Git'],date:'AJD · Jul 2024 – Mar 2025',link:'Read timeline',href:'#trajetoria'}},
{pt:{title:'Dados & IA',desc:'Dados ambientais, dashboards e IA aplicada.',skills:['Python / Pandas','SQL / Power BI','Pesquisa / IA aplicada'],date:'FREnTE · 2025',link:'Explorar pesquisa',href:'#trabalhos'},en:{title:'Data & AI',desc:'Environmental data, dashboards and applied AI.',skills:['Python / Pandas','SQL / Power BI','Research / applied AI'],date:'FREnTE · 2025',link:'Explore research',href:'#trabalhos'}},
{pt:{title:'Ensino',desc:'Aulas de programação e dados; orientação de projetos.',skills:['Planejamento de aulas','Orientação de projetos','Comunicação técnica'],date:'SENAI-SP · Mar 2025 – Dez 2026',link:'Ler trajetória',href:'#trajetoria'},en:{title:'Teaching',desc:'Programming and data classes; student project guidance.',skills:['Lesson planning','Project guidance','Technical communication'],date:'SENAI-SP · Mar 2025 – Dec 2026',link:'Read timeline',href:'#trajetoria'}}];
const routeArtwork=[{src:'media/illustration-software.svg',pt:'Ilustração de conexões e construção de software',en:'Illustration of software construction and connections'},{src:'media/illustration-dados.svg',pt:'Ilustração de dados ambientais e análise',en:'Illustration of environmental data and analytics'},{src:'media/illustration-ensino.svg',pt:'Ilustração de ensino e descoberta técnica',en:'Illustration of teaching and technical discovery'}];
const figures=[{src:'media/reservatorios-preview.webp',zoom:'media/reservatorios-zoom.webp',path:'fig1_volume_cascata.png',pt:['Operação de reservatórios','Comparação das séries de volume dos reservatórios da bacia.','Figura publicada: volume de reservatórios na cascata do Tietê'],en:['Reservoir operation','Volume series across reservoirs in the basin.','Published figure: Tietê cascade reservoir volumes']},{src:'media/queimadas-preview.webp',zoom:'media/queimadas-zoom.webp',path:'fig6_queimadas_corredor.png',pt:['Queimadas no corredor do Tietê','Análise de queimadas no corredor dos reservatórios.','Figura publicada: queimadas no corredor do Tietê'],en:['Wildfires along the Tietê','Wildfire pressure in the reservoir corridor.','Published figure: wildfires along the Tietê corridor']}];
const srcBase='https://github.com/viniciusjsdev/Research_FREnTE/blob/main/eda/operacao_reservatorio/figures/';
function renderRoute(n,animate=true){if(animate){selectedPaper=true;onScroll()}route=n;window.dispatchEvent(new CustomEvent('atlas-route',{detail:n}));const d=routes[n][lang];$('#atlasMap').dataset.route=n;$('#mapa').dataset.activeRoute=String(n);$('#routeNo').textContent=String(n+1).padStart(2,'0');$('#routeDate').textContent=d.date;const art=$('#routeArt');if(art){const work=routeArtwork[n];art.src=work.src;art.alt=work[lang];$('#routeArtIndex').textContent=String(n+1).padStart(2,'0')+' / 03';const panel=art.closest('.route-artwork');panel.setAttribute('aria-label',lang==='pt'?'Ilustração autoral da área selecionada':'Original illustration of the selected practice');if(animate&&!motionDisabled){panel.classList.remove('art-update');requestAnimationFrame(()=>requestAnimationFrame(()=>panel.classList.add('art-update')))}}const c=$('#routeContent');c.replaceChildren();const h=document.createElement('h2');h.textContent=d.title;const p=document.createElement('p');p.textContent=d.desc;const ul=document.createElement('ul');d.skills.forEach(s=>{let li=document.createElement('li');li.textContent=s;ul.append(li)});const a=document.createElement('a');a.href=d.href;a.textContent=d.link;c.append(h,p,ul,a);$$('[data-route-select]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.routeSelect===route)));if(animate&&!motionDisabled){c.classList.remove('route-enter');requestAnimationFrame(()=>requestAnimationFrame(()=>c.classList.add('route-enter')))}}
$$('[data-route-select]').forEach(b=>{b.addEventListener('click',()=>renderRoute(+b.dataset.routeSelect));b.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();const next=(route+(e.key==='ArrowRight'?1:2))%3;renderRoute(next);const set=b.classList.contains('map-node')?'.map-node':'.route-controls button';$$(set)[next].focus()}})});
function renderFigure(n,animate=true){figure=n;const d=figures[n],t=d[lang],img=$('#researchFigure');$('#figureTitle').textContent=t[0];$('#figureText').textContent=t[1];$('#figureSource').href=srcBase+d.path;img.alt=t[2];$$('[data-figure]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.figure===n)));if(animate&&!motionDisabled&&img.getAttribute('src')!==d.src){img.classList.add('switching');const pending=figure;setTimeout(()=>{if(pending!==figure)return;img.onload=()=>img.classList.remove('switching');img.src=d.src;if(img.complete)img.classList.remove('switching')},140)}else{if(img.getAttribute('src')!==d.src)img.src=d.src;img.classList.remove('switching')}}
$$('[data-figure]').forEach(b=>b.addEventListener('click',()=>renderFigure(+b.dataset.figure)));
$('#figureZoom').addEventListener('click',()=>{const d=figures[figure];$('#zoomTitle').textContent=d[lang][0];$('#zoomImage').src=d.zoom;$('#zoomImage').alt=d[lang][2];$('#zoomSource').href=srcBase+d.path;$('#zoomDialog').showModal()});$('#zoomClose').addEventListener('click',()=>$('#zoomDialog').close());$('#zoomDialog').addEventListener('click',e=>{if(e.target===$('#zoomDialog'))$('#zoomDialog').close()});
$('#caseToggle').addEventListener('click',()=>{const b=$('#caseToggle'),expanded=b.getAttribute('aria-expanded')==='true';b.setAttribute('aria-expanded',String(!expanded));$('#caseBody').hidden=expanded});
$('#language').addEventListener('click',()=>{lang=lang==='pt'?'en':'pt';document.documentElement.lang=lang==='pt'?'pt-BR':'en';texts.forEach(({el,pt,en})=>el.textContent=lang==='pt'?pt:en);$('#language').textContent=lang==='pt'?'EN':'PT';renderRoute(route,false);renderFigure(figure,false);setMotion(motionDisabled);$('#theme').setAttribute('aria-label',lang==='pt'?'Mudar tema':'Switch theme');$('#zoomClose').setAttribute('aria-label',lang==='pt'?'Fechar':'Close');$('#language').setAttribute('aria-label',lang==='pt'?'Switch to English':'Mudar para português');$('[data-feature-next]').setAttribute('aria-label',lang==='pt'?'Alternar apresentação':'Switch featured slide');$('.masthead nav').setAttribute('aria-label',lang==='pt'?'Navegação':'Navigation');$('.brand-home').setAttribute('aria-label',lang==='pt'?'Início':'Home');$('#zoomDialog').setAttribute('aria-label',lang==='pt'?'Figura da pesquisa':'Research figure')});
$('#theme').addEventListener('click',()=>{document.documentElement.dataset.theme=document.documentElement.dataset.theme==='dark'?'light':'dark';$('#theme').textContent=document.documentElement.dataset.theme==='dark'?'○':'●'});
function setMotion(disabled){motionDisabled=disabled;onScroll();document.documentElement.classList.toggle('motion-off',disabled);$('#motion').setAttribute('aria-label',lang==='pt'?(disabled?'Ativar animações':'Pausar animações'):(disabled?'Enable animations':'Pause animations'));$('#motion').title=$('#motion').getAttribute('aria-label');$('#motion').innerHTML=disabled?'<svg width="17" height="17" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3l8 5-8 5Z" fill="currentColor"/></svg>':'<svg width="17" height="17" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3v10M11 3v10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'}
$('#motion').addEventListener('click',()=>setMotion(!motionDisabled));matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',e=>setMotion(e.matches));
// Use layout coordinates so the rotating sheet never moves its own scroll trigger.
const paper=$('.route-artwork'), chart=$('.figure-border');
let selectedPaper=false;
function layoutTop(node){
  let y=0;
  for(let el=node;el;el=el.offsetParent)y+=el.offsetTop;
  return y-scrollY;
}
function pasteProgress(y,span){
  const t=Math.max(0,Math.min(1,(.97*innerHeight-y)/span));
  return (t*t*(3-2*t)).toFixed(4);
}
function placePrints(){
  if(motionDisabled)return;
  const top=layoutTop(paper), height=paper.offsetHeight;
  const frame=layoutTop(chart), bottom=frame+chart.offsetHeight;
  if(top>=innerHeight || top+height<0)selectedPaper=false;
  const p=selectedPaper?1:+pasteProgress(top,Math.min(innerHeight*.36,height*.9));
  const strip=Math.min(innerHeight*.17,125);
  for(const [el,key,value] of [[paper,'--paste-progress',String(p)],[chart,'--tape-top',pasteProgress(frame,strip)],[chart,'--tape-bottom',pasteProgress(bottom,strip)]]){
    if(el.style.getPropertyValue(key)!==value)el.style.setProperty(key,value);
  }
  paper.toggleAttribute('data-rolling',p<1);
}
if('ResizeObserver' in window)new ResizeObserver(onScroll).observe(document.body);
document.fonts.ready.then(onScroll);
const descriptions=[
  ['.portrait-art','Portrait of Marcos Vinícius in a graphic collage'],
  ['.feature-mural-art','Graffiti and newsprint collage for my digital notebook'],
  ['.feature-switch','Explore'],['.route-controls','Professional paths'],
  ['.visual-back img','Wildfire chart from the FREnTE study'],
  ['.visual-front img','Reservoir chart from the FREnTE study']
].map(([selector,en])=>{
  const el=$(selector),key=el.tagName==='IMG'?'alt':'aria-label';
  return {el,key,en,pt:el.getAttribute(key)};
});
$('#language').addEventListener('click',()=>{
  descriptions.forEach(item=>item.el.setAttribute(item.key,item[lang]));
  $('#theme').title=$('#theme').getAttribute('aria-label');
  onScroll();
});
let pending=false;function updateScroll(){
  pending=false;
  const root=document.documentElement, max=root.scrollHeight-innerHeight;
  const progress=String(max>0?scrollY/max:0);
  const links=$$('.masthead nav a'), threshold=innerHeight*.44;
  let current='';
  for(const link of links){
    const target=link.getAttribute('href');
    if($(target).getBoundingClientRect().top<threshold)current=target;
  }
  // Read chapter seams at the same time as existing scroll measurements. The
  // line rewinds naturally on upward scroll; the anchor never becomes hidden.
  const turns=storyTurns.map(el=>{
    const y=el.getBoundingClientRect().top;
    const progress=motionDisabled?1:Math.max(0,Math.min(1,(innerHeight*.92-y)/(innerHeight*.58)));
    return [el,progress.toFixed(3)];
  });
  // Finish measuring the sheets before changing styles or navigation state.
  placePrints();
  for(const [el,value] of turns)if(el.style.getPropertyValue('--story-progress')!==value)el.style.setProperty('--story-progress',value);
  if(root.style.getPropertyValue('--scroll')!==progress)root.style.setProperty('--scroll',progress);
  for(const link of links){
    const active=link.getAttribute('href')===current;
    link.classList.toggle('active',active);
    const previous=link.getAttribute('aria-current');
    if(active && previous!=='location')link.setAttribute('aria-current','location');
    else if(!active && previous!==null)link.removeAttribute('aria-current');
  }
}
function onScroll(){if(!pending){pending=true;requestAnimationFrame(updateScroll)}}window.addEventListener('scroll',onScroll,{passive:true});window.addEventListener('resize',onScroll);
if('IntersectionObserver'in window){document.documentElement.classList.add('js');const elements=$$('.work-title,.case-summary,.figure-explorer,.timeline article,.pub-list article,.contact-main');elements.forEach(e=>e.classList.add('reveal'));const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');io.unobserve(e.target)}}),{threshold:.08});elements.forEach(e=>io.observe(e))}
setMotion(motionDisabled);renderRoute(0,false);renderFigure(0,false);onScroll();
/* Two-state portfolio scene: the motion reveals actual content, rather than decorative orbiting objects. */
const featureWindow=$('#featureWindow');
let featureView='home';
function showFeature(view){if(!['home','work'].includes(view)||view===featureView)return;featureView=view;featureWindow.dataset.view=view;$$('[data-feature]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.feature===view)));for(const name of ['Home','Work']){const pane=$('#feature'+name),active=name.toLowerCase()===view;pane.toggleAttribute('inert',!active);pane.setAttribute('aria-hidden',String(!active))}$('.feature-next').textContent=view==='home'?'→':'←'}
$$('[data-feature]').forEach(b=>b.addEventListener('click',()=>showFeature(b.dataset.feature)));
$('[data-open-work]').addEventListener('click',()=>{showFeature('work');$('[data-feature=work]').focus({preventScroll:true})});
$('[data-feature-next]').addEventListener('click',()=>showFeature(featureView==='home'?'work':'home'));
let touchStart=null;const scene=$('.feature-slides');scene.addEventListener('touchstart',e=>{touchStart=[e.changedTouches[0].clientX,e.changedTouches[0].clientY]},{passive:true});
scene.addEventListener('touchend',e=>{if(!touchStart)return;const x=e.changedTouches[0].clientX-touchStart[0],y=e.changedTouches[0].clientY-touchStart[1];if(Math.abs(x)>65&&Math.abs(x)>Math.abs(y)*1.6)showFeature(x<0?'work':'home');touchStart=null},{passive:true});
const portrait=$('.portrait-art');if(matchMedia('(hover:hover) and (pointer:fine)').matches){portrait.addEventListener('pointermove',e=>{if(motionDisabled)return;const r=portrait.getBoundingClientRect();portrait.style.setProperty('--tilt-x',((r.top+r.height/2-e.clientY)/r.height*7)+'deg');portrait.style.setProperty('--tilt-y',((e.clientX-r.left-r.width/2)/r.width*9)+'deg')});portrait.addEventListener('pointerleave',()=>{portrait.style.setProperty('--tilt-x','0deg');portrait.style.setProperty('--tilt-y','0deg')})}
/* The paint marks reveal like an urban stencil as each section enters view. */
const painted=$$('.painted-title');if('IntersectionObserver' in window){const paintObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-painted');paintObserver.unobserve(entry.target)}}),{threshold:.25});painted.forEach(el=>paintObserver.observe(el))}else painted.forEach(el=>el.classList.add('is-painted'));

// Retain the live bilingual heading if the drawing fails to load.
for(const heading of $$('.grafite')){
  Promise.all([...heading.querySelectorAll('img')].map(image=>image.decode()))
    .then(()=>heading.classList.add('ready')).catch(()=>{});
}
