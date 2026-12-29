import * as THREE from './vendor/three.module.js';
const map=document.querySelector('#atlasMap'),mount=document.querySelector('#orbitStage');
let renderer;
try { renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'}); }
catch(e){ console.info('GPU unavailable: using the software-projected 3D renderer.'); startSoftware(); }
if(renderer){
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.32;mount.append(renderer.domElement);
  renderer.domElement.setAttribute('aria-hidden','true');
  const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(37,1,.1,70);
  camera.position.set(0,0,10.9);camera.lookAt(0,0,0);
  const ambient=new THREE.HemisphereLight(0xffffff,0x645548,2.2),key=new THREE.DirectionalLight(0xfff7e7,2.6),fill=new THREE.DirectionalLight(0xa9e6d5,1.1);
  key.position.set(-3,5,6);fill.position.set(5,-3,3);scene.add(ambient,key,fill);
  const sculpture=new THREE.Group();scene.add(sculpture);
  const core=new THREE.Group();scene.add(core);
  const colorDark=new THREE.Color('#132320'),colorPaper=new THREE.Color('#f3f0e8');
  const darkMat=new THREE.MeshStandardMaterial({color:colorDark,metalness:.3,roughness:.38});
  const bezelMat=new THREE.MeshStandardMaterial({color:'#c45f3c',metalness:.62,roughness:.29});
  const plate=new THREE.Mesh(new THREE.CylinderGeometry(1.04,1.04,.22,72),darkMat);plate.rotation.x=Math.PI/2;core.add(plate);
  const bezel=new THREE.Mesh(new THREE.TorusGeometry(1.01,.045,12,96),bezelMat);bezel.position.z=.145;core.add(bezel);
  const portraitMaterial=new THREE.MeshBasicMaterial({color:0xffffff});
  const portrait=new THREE.Mesh(new THREE.CircleGeometry(.955,96),portraitMaterial);portrait.position.z=.155;core.add(portrait);
  const pic=new Image();pic.src='portrait.png';pic.onload=()=>{const cv=document.createElement('canvas');cv.width=cv.height=768;const ctx=cv.getContext('2d');const side=Math.min(pic.width,pic.height*.85);const sx=(pic.width-side)/2,sy=Math.max(0,pic.height*.045);ctx.fillStyle='#f8f6f1';ctx.fillRect(0,0,768,768);ctx.drawImage(pic,sx,sy,side,side,0,0,768,768);const texture=new THREE.CanvasTexture(cv);texture.colorSpace=THREE.SRGBColorSpace;portraitMaterial.map=texture;portraitMaterial.needsUpdate=true;renderOnce();};
  const ringSpecs=[
    {radius:2.08,rx:.23,ry:-.28,rz:.18,theta:Math.PI*.95,geom:new THREE.BoxGeometry(.37,.37,.37)},
    {radius:2.38,rx:-.52,ry:.18,rz:-.27,theta:.72,geom:new THREE.OctahedronGeometry(.29,0)},
    {radius:2.55,rx:.53,ry:.28,rz:.12,theta:-1.02,geom:new THREE.CylinderGeometry(.22,.27,.38,6)}
  ];
  const routes=ringSpecs.map((spec,i)=>{
    const g=new THREE.Group();g.rotation.set(spec.rx,spec.ry,spec.rz);sculpture.add(g);
    const lineMat=new THREE.MeshStandardMaterial({color:'#1f6b63',metalness:.35,roughness:.38,transparent:true,opacity:.77});
    const ring=new THREE.Mesh(new THREE.TorusGeometry(spec.radius,.035,10,128),lineMat);g.add(ring);
    const nodeMat=new THREE.MeshStandardMaterial({color:'#c45f3c',metalness:.32,roughness:.35});
    const node=new THREE.Mesh(spec.geom,nodeMat);node.position.set(Math.cos(spec.theta)*spec.radius, Math.sin(spec.theta)*spec.radius,0);node.rotation.set(.3,.6,.2);g.add(node);
    const dot=new THREE.Mesh(new THREE.SphereGeometry(.052,12,8),new THREE.MeshBasicMaterial({color:'#e6a388'}));dot.position.set(spec.radius,0,0);g.add(dot);
    return {g,ring,lineMat,node,nodeMat,dot,spec};
  });
  const starGeo=new THREE.SphereGeometry(.027,8,6),starMat=new THREE.MeshStandardMaterial({color:'#1f6b63',transparent:true,opacity:.35});
  for(let i=0;i<12;i++){const phi=i*Math.PI*2/12;const point=new THREE.Mesh(starGeo,starMat);point.position.set(2.85*Math.cos(phi),2.85*Math.sin(phi),-.9);scene.add(point);}
  let active=Number(map.dataset.route||0),dragging=false,dragStart={x:0,y:0},targetX=.06,targetY=.0,rotX=targetX,rotY=targetY,scrollVisible=true,alive=true,frame=0;
  const labels=[...map.querySelectorAll('.map-node')];const pointerVectors=new THREE.Vector3();
  function setTheme(){const dark=document.documentElement.dataset.theme==='dark';renderer.toneMappingExposure=dark?1.1:1.27;bezelMat.color.set(dark?'#f08a61':'#c45f3c');darkMat.color.set(dark?'#192e28':'#17201e');starMat.color.set(dark?'#62c4b4':'#1f6b63');for(let i=0;i<routes.length;i++){const t=routes[i];t.lineMat.color.set(i===active?(dark?'#f08a61':'#c45f3c'):(dark?'#62c4b4':'#1f6b63'));t.nodeMat.color.set(i===active?(dark?'#f08a61':'#c45f3c'):(dark?'#79bca8':'#1f6b63'));t.lineMat.opacity=i===active?1:.58;}requestAnimationFrame(renderOnce)}
  function updateActive(n){active=n;setTheme();routes.forEach((r,i)=>r.node.scale.setScalar(i===active?1.35:1));}
  function resize(){const w=mount.clientWidth,h=mount.clientHeight;if(w&&h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.position.z=w/h<1.25?Math.max(12,10.8/(w/h)):10.9;camera.updateProjectionMatrix();renderOnce();}}
  function renderOnce(){if(!alive)return;renderer.render(scene,camera);const w=mount.clientWidth,h=mount.clientHeight;for(let i=0;i<routes.length;i++){const r=routes[i],button=labels[i];if(!button)continue;r.node.getWorldPosition(pointerVectors);pointerVectors.project(camera);let x=(pointerVectors.x*.5+.5)*w, y=(-pointerVectors.y*.5+.5)*h;const half=button.offsetWidth/2+6;x=Math.max(half,Math.min(w-half,x));y=Math.max(24,Math.min(h-24,y-23));button.style.left=x+'px';button.style.top=y+'px';}}
  const clock=new THREE.Clock();
  function animate(){if(!alive)return;frame=requestAnimationFrame(animate);if(!scrollVisible)return;const still=document.documentElement.classList.contains('motion-off')||matchMedia('(prefers-reduced-motion: reduce)').matches;const t=clock.getElapsedTime();if(still&&!dragging)return;rotX+=(targetX-rotX)*.08;rotY+=(targetY-rotY)*.08;sculpture.rotation.x=rotX+(still?0:Math.sin(t*.47)*.10);sculpture.rotation.y=rotY+(still?0:Math.sin(t*.35)*.18);sculpture.rotation.z=still?0:Math.sin(t*.4)*.055;for(let i=0;i<routes.length;i++){const r=routes[i],q=t*.3+i*2.1;r.dot.position.set(Math.cos(q)*r.spec.radius,Math.sin(q)*r.spec.radius,0);r.node.rotation.y=t*.28+i*.4;}renderOnce();}
  map.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;dragging=true;dragStart={x:e.clientX,y:e.clientY};map.classList.add('dragging');try{map.setPointerCapture(e.pointerId)}catch{};});
  map.addEventListener('pointermove',e=>{if(!dragging)return;const dx=e.clientX-dragStart.x,dy=e.clientY-dragStart.y;targetY=THREE.MathUtils.clamp(targetY+dx*.006,-.75,.75);targetX=THREE.MathUtils.clamp(targetX+(e.pointerType==='touch'?0:dy*.005),-.48,.48);dragStart={x:e.clientX,y:e.clientY};if(document.documentElement.classList.contains('motion-off')){rotX=targetX;rotY=targetY;sculpture.rotation.x=rotX;sculpture.rotation.y=rotY;renderOnce();}});
  const end=()=>{dragging=false;map.classList.remove('dragging')};map.addEventListener('pointerup',end);map.addEventListener('pointercancel',end);map.addEventListener('lostpointercapture',end);
  window.addEventListener('atlas-route',e=>updateActive(Number(e.detail)));new MutationObserver(setTheme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','class']});new ResizeObserver(resize).observe(mount);new IntersectionObserver(es=>{scrollVisible=es[0].isIntersecting;if(scrollVisible)renderOnce()},{threshold:.01}).observe(map);
  renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();alive=false;cancelAnimationFrame(frame);map.classList.remove('orbital-ready');mount.replaceChildren();startSoftware();});
  map.classList.add('orbital-ready');setTheme();updateActive(active);resize();animate();
}

