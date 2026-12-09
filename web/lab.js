
if(!globalThis.crypto?.subtle){document.getElementById("cap").textContent="Secure context required: open this lab through HTTPS or localhost.";throw Error("Web Crypto unavailable");}
const $=id=>document.getElementById(id),sleep=ms=>new Promise(r=>setTimeout(r,ms)),TE=new TextEncoder(),TD=new TextDecoder();
const b64=u=>btoa(String.fromCharCode(...u)),unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),hex=u=>[...u].map(b=>b.toString(16).padStart(2,"0")).join(""),rb=n=>crypto.getRandomValues(new Uint8Array(n));
const gen=()=>crypto.subtle.generateKey({name:"AES-GCM",length:256},false,["encrypt","decrypt"]),imp=(k,u)=>crypto.subtle.importKey("raw",k,"AES-GCM",false,[u]);
const seal=async(key,pt)=>{const n=rb(12);return{n,ct:new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv:n},key,pt))}};
const aesDec=async(dek,raw)=>TD.decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:raw.slice(0,12)},await imp(dek,"decrypt"),raw.slice(12)));
const V={ver:1,keys:{},token:"s.demo-"+hex(rb(6)),async init(){this.keys[1]=await gen()},
 async newDek(tok){if(tok!==this.token)throw new Error("403 permission denied");const dek=rb(32),s=await seal(this.keys[this.ver],dek);return{dek,edek:"vault:v"+this.ver+":"+b64(new Uint8Array([...s.n,...s.ct]))}},
 async decDek(e,tok){if(tok!==this.token)throw new Error("403 permission denied");const[,v,b]=e.split(":"),raw=unb64(b);return new Uint8Array(await crypto.subtle.decrypt({name:"AES-GCM",iv:raw.slice(0,12)},this.keys[+v.slice(1)],raw.slice(12)))},
 async rotate(tok){if(tok!==this.token)throw new Error("403 permission denied");this.ver++;this.keys[this.ver]=await gen()}};
const escapeHtml=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const val=(k,v)=>$(k).textContent=v,say=s=>$("cap").textContent=s,explain=(h,p)=>{$("exp").innerHTML="<h3>"+h+"</h3><p>"+p+"</p>"};
const log=s=>{const l=document.createElement("li");l.textContent=new Date().toLocaleTimeString()+" "+s;$("log").prepend(l)};
const why=s=>{document.querySelector(".tabs [data-t=why]").classList.add("new");const u=$("why");if(u.firstChild&&u.firstChild.style&&u.firstChild.style.color)u.innerHTML="";const l=document.createElement("li");l.innerHTML="✅ "+s;u.appendChild(l)};
async function title(t){sfx.boom();const e=$("ttl");e.textContent=t;e.classList.remove("show");void e.offsetWidth;e.classList.add("show");await sleep(2600)}
/* Playback timing */
let skipRes=null,speed=1.25,manual=false;$("spd").onchange=e=>speed=+e.target.value;$("man").onchange=e=>manual=e.target.checked;$("bN").onclick=()=>skipRes&&skipRes();
const wait=ms=>new Promise(r=>{let t=null;skipRes=()=>{clearTimeout(t);skipRes=null;r()};if(!manual)t=setTimeout(()=>{skipRes=null;r()},ms)});
function prog(ms){const p=$("prog");p.style.transition="none";p.style.width="0";void p.offsetWidth;if(!manual){p.style.transition="width "+ms+"ms linear";p.style.width="100%"}else p.style.width="100%"}
async function S(h,p,cap,fn){sfx.step();explain(h,p);say(manual?cap+"  (press Next)":cap);const ms=(1800+p.replace(/<[^>]+>/g,"").length*34)*speed;prog(ms);await Promise.all([wait(ms),fn?fn():0])}
/* ---------- 3D ---------- */
if(!globalThis.THREE||!globalThis.crypto?.subtle){$("cap").textContent="3D engine or Web Crypto unavailable. Run the setup or use HTTPS/localhost.";throw Error("Missing dependency or secure context")}
const stage=$("stage"),minPixelRatio=Math.min(devicePixelRatio||1,1.5),maxPixelRatio=()=>Math.min(minPixelRatio,Math.sqrt(2400000/Math.max(1,stage.clientWidth*stage.clientHeight)));let renderer;try{renderer=new THREE.WebGLRenderer({canvas:$("c"),antialias:true})}catch(e){$("cap").textContent="WebGL unavailable. Enable hardware acceleration or use another browser.";throw e;}let renderRatio=maxPixelRatio();renderer.setPixelRatio(renderRatio);renderer.shadowMap.enabled=true;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x070b16);scene.fog=new THREE.Fog(0x070b16,34,80);
const cam=new THREE.PerspectiveCamera(42,1,.1,100);
scene.add(new THREE.AmbientLight(0x8890c0,.65));const sun=new THREE.DirectionalLight(0xffffff,.8);sun.position.set(6,12,8);sun.castShadow=true;sun.shadow.autoUpdate=false;Object.assign(sun.shadow.camera,{left:-18,right:18,top:9,bottom:-9});scene.add(sun);
const mat=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.5,metalness:.35},o)),emi=c=>mat(c,{emissive:c,emissiveIntensity:.7});
const box=(w,h,d,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x||0,y||0,z||0);o.castShadow=true;o.receiveShadow=true;return o};

function mkTex(w,h,draw,rx,ry){const c=document.createElement("canvas");c.width=w;c.height=h;draw(c.getContext("2d"),w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;if(rx)t.repeat.set(rx,ry);t.anisotropy=4;return t}
const nb=(...a)=>{const m=box(...a);m.castShadow=m.receiveShadow=false;return m};
const floor=new THREE.Mesh(new THREE.PlaneGeometry(66,30),new THREE.MeshStandardMaterial({map:mkTex(256,256,(g,w,h)=>{g.fillStyle="#0e1526";g.fillRect(0,0,w,h);g.strokeStyle="#22305a";g.lineWidth=4;g.strokeRect(0,0,w,h);g.strokeStyle="#16213a";g.lineWidth=1;for(let i=1;i<4;i++){g.beginPath();g.moveTo(i*64,0);g.lineTo(i*64,h);g.moveTo(0,i*64);g.lineTo(w,i*64);g.stroke()}},22,10),roughness:.35,metalness:.5}));floor.rotation.x=-Math.PI/2;floor.position.set(0,0,-4);floor.receiveShadow=true;scene.add(floor);
const wallM=mat(0x121a2e,{roughness:.85,metalness:.15}),dark=mat(0x0b1020),rackM=mat(0x151d2e,{metalness:.7,roughness:.4});
[[8,12,-13,6],[8,12,13,6],[18,3,0,1.5],[18,3,0,10.5]].forEach(a=>scene.add(nb(a[0],a[1],.4,wallM,a[2],a[3],-7.6)));
[-3,3].forEach(x=>scene.add(nb(.18,6,.2,mat(0x2b3440),x,6,-7.45)));scene.add(nb(18,.2,.5,mat(0x2b3440),0,3.05,-7.35));
const sky=new THREE.Mesh(new THREE.PlaneGeometry(64,16),new THREE.MeshBasicMaterial({fog:false,map:mkTex(1024,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,"#050a1c");gr.addColorStop(.7,"#1a2a55");gr.addColorStop(1,"#3a2a6a");g.fillStyle=gr;g.fillRect(0,0,w,h);g.fillStyle="#fff";for(let i=0;i<90;i++)g.fillRect(Math.random()*w,Math.random()*h*.55,1.5,1.5);
 const mg2=g.createRadialGradient(820,50,4,820,50,60);mg2.addColorStop(0,"#fff8d6");mg2.addColorStop(.3,"#fff8d655");mg2.addColorStop(1,"#0000");g.fillStyle=mg2;g.fillRect(740,0,160,120);g.fillStyle="#fffbe6";g.beginPath();g.arc(820,50,16,0,7);g.fill();
 for(let x=0;x<w;){const bw=30+Math.random()*50,bh=40+Math.random()*130;g.fillStyle="#0a1024";g.fillRect(x,h-bh,bw,bh);for(let yy=h-bh+8;yy<h-6;yy+=12)for(let xx=x+5;xx<x+bw-8;xx+=11)if(Math.random()<.35){g.fillStyle=Math.random()<.7?"#ffd98a":"#79c0ff";g.fillRect(xx,yy,4,6)}x+=bw+4}})}));sky.position.set(0,8.5,-17);scene.add(sky);
