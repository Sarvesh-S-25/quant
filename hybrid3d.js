// One 3D scene with both machines on one loop. It reads the loop state (S, G, CZ, MAXC, cfg, bits)
// from the page script and shows each step of Max-Cut being solved where it physically happens.
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';

const host=document.getElementById('hy3d'),labs=document.getElementById('hyLabels');
const reduceM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const COL={cl:'#4aa8ff',qu:'#b48cff',ok:'#3ddc84',warm:'#ff8a3d',gold:'#ffd23f',ink:'#eeeff1',mute:'#9a9ea6'};

/* ---------------- renderer, scene, post ---------------- */
const R3=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
R3.setPixelRatio(Math.min(devicePixelRatio,1.5));R3.toneMapping=THREE.ACESFilmicToneMapping;R3.toneMappingExposure=1.1;
R3.shadowMap.enabled=true;R3.shadowMap.type=THREE.PCFSoftShadowMap;host.prepend(R3.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color('#0b0d11');scene.fog=new THREE.Fog('#0b0d11',14,28);
scene.environment=new THREE.PMREMGenerator(R3).fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=.75;
const cam=new THREE.PerspectiveCamera(34,1,.05,80);
const ctl=new OrbitControls(cam,R3.domElement);
Object.assign(ctl,{enableDamping:true,dampingFactor:.08,enablePan:false,minDistance:3,maxDistance:15,maxPolarAngle:Math.PI*.49});
const key=new THREE.DirectionalLight('#fff4e6',2.3);key.position.set(-3,8,6);key.castShadow=true;key.shadow.mapSize.set(2048,2048);
Object.assign(key.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:1,far:22});key.shadow.bias=-.0004;key.shadow.normalBias=.02;
const rim=new THREE.DirectionalLight('#7fb8ff',1.1);rim.position.set(4,4,-6);
scene.add(key,rim,new THREE.HemisphereLight('#c8d4ff','#1a120c',.3));
const composer=new EffectComposer(R3);composer.addPass(new RenderPass(scene,cam));
const bloom=new UnrealBloomPass(new THREE.Vector2(256,256),.55,.45,1.0);composer.addPass(bloom);composer.addPass(new OutputPass());

/* ---------------- helpers ---------------- */
const M=(c,o={})=>new THREE.MeshPhysicalMaterial({color:c,roughness:.5,...o});
const glowM=(c,i=2)=>new THREE.MeshStandardMaterial({color:'#000',emissive:c,emissiveIntensity:i,roughness:.4});
const add=(p,g,m,x=0,y=0,z=0,r)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);if(r)o.rotation.set(...r);o.castShadow=true;o.receiveShadow=true;p.add(o);return o};
const box=(p,w,h,d,m,x,y,z,r)=>add(p,new THREE.BoxGeometry(w,h,d),m,x,y,z,r);
const rbox=(p,w,h,d,rad,m,x,y,z,r)=>add(p,new RoundedBoxGeometry(w,h,d,3,rad),m,x,y,z,r);
const cyl=(p,r,h,m,x,y,z,seg=32,rot)=>add(p,new THREE.CylinderGeometry(r,r,h,seg),m,x,y,z,rot);
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
function ctex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
const txt=(x,s,px,py,size,col='#e6e8ec',w=700,al='center',font='Inter, Arial, sans-serif')=>{x.fillStyle=col;x.font=`${w} ${size}px ${font}`;x.textAlign=al;x.textBaseline='middle';x.fillText(s,px,py)};
const mt={dark:M('#1c1f25',{metalness:.6,roughness:.4}),black:M('#0f1013',{roughness:.6}),steel:M('#c3c8ce',{metalness:1,roughness:.3}),
  alu:M('#b9bfc7',{metalness:1,roughness:.35}),gold:M('#e2b257',{metalness:1,roughness:.22}),copper:M('#d08350',{metalness:1,roughness:.25}),
  g10:M('#d8c98a',{roughness:.6}),coax:M('#d0d4da',{metalness:.9,roughness:.25}),
  glass:M('#9fc4ff',{transparent:true,opacity:.08,roughness:.05,metalness:0,depthWrite:false}),
  shield:M('#c9ced5',{metalness:1,roughness:.3,transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false})};

/* ---------------- floor ---------------- */
add(scene,new THREE.CircleGeometry(10,64),M('#111318',{roughness:.92}),0,0,0,[-Math.PI/2,0,0]).castShadow=false;
const grid=new THREE.GridHelper(20,40,'#1e2129','#171a20');grid.position.y=.002;scene.add(grid);
const under=(x,c)=>{const m=glowM(c,.4);add(scene,new THREE.TorusGeometry(1.15,.012,8,96),m,x,.01,0,[Math.PI/2,0,0]);return m};
const ringC=under(-2.9,COL.cl),ringQ=under(2.9,COL.qu);

