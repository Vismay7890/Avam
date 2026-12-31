import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
import { gsap } from "https://cdn.jsdelivr.net/npm/gsap@3.12.5/index.js";

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s) => document.querySelector(s);
const sections = [...document.querySelectorAll(".scene")];
const progress = $("#progress-bar");
function showScene(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({behavior: reduceMotion ? "auto" : "smooth", block:"start"});
  const index = sections.indexOf(el);
  progress.style.width = `${((index+1)/sections.length)*100}%`;
}
$("#begin").addEventListener("click", () => showScene("sunflower"));
document.querySelectorAll("[data-next]").forEach(b => b.addEventListener("click", () => showScene(b.dataset.next)));
$("#replay").addEventListener("click", () => showScene("opening"));
$("#music").addEventListener("click", () => {
  const frame = $("#music-frame");
  frame.classList.toggle("show");
  frame.setAttribute("aria-hidden", frame.classList.contains("show") ? "false" : "true");
  $("#music").textContent = frame.classList.contains("show") ? "♫ OUR SONG IS HERE" : "♫ PLAY OUR SONG";
});
$("#yes").addEventListener("click", () => {
  $("#answer-note").textContent = "You just made my universe a little brighter.";
  gsap.fromTo("#answer-note", {scale:.8,opacity:0},{scale:1,opacity:1,duration:.8,ease:"back.out(2)"});
  burstStars();
});
$("#also").addEventListener("click", () => {
  $("#answer-note").textContent = "I'm listening, Avani. Every word.";
  gsap.fromTo("#answer-note", {y:8,opacity:0},{y:0,opacity:1,duration:.6});
});
const observer = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) progress.style.width = `${((sections.indexOf(e.target)+1)/sections.length)*100}%`;
}), {threshold:.45});
sections.forEach(s => observer.observe(s));

function createStarScene(canvas, count=1500) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, innerWidth/innerHeight, .1, 100);
  camera.position.z = 12;
  const renderer = new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  renderer.setSize(innerWidth,innerHeight);
  const positions = new Float32Array(count*3);
  const sizes = new Float32Array(count);
  for(let i=0;i<count;i++){
    positions[i*3]=(Math.random()-.5)*34;
    positions[i*3+1]=(Math.random()-.5)*22;
    positions[i*3+2]=(Math.random()-.5)*18;
    sizes[i]=Math.random()*2.2+.3;
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute("position",new THREE.BufferAttribute(positions,3));
  const mat=new THREE.PointsMaterial({color:0xf5d9a0,size:.045,transparent:true,opacity:.8,sizeAttenuation:true});
  const stars=new THREE.Points(geo,mat); scene.add(stars);
  const glow=new THREE.PointLight(0x789bd6,2,30);glow.position.set(0,0,4);scene.add(glow);
  const clock=new THREE.Clock();
  function animate(){
    requestAnimationFrame(animate);
    const t=clock.getElapsedTime();
    stars.rotation.y=t*.006;stars.rotation.x=Math.sin(t*.08)*.025;
    camera.position.x=Math.sin(t*.07)*.12;
    renderer.render(scene,camera);
  } animate();
  return {scene,camera,renderer};
}
const universeCanvas=$("#universe");
const universe=createStarScene(universeCanvas,1900);
function resize(){
  for(const item of [universe]) {
    item.camera.aspect=innerWidth/innerHeight;item.camera.updateProjectionMatrix();item.renderer.setSize(innerWidth,innerHeight);
  }
  flowerRenderer.setSize(innerWidth,innerHeight);
  flowerCamera.aspect=innerWidth/innerHeight;flowerCamera.updateProjectionMatrix();
}
window.addEventListener("resize",resize);

