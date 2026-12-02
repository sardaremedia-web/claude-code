import * as THREE from 'three';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const W=1080,H=1920;
const $=id=>document.getElementById(id);
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const p=(t,a,b)=>cl((t-a)/(b-a));
const lerp=(a,b,x)=>a+(b-a)*x;
const eo=x=>1-Math.pow(1-cl(x),3);
const eio=x=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2};
const back=x=>{x=cl(x);const c1=1.9,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2)};
const rnd=(i,j=0)=>{let h=(i*374761393+j*668265263)^0x5bd1e995;h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967295;};

RectAreaLightUniformsLib.init();
const renderer=new THREE.WebGLRenderer({canvas:$('gl'),antialias:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(1); renderer.setSize(W,H,false);
renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.0;
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const composer=new EffectComposer(renderer); composer.setSize(W,H);
const rp=new RenderPass(new THREE.Scene(),new THREE.PerspectiveCamera());
const bloom=new UnrealBloomPass(new THREE.Vector2(W/2,H/2),0.45,0.5,0.88);
composer.addPass(rp); composer.addPass(bloom); composer.addPass(new OutputPass());

const M=(c,r=.6,m=0,e)=>{const mm=new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m}); if(e!==undefined){mm.emissive=new THREE.Color(e);} return mm;};
function mesh(g,m,x=0,y=0,z=0){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;return o;}

// ---------------- characters
function person(o={}){
  const g=new THREE.Group();
  const skin=M(o.skin??0xd6a07c,.55), shirt=M(o.shirt??0x222222,o.shirtR??.8), pants=M(o.pants??0x16171c,.85), hair=M(o.hair??0x18120e,.9);
  const parts={g,shirt,pants,skin};
  const legG=new THREE.CapsuleGeometry(.085,.7,6,14);
  for(const s of [-1,1]){ const hip=new THREE.Group(); hip.position.set(.1*s,.9,0); const l=mesh(legG,pants,0,-.43,0); hip.add(l);
    const shoe=mesh(new THREE.BoxGeometry(.13,.07,.24),M(o.shoe??0x0c0c0e,.5),0,-.86,.04); hip.add(shoe); g.add(hip); parts[s<0?'hipL':'hipR']=hip; }
  if(o.dress){ const d=mesh(new THREE.ConeGeometry(.55,1.15,40,1,true),M(0xf6f2ea,.7),0,.58,0); d.material.side=THREE.DoubleSide; g.add(d); parts.dress=d; parts.hipL.visible=parts.hipR.visible=false; }
  const torso=mesh(new THREE.CapsuleGeometry(.19,.42,8,16),o.dress?M(0xfaf6ef,.7):shirt,0,1.18,0); torso.scale.set(1,1,.62); g.add(torso); parts.torso=torso;
  if(o.vshirt){ const v=mesh(new THREE.PlaneGeometry(.09,.3),M(0xf2f2f2,.6),0,1.35,.125); g.add(v); }
  for(const s of [-1,1]){ const sh=new THREE.Group(); sh.position.set(.255*s,1.43,0);
    const a=mesh(new THREE.CapsuleGeometry(.055,.48,6,12),o.dress?M(0xe9c3a6,.55):shirt,0,-.29,0); sh.add(a);
    const hnd=mesh(new THREE.SphereGeometry(.058,14,10),skin,0,-.6,0); sh.add(hnd); g.add(sh); parts[s<0?'shL':'shR']=sh; }
  g.add(mesh(new THREE.CylinderGeometry(.05,.055,.12,12),skin,0,1.57,0));
  const head=new THREE.Group(); head.position.set(0,1.73,0); g.add(head); parts.head=head;
  const hd=mesh(new THREE.SphereGeometry(.14,24,18),skin); hd.scale.set(1,1.12,1); head.add(hd);
  const hr=mesh(new THREE.SphereGeometry(.148,24,16,0,Math.PI*2,0,Math.PI*.52),hair,0,.03,-.01); head.add(hr);
  if(o.long){ head.add(mesh(new THREE.CapsuleGeometry(.12,.35,6,12),hair,0,-.2,-.07)); }
  for(const s of [-1,1]) head.add(mesh(new THREE.SphereGeometry(.016,8,6),M(0x111111,.3),.05*s,.01,.13));
  return parts;
}
function pose(P,t,mode,ph=0){
  const s=Math.sin(t*2+ph);
  P.shL.rotation.set(0,0,.08); P.shR.rotation.set(0,0,-.08); P.hipL.rotation.set(0,0,0); P.hipR.rotation.set(0,0,0); P.head.rotation.set(0,0,0);
  P.g.position.y=0;
  if(mode==='idle'){ P.torso.scale.y=1+.01*s; P.head.rotation.y=.15*Math.sin(t*.5+ph); }
  if(mode==='dance'){ const b=Math.sin(t*4.2+ph); P.g.position.y=.03*Math.abs(b); P.shL.rotation.set(-.6-.5*b,0,.3); P.shR.rotation.set(-.6+.5*b,0,-.3); P.head.rotation.z=.1*b; P.hipL.rotation.x=.15*b; P.hipR.rotation.x=-.15*b; }
  if(mode==='walk'){ const b=Math.sin(t*6+ph); P.hipL.rotation.x=.45*b; P.hipR.rotation.x=-.45*b; P.shL.rotation.x=-.35*b; P.shR.rotation.x=.35*b; P.g.position.y=.02*Math.abs(Math.cos(t*6+ph)); }
  if(mode==='cam'){ P.shL.rotation.set(-1.25,0,.25); P.shR.rotation.set(-1.25,0,-.25); }
  if(mode==='couple'){ P.shL.rotation.set(-1.0,0,.5); P.shR.rotation.set(-1.0,0,-.5); }
}
function camRig(){ const g=new THREE.Group(); const lm=M(0x2a2e38,.5,.6);
  for(let i=0;i<3;i++){ const a=i/3*Math.PI*2; const leg=mesh(new THREE.CylinderGeometry(.012,.012,1.3,6),lm); leg.position.set(Math.cos(a)*.22,.62,Math.sin(a)*.22); leg.rotation.set(Math.sin(a)*.18,0,-Math.cos(a)*.18); g.add(leg); }
  const body=mesh(new RoundedBoxGeometry(.24,.16,.14,3,.02),M(0x111216,.4,.3),0,1.33,0); g.add(body);
  const lens=mesh(new THREE.CylinderGeometry(.055,.06,.16,20),M(0x0b0b0d,.3,.5),0,1.33,.14); lens.rotation.x=Math.PI/2; g.add(lens);
  const rec=mesh(new THREE.SphereGeometry(.015,8,6),new THREE.MeshBasicMaterial({color:0xff2020}),.08,1.43,.06); g.add(rec); g.userData.rec=rec;
  return g; }

