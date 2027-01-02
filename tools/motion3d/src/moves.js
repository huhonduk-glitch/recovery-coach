const QUADS=['rectus_femoris','vastus_lateralis','vastus_medialis','vastus_intermedius'], HAMS=['biceps_femoris','semitendinosus','semimembranosus'];
const both=(o)=>({r:o,l:o}), R=Math.PI/180;
const K=(a,b,T=4)=>[[0,a],[T*.35,b],[T*.55,b],[T*.95,a],[T,a]];
const stay=(x,z,pitch=0,yaw=0)=>({plants:[{from:-1,to:99,x,z,yaw}],pitch});
const free=(pts,pitch,roll=0)=>({plants:[],swing:pts,pitch,roll});
// 곧은 길이 아니라 호를 따라가게 각도를 잘게 나눈다
const ARC=Array.from({length:41},(_,i)=>i/10), ease=(x)=>x*x*(3-2*x), part=(t)=>t<1.4?ease(t/1.4):t<2.2?1:t<3.8?ease((3.8-t)/1.6):0;
const arc=(f)=>ARC.map((t)=>[t,...[f(part(t))].flat()]);
const leg=(a)=>[.772*Math.cos(a*R),.082+.772*Math.sin(a*R),0];
export const MOVES={
 bridge:{length:4,hot:['gluteus_maximus',...HAMS],cam:[-1,.28,.25],mat:[-.95,.7],
  pelvis:{y:K(.115,.34),z:K(0,-.03),pitch:K(-90,-117)},spine:0,neck:K(4,25),
  arms:both({flex:K(-5,-31),out:10,elbow:14,pron:150}),feet:{r:stay(-.1,.42),l:stay(.1,.42)}},
 birddog:{length:4,hotSide:{gluteus_maximus:'r',deltoid:'l'},hot:['gluteus_maximus','longissimus','iliocostalis','multifidus','deltoid'],cam:[-1,.22,.35],mat:[-.95,1.1],
  pelvis:{y:.47,z:-.05,pitch:86},spine:0,neck:K(-14,-20),
  arms:{r:{touch:{x:-.17,y:.075,z:.47,hold:1},ext:80,pron:170},l:{flex:arc(k=>82+92*k),out:0,elbow:14,pron:80,ext:arc(k=>70*(1-k))}},
  feet:{r:free(arc(k=>[-.09,-.4+.4*k,-.42-.34*Math.sin(k*90*R)]),K(90,80)),l:free([[0,.09,-.4,-.42]],90)}},
 lunge:{length:4,hot:[...QUADS,'gluteus_maximus'],cam:[-1,.14,.45],
  pelvis:{y:K(.805,.5),z:K(0,-.3),pitch:K(0,6)},spine:K(0,2),neck:0,arms:both({flex:K(0,20),out:-4,elbow:K(14,40)}),
  feet:{r:stay(-.1,0),l:{plants:[{from:-1,to:.05,x:.1,z:0},{from:1.15,to:2.5,x:.1,z:-.78},{from:3.75,to:9,x:.1,z:0}],swing:[[.6,.1,-.6,-.2],[3.1,.1,-.6,-.2]],pitch:[[0,0],[.5,20],[1.15,50],[1.5,62],[2.3,62],[2.7,45],[3.4,15],[3.75,0]]}}},
 reach:{length:4,hot:['serratus_anterior','deltoid','trapezius'],cam:[-.6,.1,1],bar:1,
  pelvis:{y:.812,z:.013},spine:0,neck:0,ball:{grip:.25,y:arc(k=>1.324-.515*Math.cos((20+145*k)*R)),z:arc(k=>.515*Math.sin((20+145*k)*R)),elbows:-.6,hold:1},arms:both({pron:80}),feet:{r:stay(-.1,0),l:stay(.1,0)}},
 sideabd:{length:4,hotSide:{gluteus_medius:'l',gluteus_minimus:'l',tensor_fasciae_latae:'l'},hot:['gluteus_medius','gluteus_minimus','tensor_fasciae_latae'],cam:[.1,.3,1],mat:[-1.05,.95],matX:1,
  pelvis:{y:.205,z:0,roll:90},spine:0,neck:0,arms:{r:{flex:172,elbow:14},l:{touch:{x:-.28,y:.07,z:.28,hold:1},pron:80}},
  feet:{r:free([[0,...leg(0).map((v,i)=>i===1?-.14:v)]],0,90),l:free(arc(k=>leg(35*k)),0,arc(k=>90+35*k))}},
 squat:{length:4,hot:[...QUADS,'gluteus_maximus'],cam:[-.9,.14,.7],kneesOut:.3,
  pelvis:{y:K(.808,.43),z:K(.01,-.2),pitch:K(0,32)},spine:K(0,4),neck:K(0,-22),arms:both({flex:K(5,112),out:-6,elbow:K(14,16)}),feet:{r:stay(-.15,0,0,-8),l:stay(.15,0,0,8)}},
};