/* ---------------- textures ---------------- */
const pcbTex=ctex(512,560,(x,w,h)=>{x.fillStyle='#0d2a1e';x.fillRect(0,0,w,h);x.strokeStyle='#c9a24a88';x.lineWidth=2;
  for(let i=0;i<70;i++){let px=Math.random()*w,py=Math.random()*h;x.beginPath();x.moveTo(px,py);for(let k=0;k<4;k++){Math.random()<.5?px+=(Math.random()-.5)*160:py+=(Math.random()-.5)*160;x.lineTo(px,py)}x.stroke()}
  x.fillStyle='#1a1d22';x.fillRect(150,120,170,170);txt(x,'SOCKET',235,205,20,'#555')});
const label=(lines,{w=512,h=160,bg='#15171c',fg='#d7dadf',sizes=[56,24]}={})=>ctex(w,h,x=>{x.fillStyle=bg;x.fillRect(0,0,w,h);lines.forEach((s,i)=>txt(x,s,w/2,h/2+(i-(lines.length-1)/2)*sizes[0]*.9,sizes[Math.min(i,sizes.length-1)],fg))});
const chipTex=ctex(512,512,(x,w,h)=>{x.fillStyle='#1b1410';x.fillRect(0,0,w,h);x.fillStyle='#c9a24a';for(let i=0;i<12;i++){x.fillRect(30+i*39,10,22,30);x.fillRect(30+i*39,h-40,22,30);x.fillRect(10,30+i*39,30,22);x.fillRect(w-40,30+i*39,30,22)}
  x.fillStyle='#2a2f3a';x.fillRect(70,70,w-140,h-140);x.strokeStyle='#8aa0c0';x.lineWidth=2;x.strokeRect(70,70,w-140,h-140)});

/* ---------------- classical machine (tower with a glass side) ---------------- */
const gc=new THREE.Group();gc.position.set(-2.9,0,0);scene.add(gc);
const W=1.5,H=1.75,D=.85;
rbox(gc,W,.06,D,.02,mt.dark,0,.03,0);box(gc,W,.05,D,mt.dark,0,H-.025,0);box(gc,W,H,.04,mt.dark,0,H/2,-D/2);
box(gc,.05,H,D,mt.dark,-W/2,H/2,0);box(gc,.05,H,D,mt.dark,W/2,H/2,0);
add(gc,new THREE.PlaneGeometry(W-.06,H-.1),mt.glass,0,H/2,D/2).castShadow=false;
add(gc,new THREE.PlaneGeometry(1.15,1.26),M('#fff',{map:pcbTex,roughness:.6}),-.1,1.0,-D/2+.022);
box(gc,.26,.26,.03,mt.steel,-.13,1.2,-D/2+.04);
const pump=cyl(gc,.13,.09,mt.black,-.13,1.2,-D/2+.1,40,[Math.PI/2,0,0]);
const cpuRing=glowM(COL.cl,1);add(gc,new THREE.TorusGeometry(.115,.012,8,48),cpuRing,-.13,1.2,-D/2+.146);
add(gc,new THREE.CircleGeometry(.09,40),M('#fff',{map:label(['CPU'],{w:256,h:256,sizes:[90],bg:'#0f1013',fg:'#cfd4da'}),roughness:.3}),-.13,1.2,-D/2+.147);
const ramLeds=[];for(let i=0;i<4;i++){box(gc,.035,.4,.05,mt.black,.24+i*.07,1.2,-D/2+.06);const m=glowM(COL.cl,1.2);ramLeds.push(m);box(gc,.035,.03,.052,m,.24+i*.07,1.415,-D/2+.06)}
// radiator + fans at the top, hoses to the pump
box(gc,W-.3,.07,.34,mt.dark,0,H-.1,-.12);
const fans=[];
function fan(p,x,y,z,s,rx=0){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.x=rx;p.add(g);add(g,new THREE.TorusGeometry(s*.48,s*.04,8,40),mt.black);
  const r=new THREE.Group();g.add(r);add(r,new THREE.CylinderGeometry(s*.13,s*.13,s*.06,24),mt.black,0,0,0,[Math.PI/2,0,0]);
  for(let k=0;k<7;k++){const b=new THREE.Mesh(new THREE.BoxGeometry(s*.3,s*.02,s*.16),mt.black);b.position.set(Math.cos(k/7*Math.PI*2)*s*.28,Math.sin(k/7*Math.PI*2)*s*.28,0);b.rotation.set(.45,0,k/7*Math.PI*2);r.add(b)}
  fans.push(r);return g}