// ---------------- HALL scene (S1, S4)
const hall=new THREE.Scene(); hall.background=new THREE.Color(0x0b0706); hall.fog=new THREE.Fog(0x0b0706,8,26);
const hallCam=new THREE.PerspectiveCamera(38,W/H,.1,100);
const hemi=new THREE.HemisphereLight(0xffd9b0,0x1a0f08,.55); hall.add(hemi);
const fill=new THREE.DirectionalLight(0xffc89a,.6); fill.position.set(-4,6,6); hall.add(fill);
const floor=mesh(new THREE.PlaneGeometry(60,60),M(0x1c130d,.32,.15)); floor.rotation.x=-Math.PI/2; hall.add(floor);
const dfloor=mesh(new THREE.CircleGeometry(2.6,48),M(0x3a2a1e,.2,.3),0,.005,0); dfloor.rotation.x=-Math.PI/2; hall.add(dfloor);
for(let i=0;i<46;i++){ const c=mesh(new THREE.BoxGeometry(.45,9,.35),M(i%2?0x3a2016:0x2c170f,.85),-11+i*.5,4.5,-9+(i%2)*.15); hall.add(c); }
// string lights
const bulbG=new THREE.SphereGeometry(.05,8,6); const bulbM=new THREE.MeshStandardMaterial({color:0xffd08a,emissive:0xffb85a,emissiveIntensity:3});
const bulbs=new THREE.InstancedMesh(bulbG,bulbM,360); let bi=0; const dm=new THREE.Object3D();
for(let r=0;r<6;r++){ const z=-8+r*2.4; for(let k=0;k<60;k++){ const u=k/59, x=-12+u*24, y=5.2-1.1*Math.sin(Math.PI*u)+(r%2)*.3; dm.position.set(x,y,z); dm.updateMatrix(); bulbs.setMatrixAt(bi++,dm.matrix);} }
hall.add(bulbs);
const warmLights=[]; for(let i=0;i<4;i++){ const l=new THREE.PointLight(0xffb060,6,12,1.6); l.position.set(-6+i*4,4.3,-2+(i%2)*3); hall.add(l); warmLights.push(l); }
const spot=new THREE.SpotLight(0xfff0d8,90,20,.2,.5,1.6); spot.position.set(0,9,2.5); spot.castShadow=true; spot.shadow.mapSize.set(1024,1024); hall.add(spot); spot.target.position.set(0,0,0); hall.add(spot.target);
// tables + guests
const guests=[]; const gcol=[0x6b4f7a,0x7a3b3b,0x3b5a7a,0x8a7a5a,0x4a6a4a,0x7a6a8a,0x9a5a6a,0x5a5a6a];
const tpos=[[-4.5,-3],[4.5,-3],[-5.5,1.5],[5.5,1.5],[-3,-6.5],[3,-6.5]];
tpos.forEach(([x,z],i)=>{ hall.add(mesh(new THREE.CylinderGeometry(.85,.85,.06,32),M(0xf3ece2,.8),x,.76,z)); hall.add(mesh(new THREE.CylinderGeometry(.86,.7,.74,32,1,true),M(0xe9e0d2,.9),x,.38,z));
  hall.add(mesh(new THREE.SphereGeometry(.12,10,8),new THREE.MeshStandardMaterial({color:0xffcf8a,emissive:0xffa040,emissiveIntensity:2}),x,.86,z));
  for(let k=0;k<3;k++){ const a=k/3*Math.PI*2+i; const P=person({shirt:gcol[(i*3+k)%8],pants:0x22222a,hair:0x1a1410,skin:[0xd6a07c,0xc99171,0xe2b394][k%3]}); P.g.position.set(x+Math.cos(a)*1.25,0,z+Math.sin(a)*1.25); P.g.rotation.y=-a-Math.PI/2; P.g.scale.setScalar(.95); hall.add(P.g); guests.push(P);} });