[[-17,Math.PI/2],[17,-Math.PI/2]].forEach(a=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(30,12),wallM);m.position.set(a[0],6,-4);m.rotation.y=a[1];scene.add(m)});
const ceil=new THREE.Mesh(new THREE.PlaneGeometry(36,30),mat(0x0d1424));ceil.rotation.x=Math.PI/2;ceil.position.set(0,11.8,-4);scene.add(ceil);
[-7,-1,5].forEach(z=>scene.add(nb(26,.15,.45,emi(0xcfe0ff),0,11.6,z)));[-8.5,-6.5].forEach(z=>scene.add(nb(30,.25,.5,mat(0x2b3440),0,10.5,z)));
const pl1=new THREE.PointLight(0x9db8ff,.8,28);pl1.position.set(-6,9,1);const pl2=new THREE.PointLight(0xb89cff,.8,28);pl2.position.set(7,9,1);scene.add(pl1,pl2);
const ledMats=[0x3fb950,0x79c0ff,0xf0b429,0x3fb950,0x7c5cff,0xff5d5d].map(c=>mat(c,{emissive:c,emissiveIntensity:1}));
const rackBodies=[],rackPanels=[],rackLeds=ledMats.map(()=>[]),rackRoot=new THREE.Object3D(),rackPart=new THREE.Object3D();
function rackMatrix(x,z,ry,lx,y,lz){rackRoot.position.set(x,0,z);rackRoot.rotation.y=ry;rackRoot.updateMatrix();rackPart.position.set(lx,y,lz);rackPart.updateMatrix();return new THREE.Matrix4().multiplyMatrices(rackRoot.matrix,rackPart.matrix)}
function rack(x,z,ry){ry=ry||0;rackBodies.push(rackMatrix(x,z,ry,0,2.5,0));for(let r=0;r<9;r++){rackPanels.push(rackMatrix(x,z,ry,0,.7+r*.5,.51));for(let k=0;k<4;k++)rackLeds[(Math.random()*6)|0].push(rackMatrix(x,z,ry,-.5+k*.16,.7+r*.5,.54))}}
function addRackInstances(geometry,material,matrices){if(!matrices.length)return;const mesh=new THREE.InstancedMesh(geometry,material,matrices.length);matrices.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.instanceMatrix.needsUpdate=true;mesh.castShadow=mesh.receiveShadow=false;scene.add(mesh)}
[-16,-14.2,-12.4,-10.6,10.6,12.4,14.2,16].forEach(x=>rack(x,-6.9));[-4.6,-2.6,-.6].forEach(z=>{rack(-16.3,z,Math.PI/2);rack(16.3,z,-Math.PI/2)});
addRackInstances(new THREE.BoxGeometry(1.6,5,1),rackM,rackBodies);addRackInstances(new THREE.BoxGeometry(1.4,.38,.05),dark,rackPanels);rackLeds.forEach((matrices,i)=>addRackInstances(new THREE.BoxGeometry(.07,.07,.04),ledMats[i],matrices));
const cams=[-9,9].map(x=>{const g=new THREE.Group();g.position.set(x,9.5,-7.1);g.add(nb(.5,.4,.9,mat(0x2b3440),0,0,.3));g.add(nb(.1,.1,.05,emi(0xff5d5d),0,.1,.78));scene.add(g);return g});
const pads=[[-8,0x79c0ff],[0,0xc9b5ff],[8,0x3fb950]].map(p=>{const r=new THREE.Mesh(new THREE.RingGeometry(1.1,1.45,40),new THREE.MeshBasicMaterial({color:p[1],transparent:true,opacity:.75,side:THREE.DoubleSide}));r.rotation.x=-Math.PI/2;r.position.set(p[0],.04,.6);scene.add(r);scene.add(nb(.12,.03,4.8,emi(p[1]),p[0],.03,-3.2));return r});
scene.add(nb(60,.03,.14,emi(0xf0b429),0,.03,-.45));
{const sg=label("SECURE DATA CENTER","#c9b5ff",2.2);sg.position.set(0,10.6,-7.3);scene.add(sg)}
const dg=new THREE.BufferGeometry(),dp=[];for(let i=0;i<160;i++)dp.push((Math.random()-.5)*32,Math.random()*10,Math.random()*14-7);dg.setAttribute("position",new THREE.Float32BufferAttribute(dp,3));const dust=new THREE.Points(dg,new THREE.PointsMaterial({size:.06,color:0xaecbff,transparent:true,opacity:.5}));scene.add(dust);
function envTick(now){ledMats.forEach((m,i)=>m.emissiveIntensity=.25+.9*Math.max(0,Math.sin(now/220+i*1.9)));cams.forEach((c,i)=>c.rotation.y=Math.sin(now/1600+i)*.7);pads.forEach((p,i)=>{const k=1+.08*Math.sin(now/400+i);p.scale.set(k,k,1)});const a=dust.geometry.attributes.position;for(let i=0;i<a.count;i++){let y=a.getY(i)+.003;if(y>10)y=.3;a.setY(i,y)}a.needsUpdate=true}
function label(t,col,s){const c=document.createElement("canvas");c.width=512;c.height=128;const tex=new THREE.CanvasTexture(c),sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthTest:false}));sp.scale.set(2.8*(s||1),.7*(s||1),1);sp.renderOrder=9;
 sp.set=(tt,cc)=>{const g=c.getContext("2d");g.clearRect(0,0,512,128);g.font="700 50px sans-serif";g.textAlign="center";g.fillStyle="rgba(0,0,0,.62)";g.fillRect(0,18,512,92);g.fillStyle=cc||col;g.fillText(tt,256,84);tex.needsUpdate=true};sp.set(t,col);return sp}