fan(gc,-.33,H-.19,-.12,.3,Math.PI/2);fan(gc,.33,H-.19,-.12,.3,Math.PI/2);
const hose=(pts)=>add(gc,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>V(...p))),40,.018,8),mt.black);
hose([[-.2,1.26,-D/2+.1],[-.25,1.45,-.1],[-.45,H-.15,-.05]]);hose([[-.06,1.26,-D/2+.1],[-.02,1.45,-.1],[.1,H-.15,-.05]]);
// GPU
rbox(gc,1.0,.13,.34,.015,mt.dark,-.1,.68,-D/2+.21);
add(gc,new THREE.PlaneGeometry(.96,.3),M('#fff',{map:label(['GPU','optimizer maths · statistics'],{w:640,h:200,sizes:[70,26],bg:'#1c1f25'}),roughness:.4,metalness:.4}),-.1,.746,-D/2+.21,[-Math.PI/2,0,0]);
const gpuStrip=glowM(COL.cl,1.2);box(gc,.9,.016,.01,gpuStrip,-.1,.66,-D/2+.385);
// PSU shroud with name, front LED edges
box(gc,W-.12,.3,D-.1,mt.dark,0,.21,0);
add(gc,new THREE.PlaneGeometry(1.0,.2),M('#fff',{map:label(['CLASSICAL'],{w:640,h:128,sizes:[64],bg:'#1c1f25',fg:'#9fc6ff'}),roughness:.5}),0,.22,D/2-.049);
const cLed=glowM(COL.cl,1.2);[-W/2+.03,W/2-.03].forEach(x=>box(gc,.012,H-.12,.012,cLed,x,H/2,D/2-.01));

/* ---------------- quantum machine (dilution fridge chandelier) ---------------- */
const gq=new THREE.Group();gq.position.set(2.9,0,0);scene.add(gq);
[[-.72,-.55],[.72,-.55],[-.72,.55],[.72,.55]].forEach(([a,b])=>box(gq,.05,2.15,.05,mt.alu,a,1.075,b));
cyl(gq,.76,.05,mt.steel,0,2.12,0,64);cyl(gq,.1,.32,mt.steel,0,2.3,-.05,24);cyl(gq,.13,.05,mt.alu,0,2.47,-.05,24);
add(gq,new THREE.CylinderGeometry(.72,.72,1.8,64,1,true,Math.PI/2,Math.PI),mt.shield,0,1.2,0).castShadow=false;
const PLQ=[[1.95,.6],[1.68,.53],[1.43,.47],[1.2,.41],[.98,.36]],plateRings=[];
PLQ.forEach(([y,r],i)=>{cyl(gq,r,.03,mt.gold,0,y,0,64);const m=glowM(COL.qu,.2);plateRings.push(m);add(gq,new THREE.TorusGeometry(r,.008,8,72),m,0,y,0,[Math.PI/2,0,0]);
  const prev=i?PLQ[i-1]:[2.1,.66];for(let k=0;k<3;k++){const a=k*2.094+.5;add(gq,new THREE.TubeGeometry(new THREE.LineCurve3(V(Math.sin(a)*prev[1]*.82,prev[0],Math.cos(a)*prev[1]*.82),V(Math.sin(a)*r*.82,y,Math.cos(a)*r*.82)),2,.012,6),mt.g10)}});
cyl(gq,.1,.12,mt.copper,0,.9,0,32);cyl(gq,.03,.22,mt.copper,0,.73,0,16);
rbox(gq,.36,.36,.07,.02,mt.copper,0,.46,0);
add(gq,new THREE.PlaneGeometry(.28,.28),M('#fff',{map:chipTex,roughness:.3,metalness:.3}),0,.46,.036).castShadow=false;
const coaxCurves=[];[-.24,-.08,.08,.24].forEach((o,k)=>{const pts=[V(o,2.14,-.18)];PLQ.forEach(([y])=>pts.push(V(o*.9,y-.02,-.16+k*.02)));pts.push(V(o*.3,.72,-.06),V(o*.25,.5,-.02));
  const c=new THREE.CatmullRomCurve3(pts);coaxCurves.push(c);add(gq,new THREE.TubeGeometry(c,80,.008,6),mt.coax);
  PLQ.slice(1).forEach(([y])=>cyl(gq,.018,.05,mt.gold,o*.9,y-.05,-.16+k*.02,12))});
add(gq,new THREE.PlaneGeometry(1.2,.2),M('#fff',{map:label(['QUANTUM · 10 mK'],{w:640,h:110,sizes:[54],bg:'#1c1f25',fg:'#d4c2ff'}),roughness:.5}),0,.13,.6).rotation.x=-.3;