/* CPU renderer: the same three-dimensional orbit geometry projected onto Canvas.
   It deliberately works with WebGL unavailable, including low-power mobile devices. */
function startSoftware(){
 const c=document.createElement('canvas'),ctx=c.getContext('2d',{alpha:true});if(!ctx)return;mount.replaceChildren(c);c.setAttribute('aria-hidden','true');
 const labels=[...map.querySelectorAll('.map-node')],photo=new Image();photo.src='portrait.png';
 const specs=[{r:2.08,rx:.28,ry:-.28,rz:.18,theta:Math.PI*.94},{r:2.38,rx:-.54,ry:.16,rz:-.26,theta:.76},{r:2.55,rx:.55,ry:.3,rz:.12,theta:-1.02}];
 const V=(x,y,z=0)=>new THREE.Vector3(x,y,z),E=new THREE.Euler();
 let w=0,h=0,dpr=1,active=Number(map.dataset.route||0),dragging=false,last={x:0,y:0},rx=.15,ry=.12,tx=rx,ty=ry,visible=true,raf=0,stamp=0;
 let theme={bg:'#ebe5d9',fg:'#17201e',accent:'#c45f3c',secondary:'#1f6b63',edge:'#bdb4a6'};
 function setColors(){const dark=document.documentElement.dataset.theme==='dark';theme=dark?{bg:'#10201d',fg:'#f3efe6',accent:'#f08a61',secondary:'#62c4b4',edge:'#426057'}:{bg:'#ebe5d9',fg:'#17201e',accent:'#c45f3c',secondary:'#1f6b63',edge:'#bdb4a6'};draw(performance.now())}
 const isPaused=()=>document.documentElement.classList.contains('motion-off')||matchMedia('(prefers-reduced-motion: reduce)').matches;
 function resize(){w=mount.clientWidth;h=mount.clientHeight;dpr=Math.min(devicePixelRatio||1,1.7);if(!w||!h)return;c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);draw(performance.now())}
 function objectPoint(v,s,time){const local=E.set(s.rx,s.ry,s.rz,'XYZ');v.applyEuler(local);const g=E.set(rx+(isPaused()?0:Math.sin(time*.00048)*.10),ry+(isPaused()?0:Math.sin(time*.00034)*.16),isPaused()?0:Math.sin(time*.00041)*.055,'XYZ');return v.applyEuler(g)}
 function proj(v){const fit=Math.min(w/6.8,h/5.65),persp=9.5/(9.5-v.z);return{id:v.z,x:w*.5+v.x*fit*persp,y:h*.5-v.y*fit*persp,s:fit*persp}}
 function strokeLine(a,b,color,width,alpha){ctx.globalAlpha=alpha;ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();ctx.globalAlpha=1}
 function faceColor(hex,light){let v=parseInt(hex.slice(1),16);return '#'+[v>>16&255,v>>8&255,v&255].map(n=>Math.round(Math.max(0,Math.min(255,n*light+(light>1?(light-1)*45:0)))).toString(16).padStart(2,'0')).join('')}
 function shapeAt(point,index,time){const p=point.clone(),size=index===active?.31:.24;let vertices=[],faces=[];
   if(index===0){vertices=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];faces=[[0,1,2,3],[4,7,6,5],[0,4,5,1],[3,2,6,7],[0,3,7,4],[1,5,6,2]]}
   if(index===1){vertices=[[0,1.4,0],[1,0,0],[0,0,1],[-1,0,0],[0,0,-1],[0,-1.4,0]];faces=[[0,1,2],[0,2,3],[0,3,4],[0,4,1],[5,2,1],[5,3,2],[5,4,3],[5,1,4]]}
   if(index===2){for(let i=0;i<6;i++){let a=i*Math.PI/3;vertices.push([Math.cos(a),-.8,Math.sin(a)])}for(let i=0;i<6;i++){let a=i*Math.PI/3;vertices.push([Math.cos(a)*.8,.8,Math.sin(a)*.8])}faces.push([5,4,3,2,1,0],[6,7,8,9,10,11]);for(let i=0;i<6;i++)faces.push([i,(i+1)%6,(i+1)%6+6,i+6])}
   let angle=isPaused()?index*.28:time*.00035+index*.45,rot=E.set(.25+rx,angle+ry,.17,'XYZ');
   const vs=vertices.map(v=>V(v[0]*size,v[1]*size,v[2]*size).applyEuler(rot).add(p));
   const list=faces.map(f=>({f,depth:f.reduce((a,i)=>a+vs[i].z,0)/f.length})).sort((a,b)=>a.depth-b.depth);
   let color=index===active?theme.accent:theme.secondary;
   list.forEach(({f})=>{const a=vs[f[0]],b=vs[f[1]],cc=vs[f[2]],normal=b.clone().sub(a).cross(cc.clone().sub(a)).normalize();const light=.76+Math.max(0,normal.dot(V(-.4,.65,.6).normalize()))*.55;ctx.fillStyle=faceColor(color,light);ctx.strokeStyle=theme.bg;ctx.lineWidth=.65;ctx.beginPath();f.forEach((i,j)=>{const q=proj(vs[i]);j?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y)});ctx.closePath();ctx.fill();ctx.stroke()});
 }
 function portraitDisc(){const center=proj(V(0,0,.16)),r=center.s*1.02;ctx.save();ctx.shadowColor='rgba(0,0,0,.20)';ctx.shadowBlur=r*.13;ctx.shadowOffsetY=r*.10;ctx.fillStyle=theme.fg;ctx.beginPath();ctx.ellipse(center.x,center.y+r*.04,r+4,r+5,0,0,Math.PI*2);ctx.fill();ctx.restore();ctx.fillStyle=theme.bg;ctx.strokeStyle=theme.accent;ctx.lineWidth=4;ctx.beginPath();ctx.arc(center.x,center.y,r,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.save();ctx.beginPath();ctx.arc(center.x,center.y,r-7,0,Math.PI*2);ctx.clip();ctx.fillStyle='#f8f6f1';ctx.fillRect(center.x-r,center.y-r,r*2,r*2);if(photo.complete&&photo.naturalWidth){let side=Math.min(photo.naturalWidth,photo.naturalHeight*.85),sx=(photo.naturalWidth-side)/2,sy=photo.naturalHeight*.045;ctx.drawImage(photo,sx,sy,side,side,center.x-r,center.y-r,r*2,r*2)}ctx.restore();}
 function draw(time){if(!w||!h)return;ctx.clearRect(0,0,w,h);const segments=[],nodes=[],dots=[];specs.forEach((s,i)=>{let pts=[];for(let k=0;k<=110;k++){let a=k*Math.PI*2/110;pts.push(objectPoint(V(s.r*Math.cos(a),s.r*Math.sin(a)),s,time))}for(let k=1;k<pts.length;k++)segments.push({a:proj(pts[k-1]),b:proj(pts[k]),z:(pts[k-1].z+pts[k].z)/2,i});nodes.push(objectPoint(V(s.r*Math.cos(s.theta),s.r*Math.sin(s.theta)),s,time));const an=isPaused()?i*2.2:time*.00025+i*2.1;dots.push(objectPoint(V(s.r*Math.cos(an),s.r*Math.sin(an)),s,time))});
   segments.sort((a,b)=>a.z-b.z);function rings(front){segments.filter(seg=>front?seg.z>.22:seg.z<=.22).forEach(seg=>{const color=seg.i===active?theme.accent:theme.secondary;const width=(seg.i===active?3.2:2.0)*(0.91+Math.max(-.15,seg.z*.075));strokeLine(seg.a,seg.b,color,width,seg.z<-.35?.40:seg.i===active?.98:.74)})}
   rings(false);portraitDisc();rings(true);
   dots.forEach((p,i)=>{let q=proj(p);ctx.fillStyle=i===active?theme.accent:theme.secondary;ctx.beginPath();ctx.arc(q.x,q.y,i===active?4.4:3,0,Math.PI*2);ctx.fill()});
   nodes.map((p,i)=>({p,i})).sort((a,b)=>a.p.z-b.p.z).forEach(({p,i})=>shapeAt(p,i,time));
   nodes.forEach((p,i)=>{const b=labels[i];if(!b)return;const q=proj(p),half=b.offsetWidth/2+8;let x=Math.max(half,Math.min(w-half,q.x)),y=Math.max(22,Math.min(h-22,q.y-28));b.style.left=x+'px';b.style.top=y+'px';});
 }
 function loop(time){raf=requestAnimationFrame(loop);if(!visible)return;if(time-stamp<30)return;stamp=time;if(isPaused()&&!dragging)return;rx+=(tx-rx)*.10;ry+=(ty-ry)*.10;draw(time)}
 map.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;dragging=true;last={x:e.clientX,y:e.clientY};map.classList.add('dragging');try{map.setPointerCapture(e.pointerId)}catch{}});
 map.addEventListener('pointermove',e=>{if(!dragging)return;tx=THREE.MathUtils.clamp(tx+(e.clientX-last.x)*.007,-.9,.9);ty=THREE.MathUtils.clamp(ty+(e.clientX-last.x)*.009,-.9,.9);if(e.pointerType!=='touch')tx=THREE.MathUtils.clamp(tx+(e.clientY-last.y)*.004,-.7,.7);last={x:e.clientX,y:e.clientY};if(isPaused()){rx=tx;ry=ty;draw(performance.now())}});
 const end=()=>{dragging=false;map.classList.remove('dragging')};['pointerup','pointercancel','lostpointercapture'].forEach(n=>map.addEventListener(n,end));
 window.addEventListener('atlas-route',e=>{active=Number(e.detail);draw(performance.now())});new MutationObserver(setColors).observe(document.documentElement,{attributes:true,attributeFilter:['class','data-theme']});new ResizeObserver(resize).observe(mount);new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible)draw(performance.now())},{threshold:.01}).observe(map);photo.onload=()=>draw(performance.now());map.classList.add('orbital-ready','software-3d');setColors();resize();raf=requestAnimationFrame(loop);
}