// Workstation
const wb=new THREE.Group();wb.position.set(-8,0,-1.6);scene.add(wb);
wb.add(box(4.4,.18,1.6,mat(0x2b3440),0,1.1,0));[[-2,-.6],[2,-.6],[-2,.6],[2,.6]].forEach(p=>wb.add(box(.14,1.1,.14,mat(0x3b4658),p[0],.55,p[1])));
const sc=document.createElement("canvas");sc.width=512;sc.height=256;const sg=sc.getContext("2d"),stex=new THREE.CanvasTexture(sc);
function screenLines(a){sg.fillStyle="#050a14";sg.fillRect(0,0,512,256);sg.font="700 28px Consolas,monospace";sg.textAlign="left";a.slice(0,5).forEach((l,i)=>{sg.fillStyle=l[1]||"#79c0ff";sg.fillText(String(l[0]).slice(0,27),16,52+i*48)});stex.needsUpdate=true}
const screen=(t,c)=>screenLines([[t,c]]);screen("APPLICATION READY");
wb.add(box(2.8,1.6,.14,mat(0x1a212b),0,2.1,-.5));const sm=new THREE.Mesh(new THREE.PlaneGeometry(2.5,1.25),new THREE.MeshBasicMaterial({map:stex}));sm.position.set(0,2.1,-.42);wb.add(sm);wb.add(box(.3,.5,.3,mat(0x3b4658),0,1.35,-.5));
{const l=label("WORKSTATION","#a99bff",.8);l.position.set(0,3.6,-.4);wb.add(l)}
// vault
const vt=new THREE.Group();vt.position.set(0,0,-2.4);scene.add(vt);
vt.add(box(3.6,3.9,2.2,mat(0x222c3a,{metalness:.7}),0,1.95,0));vt.add(box(3.8,.15,2.4,mat(0x3b4658),0,3.95,0));
const inner=new THREE.Mesh(new THREE.PlaneGeometry(2.5,2.5),new THREE.MeshBasicMaterial({color:0x35248a}));inner.position.set(0,2,1.12);vt.add(inner);
const doorG=new THREE.Group();doorG.position.set(-1.25,2,1.15);vt.add(doorG);
const door=new THREE.Mesh(new THREE.CylinderGeometry(1.25,1.25,.25,40),mat(0x2b3648,{metalness:.8}));door.rotation.x=Math.PI/2;door.position.x=1.25;doorG.add(door);
const ring=new THREE.Mesh(new THREE.TorusGeometry(1.25,.09,10,40),emi(0x7c5cff));ring.position.set(1.25,0,.13);doorG.add(ring);
const wheel=new THREE.Group();wheel.position.set(1.25,0,.3);doorG.add(wheel);wheel.add(new THREE.Mesh(new THREE.TorusGeometry(.7,.07,10,30),mat(0xcfd8e3)));
for(let i=0;i<4;i++){const s=box(1.4,.1,.1,mat(0xcfd8e3));s.rotation.z=i*Math.PI/4;wheel.add(s)}wheel.add(new THREE.Mesh(new THREE.SphereGeometry(.2,16,12),emi(0x7c5cff)));
const vl=new THREE.PointLight(0x7c5cff,.4,9);vl.position.set(0,2,3);vt.add(vl);
let vlab=null;function setVer(){if(vlab){vt.remove(vlab);vlab.material.map.dispose();vlab.material.dispose();}vlab=label("VAULT • student-key v"+V.ver,"#d2a8ff",1);vlab.position.set(0,4.7,0);vt.add(vlab)}
const vmsg=label("","#f85149",1.2);vmsg.position.set(0,5.5,0);vt.add(vmsg);vmsg.visible=false;
// Record store
const dbg=new THREE.Group();dbg.position.set(8,0,-2);scene.add(dbg);const leds=[];
for(let i=0;i<3;i++){dbg.add(box(3,.8,1.6,mat(0x1f2937),0,.5+i*.95,0));const l=box(.18,.18,.05,emi(0x3fb950),-1.2,.5+i*.95,.83);dbg.add(l);leds.push(l)}
{const l=label("RECORD STORE","#a99bff",.8);l.position.set(0,3.8,0);dbg.add(l)}
// Characters
class Walker{constructor(g,p){Object.assign(this,p);this.g=g;this.tx=g.position.x;this.tz=g.position.z;this.ph=0;this.walking=false;this.armup=false;this.fy=null;this.speed=3.4;this.idle=Math.PI-1.1}
 update(dt,now){const g=this.g,dx=this.tx-g.position.x,dz=this.tz-g.position.z,d=Math.hypot(dx,dz);this.walking=d>.05;let yt;
  if(this.walking){const s=Math.min(d,dt*this.speed);g.position.x+=dx/d*s;g.position.z+=dz/d*s;yt=Math.atan2(dx,dz);this.ph+=dt*this.speed*2.6;const fs=Math.floor(this.ph/Math.PI);if(fs!==this.fs){this.fs=fs;sfx.foot()}}else yt=this.fy!==null?this.fy:this.idle;
  g.rotation.y+=ang(g.rotation.y,yt)*Math.min(1,dt*8);const sw=this.walking?Math.sin(this.ph)*.75:0;this.legL.rotation.x=sw;this.legR.rotation.x=-sw;
  this.armL.rotation.x=lerp(this.armL.rotation.x,this.armup?-2.3:-sw*.8,.15);this.armR.rotation.x=lerp(this.armR.rotation.x,this.armup?-2.3:sw*.8,.15);
  g.position.y=this.walking?Math.abs(Math.sin(this.ph))*.12:Math.sin(now/400)*.03;const bl=(now%3500)<110?.1:1;this.eyes.forEach(e=>e.scale.y=bl);
  this.cg.children.forEach((c,i)=>{if(c.userData.item){c.rotation.y+=dt*1.5;c.position.y=Math.sin(now/300+i)*.1}});if(this.tick)this.tick(now)}}
function makeChar(o,x,z){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);const P=(a,b)=>{const p=new THREE.Group();p.position.set(a,b,0);g.add(p);return p};
 const armL=P(-.68,2.15),armR=P(.68,2.15),legL=P(-.25,1.15),legR=P(.25,1.15),lm=mat(o.limb);
 [armL,armR].forEach(a=>a.add(box(.2,.85,.2,lm,0,-.42,0)));[legL,legR].forEach(l=>{l.add(box(.28,.85,.3,lm,0,-.42,0));l.add(box(.38,.16,.55,mat(o.foot),0,-.9,.1))});
 g.add(box(1.1,1.15,.7,mat(o.body),0,1.72,0));g.add(box(.85,.7,.75,mat(o.head),0,2.65,0));g.add(box(.66,.36,.06,mat(0x0b1020),0,2.67,.38));
 const eyes=[-.16,.16].map(a=>{const e=box(.13,.17,.04,emi(o.eye),a,2.68,.42);g.add(e);return e});
 const cg=new THREE.Group();cg.position.set(0,4.2,0);g.add(cg);return new Walker(g,{armL,armR,legL,legR,eyes,cg})}
const robot=makeChar({body:0x7c5cff,head:0xcfd8e3,limb:0x8b98a5,foot:0xcfd8e3,eye:0x79c0ff},-5.3,1.8);
const chest=new THREE.Mesh(new THREE.SphereGeometry(.11,12,10),emi(0x3fb950));chest.position.set(0,1.75,.36);robot.g.add(chest);
{const a=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.35,8),mat(0x8b98a5));a.position.set(0,3.2,0);robot.g.add(a)}
const tip=new THREE.Mesh(new THREE.SphereGeometry(.09,10,8),emi(0xf85149));tip.position.set(0,3.42,0);robot.g.add(tip);
robot.tick=now=>{chest.material.emissiveIntensity=.4+.4*Math.sin(now/200);tip.material.emissiveIntensity=.3+.7*(Math.sin(now/150)>0)};
const thief=makeChar({body:0x20202c,head:0x15151d,limb:0x2b2b38,foot:0x0a0a10,eye:0xffd23f},40,1.8);
for(let i=0;i<3;i++)thief.g.add(box(1.12,.09,.72,mat(0xe6edf3),0,1.4+i*.28,0));
{const b=new THREE.Mesh(new THREE.CylinderGeometry(.46,.46,.2,14),mat(0x8b1a1a));b.position.set(0,3.02,0);thief.g.add(b);const d=new THREE.Mesh(new THREE.SphereGeometry(.44,14,10),mat(0x8b1a1a));d.scale.y=.7;d.position.set(0,3.1,0);thief.g.add(d);const bag=new THREE.Mesh(new THREE.SphereGeometry(.5,12,10),mat(0x6b4a2b));bag.position.set(0,1.9,-.6);thief.g.add(bag)}
const W=[robot,thief];let focus=robot;
// Items
function item(k,t,col){const g=new THREE.Group();g.userData.item=1;if(k=="dek"){const m=emi(0x3fb950);g.add(new THREE.Mesh(new THREE.TorusGeometry(.2,.07,8,16),m));g.add(box(.07,.55,.07,m,0,-.38,0));g.add(box(.2,.07,.07,m,.12,-.55,0))}
 else if(k=="edek"){const m=emi(0xd2a8ff);g.add(box(.45,.4,.35,m));const s=new THREE.Mesh(new THREE.TorusGeometry(.14,.05,8,16,Math.PI),m);s.position.y=.2;g.add(s)}
 else if(k=="data")g.add(box(.55,.45,.45,emi(0x79c0ff)));else if(k=="text")g.add(box(.7,.5,.06,emi(0xffd98a)));else g.add(new THREE.Mesh(new THREE.ConeGeometry(.28,.7,8),emi(0xff8a1f)));
 const l=label(t,col,.55);l.position.y=.9;g.add(l);return g}