/* ---------------- the cable between them ---------------- */
const cOut=new THREE.CatmullRomCurve3([V(-2.5,1.76,.12),V(-2.25,2.25,.16),V(0,2.62,.3),V(2.3,2.3,.16),V(2.72,2.15,.12)]);
const cBack=new THREE.CatmullRomCurve3([V(2.72,2.15,-.08),V(2.3,2.38,-.08),V(0,2.75,0),V(-2.25,2.35,-.08),V(-2.5,1.76,-.08)]);
add(scene,new THREE.TubeGeometry(cOut,120,.028,10),M('#24476e',{roughness:.5}));
add(scene,new THREE.TubeGeometry(cBack,120,.028,10),M('#1f5a3a',{roughness:.5}));
function packets(n,c,r=.045){const m=new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(3),toneMapped:false});const im=new THREE.InstancedMesh(new THREE.SphereGeometry(r,12,10),m,n);im.frustumCulled=false;scene.add(im);return im}
const pOut=packets(6,COL.cl),pBack=packets(6,COL.ok),pCoax=packets(8,COL.warm,.022);
const d3=new THREE.Object3D();
function movePackets(im,curve,k,on,map=p=>p){const n=im.count;for(let i=0;i<n;i++){const u=k*1.25-i*.06,vis=on&&u>0&&u<1;d3.position.copy(vis?map(curve.getPointAt(Math.min(1,Math.max(0,u)))):V(0,-9,0));d3.scale.setScalar(vis?1-i*.1:0);d3.updateMatrix();im.setMatrixAt(i,d3.matrix)}im.instanceMatrix.needsUpdate=true}

/* ---------------- floating holographic panels ---------------- */
function holo(x,y,ry,col){const c=document.createElement('canvas');c.width=760;c.height=470;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(1.78,1.1),new THREE.MeshBasicMaterial({map:t,transparent:true,toneMapped:false,depthWrite:false,side:THREE.DoubleSide}));
  mesh.position.set(x,y,.05);mesh.rotation.y=ry;scene.add(mesh);return {c,x:c.getContext('2d'),t,col,mesh}}
const hC=holo(-2.9,2.98,.18,COL.cl),hQ=holo(2.9,2.98,-.18,COL.qu);
function frameH(h,title,sub){const x=h.x,w=h.c.width,H=h.c.height;x.clearRect(0,0,w,H);x.fillStyle='rgba(8,14,24,.84)';x.beginPath();x.roundRect(4,4,w-8,H-8,22);x.fill();
  x.strokeStyle=h.col;x.lineWidth=4;x.stroke();txt(x,title,28,40,26,h.col,800,'left');txt(x,sub,w-28,40,21,COL.mute,600,'right')}
const band=(x,y,h,on,col)=>{if(on){x.fillStyle=col+'2e';x.beginPath();x.roundRect(16,y,728,h,12);x.fill()}};
const mono='JetBrains Mono, ui-monospace, monospace';

/* ---------------- the Max-Cut graph, floating between the machines ---------------- */
const gg=new THREE.Group();gg.position.set(0,1.22,.35);scene.add(gg);
let gKey='',nodes=[],edges=[],qbits=[],nodePos=[];
const nodeMat=()=>new THREE.MeshStandardMaterial({color:'#3a3f48',emissive:'#000',roughness:.35,metalness:.1});
function buildGraph(){gg.clear();qbits.forEach(q=>q.parent.remove(q));nodes=[];edges=[];qbits=[];nodePos=[];const n=G.n,r=.62;
  add(gg,new THREE.TorusGeometry(r+.2,.006,6,96),glowM('#ffffff',.15));
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2-Math.PI/2,p=V(Math.cos(a)*r,-Math.sin(a)*r,0);nodePos.push(p);const m=add(gg,new THREE.SphereGeometry(.105,32,24),nodeMat(),p.x,p.y,p.z);nodes.push(m);
    const q=add(gq,new THREE.SphereGeometry(.022,16,12),glowM(COL.qu,1),Math.cos(a)*.08,.46-Math.sin(a)*.08,.045);qbits.push(q)}
  for(const [i,j] of G.E){const a=nodePos[i],b=nodePos[j],d=new THREE.Vector3().subVectors(b,a),L=d.length();
    const m=new THREE.Mesh(new THREE.CylinderGeometry(.022,.022,L-.2,10),new THREE.MeshStandardMaterial({color:'#3a3f48',emissive:'#000',roughness:.4}));
    m.position.copy(a).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(V(0,1,0),d.clone().normalize());m.castShadow=true;gg.add(m);edges.push({m,i,j})}}