// dancing guests near floor
for(let k=0;k<6;k++){ const a=Math.PI*(1.08+k*0.17); const P=person({shirt:gcol[(k+3)%8],dress:k%3===0,long:k%3===0}); P.g.position.set(Math.cos(a)*2.7,0,Math.sin(a)*2.2-.4); P.g.rotation.y=-a+Math.PI/2; hall.add(P.g); P.dancer=true; guests.push(P); }
// couple
const couple=new THREE.Group(); hall.add(couple);
const groom=person({shirt:0x14151a,pants:0x101014,vshirt:true}); groom.g.position.set(-.2,0,0); groom.g.rotation.y=Math.PI/2*.9; couple.add(groom.g);
const bride=person({dress:true,long:true,hair:0x2a160c,skin:0xe3b597}); bride.g.position.set(.2,0,0); bride.g.rotation.y=-Math.PI/2*.9; couple.add(bride.g);
// operators
const opB=person({shirt:0x0f0f12,shirtR:.95,pants:0x0b0b0d,skin:0xc99878}); const rigB=camRig(); opB.g.add(rigB); rigB.position.set(0,0,.55);
opB.g.position.set(-1.15,0,1.5); opB.g.rotation.y=Math.PI*.78; hall.add(opB.g);
const opW=person({shirt:0xf2f2f0,shirtR:.7,pants:0x1a1a1e,skin:0xd6a07c}); const rigW=camRig(); opW.g.add(rigW); rigW.position.set(0,0,.55);
opW.g.position.set(1.3,0,1.6); opW.g.rotation.y=-Math.PI*.82; hall.add(opW.g); opW.g.visible=false;

// ---------------- WARDROBE scene (S2)
const ward=new THREE.Scene(); ward.background=new THREE.Color(0x0c0e14);
const wardCam=new THREE.PerspectiveCamera(36,W/H,.1,50);
ward.add(new THREE.HemisphereLight(0xbfd0ff,0x101010,.35));
const cyc=mesh(new THREE.CylinderGeometry(7,7,10,64,1,true,Math.PI,Math.PI),M(0x1a1e28,.9)); cyc.material.side=THREE.BackSide; cyc.position.set(0,5,0); ward.add(cyc);
const wfloor=mesh(new THREE.PlaneGeometry(20,20),M(0x1a1e28,.7)); wfloor.rotation.x=-Math.PI/2; ward.add(wfloor);
const wspot=new THREE.SpotLight(0xffffff,70,15,.5,.6,1.5); wspot.position.set(0,6,4); wspot.castShadow=true; ward.add(wspot); wspot.target.position.set(0,1.3,0); ward.add(wspot.target);
const rim=new THREE.DirectionalLight(0x8fb0ff,1.2); rim.position.set(-3,3,-4); ward.add(rim);
const metal=M(0x9aa0aa,.3,.9);
{const bar=mesh(new THREE.CylinderGeometry(.02,.02,2.4,10),metal,0,2.15,0); bar.rotation.z=Math.PI/2; ward.add(bar);}
for(const s of [-1,1]){ ward.add(mesh(new THREE.CylinderGeometry(.025,.025,2.15,10),metal,1.2*s,1.07,0)); ward.add(mesh(new THREE.BoxGeometry(.5,.03,.5),metal,1.2*s,.015,0)); }
function shirtObj(color){ const g=new THREE.Group(); const m=M(color,color===0x111114?.95:.7); m.transparent=true;
  g.add(mesh(new RoundedBoxGeometry(.56,.72,.1,4,.04),m,0,-.5,0));
  for(const s of [-1,1]){ const sl=mesh(new RoundedBoxGeometry(.2,.4,.09,3,.03),m,.34*s,-.3,0); sl.rotation.z=.55*s; g.add(sl); }
  g.add(mesh(new THREE.TorusGeometry(.13,.012,6,24,Math.PI),metal,0,-.12,0));
  g.add(mesh(new THREE.TorusGeometry(.04,.008,6,16,Math.PI*1.5),metal,0,-.03,0));
  const col=mesh(new THREE.BoxGeometry(.2,.06,.11),m,0,-.15,0); g.add(col);
  g.userData.m=m; return g; }