function carry(w,a){while(w.cg.children.length)w.cg.remove(w.cg.children[0]);a.forEach((x,i)=>{const g=item(x[0],x[1],x[2]);g.position.x=(i-(a.length-1)/2)*1.5;w.cg.add(g)})}
function fly(k,t,c,from,to,ms,arc){sfx.whoosh();return new Promise(res=>{const g=item(k,t,c);g.position.copy(from);scene.add(g);const t0=performance.now();(function f(n){const q=Math.min((n-t0)/ms,1),e=q*q*(3-2*q);g.position.lerpVectors(from,to,e);g.position.y+=Math.sin(q*Math.PI)*(arc||1.3);g.rotation.y+=.12;if(q<1)requestAnimationFrame(f);else{scene.remove(g);res()}})(t0)})}
const sparks=[],sg2=new THREE.SphereGeometry(.07,6,6);
function burst(p,col,n){sfx.burst();for(let i=0;i<n;i++){const m=new THREE.Mesh(sg2,new THREE.MeshBasicMaterial({color:col,transparent:true}));m.position.copy(p);m.v=new THREE.Vector3((Math.random()-.5)*4,Math.random()*4+1,(Math.random()-.5)*4);m.life=1;scene.add(m);sparks.push(m)}}
const wp=o=>o.getWorldPosition(new THREE.Vector3()),VP=()=>new THREE.Vector3(0,2.4,-1.2),DP=()=>new THREE.Vector3(8,1.7,-1.2),HP=w=>wp(w.cg);
let zm=1,spin=false,vopen=false,glow=0,dbglow=0,ledCol=0x3fb950,alarm=false,vshake=0,az=0,el=.3,dist=15,gD=15,gX=0,drag=false,last=performance.now(),qualityStart=last,qualityFrames=0,lastShadowUpdate=0;
function size(){const w=stage.clientWidth,h=stage.clientHeight;renderRatio=Math.min(renderRatio,maxPixelRatio());renderer.setPixelRatio(renderRatio);renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}addEventListener("resize",size);size();
const cv=$("c"),ptrs=new Map(),clampZ=v=>Math.max(.35,Math.min(1.9,v));let px=0,py=0,pd=0;
cv.onpointerdown=e=>{ptrs.set(e.pointerId,[e.clientX,e.clientY]);drag=ptrs.size==1;px=e.clientX;py=e.clientY;cv.setPointerCapture(e.pointerId);if(ptrs.size==2){const[a,b]=[...ptrs.values()];pd=Math.hypot(a[0]-b[0],a[1]-b[1])}};
cv.onpointerup=cv.onpointercancel=e=>{ptrs.delete(e.pointerId);drag=ptrs.size==1;pd=0;const v=[...ptrs.values()][0];if(v){px=v[0];py=v[1]}};
cv.onpointermove=e=>{if(!ptrs.has(e.pointerId))return;ptrs.set(e.pointerId,[e.clientX,e.clientY]);if(ptrs.size==2){const[a,b]=[...ptrs.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)zm=clampZ(zm*pd/d);pd=d;return}if(!drag)return;az-=(e.clientX-px)*.006;if(e.pointerType=="mouse"||gmode)el=Math.max(.05,Math.min(1.1,el+(e.clientY-py)*.005));px=e.clientX;py=e.clientY};
cv.addEventListener("wheel",e=>{e.preventDefault();zm=clampZ(zm*Math.exp(e.deltaY*.001))},{passive:false});$("zi").onclick=()=>zm=clampZ(zm*.8);$("zo").onclick=()=>zm=clampZ(zm*1.25);
const lerp=(a,b,t)=>a+(b-a)*t,ang=(a,b)=>{let d=b-a;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d};
function loop(now){requestAnimationFrame(loop);const dt=Math.min((now-last)/1000,.05);last=now;envTick(now);sndTick(now);drawMini();if(gmode)gameTick(dt,now);W.forEach(w=>w.update(dt,now));
 if(document.visibilityState==="visible"){qualityFrames++;if(now-qualityStart>=2000){const fps=qualityFrames*1000/(now-qualityStart),next=fps<55?Math.max(minPixelRatio,renderRatio-.15):fps>65?Math.min(maxPixelRatio(),renderRatio+.05):renderRatio;if(next!==renderRatio){renderRatio=next;renderer.setPixelRatio(renderRatio);size()}qualityFrames=0;qualityStart=now}}else{qualityFrames=0;qualityStart=now}
 if(now-lastShadowUpdate>=1000/30){sun.shadow.needsUpdate=true;lastShadowUpdate=now}
 doorG.rotation.y=lerp(doorG.rotation.y,vopen?-1.75:0,.06);if(spin)wheel.rotation.z+=dt*5;glow=lerp(glow,spin?1:0,.1);
 const rc=alarm?0xff2a2a:0x7c5cff,fl2=alarm?(Math.sin(now/90)>0?1:.2):1;vl.color.setHex(rc);ring.material.color.setHex(rc);ring.material.emissive.setHex(rc);ring.material.emissiveIntensity=(.7+glow*1.5)*fl2;vl.intensity=(.4+glow*3)*fl2+(alarm?2:0);
 vshake=lerp(vshake,0,.05);vt.position.x=Math.sin(now/22)*vshake;dbglow=lerp(dbglow,0,.04);
 leds.forEach((l,i)=>{l.material.color.setHex(ledCol);l.material.emissive.setHex(ledCol);l.material.emissiveIntensity=.5+.5*Math.sin(now/300+i*2)+dbglow*3});
 for(let i=sparks.length-1;i>=0;i--){const s=sparks[i];s.life-=dt*1.1;s.v.y-=dt*6;s.position.addScaledVector(s.v,dt);s.material.opacity=Math.max(s.life,0);if(s.life<=0){scene.remove(s);s.material.dispose();sparks.splice(i,1)}}
 dist=lerp(dist,gD*zm,.05);const gm=!!gmode,cu=cam.userData,tgx=gm?focus.g.position.x:focus.g.position.x*.5+gX,tgz=gm?focus.g.position.z*.7:0;cu.t=lerp(cu.t||0,tgx,gm?.1:.04);cu.z=lerp(cu.z||0,tgz,gm?.1:.04);
 const a=az+(drag||gm?0:Math.sin(now/3000)*.1),tg=cu.t,zz=cu.z;cam.position.set(tg+Math.sin(a)*dist*Math.cos(el),1.8+Math.sin(el)*dist,zz+Math.cos(a)*dist*Math.cos(el));cam.lookAt(tg,1.8,zz-.5);renderer.render(scene,cam)}