const cBlue=new THREE.Color(COL.cl),cWhite=new THREE.Color('#e9eef4'),cGrey=new THREE.Color('#3a3f48'),cWarm=new THREE.Color(COL.warm);
function paint(z,qPulse){nodes.forEach((m,i)=>{const one=z!=null&&(z>>i)&1;m.material.color.copy(z==null?cGrey:one?cBlue:cWhite);m.material.emissive.copy(z==null?cGrey:one?cBlue:cWhite);m.material.emissiveIntensity=z==null?0:one?.55:.12;
    qbits[i].material.emissive.copy(z==null?new THREE.Color(COL.qu):one?cBlue:cWhite);qbits[i].material.emissiveIntensity=1+qPulse*(1.5+Math.sin(performance.now()/90+i));});
  edges.forEach(e=>{const cut=z!=null&&(((z>>e.i)^(z>>e.j))&1);e.m.material.color.copy(cut?cWarm:cGrey);e.m.material.emissive.copy(cut?cWarm:cGrey);e.m.material.emissiveIntensity=cut?1.6:0;e.m.scale.x=e.m.scale.z=cut?1.25:1})}

/* ---------------- HTML labels pinned to 3D points ---------------- */
function mk(cls,html=''){const d=document.createElement('div');d.className='hl3 '+cls;d.innerHTML=html;labs.append(d);return d}
const L={c:mk('name','Classical · CPU / GPU'),q:mk('name','Quantum · QPU'),th:mk('th'),g:mk('gr'),bits:[mk('bt'),mk('bt'),mk('bt')]};
const pv=new THREE.Vector3();
function pin(el,p,show=true){if(!show){el.style.opacity=0;return}pv.copy(p).project(cam);const w=host.clientWidth,h=host.clientHeight;if(pv.z>1){el.style.opacity=0;return}
  el.style.opacity=1;el.style.transform=`translate(-50%,-50%) translate(${(pv.x+1)/2*w}px,${(1-pv.y)/2*h}px)`}

/* ---------------- camera that follows the step ---------------- */
const VIEWS={over:[V(0,3.1,8.3),V(0,1.65,0)],c:[V(-1.1,3.0,6.9),V(-2.2,1.95,0)],q:[V(1.1,3.0,6.9),V(2.2,1.95,0)],g:[V(0,2.3,5.2),V(0,1.55,0)]};
const PV={propose:'c',send:'over',run:'q',return:'over',aggregate:'c',update:'g'};
cam.position.copy(VIEWS.over[0]);ctl.target.copy(VIEWS.over[1]);
let follow=true,userT=-1e9;const fb=document.getElementById('hFollow');
fb.onclick=()=>{follow=!follow;fb.setAttribute('aria-pressed',follow);userT=-1e9};
R3.domElement.addEventListener('pointerdown',()=>{userT=performance.now()});
R3.domElement.addEventListener('wheel',()=>{userT=performance.now()},{passive:true});

/* ---------------- caption + live values panel ---------------- */
const f3=v=>v.toFixed(3),f2=v=>v.toFixed(2);
let thPrev=null,thNow=null,thKey='';
function caption(ph){const c=cfg(),th=S.callTheta||S.theta,n=G.n,E=G.E.length,last=S.last,
  top=last?[...last.counts].sort((a,b)=>b[1]-a[1]):[];
  const gs=th.g.map(f2).join(', '),bs=th.b.map(f2).join(', ');
  if(ph==='propose')return ['Step 1 of 6 · on the CPU','Propose angles',`The optimizer picks the angles to test next: γ = ${gs}, β = ${bs}${S.callLabel?` (this is ${S.callLabel})`:''}. ${c.opt==='spsa'?'SPSA tests two points on either side of the current angles to feel which way is uphill.':'Finite differences nudge one angle at a time, up and down.'}`];
  if(ph==='send')return ['Step 2 of 6 · CPU → QPU','Send the angles',`Only ${2*S.p} numbers cross the cable. The control electronics turn γ into how long the two-qubit ZZ pulses last, and β into how far the RX pulses turn each qubit.`];
  if(ph==='run')return ['Step 3 of 6 · on the QPU','Run the circuit, shot after shot',`All ${n} qubits start in an equal mix of all ${1<<n} ways to colour the graph. ${E} ZZ(γ) gates, one per edge, shift each colouring's phase by how many edges it cuts. Then ${n} RX(2β) pulses make good colourings interfere constructively. Each measurement collapses to one colouring, and this repeats ${c.shots} times. The graph flickers through the shots.`];
  if(ph==='return')return ['Step 4 of 6 · QPU → CPU','Return the bitstrings',`${last?last.shots:c.shots} bitstrings come back, one per shot. Bit i says which side node i is on (1 = blue). The commonest were ${top.slice(0,3).map(([z,k])=>`${bits(z)} ×${k}`).join(', ')}.`];
  if(ph==='aggregate'){const a=last&&last.agg,z=top[0]&&top[0][0];return ['Step 5 of 6 · on the CPU','Score each answer and average',a?`Each bitstring is scored by counting the edges it cuts, then the scores are averaged: ⟨C⟩ = ${f3(a.m)} ± ${f3(a.se)}. The most common answer, ${bits(z)}, cuts ${CZ[z]} of ${E} edges (the best possible is ${MAXC}).`:'Averaging the shots…']}
  if(ph==='update'){const h=S.hist[S.hist.length-1],p=thPrev||th,q=S.theta;return ['Step 6 of 6 · on the CPU','Move the angles uphill',`The two scores give a slope, and the optimizer steps uphill: γ ${p.g.map(f3).join(', ')} → ${q.g.map(f3).join(', ')}, β ${p.b.map(f3).join(', ')} → ${q.b.map(f3).join(', ')}.${h?` At the new angles the true expected cut is ${f2(h.exact)} of ${MAXC} (ratio ${f3(h.exact/MAXC)}).`:''} Then the loop repeats.`]}
  if(S.finished){const z=top[0]&&top[0][0];return ['Finished',CZ[z]===MAXC?'Max-Cut solved':'Close to the best cut',document.getElementById('done').textContent||'']}
  if(S.running)return ['Running fast',`Iteration ${S.it} of ${c.iters}`,'Set Animation to Slow in the Settings panel below to watch every step.'];
  if(S.it)return ['Paused',`Iteration ${S.it} of ${c.iters}`,'Press Run to continue, or Step to advance one iteration.'];
  return ['Ready','Watch Max-Cut get solved',`Press Run. Each loop has six steps, and you'll see each one here: where it happens, and which numbers change. The graph in the middle is the problem: ${n} nodes, ${E} edges, and a best possible cut of ${MAXC}.`]}
