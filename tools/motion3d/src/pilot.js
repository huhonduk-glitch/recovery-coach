import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import parts from './parts.json';
import {CENTER,CHAIN,NAMES,chainOf,place,poseAt,weigh} from './body.js';
import {MOVES} from './moves.js';
const byId=new Map(parts.map(p=>[p.id,p]));
const r=new T.WebGLRenderer({canvas:document.getElementById('c'),antialias:true,preserveDrawingBuffer:true});
r.setPixelRatio(2); r.setSize(960,720,false); r.shadowMap.enabled=true; r.shadowMap.type=T.PCFShadowMap; r.toneMapping=T.NeutralToneMapping; r.toneMappingExposure=1.05;
const scene=new T.Scene(); scene.background=new T.Color('#f3f6fa');
const pm=new T.PMREMGenerator(r); scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture; scene.environmentIntensity=.55;
const sun=new T.DirectionalLight('#fff4e8',2.3); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); sun.shadow.radius=6; sun.shadow.bias=-.0006; sun.shadow.normalBias=.01; Object.assign(sun.shadow.camera,{left:-1.6,right:1.6,top:2,bottom:-1.2,near:.1,far:8}); scene.add(sun,sun.target);
const rim=new T.DirectionalLight('#cfe3ff',1.4); scene.add(rim);
const floor=new T.Mesh(new T.PlaneGeometry(30,30).rotateX(-Math.PI/2),new T.ShadowMaterial({opacity:.22})); floor.position.y=-.012; floor.receiveShadow=true; scene.add(floor);
const mat=new T.Mesh(new T.BoxGeometry(.75,.02,1),new T.MeshStandardMaterial({color:'#9db8d9',roughness:.9})); mat.receiveShadow=true; scene.add(mat);
const bar=new T.Mesh(new T.CylinderGeometry(.013,.013,1,24).rotateZ(Math.PI/2),new T.MeshStandardMaterial({color:'#475569',roughness:.35,metalness:.5})); bar.castShadow=true; scene.add(bar);
const cam=new T.PerspectiveCamera(24,4/3,.05,40);
const uC={value:NAMES.map(n=>CENTER[n])},uR={value:NAMES.map(()=>new T.Vector3())};
const HEAD=`
attribute vec4 aW; attribute float aX; attribute vec3 aA; attribute vec2 aB;
uniform vec3 uC[${NAMES.length}]; uniform vec3 uR[${NAMES.length}];
vec3 turn(vec3 v, vec3 r, float w) { float a = length(r); if (a < 1e-5 || w < 1e-4) return v; vec3 k = r / a; a *= w; float c = cos(a); return v * c + cross(k, v) * sin(a) + k * dot(k, v) * (1.0 - c); }
void joint(inout vec3 p, inout vec3 n, float j, float w) { if (j < 0.0) return; int i = int(j + 0.5); p = turn(p - uC[i], uR[i], w) + uC[i]; n = turn(n, uR[i], w); }
void bend(inout vec3 p, inout vec3 n) { joint(p, n, aB.y, aX); joint(p, n, aB.x, aW.w); joint(p, n, aA.z, aW.z); joint(p, n, aA.y, aW.y); joint(p, n, aA.x, aW.x); }
`;
const skin=m=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uC,uR});const has=s.vertexShader.includes('#include <beginnormal_vertex>')&&!m.isMeshDepthMaterial;
 s.vertexShader=HEAD+(has?s.vertexShader.replace('#include <beginnormal_vertex>','vec3 bent=position; vec3 objectNormal=normal; bend(bent,objectNormal);').replace('#include <begin_vertex>','vec3 transformed=bent;'):s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position; vec3 nn=vec3(0.,1.,0.); bend(transformed,nn);'));};return m;};
const body=new T.Group(),hips=new T.Group(); hips.position.set(0,-.8193,-.013); body.add(hips); scene.add(body);
const GREY=new URLSearchParams(location.search).has('grey');const MUSCLE=new T.Color(GREY?'#c9ced6':'#d3a79c'),HOT=new T.Color('#d3251b'),SINEW=new T.Color(GREY?'#e9ecf0':'#efe6d4'); let meat; const spans=[];
function merge(g,isBone){const list=[];g.scene.updateMatrixWorld(true);g.scene.traverse(o=>{if(!o.isMesh)return;const[id,side]=(o.userData.name??o.parent.userData.name).split('/');list.push({o,part:byId.get(id),side})});
 const nv=list.reduce((n,{o})=>n+o.geometry.attributes.position.count,0),ni=list.reduce((n,{o})=>n+o.geometry.index.count,0);
 const pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),col=new Float32Array(nv*3),w4=new Float32Array(nv*4),wx=new Float32Array(nv),ja=new Float32Array(nv*3),jb=new Float32Array(nv*2),index=new Uint32Array(ni);let v=0,k=0;const p=new T.Vector3();
 for(const{o,part,side}of list){const gg=o.geometry,count=gg.attributes.position.count,flat=new Float32Array(count*3),mid=new T.Vector3();
  for(let i=0;i<count;i++){p.fromBufferAttribute(gg.attributes.position,i).applyMatrix4(o.matrixWorld).toArray(flat,i*3);mid.add(p)}mid.divideScalar(count);
  const real=new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(flat,3)).setIndex(gg.index);real.computeVertexNormals();pos.set(flat,v*3);nor.set(real.attributes.normal.array,v*3);
  const chain=side?chainOf(part,side):'trunk',js=CHAIN[chain].map(n=>NAMES.indexOf(n));
  const base=new T.Color(isBone?(part.kind==='cartilage'?'#a9c6cc':GREY?'#e6e4de':'#efe6d0'):part.kind==='tendon'?SINEW:MUSCLE);if(!isBone&&part.kind==='muscle')base.offsetHSL(0,0,((parts.indexOf(part)*3)%7-3)*.01);
  for(let i=0;i<count;i++){const w=weigh(part,chain,p.fromArray(flat,i*3),mid),a=v+i;w4.set([w[0]??0,w[1]??0,w[2]??0,w[3]??0],a*4);wx[a]=w[4]??0;ja.set([js[0]??-1,js[1]??-1,js[2]??-1],a*3);jb.set([js[3]??-1,js[4]??-1],a*2);base.toArray(col,a*3)}
  const ix=gg.index.array;for(let i=0;i<ix.length;i++)index[k+i]=ix[i]+v;if(!isBone)spans.push({part,side,from:v,to:v+count,base});v+=count;k+=ix.length}
 const geo=new T.BufferGeometry();for(const[n,a,s]of[['position',pos,3],['normal',nor,3],['color',col,3],['aW',w4,4],['aX',wx,1],['aA',ja,3],['aB',jb,2]])geo.setAttribute(n,new T.BufferAttribute(a,s));geo.setIndex(new T.BufferAttribute(index,1));
 const m=new T.Mesh(geo,skin(new T.MeshPhysicalMaterial({vertexColors:true,roughness:isBone?.6:.48,clearcoat:isBone?0:.25,clearcoatRoughness:.5,side:isBone?0:T.DoubleSide})));m.customDepthMaterial=skin(new T.MeshDepthMaterial({side:T.DoubleSide}));m.frustumCulled=false;m.castShadow=m.receiveShadow=true;hips.add(m);return m}