/* ---------- Animations ---------- */
const POS={home:[-5.3,1.8],vault:[-2.9,1.8],db:[5.3,1.8],front:[-1,5.4]};
async function go(w,x,z){w.tx=x;w.tz=z;await sleep(120);while(w.walking||Math.hypot(w.tx-w.g.position.x,w.tz-w.g.position.z)>.06)await sleep(60);await sleep(250)}
const walk=(k)=>go(robot,POS[k][0],POS[k][1]);
async function act(w,ms){w.armup=true;await sleep(ms);w.armup=false}
const shot=(d,x)=>{gD=d;gX=x||0};
async function scr(dst,col){const ch="▓▒░#@$%&*+=?<>0123456789abcdef";for(let f=0;f<=22;f++){const k=Math.floor(dst.length*f/22);let s=dst.slice(0,k);for(let i=k;i<dst.length;i++)s+=ch[Math.random()*ch.length|0];screen(s,col);if(f%3==0)burst(wp(sm),0xd2a8ff,3);if(f%2==0)sfx.tick();await sleep(60)}}
const reset=()=>{vopen=spin=alarm=false;ledCol=0x3fb950;vmsg.visible=false;robot.armup=thief.armup=false;robot.fy=null;robot.eyes.forEach(e=>{e.material.color.setHex(0x79c0ff);e.material.emissive.setHex(0x79c0ff)});carry(robot,[]);carry(thief,[]);thief.g.position.set(40,0,1.8);thief.tx=40;focus=robot;shot(15,0);while(thief.cg.children.length)thief.cg.remove(thief.cg.children[0])};
/* ---------- Cinema sequences ---------- */
let recs=[],sel=-1,busy=false;
function render(){$("recs").innerHTML=recs.map((r,i)=>`<div class="rec ${i==sel?"sel":""}" data-i="${i}"><b>#${i+1}</b><span>${r.bad?"⚠️ ":""}Encrypted sample</span><code>${r.edek}</code><span class="vb">v${r.v}</span></div>`).join("")||"<div class='rec'>No records yet</div>";document.querySelectorAll(".rec[data-i]").forEach(e=>e.onclick=()=>{sel=+e.dataset.i;render()})}
async function lock(f){if(busy)return;if(gmode){say("Select Cinema mode first");return}busy=true;document.querySelectorAll(".act").forEach(b=>b.disabled=true);try{await f()}catch(e){const m=e.name=="OperationError"?"Authentication failed: ciphertext was modified":e.message;log("Error: "+m);say("❌ "+m)}finally{reset();$("prog").style.width="0";busy=false;document.querySelectorAll(".act").forEach(b=>b.disabled=false)}}
async function enc(){const t=($("txt").value.trim()||"Hello").slice(0,18);$("out").textContent="";
 await title("Scene 1 · Encryption");screen(t,"#e6edf3");
 await S("1. Plaintext","The operator collects <b>“"+escapeHtml(t)+"”</b> from the workstation. This is plaintext: anyone who can access it can read it. Encryption limits readability to authorized holders of the key.","Operator collects plaintext",async()=>{await act(robot,1100);carry(robot,[["text",t,"#ffe9a8"]])});
 await S("2. Visit the KMS","Encryption requires a key. Request one from the simulated KMS rather than hard-coding it or storing it in plaintext.","Operator approaches the KMS…",async()=>{shot(12,-3);await walk("vault")});
 let dek,edek;shot(10,-1);
 await S("3. Request a DEK","The operator presents an authorization token and requests a fresh data encryption key (DEK). The wrapping key remains in the simulated KMS.","Generating a data key…",async()=>{await act(robot,700);vopen=true;spin=true;await sleep(1600);({dek,edek}=await V.newDek(V.token));spin=false;log("KMS generated and wrapped a fresh 32-byte DEK");val("k1",hex(dek).slice(0,32)+"… (demo only)");val("k2",edek.slice(0,46)+"…")});
 await S("4. Two forms of the DEK","<b>Unwrapped DEK</b> (green): 32 random bytes used temporarily by the application. <b>Wrapped DEK</b> (purple): the same key encrypted under the wrapping key. <code>vault:v"+V.ver+":</code> identifies the wrapping key version.","KMS returns the unwrapped and wrapped DEK",async()=>{await Promise.all([fly("dek","unwrapped DEK","#3fb950",VP(),HP(robot),1300),fly("edek","wrapped DEK","#d2a8ff",VP(),HP(robot).add(new THREE.Vector3(.5,0,0)),1500)]);carry(robot,[["text",t,"#ffe9a8"],["dek","unwrapped DEK","#3fb950"],["edek","wrapped DEK","#d2a8ff"]]);vopen=false});
 await S("5. Return to workstation","The application encrypts the data locally. The KMS handles key operations rather than receiving the message itself.","Operator returns to workstation",async()=>{shot(15,0);await walk("home")});
 shot(9,-4);const s=await seal(await imp(dek,"encrypt"),TE.encode(t)),blob=b64(new Uint8Array([...s.n,...s.ct])),tag=s.ct.slice(-16);dek.fill(0);val("k1","(released)");
 await S("6. Generate a nonce","<b>Nonce</b> = “number used once”: <code>"+hex(s.n)+"</code> (12 bytes). Generate a new random nonce for encryption. It is stored with the ciphertext and must never be reused with the same key.","The application receives the message and unwrapped DEK",async()=>{await Promise.all([fly("text",t,"#ffe9a8",HP(robot),wp(sm),1200),fly("dek","unwrapped DEK","#3fb950",HP(robot),wp(sm),1200)]);carry(robot,[["edek","wrapped DEK","#d2a8ff"]]);screenLines([["nonce: "+hex(s.n).slice(0,12)+"…","#ffd98a"],["message: "+t,"#e6edf3"]]);val("k3",hex(s.n));await sleep(900)});
 await S("7. Encrypt with AES-256-GCM","AES-256-GCM encrypts the plaintext and appends a 16-byte authentication tag: <code>"+hex(tag)+"</code>. Changing even one byte causes authentication to fail.","Plaintext becomes ciphertext…",async()=>{await scr(blob.slice(0,24),"#d2a8ff");val("k5",hex(tag));val("k4",blob.slice(0,46)+"…");log("AES-GCM: 12-byte nonce and 16-byte tag")});
 await S("8. Release the plaintext key","Do not store the unwrapped DEK with the ciphertext. Release its application reference and keep only the wrapped DEK. Browser memory erasure is not guaranteed.","Release the unwrapped DEK",async()=>{burst(wp(sm),0xff8a1f,50);await sleep(800);await fly("data","ciphertext","#79c0ff",wp(sm),HP(robot),1200);carry(robot,[["data","ciphertext","#79c0ff"],["edek","wrapped DEK","#d2a8ff"]])});
 await S("9. Visit record store","Store ciphertext and the wrapped DEK together; the wrapping key remains in the KMS.","Operator approaches the record store…",async()=>{shot(15,2);await walk("db");shot(10,5)});
 await S("Record stored","The record contains encrypted data and a wrapped DEK. A stolen record alone does not reveal its contents. Select Decrypt to recover the sample.","Complete. The wrapping key stayed inside the simulated KMS.",async()=>{await act(robot,900);await Promise.all([fly("data","ciphertext","#79c0ff",HP(robot),DP(),1100),fly("edek","wrapped DEK","#d2a8ff",HP(robot),DP(),1300)]);carry(robot,[]);dbglow=1;recs.push({blob,edek,v:edek.split(":")[1].slice(1)});sel=recs.length-1;render();log("Stored ciphertext and wrapped DEK");screen("APPLICATION READY");await sleep(1200)});
 shot(15,0);await walk("home")}
async function dec(){if(sel<0){say("Create a sample record with Encrypt first");return}const r=recs[sel];$("out").textContent="";
 await title("Scene 2 · Decryption");let dek;
 await S("1. Retrieve record","The operator retrieves ciphertext and the wrapped DEK. The message remains unreadable until the DEK is unwrapped.","Operator approaches the record store…",async()=>{shot(15,2);await walk("db");shot(10,5);await act(robot,800);await Promise.all([fly("data","ciphertext","#79c0ff",DP(),HP(robot),1200),fly("edek","wrapped DEK","#d2a8ff",DP(),HP(robot),1400)]);carry(robot,[["data","ciphertext","#79c0ff"],["edek","wrapped DEK","#d2a8ff"]]);dbglow=1});
 await S("2. Visit the KMS","The KMS must unwrap the DEK with the appropriate wrapping key version.","Operator approaches the KMS…",async()=>{shot(12,-3);await walk("vault");shot(10,-1)});
 await S("3. Unwrap the DEK","The operator presents the wrapped DEK and token. The prefix (<code>"+r.edek.split(":").slice(0,2).join(":")+":</code>) selects the wrapping key version. Only the unwrapped DEK is returned.","Unwrapping the DEK…",async()=>{await act(robot,600);await fly("edek","wrapped DEK","#d2a8ff",HP(robot),VP(),1200);carry(robot,[["data","ciphertext","#79c0ff"]]);vopen=true;spin=true;await sleep(1500);dek=await V.decDek(r.edek,V.token);spin=false;log("KMS unwrapped the DEK using key v"+r.v+" successfully");val("k1",hex(dek).slice(0,32)+"…")});
 await S("4. Receive unwrapped DEK","The KMS returns a temporary unwrapped data key for local decryption.","KMS returns the DEK",async()=>{await fly("dek","unwrapped DEK","#3fb950",VP(),HP(robot),1300);carry(robot,[["data","ciphertext","#79c0ff"],["dek","unwrapped DEK","#3fb950"]]);vopen=false});
 await S("5. Return to workstation","The application decrypts the data locally. The KMS does not receive the message.","Operator returns to workstation",async()=>{shot(15,0);await walk("home");shot(9,-4)});
 const raw=unb64(r.blob);val("k3",hex(raw.slice(0,12)));val("k5",hex(raw.slice(-16)));
 await S("6. Parse nonce and tag","The first 12 bytes are the nonce (<code>"+hex(raw.slice(0,12))+"</code>). The last 16 bytes are the authentication tag (<code>"+hex(raw.slice(-16))+"</code>). Authentication must succeed before plaintext is returned.","Operator parses the encrypted record",async()=>{await Promise.all([fly("data","ciphertext","#79c0ff",HP(robot),wp(sm),1200),fly("dek","unwrapped DEK","#3fb950",HP(robot),wp(sm),1200)]);carry(robot,[]);screenLines([["nonce: "+hex(raw.slice(0,12)).slice(0,14)+"…","#ffd98a"],["ciphertext: "+r.blob.slice(16,26)+"…","#d2a8ff"],["tag:   "+hex(raw.slice(-16)).slice(0,14)+"…","#79c0ff"]]);await sleep(1400)});
 let pt;try{pt=await aesDec(dek,raw)}finally{dek.fill(0);val("k1","(released)");}
 await S("7. Verify and decrypt","GCM verifies the authentication tag and returns plaintext only if verification succeeds.","Recovering plaintext…",async()=>{screenLines([["Authentication verified","#3fb950"]]);await sleep(1200);await scr(pt,"#3fb950");screen(pt,"#3fb950");val("k6",pt);log("Authentication verified; plaintext recovered")});
 await S("8. Release the plaintext key","Decryption is complete. The application releases the temporary DEK; secure memory erasure is not guaranteed.","Release the unwrapped DEK",async()=>{burst(wp(sm),0xff8a1f,50);await sleep(900);await fly("text",pt,"#ffe9a8",wp(sm),HP(robot),1200);carry(robot,[["text",pt,"#ffe9a8"]])});
 const big=label("🔓 "+pt,"#3fb950",1.5);big.position.set(0,2.2,0);robot.cg.add(big);
 await S("Plaintext recovered","Recovered message: <b>“"+escapeHtml(pt)+"”</b>. Record store → KMS (unwrap key) → workstation (decrypt data).","Recovered: “"+pt+"”",async()=>{shot(11,-1);await go(robot,POS.front[0],POS.front[1]);robot.fy=0;robot.armup=true;$("out").textContent="🔓 "+pt;await sleep(1500)});
 robot.cg.remove(big);robot.armup=false;robot.fy=null;carry(robot,[]);shot(15,0);await walk("home");screen("APPLICATION READY")}