function values(){const th=S.callTheta||S.theta,last=S.last,h=S.hist[S.hist.length-1],top=last?[...last.counts].sort((a,b)=>b[1]-a[1])[0]:null;
  return [['Iteration',`${S.it} / ${cfg().iters}`],['QPU call',S.callLabel||'–'],['γ sent',th.g.map(f3).join(', ')],['β sent',th.b.map(f3).join(', ')],['Shots',last?String(last.shots):'–'],
    ['Last ⟨C⟩ from shots',last&&last.agg?`${f3(last.agg.m)} ± ${f3(last.agg.se)}`:'–'],['Last most common',top?`${bits(top[0])} · cut ${CZ[top[0]]}`:'–'],['Best cut seen',S.best>=0?`${S.best} of ${MAXC}`:'–'],['True ratio',h?f3(h.exact/MAXC):'–']]}
const capEls={s:document.getElementById('hcStep'),t:document.getElementById('hcTitle'),x:document.getElementById('hcText'),v:document.getElementById('hcVals'),dots:document.getElementById('hcDots')};
let prevVals={},capKey='';
function updCaption(ph){const [s,t,x]=caption(ph),k=s+t+x;if(k!==capKey){capKey=k;capEls.s.textContent=s;capEls.t.textContent=t;capEls.x.textContent=x}
  const vs=values();if(!capEls.v.children.length)capEls.v.innerHTML=vs.map(([a])=>`<dt>${a}</dt><dd></dd>`).join('');
  vs.forEach(([a,b],i)=>{const dd=capEls.v.children[i*2+1];if(dd.textContent!==b){dd.textContent=b;if(prevVals[a]!==undefined){dd.classList.remove('chg');void dd.offsetWidth;dd.classList.add('chg')}prevVals[a]=b}});
  const pi=['propose','send','run','return','aggregate','update'].indexOf(ph);[...capEls.dots.children].forEach((d,i)=>d.classList.toggle('on',i===pi))}