const TIPS=[['trunk',[1,1],[0,1.68,0]],['trunk',[1,1],[0,1.55,.11]],['trunk',[1,0],[0,1.2,.13]],['trunk',[1,0],[0,1.2,-.12]],['trunk',[0,0],[0,.85,-.13]],...['r','l'].flatMap((s,i)=>{const x=i?1:-1;return[['arm'+s,[1,1,1,1,1],[x*.28,.63,.07]],['arm'+s,[1,1,0,0,0],[x*.24,1.055,-.03]],['leg'+s,[1,0,0,0],[x*.1,.43,.05]],['leg'+s,[1,1,1,0],[x*.09,0,.14]],['leg'+s,[1,1,1,0],[x*.09,0,-.06]]]})];
// 동작 내내 온몸이 들어오게 화면을 맞춘다
function fit(m,D){const r=new T.Vector3(0,1,0).cross(D).normalize(),u=D.clone().cross(r),b=new T.Box3(),v=new T.Vector3();for(let i=0;i<=24;i++){const q=poseAt(m,m.length*i/24);for(const[c,w,p]of TIPS){const a=place(q,c,w,p);b.expandByPoint(v.set(a.dot(r),a.dot(u),a.dot(D)))}}
 const c=b.getCenter(new T.Vector3()),z=b.getSize(new T.Vector3());return{L:r.multiplyScalar(c.x).addScaledVector(u,c.y).addScaledVector(D,c.z),far:Math.max(z.y+.16,(z.x+.2)/cam.aspect)/2/Math.tan(cam.fov*Math.PI/360)+z.z/2}}
window.show=(key,t)=>{const m=MOVES[key],pose=poseAt(m,t);NAMES.forEach((n,i)=>uR.value[i].copy(pose.rv[n]));body.position.copy(pose.pos);body.quaternion.copy(pose.turn);
 const e=.35+.65*Math.min(1,Math.max(0,t/m.length<.35?t/m.length/.35:t/m.length<.6?1:(1-t/m.length)/.4)),hot=new Set(m.hot),c=new T.Color(),attr=meat.geometry.attributes.color;
 for(const s of spans){c.copy(s.base);if(hot.has(s.part.id)&&(m.hotSide?.[s.part.id]??s.side)===s.side&&s.part.kind!=='tendon')c.lerp(HOT,e);for(let i=s.from;i<s.to;i++)c.toArray(attr.array,i*3)}attr.needsUpdate=true;
 mat.visible=!!m.mat;if(m.mat){mat.rotation.y=m.matX?Math.PI/2:0;mat.scale.z=m.mat[1]-m.mat[0];const c=(m.mat[0]+m.mat[1])/2;mat.position.set(m.matX?c:0,-.012,m.matX?0:c)}
 bar.visible=!!m.bar;if(m.bar){const[a,b]=['r','l'].map((s,i)=>place(pose,'arm'+s,[1,1,1,1,1],[(i?1:-1)*.262,.735,.075]));bar.position.copy(a).add(b).divideScalar(2);bar.scale.x=a.distanceTo(b)+.25}
 const D=new T.Vector3(...m.cam).normalize(),{L,far}=m.fit??=fit(m,D);cam.position.copy(L).addScaledVector(D,far);cam.lookAt(L);
 const right=new T.Vector3().crossVectors(D,new T.Vector3(0,1,0)).normalize();sun.target.position.copy(L);sun.position.copy(L).addScaledVector(D,2).addScaledVector(right,-1.4).add(new T.Vector3(0,3,0));rim.position.copy(L).addScaledVector(D,-3).add(new T.Vector3(0,2,0));
 r.render(scene,cam);return pose.miss};
const L=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);const[b,mm]=await Promise.all(['bones','muscles'].map(f=>L.loadAsync(`/${f}.glb`)));merge(b,true);meat=merge(mm,false);window.ready=true;