async function rot(){await title("🎬 Rotation");await S("Key rotation","Rotation creates a new wrapping key version (v"+(V.ver+1)+"). Earlier versions are retained, so v"+V.ver+" records remain readable. New DEKs use the latest version; rotation alone does not rewrap old records.","Operator requests key rotation",async()=>{shot(12,-3);await walk("vault");shot(10,-1);await act(robot,900);vopen=true;spin=true;await sleep(1800);await V.rotate(V.token);spin=false;vopen=false;setVer();log("New wrapping key version: v"+V.ver+". Earlier versions retained.")});shot(15,0);await walk("home")}
async function steal(){if(sel<0){say("Create a sample record with Encrypt first");return}const r=recs[sel];$("why").innerHTML="";$("out").textContent="";
 await title("Scene 3 · Adversary demonstration");focus=thief;robot.eyes.forEach(e=>{e.material.color.setHex(0x333a4a);e.material.emissive.setHex(0x333a4a)});
 await S("1. Unauthorized visitor","In this fictional scenario, an adversary accesses the simulated record store but lacks an authorized KMS token.","Adversary approaches the record store…",async()=>{shot(14,4);thief.g.position.set(30,0,1.2);thief.tx=30;thief.tz=1.2;thief.speed=2.3;await go(thief,6.6,1.4)});
 await S("2. Record exposure","The exposed record contains only ciphertext and a wrapped DEK, not plaintext or the wrapping key.","Adversary obtains a sample record",async()=>{ledCol=0xff2a2a;await act(thief,900);await Promise.all([fly("data","ciphertext","#79c0ff",DP(),HP(thief),1100),fly("edek","wrapped DEK","#d2a8ff",DP(),HP(thief),1300)]);carry(thief,[["data","ciphertext","#79c0ff"],["edek","wrapped DEK","#d2a8ff"]]);dbglow=1;log("Encrypted record exposed in simulation")});
 const raw=unb64(r.blob),lab=label("Key trial #0","#f85149",1.2);lab.position.set(0,1.3,0);thief.cg.add(lab);let hits=0,N=600;
 await S("3. Random key trials","The demonstration tries random 256-bit keys against its own ciphertext. The key space is 2²⁵⁶, approximately 1.16 × 10⁷⁷ possibilities; exhaustive search is infeasible.","Testing random keys against the sample…",async()=>{shot(10,5);for(let i=1;i<=N;i++){try{await aesDec(rb(32),raw);hits++}catch(e){}if(i%20==0){lab.set("Key trial #"+i+" ❌","#f85149");val("k6","trial "+i+", successes: "+hits);await sleep(110)}}why("<b>Random key test:</b> "+N+" local trials; successes: "+hits+". Exhaustive search is computationally infeasible.");log("Adversary "+N+" random key trials: "+hits+" successes")});
 thief.cg.remove(lab);
 await S("4. Authorization check","The simulated KMS checks the caller token before unwrapping a DEK. The unauthorized request should fail.","Testing an unauthorized request…",async()=>{focus=thief;shot(11,-1);thief.speed=4.5;await go(thief,-2.2,3);thief.speed=2.3;thief.armup=true;vshake=.12;await sleep(900);let msg;try{await V.decDek(r.edek,"invalid-demo-token");msg="Unexpected authorization"}catch(e){msg=e.message}alarm=true;sfx.alarm();vmsg.set("🚨 "+msg,"#f85149");vmsg.visible=true;robot.eyes.forEach(e=>{e.material.color.setHex(0xf85149);e.material.emissive.setHex(0xf85149)});why("<b>Authorization result:</b> <code>"+msg+"</code>. The simulated KMS rejects invalid tokens.");log("Unauthorized request result: "+msg);await sleep(2200)});
 await S("5. Ciphertext tampering","Change a byte in a local copy of the ciphertext. AES-GCM must reject the altered record because its authentication tag no longer matches.","Modifying a local ciphertext copy…",async()=>{thief.armup=false;burst(HP(thief),0xffd23f,25);const bad=raw.slice();bad[bad.length-1]^=1;const dk=await V.decDek(r.edek,V.token);let res;try{await aesDec(dk,bad);res="Unexpected success"}catch(e){res=e.name}why("<b>Tamper test:</b> <code>"+res+"</code>. Authenticated decryption detects changes.");log("Tamper test result: "+res);await sleep(1500)});
 await S("6. Review results","The sample illustrates four controls: wrapped DEKs, authorization, large key space, and authenticated encryption. Real security also depends on protecting endpoints and credentials.","Demonstration complete",async()=>{thief.armup=true;await sleep(1500);thief.armup=false;why("The adversary did not recover the sample or forge valid ciphertext.");thief.speed=7;await go(thief,34,1.8)});
 alarm=false;vmsg.visible=false}
/* ---------- Game mode ---------- */
let gmode=null,player=robot,crouch=false,jx=0,jy=0;const keys={};
const G={inv:[],dek:null,edek:null,blob:null,txt:"",fresh:false,busy:false,alert:0,stolen:null,did:{},cool:0,wi:1,wps:[[-5.3,1.8],[6.5,1.8]],eye:0};
const ST={desk:[-8,-1.2],vault:[0,-1.2],db:[8,-1.2]},has=k=>G.inv.some(i=>i[0]==k),toast=t=>{say(t);log(t);/❌|Authentication/.test(t)?sfx.err():/🚨/.test(t)?sfx.alarm():sfx.ok()},isCr=()=>crouch||keys.shift;
const nearSt=()=>{const p=player.g.position;let b=null,bd=3.6;for(const k in ST){const d=Math.hypot(p.x-ST[k][0],p.z-ST[k][1]);if(d<bd){bd=d;b=k}}return b};
function objective(){if(!G.inv.length)return recs.length?"Visit workstation for a new sample or record store to decrypt":"Visit workstation and collect sample";if(has("text")&&has("dek"))return "Visit workstation and encrypt";if(has("text"))return "Visit KMS and request a DEK";if(has("data")&&has("dek"))return "Visit workstation and decrypt";if(has("data")&&has("edek"))return G.fresh?"Visit record store and save":"Visit KMS to unwrap the DEK";return ""}
function thiefObj(){return !G.stolen?"Collect an encrypted sample (E)":!G.did.knock?"Visit KMS for authorization test (E)":!G.did.brute?"F: run random key trials":!G.did.tamper?"Return to store for tamper test (E)":"All challenges complete. Sample remained unreadable."}
function actLabel(st){if(gmode=="thief"){if(st=="db")return !recs.length?"No records. Create a sample in Operator or Cinema mode.":!G.stolen?"E: collect encrypted record":!G.did.tamper?"E: tamper with sample":"";if(st=="vault")return G.stolen?"E: test invalid token":"";return ""}
 if(st=="desk")return !G.inv.length?"E: collect plaintext":has("text")&&has("dek")?"E: encrypt":has("data")&&has("dek")?"E: decrypt":"";
 if(st=="vault")return has("text")&&!has("dek")?"E: request DEK":has("data")&&has("edek")&&!G.fresh?"E: unwrap DEK":"";
 if(st=="db")return has("data")&&has("edek")&&G.fresh?"E: store record":!G.inv.length?(recs.length?"E: retrieve record":"No records"):"";return ""}