/* ---------------- hologram contents ---------------- */
function drawHC(ph,k){const x=hC.x,c=cfg(),th=S.theta,last=S.last;frameH(hC,'CLASSICAL OPTIMIZER',`${c.opt==='spsa'?'SPSA':'finite diff.'} · iter ${S.it}/${c.iters}`);
  band(x,64,118,ph==='propose'||ph==='update',COL.cl);
  for(let l=0;l<S.p;l++){const y=88+l*34,dg=thPrev?th.g[l]-thPrev.g[l]:0,db=thPrev?th.b[l]-thPrev.b[l]:0;
    txt(x,`γ${l+1} ${f3(th.g[l])}`,34,y,26,COL.ink,600,'left',mono);if(thPrev)txt(x,`${dg>=0?'▲':'▼'}${Math.abs(dg).toFixed(3)}`,250,y,20,dg>=0?COL.ok:COL.warm,600,'left',mono);
    txt(x,`β${l+1} ${f3(th.b[l])}`,400,y,26,COL.ink,600,'left',mono);if(thPrev)txt(x,`${db>=0?'▲':'▼'}${Math.abs(db).toFixed(3)}`,616,y,20,db>=0?COL.ok:COL.warm,600,'left',mono)}
  band(x,190,268,ph==='aggregate',COL.ok);
  if(last){const top=[...last.counts].sort((a,b)=>b[1]-a[1]).slice(0,5),mx=top[0][1];
    top.forEach(([z,n],i)=>{const y=214+i*36;txt(x,bits(z),34,y,22,COL.mute,600,'left',mono);x.fillStyle=CZ[z]===MAXC?COL.ok:COL.cl;x.fillRect(34+G.n*15+20,y-11,(440-G.n*15)*n/mx,22);txt(x,`${n} · cut ${CZ[z]}`,734,y,20,CZ[z]===MAXC?COL.ok:COL.mute,600,'right')});
    if(last.agg){txt(x,`⟨C⟩ = ${f3(last.agg.m)} ± ${f3(last.agg.se)}`,34,412,32,COL.ink,800,'left',mono);txt(x,`best ${MAXC}`,734,412,22,COL.ok,700,'right')}}
  else txt(x,'waiting for the first shots…',380,300,24,COL.mute,600);
  hC.t.needsUpdate=true}
function drawHQ(ph,k){const x=hQ.x,c=cfg(),th=S.callTheta||S.theta,N=c.shots,E=G.E.length;frameH(hQ,'QUANTUM PROCESSOR',`${G.n} qubits · 10 mK`);
  band(x,64,150,ph==='run',COL.qu);
  const blocks=[['H',`×${G.n}`,COL.ink],['ZZ(γ)',`×${E*S.p}`,COL.qu],['RX(2β)',`×${G.n*S.p}`,COL.warm],['M',`×${G.n}`,COL.ok]],bw=158;
  blocks.forEach(([a,b,col],i)=>{const bx=34+i*(bw+18),pass=ph==='run'?k>(i+.5)/4.4:false;x.fillStyle=pass?col:col+'33';x.beginPath();x.roundRect(bx,84,bw,74,12);x.fill();txt(x,a,bx+bw/2,110,28,pass?'#0a0b0e':col,800);txt(x,b,bx+bw/2,140,18,pass?'#0a0b0e':COL.mute,700)});
  if(ph==='run'){const px=34+k*(4*bw+54);x.fillStyle='#fff';x.fillRect(px,74,4,94)}
  txt(x,`γ = ${th.g.map(f3).join(', ')}    β = ${th.b.map(f3).join(', ')}`,34,190,22,COL.ink,600,'left',mono);
  band(x,214,240,ph==='run'||ph==='return',COL.ok);
  const done=ph==='run'?Math.floor(k*N):S.last?S.last.shots:0;txt(x,`shots ${done} / ${N}`,34,244,26,COL.ink,700,'left',mono);
  x.fillStyle='#ffffff18';x.fillRect(34,266,692,14);x.fillStyle=COL.ok;x.fillRect(34,266,692*done/N,14);
  if(shotZ!=null){txt(x,'latest shot',34,320,20,COL.mute,600,'left');txt(x,bits(shotZ),34,372,56,COL.ink,800,'left',mono);txt(x,`cut ${CZ[shotZ]} of ${E}`,734,372,30,CZ[shotZ]===MAXC?COL.ok:COL.mute,700,'right')}
  txt(x,'bit i = 1 puts node i in the blue group',34,432,19,COL.mute,600,'left');
  hQ.t.needsUpdate=true}