const shirts=[shirtObj(0xd2302c),shirtObj(0xf3f3f0),shirtObj(0x111114)];
shirts.forEach((s,i)=>{ s.position.set(-.66+i*.66,2.15,0); ward.add(s); });

// ---------------- STUDIO scene (S3)
const stu=new THREE.Scene(); stu.background=new THREE.Color(0x151a24);
const stuCam=new THREE.PerspectiveCamera(36,W/H,.05,50);
stu.add(new THREE.HemisphereLight(0xcfd8ff,0x15120f,.6));
const scyc=mesh(new THREE.CylinderGeometry(7,7,10,64,1,true,Math.PI,Math.PI),M(0x2a303c,.92)); scyc.material.side=THREE.BackSide; scyc.position.set(0,5,-1); stu.add(scyc);
const sfl=mesh(new THREE.PlaneGeometry(20,20),M(0x2a303c,.85)); sfl.rotation.x=-Math.PI/2; stu.add(sfl);
const subj=person({shirt:0x3c5a8c,pants:0x2a2f45,skin:0xe4b090}); subj.g.position.set(.15,0,0); subj.g.rotation.y=.15; stu.add(subj.g);
stu.add(mesh(new THREE.CylinderGeometry(.2,.2,.5,20),M(0x3a3a3a,.5,.3),.15,.25,-.2));
// softbox
const sb=new THREE.Group(); sb.position.set(1.0,1.8,1.6); stu.add(sb);
sb.add(mesh(new THREE.BoxGeometry(.95,1.2,.35),M(0x101114,.6)));
const sbFace=mesh(new THREE.PlaneGeometry(.9,1.15),new THREE.MeshBasicMaterial({color:0xfff6e6}),0,0,.18); sb.add(sbFace);
sb.add(mesh(new THREE.CylinderGeometry(.02,.02,1.75,8),M(0x2a2e38,.5,.6),0,-.88,0));
sb.lookAt(.15,1.6,0);
const ral=new THREE.RectAreaLight(0xfff2e0,4,.9,1.15); ral.position.copy(sb.position); ral.lookAt(.15,1.6,0); stu.add(ral);
const key2=new THREE.SpotLight(0xfff2e0,7,10,.6,.8,1.5); key2.position.copy(sb.position); key2.target.position.set(.15,1.5,0); stu.add(key2); stu.add(key2.target);
const opS=person({shirt:0xd2302c,pants:0x1a1d26,skin:0xc99878}); const rigS=camRig(); opS.g.add(rigS); rigS.position.set(0,0,.55);
opS.g.position.set(-.7,0,1.2); opS.g.rotation.y=Math.PI*.85; stu.add(opS.g);
const bounce=new THREE.PointLight(0xff2a2a,0,4,1.4); stu.add(bounce);
function dashLine(color){ const g=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3(1,0,0)]); const m=new THREE.LineDashedMaterial({color,dashSize:.08,gapSize:.06,transparent:true}); const l=new THREE.Line(g,m); return l; }
const ray1=dashLine(0xfff3d0), ray2=dashLine(0xff4040); stu.add(ray1); stu.add(ray2);
function setLine(l,a,b,off){ const pos=l.geometry.attributes.position; pos.setXYZ(0,a.x,a.y,a.z); pos.setXYZ(1,b.x,b.y,b.z); pos.needsUpdate=true; l.computeLineDistances(); l.material.dashOffset=off; }