async function robotAct(){const st=nearSt();if(!st||G.busy)return;const L=actLabel(st);if(!L.startsWith("E:"))return toast((L||"No available action here")+". Next: "+objective());G.busy=true;
 try{if(st=="desk"){
  if(!G.inv.length){G.txt=($("txt").value.trim()||"Hello").slice(0,18);G.inv=[["text",G.txt,"#ffe9a8"]];screen(G.txt,"#e6edf3");toast("Sample collected. Visit the KMS.")}
  else if(has("text")&&has("dek")){const s=await seal(await imp(G.dek,"encrypt"),TE.encode(G.txt)),blob=b64(new Uint8Array([...s.n,...s.ct]));val("k3",hex(s.n));val("k5",hex(s.ct.slice(-16)));val("k4",blob.slice(0,46)+"…");carry(player,[]);await scr(blob.slice(0,24),"#d2a8ff");burst(wp(sm),0xff8a1f,40);G.dek?.fill(0);G.dek=null;val("k1","(released)");G.blob=blob;G.fresh=true;G.inv=[["data","ciphertext","#79c0ff"],["edek","wrapped DEK","#d2a8ff"]];toast("Encrypted (nonce "+hex(s.n).slice(0,8)+"…). DEK released. Visit the record store.")}
  else if(has("data")&&has("dek")){let pt;try{pt=await aesDec(G.dek,unb64(G.blob))}finally{G.dek?.fill(0);G.dek=null;val("k1","(released)");}carry(player,[]);await scr(pt,"#3fb950");screen(pt,"#3fb950");val("k6",pt);$("out").textContent="🔓 "+pt;G.dek?.fill(0);G.dek=null;burst(wp(sm),0xff8a1f,30);G.inv=[["text",pt,"#ffe9a8"]];carry(player,G.inv);const big=label("🔓 "+pt,"#3fb950",1.5);big.position.set(0,2.2,0);player.cg.add(big);toast("Decrypted. DEK released.");await sleep(1200);player.cg.remove(big);G.inv=[];carry(player,[]);return}
 }else if(st=="vault"){
  vopen=true;spin=true;await sleep(1100);
  if(has("text")){const r=await V.newDek(V.token);G.dek=r.dek;G.edek=r.edek;val("k1",hex(r.dek).slice(0,32)+"…");val("k2",r.edek.slice(0,46)+"…");G.inv=[["text",G.txt,"#ffe9a8"],["dek","unwrapped DEK","#3fb950"],["edek","wrapped DEK","#d2a8ff"]];toast("KMS returned both DEK forms. Return to the workstation.")}
  else{G.dek=await V.decDek(G.edek,V.token);val("k1",hex(G.dek).slice(0,32)+"…");G.inv=[["data","ciphertext","#79c0ff"],["dek","unwrapped DEK","#3fb950"]];toast("DEK unwrapped. Return to workstation and decrypt.")}
  spin=false;vopen=false;
 }else if(st=="db"){
  if(has("data")&&has("edek")){recs.push({blob:G.blob,edek:G.edek,v:G.edek.split(":")[1].slice(1)});sel=recs.length-1;render();dbglow=1;G.inv=[];G.txt="";toast("Record saved. Retrieve it to decrypt.")}
  else{const r=recs[sel];G.blob=r.blob;G.edek=r.edek;G.fresh=false;G.inv=[["data","ciphertext","#79c0ff"],["edek","wrapped DEK","#d2a8ff"]];dbglow=1;toast("Record retrieved. Visit the KMS.")}
 }carry(player,G.inv)}catch(e){spin=false;vopen=false;G.dek?.fill(0);G.dek=null;G.inv=[];carry(player,[]);val("k1","(released)");toast("❌ "+(e.name=="OperationError"?"Authentication failed: ciphertext was modified!":e.message))}finally{G.busy=false}}
function finCheck(){if(G.did.knock&&G.did.brute&&G.did.tamper&&!G.did.fin){G.did.fin=1;why("Challenge complete: no readable data or valid forged ciphertext was recovered.");toast("Challenge complete: sample remained unreadable.")}}
async function thiefAct(){const st=nearSt();if(!st||G.busy)return;const L=actLabel(st);if(!L.startsWith("E:"))return toast(L||"No action available here");G.busy=true;
 try{if(st=="db"){
  if(!G.stolen){const r=recs[sel];if(!r){toast("No records");return}ledCol=0xff2a2a;dbglow=1;G.stolen=r;G.inv=[["data","ciphertext","#79c0ff"],["edek","wrapped DEK","#d2a8ff"]];toast("Encrypted sample collected. The operator observes the simulation.")}
  else{const raw=unb64(G.stolen.blob);raw[raw.length-1]^=1;G.stolen.blob=b64(raw);G.stolen.bad=true;G.did.tamper=1;render();burst(wp(thief.cg),0xffd23f,25);why("A byte was modified in the sample record. Try decrypting it in Operator or Cinema mode to observe authentication failure.");toast("Sample modified: authenticated decryption will reject it.");finCheck()}
 }else if(st=="vault"){let msg;try{await V.decDek(G.stolen.edek,"invalid-demo-token");msg="Unexpected authorization"}catch(e){msg=e.message}alarm=true;vshake=.12;vmsg.set("🚨 "+msg,"#f85149");vmsg.visible=true;G.alert=Math.max(G.alert,9);G.did.knock=1;why("<b>Authorization result:</b> <code>"+msg+"</code>. An invalid token cannot unwrap the sample DEK.");toast("🚨 "+msg+". Alarm triggered; KMS remains locked.");setTimeout(()=>{alarm=false;vmsg.visible=false},5000);finCheck()}
 carry(player,G.inv)}catch(e){toast(e.message)}finally{G.busy=false}}
async function brute(){if(gmode!="thief"||G.busy)return;if(!G.stolen)return toast("Collect an encrypted sample first");G.busy=true;const raw=unb64(G.stolen.blob),lab=label("Key trial #0","#f85149",1.2);lab.position.set(0,1.3,0);thief.cg.add(lab);let hits=0;
 for(let i=1;i<=400;i++){try{await aesDec(rb(32),raw);hits++}catch(e){}if(i%20==0){lab.set("Key trial #"+i+" ❌","#f85149");await sleep(90)}}
 thief.cg.remove(lab);G.did.brute=1;why("<b>Random key test:</b> 400 local trials, successes: "+hits+". 2²⁵⁶ ≈ 1.16 × 10⁷⁷ possible keys.");toast("400 trials, "+hits+" successes; exhaustive search is infeasible.");G.busy=false;finCheck()}
function setEyes(c){if(G.eye==c)return;G.eye=c;robot.eyes.forEach(e=>{e.material.color.setHex(c);e.material.emissive.setHex(c)})}
function guard(dt){const rp=robot.g.position,tp=thief.g.position,dx=tp.x-rp.x,dz=tp.z-rp.z;G.d=Math.hypot(dx,dz);robot.tx=rp.x;robot.tz=rp.z;robot.fy=Math.atan2(dx,dz);setEyes(alarm?0xf85149:(G.stolen?0xf0b429:0x79c0ff));robot.armup=alarm}
const segSet=m=>document.querySelectorAll("#seg button").forEach(b=>b.classList.toggle("on",b.dataset.m==m));
let AC=null,sound=false;function tone(f,d,ty,v,t0){if(!sound)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+(t0||0);o.type=ty||"sine";o.frequency.value=f;g.gain.setValueAtTime(v||.06,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d+.02)}catch(e){}}
function noise(d,v,f0,f1,t0){if(!sound)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const n=Math.floor(AC.sampleRate*d),b=AC.createBuffer(1,n,AC.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=Math.random()*2-1;const sr=AC.createBufferSource();sr.buffer=b;const f=AC.createBiquadFilter();f.type="bandpass";const t=AC.currentTime+(t0||0);f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);const g=AC.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);sr.connect(f);f.connect(g);g.connect(AC.destination);sr.start(t)}catch(e){}}
function sweep(f0,f1,d,v,ty){if(!sound)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;o.type=ty||"sawtooth";o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d+.02)}catch(e){}}
let lastB=0,ambG=null;
function ambient(){if(ambG||!sound)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();ambG=AC.createGain();ambG.gain.value=.02;[48,96,144].forEach((f,i)=>{const o=AC.createOscillator(),g=AC.createGain();o.type="sine";o.frequency.value=f;g.gain.value=.5/(i+1);o.connect(g);g.connect(ambG);o.start()});ambG.connect(AC.destination)}catch(e){}}
const sfx={ok(){tone(660,.12);tone(880,.16,"sine",.06,.1)},err(){tone(140,.35,"sawtooth",.07);noise(.2,.1,400,100)},alarm(){for(let i=0;i<6;i++)tone(i%2?620:880,.18,"square",.045,i*.2)},step(){tone(520,.08,"triangle",.04)},
 foot(){noise(.06,.2,1600,500);tone(62,.1,"sine",.08)},open(){noise(.5,.12,300,80);tone(90,.4,"sawtooth",.05);tone(180,.3,"triangle",.04,.15)},close(){tone(160,.2,"triangle",.05);tone(70,.3,"sawtooth",.06,.12);noise(.15,.2,1200,300,.1)},
 whirr(){sweep(90,260,.8,.03)},blip(){tone(1200,.06,"square",.03);tone(1600,.08,"square",.03,.07)},servo(){sweep(240,420,.16,.02);sweep(420,300,.12,.02)},
 burst(){const n=performance.now();if(n-lastB<110)return;lastB=n;noise(.35,.12,2500,400)},whoosh(){noise(.4,.08,400,1800)},tick(){tone(1800,.02,"square",.015)},boom(){tone(55,.9,"sine",.12);noise(.6,.1,600,80)},click(){tone(900,.03,"square",.02)}};