// Finale: two custom 3D sunflowers with spring-driven petal motion.
const flowerCanvas=$("#flowers");
const flowerScene=new THREE.Scene();
const flowerCamera=new THREE.PerspectiveCamera(42,innerWidth/innerHeight,.1,100);
flowerCamera.position.set(0,2.0,12.5);
const flowerRenderer=new THREE.WebGLRenderer({canvas:flowerCanvas,alpha:true,antialias:true});
flowerRenderer.setPixelRatio(Math.min(devicePixelRatio,2));flowerRenderer.setSize(innerWidth,innerHeight);
flowerRenderer.outputColorSpace=THREE.SRGBColorSpace;
flowerScene.add(new THREE.AmbientLight(0x9aa9d1,1.65));
const key=new THREE.PointLight(0xffd38a,85,30);key.position.set(0,5,7);flowerScene.add(key);
const fill=new THREE.PointLight(0x6f8fd6,42,25);fill.position.set(-5,1,2);flowerScene.add(fill);
const petalMat=new THREE.MeshStandardMaterial({color:0xf4b83f,roughness:.62,metalness:.03,side:THREE.DoubleSide});
const petalTipMat=new THREE.MeshStandardMaterial({color:0xffd46d,roughness:.58,side:THREE.DoubleSide});
const centerMat=new THREE.MeshStandardMaterial({color:0x49301e,roughness:.95});
const stemMat=new THREE.MeshStandardMaterial({color:0x456849,roughness:.9});
const leafMat=new THREE.MeshStandardMaterial({color:0x65845a,roughness:.85,side:THREE.DoubleSide});
const flowers=[];
function makeFlower(x,scale,phase){
  const root=new THREE.Group();root.position.set(x,-2.0,0);root.scale.setScalar(scale);flowerScene.add(root);
  const stem=new THREE.Mesh(new THREE.CylinderGeometry(.075,.12,3.2,12),stemMat);stem.position.y=-.15;root.add(stem);
  for(let side of [-1,1]){
    const leaf=new THREE.Mesh(new THREE.SphereGeometry(1,16,10),leafMat);
    leaf.scale.set(.72,.17,.28);leaf.position.set(side*.48,-.45-side*.15,.03);leaf.rotation.z=side*.42;root.add(leaf);
  }
  const head=new THREE.Group();head.position.y=1.55;root.add(head);
  const disk=new THREE.Mesh(new THREE.CircleGeometry(.56,48),centerMat);disk.position.z=.12;head.add(disk);
  const seeds=new THREE.Group();
  for(let i=0;i<180;i++){
    const a=i*2.39996,r=.08+.43*Math.sqrt(i/180);
    const dot=new THREE.Mesh(new THREE.SphereGeometry(.018,5,5),new THREE.MeshStandardMaterial({color:i%3===0?0x9b7140:0x241b16,roughness:1}));
    dot.position.set(Math.cos(a)*r,Math.sin(a)*r,.15);seeds.add(dot);
  }head.add(seeds);
  const petals=[];
  for(let i=0;i<24;i++){
    const angle=i*Math.PI*2/24;
    const petal=new THREE.Mesh(new THREE.SphereGeometry(1,18,12),i%3===0?petalTipMat:petalMat);
    petal.scale.set(.22,.66,.095);
    petal.position.set(Math.cos(angle)*.67,Math.sin(angle)*.67,0);
    petal.rotation.z=angle-Math.PI/2;
    petal.userData={angle,rest:.67,phase:i*.55+phase,open:0};
    head.add(petal);petals.push(petal);
  }
  root.userData={head,petals,phase};
  flowers.push(root);
}
makeFlower(-1.65,1.0,0);makeFlower(1.65,.88,1.4);
const starGeo=new THREE.BufferGeometry(),starPos=[];
for(let i=0;i<700;i++)starPos.push((Math.random()-.5)*25,Math.random()*12-1,(Math.random()-.5)*8-3);
starGeo.setAttribute("position",new THREE.Float32BufferAttribute(starPos,3));
const starField=new THREE.Points(starGeo,new THREE.PointsMaterial({color:0xffe4ae,size:.035,transparent:true,opacity:.75}));
flowerScene.add(starField);
let finaleStarted=false;
const finalObserver=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)finaleStarted=true;}),{threshold:.15});
finalObserver.observe($("#finale"));
const clock=new THREE.Clock();
function animateFlowers(){
  requestAnimationFrame(animateFlowers);
  const t=clock.getElapsedTime();
  flowers.forEach((f,fi)=>{
    const target=finaleStarted?1:0;
    f.position.y += ((finaleStarted?-1.35:-2.0)-f.position.y)*.018;
    f.rotation.z=Math.sin(t*.55+fi)*.035;
    f.userData.head.rotation.z=Math.sin(t*.42+fi)*.045;
    f.userData.petals.forEach(p=>{
      const u=p.userData;
      const bloom=THREE.MathUtils.smoothstep(t-u.phase*.035,1.5,4.2);
      const targetOpen=finaleStarted?1:0;
      u.open += (targetOpen-u.open)*.025;
      const spread=.67+u.open*.18+Math.sin(t*1.2+u.phase)*.018;
      p.position.x=Math.cos(u.angle)*spread;
      p.position.y=Math.sin(u.angle)*spread;
      const spring=Math.sin(t*1.6+u.phase)*.045*(.3+u.open);
      p.scale.y=.45+u.open*.22+spring;
    });
  });
  starField.rotation.y=t*.012;
  flowerCamera.position.x=Math.sin(t*.22)*.18;
  flowerCamera.lookAt(0,.1,0);
  flowerRenderer.render(flowerScene,flowerCamera);
}
animateFlowers();
function burstStars(){
  const old=starField.material.opacity;
  gsap.fromTo(starField.material,{opacity:old},{opacity:1,duration:.4,yoyo:true,repeat:3});
  flowers.forEach(f=>gsap.to(f.rotation,{z:f.rotation.z+.12,duration:.5,yoyo:true,repeat:1}));
}