// ---------------- MIRROR scene (S5)
const mir=new THREE.Scene(); mir.background=new THREE.Color(0x06080d); mir.fog=new THREE.Fog(0x06080d,6,18);
const mirCam=new THREE.PerspectiveCamera(40,W/H,.05,50);
mir.add(new THREE.HemisphereLight(0x8fa8ff,0x050505,.5));
const street=mesh(new THREE.PlaneGeometry(30,30),M(0x0e1016,.28,.4)); street.rotation.x=-Math.PI/2; mir.add(street);
const glass=new Reflector(new THREE.PlaneGeometry(4.6,3.2),{textureWidth:1024,textureHeight:768,color:0x8a8f99,clipBias:.003}); glass.position.set(0,1.6,-1.6); mir.add(glass);
const frameM=M(0x1b1e26,.4,.7);
mir.add(mesh(new THREE.BoxGeometry(4.9,.15,.2),frameM,0,3.25,-1.6)); mir.add(mesh(new THREE.BoxGeometry(4.9,.15,.2),frameM,0,-.02,-1.6));
for(const s of [-1,1]) mir.add(mesh(new THREE.BoxGeometry(.15,3.4,.2),frameM,2.38*s,1.6,-1.6));
mir.add(mesh(new THREE.BoxGeometry(12,6,.3),M(0x141720,.9),0,3,-1.85));
const lamp=new THREE.PointLight(0xffd8a8,22,12,1.5); lamp.position.set(0,3.6,3.2); const lamp2=new THREE.PointLight(0xfff0e0,12,6,1.6); lamp2.position.set(0,2.6,-.9); mir.add(lamp2); mir.add(lamp);
mir.add(mesh(new THREE.SphereGeometry(.12,12,8),new THREE.MeshStandardMaterial({color:0xffe0b0,emissive:0xffd090,emissiveIntensity:4}),0,3.6,3.2));
const mW=person({shirt:0xf2f2f0,pants:0x1a1a1e,skin:0xd6a07c}); mW.g.position.set(-.6,0,.5); mW.g.rotation.y=Math.PI+.12; mir.add(mW.g);
const mB=person({shirt:0x0f0f12,shirtR:.95,pants:0x0b0b0d,skin:0xc99878}); mB.g.position.set(.6,0,.5); mB.g.rotation.y=Math.PI-.12; mir.add(mB.g);
for(const P of [mW,mB]){ const r=camRig(); r.scale.setScalar(.9); P.g.add(r); r.position.set(0,0,.5); }

// ---------------- projection helper
function proj(v,cam){ const q=v.clone().project(cam); return {x:(q.x*.5+.5)*W, y:(-q.y*.5+.5)*H}; }
function boxAt(id,P,cam,pad=1){ const el=$(id); const top=proj(P.g.localToWorld(new THREE.Vector3(0,1.95,0)),cam), bot=proj(P.g.localToWorld(new THREE.Vector3(0,0,0)),cam);
  const h=(bot.y-top.y)*pad, w=h*.42; el.style.left=(top.x-w/2)+'px'; el.style.top=(top.y-10)+'px'; el.style.width=w+'px'; el.style.height=(h+10)+'px'; }
function boxAtPoint(id,x,ytop,ybot){ const el=$(id); const h=ybot-ytop, w=h*.42; el.style.left=(x-w/2)+'px'; el.style.top=ytop+'px'; el.style.width=w+'px'; el.style.height=h+'px'; }

// ---------------- UI helpers (same as v4)
function pop(id,t,a,b=1e9,o={}){
  const el=typeof id==='string'?$(id):id; const base=o.base||'';
  if(t<a||t>b+0.25){el.style.opacity=0;return 0;}
  const x=p(t,a,a+(o.d||0.35)), y=p(t,b,b+0.2);
  el.style.opacity=cl(x*2.5)*(1-y);
  const s=lerp(o.from??0.6,1,back(x))*(1-0.15*y);
  const ty=(o.ty??30)*(1-eo(x));
  el.style.transform=`${base} translateY(${ty}px) scale(${s})`;
  el.style.filter = x<1? `blur(${(1-x)*10}px)`:'none';
  return x;
}
function nOn(id,t,a,b){ const n=$(id); if(t<a||t>b){n.style.opacity=0;return false;} n.style.opacity=(t-a<0.25)?(Math.floor(t*20)%2?1:0.2):1; return true; }
function photo(id,t,a,b,z0,z1,ox=0,oy=0){
  const el=$(id); const k=p(t,a,b); const punch=1+0.07*(1-eo(p(t,a,a+0.35)));
  const sx=Math.sin(t*1.7)*3+Math.sin(t*3.1)*1.5, sy=Math.cos(t*1.3)*3;
  el.style.transform=`translate(${ox+sx}px,${oy+sy}px) scale(${lerp(z0,z1,k)*punch})`;
}
const CUTS=[5.6,12.6,23.5,31.15,37.85,40.0,41.2,42.4,45.1];
const _p=new THREE.Vector3(), _q=new THREE.Vector3();