let pv=false,pdb=0,nextSpin=0,pa=[false,false];
function sndTick(now){if(vopen!==pv){pv=vopen;vopen?sfx.open():sfx.close()}if(spin&&now>nextSpin){nextSpin=now+900;sfx.whirr()}if(!spin)nextSpin=0;if(dbglow>.9&&pdb<=.9)sfx.blip();pdb=dbglow;W.forEach((w,i)=>{if(w.armup!==pa[i]){pa[i]=w.armup;sfx.servo()}})}
addEventListener("pointerdown",ambient,{once:true});addEventListener("keydown",ambient,{once:true});document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest("button"))sfx.click()});
const mini=$("mini"),mg=mini.getContext("2d");let c1t="",c2t="";
function drawMini(){const w=mini.width,h=mini.height,X=x=>(x+17)/34*w,Z=z=>(z+7.5)/16*h;mg.clearRect(0,0,w,h);mg.fillStyle="#0b1020dd";mg.fillRect(0,0,w,h);
 [[-8,-1.6,"#79c0ff"],[0,-2.4,"#c9b5ff"],[8,-2,"#3fb950"]].forEach(a=>{mg.fillStyle=a[2];mg.fillRect(X(a[0])-9,Z(a[1])-6,18,12)});
 mg.fillStyle="#79c0ff";mg.beginPath();mg.arc(X(robot.g.position.x),Z(robot.g.position.z),4,0,7);mg.fill();if(thief.g.position.x<20){mg.fillStyle="#ff5d5d";mg.beginPath();mg.arc(X(thief.g.position.x),Z(thief.g.position.z),4,0,7);mg.fill()}
 const a="🔐 KMS v"+V.ver,b="Records: "+recs.length;if(a!=c1t){c1t=a;$("c1").textContent=a}if(b!=c2t){c2t=b;$("c2").textContent=b}}
let lastP="";
function hud(){const l=actLabel(nearSt());let t=(l?"<b>"+l+"</b><br>":"")+"🎯 "+(gmode=="robot"?objective():thiefObj());if(gmode=="thief")t+="<br>Operator is observing"+(alarm?" (alarm active)":"");if(t!==lastP){$("prompt").innerHTML=t;lastP=t}}
function gameTick(dt,now){const p=player,ix=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+jx,iz=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0)+jy;
 const f=[-Math.sin(az),-Math.cos(az)],r=[Math.cos(az),-Math.sin(az)];let mx=f[0]*iz+r[0]*ix,mz=f[1]*iz+r[1]*ix;const L=Math.hypot(mx,mz);
 if(L>.15){mx/=L;mz/=L;p.tx=p.g.position.x+mx*2;p.tz=p.g.position.z+mz*2;p.fy=null;p.speed=gmode=="thief"?(isCr()?1.8:4.4):4.2}else{p.tx=p.g.position.x;p.tz=p.g.position.z;p.fy=p.g.rotation.y}
 p.g.position.x=Math.max(-13,Math.min(13,p.g.position.x));p.g.position.z=Math.max(.3,Math.min(8,p.g.position.z));
 if(gmode=="thief"){thief.g.scale.y=lerp(thief.g.scale.y,isCr()?.8:1,.2);guard(dt)}hud()}
function setMode(m){if(busy||G.busy){segSet(gmode||"film");return}G.dek?.fill(0);val("k1","(released)");reset();Object.assign(G,{inv:[],dek:null,edek:null,blob:null,fresh:false,busy:false,alert:0,stolen:null,did:{},cool:0,wi:1,d:0,eye:0});
 gmode=m=="film"?null:m;segSet(m);document.body.classList.toggle("game",!!gmode);crouch=false;zm=1;lastP="";$("hud").style.display=gmode?"block":"none";cv.style.touchAction=gmode?"none":"pan-y";document.querySelectorAll(".act").forEach(b=>b.disabled=!!gmode);
 robot.g.position.set(-5.3,0,1.8);robot.tx=-5.3;robot.tz=1.8;robot.fy=null;robot.speed=3.4;thief.speed=3.4;thief.g.scale.y=1;carry(robot,[]);screen("APPLICATION READY");
 if(!gmode){player=robot;focus=robot;shot(15,0);el=.3;say("Cinema mode: choose a demonstration");return}
 player=m=="thief"?thief:robot;if(m=="thief"){thief.g.position.set(12,0,5);thief.tx=12;thief.tz=5;robot.speed=2}focus=player;shot(9.5,0);el=.4;
 toast(m=="thief"?"Adversary mode: collect a sample and test its local security controls.":"Operator mode: collect a message, request a DEK, encrypt, store and decrypt it.")}
const doAct=()=>gmode=="thief"?thiefAct():gmode=="robot"?robotAct():0;
addEventListener("keydown",e=>{if(!gmode||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;const k=e.key.toLowerCase();if(["arrowup","arrowdown","arrowleft","arrowright"," "].includes(k))e.preventDefault();keys[k]=true;if(!e.repeat){if(k=="e"||k==" ")doAct();if(k=="f")brute();if(k=="c")crouch=!crouch}});
addEventListener("keyup",e=>{keys[e.key.toLowerCase()]=false});addEventListener("blur",()=>{Object.keys(keys).forEach(k=>keys[k]=false);jx=jy=0;});
$("aE").onpointerdown=doAct;$("aF").onpointerdown=brute;$("aC").onpointerdown=()=>crouch=!crouch;document.querySelectorAll("#seg button").forEach(b=>b.onclick=()=>setMode(b.dataset.m));
document.querySelectorAll(".tabs button").forEach(b=>b.onclick=()=>{document.querySelectorAll(".tabs button").forEach(x=>x.classList.toggle("on",x==b));document.querySelectorAll(".pane").forEach(p=>p.classList.toggle("on",p.id=="p-"+b.dataset.t));b.classList.remove("new")});
$("fs").onclick=()=>document.fullscreenElement?document.exitFullscreen():stage.requestFullscreen&&stage.requestFullscreen();$("snd").onclick=()=>{sound=!sound;$("snd").textContent=sound?"🔊":"🔇";if(ambG)ambG.gain.value=sound?.02:0;else if(sound)ambient()};
const joy=$("joy"),knob=$("knob");function joyMove(e){const b=joy.getBoundingClientRect();let dx=(e.clientX-b.left-b.width/2)/(b.width/2),dy=(e.clientY-b.top-b.height/2)/(b.height/2);const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}jx=dx;jy=-dy;knob.style.transform="translate("+dx*35+"px,"+dy*35+"px)"}
joy.onpointerdown=e=>{joy.setPointerCapture(e.pointerId);joy.dataset.on=1;joyMove(e)};joy.onpointermove=e=>{if(joy.dataset.on)joyMove(e)};joy.onpointerup=joy.onpointercancel=()=>{joy.dataset.on="";jx=jy=0;knob.style.transform=""};
$("bE").onclick=()=>lock(enc);$("bD").onclick=()=>lock(dec);$("bK").onclick=()=>lock(rot);$("bT").onclick=()=>lock(steal);
$("snd").textContent="🔇";document.querySelectorAll(".act,#seg button").forEach(b=>b.disabled=true);$("restart").onclick=()=>{if(confirm("Reset the lab and discard all sample records?"))location.reload()};render();requestAnimationFrame(loop);V.init().then(()=>{document.querySelectorAll(".act,#seg button").forEach(b=>b.disabled=false);setVer();say("Ready. Enter a sample message and choose Encrypt.");log("Local KMS simulation ready. No external service connected.")}).catch(e=>{say("Initialization failed: "+e.message)});