/* ---------------- frame loop ---------------- */
let lastPh=null,visible=true,lastHolo=0,shotZ=null,lastShot=0,actC=.3,actQ=.3;const clk=new THREE.Clock();
new IntersectionObserver(es=>es.forEach(e=>visible=e.isIntersecting)).observe(host);
new ResizeObserver(()=>{const w=host.clientWidth,h=host.clientHeight;R3.setSize(w,h,false);composer.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()}).observe(host);
function sampleZ(p){let r=Math.random(),z=0;for(;z<p.length-1;z++){r-=p[z];if(r<=0)break}return z}
function frame(){requestAnimationFrame(frame);if(!visible)return;
  const dt=Math.min(clk.getDelta(),.05),now=performance.now(),ph0=S.cur?S.cur.ph:null;if(ph0)lastPh=ph0;
  const ph=ph0||(S.running&&!S.finished&&cfg().speed>0?lastPh:null),k=S.cur?(S.k||0):ph?1:0;
  const key=G.n+JSON.stringify(G.E);if(key!==gKey){gKey=key;buildGraph();prevVals={}}
  const tk=JSON.stringify(S.theta);if(tk!==thKey){if(thKey&&S.it)thPrev=thNow;thNow=S.theta;thKey=tk;if(!S.it)thPrev=null}
  // which answer the graph shows
  const topZ=S.last?[...S.last.counts].sort((a,b)=>b[1]-a[1])[0][0]:null;
  if(ph==='run'&&S.callP){if(now-lastShot>(reduceM?400:75)){lastShot=now;shotZ=sampleZ(S.callP)}}
  else if(ph==='return'||ph==='aggregate'||ph==='update'||(!ph&&S.last))shotZ=topZ;
  else if(!S.last)shotZ=null;
  paint(shotZ,ph==='run'?1:0);
  gg.rotation.y=reduceM?0:Math.sin(now/3000)*.28;
  // activity glows
  const tc=['propose','aggregate','update'].includes(ph)?1:ph?.12:.35,tq=ph==='run'?1:ph?.12:.35;actC+=(tc-actC)*Math.min(1,dt*5);actQ+=(tq-actQ)*Math.min(1,dt*5);
  cpuRing.emissiveIntensity=.4+3.2*actC;cLed.emissiveIntensity=.4+2.2*actC;gpuStrip.emissiveIntensity=.4+2.6*actC;ringC.emissiveIntensity=.3+2.5*actC;ramLeds.forEach((m,i)=>m.emissiveIntensity=.5+2*actC*(.6+.4*Math.sin(now/120+i)));
  ringQ.emissiveIntensity=.3+2.5*actQ;plateRings.forEach((m,i)=>m.emissiveIntensity=.15+2.2*actQ*(.5+.5*Math.sin(now/160-i)));
  fans.forEach(f=>f.rotation.z-=dt*(4+14*actC));
  // packets: angles out, bitstrings back, drive pulses down the coax
  movePackets(pOut,cOut,k,ph==='send');movePackets(pBack,cBack,k,ph==='return');
  const ci=Math.floor(now/400)%coaxCurves.length;movePackets(pCoax,coaxCurves[ci],(k*4)%1,ph==='run',p=>p.clone().add(gq.position));
  // labels
  pin(L.c,V(-2.9,.02,.7));pin(L.q,V(2.9,.02,.75));
  const th=S.callTheta||S.theta;
  if(ph==='send'){L.th.textContent=`γ ${th.g.map(f2).join(',')} · β ${th.b.map(f2).join(',')}`;pin(L.th,cOut.getPointAt(Math.min(1,Math.max(0,k*1.25))).add(V(0,.22,0)))}else pin(L.th,null,false);
  const tops=S.last?[...S.last.counts].sort((a,b)=>b[1]-a[1]).slice(0,3):[];
  L.bits.forEach((el,i)=>{if(ph==='return'&&tops[i]){el.textContent=`${bits(tops[i][0])} ×${tops[i][1]}`;el.classList.toggle('opt',CZ[tops[i][0]]===MAXC);pin(el,cBack.getPointAt(Math.min(1,Math.max(0,k*1.25-i*.14))).add(V(0,.2+i*.02,0)),k*1.25-i*.14>0&&k*1.25-i*.14<1)}else pin(el,null,false)});
  if(shotZ!=null){L.g.innerHTML=ph==='run'?`shot ${Math.floor(k*cfg().shots)+1}: <b>${bits(shotZ)}</b> cuts ${CZ[shotZ]}`:`${ph==='return'||ph==='aggregate'||ph==='update'||!ph?'most common':''} <b>${bits(shotZ)}</b> cuts ${CZ[shotZ]} of ${G.E.length}`;L.g.classList.toggle('opt',CZ[shotZ]===MAXC);pin(L.g,V(0,.3,.35))}
  else{L.g.innerHTML=`${G.n} nodes · ${G.E.length} edges · best cut ${MAXC}`;L.g.classList.remove('opt');pin(L.g,V(0,.3,.35))}
  // holograms (10 Hz) + caption
  if(now-lastHolo>100){lastHolo=now;drawHC(ph,k);drawHQ(ph,k);updCaption(ph);
    const hr=document.getElementById('hRun');if(hr)hr.textContent=document.getElementById('bRun').textContent}
  // camera
  const canFollow=follow&&!reduceM&&now-userT>7000&&cfg().speed>=1&&(ph||S.running);
  if(canFollow){const v=VIEWS[ph?PV[ph]:'over'];cam.position.lerp(v[0],Math.min(1,dt*1.6));ctl.target.lerp(v[1],Math.min(1,dt*1.6))}
  else if(follow&&!reduceM&&now-userT>7000&&!S.running&&!ph){cam.position.lerp(VIEWS.over[0],Math.min(1,dt*1.2));ctl.target.lerp(VIEWS.over[1],Math.min(1,dt*1.2))}
  ctl.update();composer.render()}
frame();