function draw(scene,cam){ rp.scene=scene; rp.camera=cam; composer.render(); }

function render(t){
  let cur=null;
  for(const s of document.querySelectorAll('.scene')){const a=+s.dataset.a,b=+s.dataset.b,on=t>=a&&t<b; s.style.display=on?'block':'none'; if(on)cur=s.id;}
  let fl=0; for(const c of CUTS){ const d=t-c; if(d>=0&&d<0.12) fl=Math.max(fl,0.3*(1-d/0.12)); } $('flash').style.opacity=fl;
  const glOn = ['s1','s2','s3','s4','s5'].includes(cur); $('gl').style.display=glOn?'block':'none';
  // punch-in at cuts for 3D: small fov change
  const punch=(a)=>1+0.06*(1-eo(p(t,a,a+0.35)));

  if(cur==='s1'||cur==='s4'){
    const s4=cur==='s4';
    // animation
    couple.rotation.y=t*.35; const sway=Math.sin(t*2.2)*.04; groom.g.position.y=bride.g.position.y=0; pose(groom,t,'couple'); pose(bride,t,'couple',1);
    couple.position.x=sway;
    let dance = s4 && t>28.2 ? 1:0;
    guests.forEach((P,i)=>{ if(P.dancer||dance) pose(P,t,'dance',i*1.3); else pose(P,t,'idle',i); });
    pose(opB,t,'cam'); pose(opW,t,'cam');
    rigB.userData.rec.visible = Math.floor(t*2)%2===0; rigW.userData.rec.visible = rigB.userData.rec.visible;
    opW.g.visible=s4;
    // lights dim in S4
    const dim = s4? eo(p(t,25.3,26.3)) : 0;
    hemi.intensity=lerp(.55,.16,dim); fill.intensity=lerp(.6,.18,dim); warmLights.forEach(l=>l.intensity=lerp(6,.4,dim));
    bulbM.emissiveIntensity=lerp(3,.9,dim); spot.intensity=lerp(90,110,dim);
    hall.background.setHex(0x0b0706);
    if(!s4){ // S1 camera: high wide orbit then push
      const k=eio(p(t,0,5.6)); const a=lerp(-.18,.1,k), r=lerp(12.5,10.0,k);
      hallCam.position.set(Math.sin(a)*r, lerp(4.4,3.4,k), Math.cos(a)*r); hallCam.lookAt(0,1.0,0);
      hallCam.fov=38/punch(0); hallCam.updateProjectionMatrix();
    } else {
      const k=eio(p(t,23.5,31.15)); const a=lerp(.08,-.08,k);
      hallCam.position.set(Math.sin(a)*9.5, lerp(2.8,2.4,k), Math.cos(a)*9.5+1.0); hallCam.lookAt(0,1.0,0.8);
      hallCam.fov=40/punch(23.5); hallCam.updateProjectionMatrix();
    }
    draw(hall,hallCam);
    if(!s4){
      $('s1rec').style.opacity=1; $('recdot').style.opacity=Math.floor(t*2)%2?1:0.2;
      const f=Math.floor(t*30); $('tc').textContent=`00:00:${String(Math.floor(t)).padStart(2,'0')}:${String(f%30).padStart(2,'0')}`;
      pop('s1pill',t,0.15,99,{base:'translateX(-50%)'});
      pop('s1q',t,0.6,3.0,{from:1.3,ty:0});
      // scanning over 3 guests then found operator
      const sc=$('scan');
      if(t>1.0&&t<3.0){ sc.style.opacity=1; const order=[guests[18],guests[20],guests[2]]; const u=(t-1.0)/2.0; const i=Math.min(2,Math.floor(u*3)), w=eo(u*3-i);
        const A=order[i], B=order[Math.min(2,i+1)]; const ta=proj(A.g.localToWorld(_p.set(0,1.95,0)),hallCam), tb=proj(B.g.localToWorld(_q.set(0,1.95,0)),hallCam);
        const ba=proj(A.g.localToWorld(_p.set(0,0,0)),hallCam);
        const hgt=(ba.y-ta.y); sc.style.left=(lerp(ta.x,tb.x,w)-hgt*.21)+'px'; sc.style.top=(lerp(ta.y,tb.y,w)-10)+'px'; sc.style.width=(hgt*.42)+'px'; sc.style.height=(hgt+10)+'px'; }
      else sc.style.opacity=0;
      if(nOn('found',t,3.1,5.5)) boxAt('found',opB,hallCam,1.05);
      pop('s1ok',t,3.4,99,{base:'translateX(-50%)',from:0.5});
    } else {
      pop('h4',t,23.55,99,{from:0.9,ty:20}); pop('p4',t,25.3,28.3);
      if(nOn('n41',t,26.4,28.25)) boxAt('n41',opW,hallCam,1.05);
      if(nOn('n42',t,26.9,28.25)) boxAt('n42',opB,hallCam,1.05);
      pop('g4',t,28.42,99,{from:0.85});
      ['q1','q2'].forEach((id,i)=>{const a=29.2+i*0.6; const g=$(id).querySelector('.gl'); g.classList.toggle('good',t>a); $(id).querySelector('.mk').style.opacity=t>a?1:0;});
    }
  }
  if(cur==='s2'){
    const k=eio(p(t,5.6,12.6));
    wardCam.position.set(lerp(-.3,.2,k),lerp(1.75,1.7,k),lerp(6.4,5.2,k)); wardCam.lookAt(0,1.85,0); wardCam.fov=36/punch(5.6); wardCam.updateProjectionMatrix();
    const out=eo(p(t,9.9,10.8));
    shirts.forEach((s,i)=>{ s.rotation.z=Math.sin(t*1.4+i)*.04; s.rotation.y=Math.sin(t*.9+i*2)*.25;
      const base=-.66+i*.66;
      if(i<2){ s.position.x=base+(i===0?-1:1)*2.2*out; s.userData.m.opacity=1-out; s.position.y=2.15+out*.3; }
      else { s.position.x=lerp(base,0,out); s.scale.setScalar(lerp(1,1.25,out)); s.rotation.y=lerp(s.rotation.y,0,out); } });
    wspot.intensity=70*(1-0.5*p(t,11.0,11.3));
    draw(ward,wardCam);
    pop('h2',t,5.7,10.9,{from:0.9,ty:20});
    pop('ch1',t,9.05,10.9,{from:0.4}); pop('ch2',t,9.9,10.9,{from:0.4});
    $('s2dk').style.background=`rgba(4,8,18,${0.6*eo(p(t,11.0,11.3))})`;
    pop('s2list',t,11.2,99,{from:0.85});
    ['li1','li2','li3'].forEach((id,i)=>{const x=eo(p(t,11.5+i*0.18,11.8+i*0.18)); $(id).style.opacity=x; $(id).style.transform=`translateX(${(1-x)*-40}px)`;});
  }
  if(cur==='s3'){
    const st = t<16.28?0:(t<18.64?1:(t<20.46?2:3));
    // shirt colour & bounce
    const cols=[0xd2302c,0xd2302c,0xf2f2f0,0x111114];
    opS.shirt.color.setHex(cols[st]); opS.shirt.roughness= st===3?.95:.7;
    let ox=-.7, walk=false;
    if(st===2){ ox=-.7+Math.sin((t-18.64)*3.2)*.35; walk=true; }
    opS.g.position.x=ox; pose(opS,t,walk?'walk':'cam'); if(walk){ opS.shL.rotation.x=-1.2; opS.shR.rotation.x=-1.2; }
    pose(subj,t,'idle'); subj.head.rotation.y=.2;
    const chest=opS.g.localToWorld(_p.set(0,1.25,.2)).clone();
    bounce.position.copy(chest);
    let bi=0, bc=0xffffff;
    if(st===1){ bc=0xff2020; bi=lerp(0,7,eo(p(t,16.4,17.0))); }
    if(st===2){ bc=0xffffff; bi=1.5+3*Math.abs(Math.sin((t-18.64)*3.2+1.57)); }
    bounce.color.setHex(bc); bounce.intensity=bi;
    const face=subj.g.localToWorld(_q.set(0,1.73,.1)).clone();
    const sbp=sb.position.clone();
    const lOn = t>14.2;
    ray1.visible=lOn; ray2.visible=lOn&&st<3&&st>0;
    setLine(ray1,sbp,chest,-t*1.5); setLine(ray2,chest,face,-t*1.5); ray2.material.color.setHex(st===1?0xff4040:0xfff5d0);
    // camera: wide, then push to face area
    const k=eio(p(t,15.8,16.8));
    stuCam.position.set(lerp(.1,-.15,k),lerp(1.6,1.65,k),lerp(7.2,4.2,k)+Math.sin(t*.5)*.05); stuCam.lookAt(lerp(.1,-.05,k),lerp(1.15,1.35,k),.5);
    stuCam.fov=36/punch(12.6); stuCam.updateProjectionMatrix();
    draw(stu,stuCam);
    pop('h3',t,12.7,99,{from:0.9,ty:20}); pop('p3',t,14.15,99);
    pop('k1',t,14.4,99); pop('k2',t,14.55,99); pop('k3',t,14.7,99);
    const G=[['k1',1],['k2',2],['k3',3]];
    for(const [id,s] of G){ const g=$(id).querySelector('.gl'), mk=$(id).querySelector('.mk');
      const active=st===s, done=st>s; g.classList.toggle('on',active&&s<3); g.classList.toggle('good',s===3&&st===3);
      g.classList.toggle('bad',done&&s<3); g.classList.toggle('dim',st>0&&!active&&!done);
      mk.style.opacity=(done||(s===3&&st===3))?1:0; g.style.transform=active?'scale(1.1)':''; }
    const fp=proj(face,stuCam);
    for(const [id,a,b] of [['t3r',16.6,18.6],['t3w',18.9,20.4]]){ const el=$(id); el.style.left=Math.min(fp.x+60,540)+'px'; el.style.top=(fp.y-130)+'px'; pop(id,t,a,b); }
    pop('ok3',t,22.36,99,{from:0.5,ty:0});
  }
  if(cur==='s5'){
    const k=eio(p(t,31.15,37.85));
    mirCam.position.set(lerp(-.2,.2,k),lerp(2.3,2.1,k),lerp(6.2,5.2,k)); mirCam.lookAt(0,1.3,-1.6); mirCam.fov=40/punch(31.15); mirCam.updateProjectionMatrix();
    pose(mW,t,'cam'); pose(mB,t,'cam',1);
    draw(mir,mirCam);
    pop('h5',t,31.2,99,{from:0.9,ty:20}); pop('p5',t,32.9,99);
    // reflections are mirrored behind glass plane z=-1.6
    for(const [id,P,a] of [['n51',mW,34.2],['n52',mB,35.4]]){
      if(nOn(id,t,a,99)){ const wp=P.g.position; const rz=-1.6-(wp.z+1.6);
        const top=proj(new THREE.Vector3(wp.x,1.95,rz),mirCam), bot=proj(new THREE.Vector3(wp.x,0,rz),mirCam);
        // clip to glass bottom edge
        const gb=proj(new THREE.Vector3(wp.x,0,-1.6),mirCam);
        boxAtPoint(id,top.x,top.y-10,Math.min(bot.y,gb.y)); }
    }
  }
  if(cur==='s6'){
    const seq=[['m1',37.85,40.0],['m2',40.0,41.2],['m3',41.2,42.4],['m4',42.4,46]];
    for(const [id,a,b] of seq){ const el=$(id); const on=t>=a&&t<b; el.style.display=on?'block':'none'; if(on) photo(id,t,a,b+1.2,1.2,1.08); }
    $('m4c').style.display=t>=42.4?'block':'none'; $('m4c').style.transform=$('m4').style.transform;
    const dk=t<40.0? eo(p(t,38.0,38.4)):0; $('m1dk').style.background=`rgba(6,12,28,${0.65*dk})`;
    pop('logo6',t,38.2,39.85,{from:0.85,ty:0,d:0.5});
    pop('r1',t,42.6,99,{from:0.8}); pop('r2',t,42.75,99,{from:1.4,ty:0});
  }
  if(cur==='s7'){
    photo('s7ph',t,45.1,53,1.1,1.0);
    pop('s7logo',t,45.15,99,{from:0.9,ty:-20}); pop('p7',t,45.3,99,{base:'translateX(-50%)'});
    pop('c1',t,46.0,99); pop('c2',t,46.15,99);
    const g=$('c1').querySelector('.gl'); g.className='gl'+(t>48.4?' on':'');
    g.style.transform=(t>48.4&&t<50.2)?`rotate(${Math.sin(t*40)*8}deg)`:'';
    pop('hab',t,48.3,99); pop('num',t,48.6,99,{from:0.7,ty:40});
  }
  const c=CAPS.find(c=>t>=c.t&&t<c.e+0.04); const cap=$('cap');
  if(c){ cap.textContent=c.w; cap.className=c.h?'h':''; const x=p(t,c.t,c.t+0.12); cap.style.opacity=1; cap.style.transform=`scale(${lerp(0.82,1,back(x))})`; } else cap.style.opacity=0;
}
window.render=render;
