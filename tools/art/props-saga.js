// Le mobilier des actes III et IV : la Fosse 13, la Mer Noire, les Corons (d'alors et de
// maintenant), le Clocher, le Quartier Muré, l'Envers et la Remontée.
import { M } from './props-model.js';
import { ramp } from './ramps.js';

const PIT = { 11: ramp('0b0a0d 1d1716 352821 543e2f 80603f b28c5c'), 6: ramp('0a0a10 191a24 2c2f3c 484d5c 747c88 aeb6ba'), 1: ramp('07070d 101019 1c1d29 2d2f3e 454959 666c7a 8f97a0 c2c8c8') };
const RUST = { 4: ramp('120a0c 2c1614 4c241a 7a3c22 aa602e d4934c f0c884') };
const LINEN = { 17: ramp('2a2438 4c4460 7c7490 b4acc0 e4dce0 fffaf0') };
const COSY = { 11: ramp('180b0a 34190f 5a2e18 8a4c26 ba7a3e e8b670'), 17: ramp('3a2430 6c4a48 a88468 dcc090 f8e6bc fffbe8'), 7: ramp('200a10 481418 7c2422 b43e2c e07444 ffbc80') };
const SNOW = { 17: ramp('3c4a72 6c7ea4 a0b2ca ccd9e4 eef4f4 ffffff') };
const PALE = { 1: ramp('2a2636 4a4458 736c80 9d97a6 c2bfc6 dedcdc f2f0ea ffffff'), 9: ramp('3a3448 6c6478 a29aa8 d4cecc f8f4ea') };
const GRAIN = 'if(m==WOOD)L+=(noise(vec3(p.x*.14,p.y*.8,p.z*.8))-.5)*.32;';
const POST = 'if(m==WOOD)L+=(noise(vec3(p.x*.8,p.y*.12,p.z*.8))-.5)*.34;';
const WEFT = 'if(m==WAX||m==ROSE||m==RED||m==AMBER||m==CLOAK)L=L*.82+.2+(noise(p*vec3(.9,.2,.9))-.5)*.2;';
const GRIT = 'if(m==STONE)L+=(noise(p*.5)-.5)*.24-smoothstep(.06,0.,crack(p*.12))*.2;';

/** Une lampe de mineur, posée à l'origine, qui éclaire ou non. */
const LAMP = /* glsl */`
vec2 miner(vec3 p){vec2 r=vec2(cyl(p-vec3(0,2.4,0),4.4,2.4),BRONZE);r=U(r,vec2(max(length(p.xz)-3.2,abs(p.y-8.4)-3.8),AMBER));for(float i=0.;i<4.;i++){float a=i*1.571+.6;r=U(r,vec2(caps(p,vec3(cos(a)*3.9,4.,sin(a)*3.9),vec3(cos(a)*3.9,13.,sin(a)*3.9),.55),BRONZE));}
 r=U(r,vec2(max(length(p.xz)-4.6+max(0.,p.y-14.)*.9,abs(p.y-14.8)-2.2),BRONZE));return U(r,vec2(torus(p-vec3(0,19.4,0),2.6,.6),IRON));}
`;

export const SAGA_PROPS = [
  // ================================================================ Machines des pouvoirs
  M('anneau', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(caps(p,vec3(0,17.,0),vec3(0,7.,0),1.3),IRON);r=U(r,vec2(max(length(p.xz)-3.4,abs(p.y-14.)-2.),IRON));r=U(r,vec2(length(p-vec3(0,6.,0))-2.4,BRONZE));r=U(r,vec2(torus(p+vec3(0,1.4,0),6.2,1.6),GOLD));return U(r,vec2(max(torus(p+vec3(0,1.4,0),6.2,2.1),abs(p.x)-1.7+step(p.y,-1.4)*9.),IRON));}`, { anneau: { w: 20, h: 28, ox: 10, oy: 18, yaw: 0.3, ramps: PIT } }),

  M('clochette', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(caps(p,vec3(-8.,16.,0),vec3(7.,16.,0),1.2),IRON);r=U(r,vec2(caps(p,vec3(-8.,16.,0),vec3(-8.,8.,0),1.2),IRON));r=U(r,vec2(caps(p,vec3(-8.,9.,0),vec3(0,16.,0),.9),IRON));r=U(r,vec2(torus(p-vec3(5.,14.,0),1.8,.6),GOLD));
 vec3 q=p-vec3(5.,5.,0);float w=mix(6.,2.6,smoothstep(-4.,5.,q.y));r=U(r,vec2(max(max(length(q.xz)-w,-(length(q.xz)-w+1.1)),abs(q.y-1.)-5.),GOLD));r=U(r,vec2(max(length(q.xz)-2.8,abs(q.y-6.)-.9),GOLD));r=U(r,vec2(length(q-vec3(0,-5.,0))-1.8,BRONZE));return U(r,vec2(caps(p,vec3(5.,0,0),vec3(5.,-8.,0),.5),WAX));}`, { clochette: { w: 26, h: 30, ox: 13, oy: 20, yaw: 0.2, pitch: 0.06, ramps: PIT } }),

  M('vantail-mine', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(1e3,0);float x=mod(p.x+16.,8.)-4.;r=U(r,vec2(max(rbox(vec3(x,p.y-46.,p.z),vec3(3.7,46.,2.2),.5),abs(p.x)-16.),WOOD));for(float i=0.;i<4.;i++){r=U(r,vec2(rbox(p-vec3(0,10.+i*24.,2.6),vec3(16.4,2.6,1.2),.4),IRON));for(float k=-1.5;k<2.;k++)r=U(r,vec2(length(p-vec3(k*8.,10.+i*24.,4.))-1.2,BRONZE));}
 r=U(r,vec2(max(abs(length(p.xy-vec2(0,50.))-7.)-1.2,abs(p.z-4.)-.9),BRONZE));return U(r,vec2(max(length(p.xy-vec2(0,50.))-6.,abs(p.z-2.6)-.6),RED));}
void surface(vec3 p,vec3 n,inout float m,inout float L){${POST}if(m==IRON&&fbm(p*.3)>.55)m=BRONZE;}`, { 'vantail-mine': { w: 36, h: 98, oy: 95, seed: 4, ramps: { ...PIT, ...RUST } } }),

  // ================================================================ Reliques et objets
  M('reliques-saga', /* glsl */`
vec2 map(vec3 p){float k=uP[0];vec2 r=vec2(1e3,0);
 if(k<.5){ // le Filin : une corde lovée, un crochet
  for(float i=0.;i<4.;i++)r=U(r,vec2(torus((p-vec3(-2.,-6.+i*2.6,0)).xzy,8.6-i*.5,1.7)+sin(atan(p.z,p.x+2.)*18.+i)*.25,WAX));vec3 q=p-vec3(5.,8.,2.);r=U(r,vec2(max(torus(q,5.4,1.5),-min(-q.x,-q.y)-1.+min(q.x,-q.y)),IRON));r=U(r,vec2(max(torus(q,5.4,1.5),q.y-1.),IRON));r=U(r,vec2(cone2(q,vec3(5.4,0,0),vec3(3.,5.,0),1.5,.3),IRON));r=U(r,vec2(caps(q,vec3(-5.4,0,0),vec3(-5.4,7.,0),1.4),IRON));}
 else if(k<1.5){ // la Plongée : un casque de cuir à hublot
  r=vec2(max(length(p*vec3(1.,.95,1.))-11.5,-p.y-8.),BRONZE);r=U(r,vec2(max(length(p.xz)-13.,abs(p.y+9.)-2.),BRONZE));r=U(r,vec2(max(length(p.xy-vec2(0,1.))-6.8,abs(p.z-10.)-3.),GOLD));r=U(r,vec2(max(length(p.xy-vec2(0,1.))-5.2,abs(p.z-11.4)-2.6),GLASS));r=U(r,vec2(max(abs(p.x)-.8,max(length(p.xy-vec2(0,1.))-6.,abs(p.z-13.6)-.8)),GOLD));for(float i=0.;i<6.;i++){float a=i*1.047;r=U(r,vec2(length(p-vec3(cos(a)*7.6,1.+sin(a)*7.6,11.6))-1.1,GOLD));}r=U(r,vec2(caps(p,vec3(6.,10.,0),vec3(12.,14.,0),1.6),BOOT));}
 else if(k<2.5){ // l'Autrefois : une montre fêlée, dont la moitié est neuve
  r=vec2(max(length(p.xy)-11.,abs(p.z)-3.),GOLD);r=U(r,vec2(max(length(p.xy)-9.,abs(p.z-2.6)-1.),WAX));r=U(r,vec2(torus(p-vec3(0,0,2.6),10.,1.3),GOLD));r=U(r,vec2(torus(p-vec3(0,14.4,0),2.8,.9),GOLD));r=U(r,vec2(caps(p,vec3(0,0,4.),vec3(0,6.4,4.),.6),BOOT));r=U(r,vec2(caps(p,vec3(0,0,4.),vec3(-4.,-2.,4.),.7),BOOT));float z=sin(p.y*.9)*1.3;r=U(r,vec2(max(max(abs(p.x-z)-.6,abs(p.z-3.8)-.7),length(p.xy)-9.),RED));}
 else if(k<3.5){ // le Canari : une cage grande ouverte
  float R=length(p.xz);for(float i=0.;i<9.;i++){float a=i*.698;r=U(r,vec2(max(length(p.xz-9.*vec2(cos(a),sin(a)))-.6,abs(p.y+2.)-8.),GOLD));}r=U(r,vec2(max(max(abs(length(p-vec3(0,5.,0))-9.)-.6,-p.y+5.),abs(sin(atan(p.z,p.x)*4.5))*R-1.),GOLD));r=U(r,vec2(cyl(p+vec3(0,10.6,0),10.,1.3),WOOD));r=U(r,vec2(torus(p-vec3(0,16.,0),2.,.6),GOLD));
  vec3 q=p-vec3(1.,-3.,0);r=U(r,vec2(ell(q,vec3(4.6,3.6,3.4)),AMBER));r=U(r,vec2(length(q-vec3(3.6,3.4,0))-2.6,AMBER));r=U(r,vec2(cone2(q,vec3(6.,3.4,0),vec3(8.,3.,0),1.,.2),RED));r=U(r,vec2(cone2(q,vec3(-3.,0,0),vec3(-9.,-2.,0),1.8,.6),AMBER));r=U(r,vec2(length(q-vec3(4.6,4.2,2.))-.6,VOID));}
 else{ // l'Envers : deux mains, l'une au-dessus de l'autre, une goutte entre elles
  for(float s=-1.;s<2.;s+=2.){vec3 q=vec3(p.x*s,p.y*s,p.z);q.y+=9.;r=S(r,vec2(ell(q,vec3(7.6,3.,5.)),s<0.?BONE:CLOAK),.4);for(float i=0.;i<4.;i++)r=S(r,vec2(caps(q,vec3(4.,0,-3.+i*2.),vec3(11.,3.+i*.4,-3.6+i*2.4),1.3),s<0.?BONE:CLOAK),.4);r=S(r,vec2(caps(q,vec3(-3.,0,3.),vec3(1.,5.,6.),1.4),s<0.?BONE:CLOAK),.4);}r=U(r,vec2(length(p)-3.,RUNE));}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==GLASS)L=L*.5+.4+(length(p.xy-vec2(-2.,3.))<1.6?.4:0.);if(uP[0]>1.5&&uP[0]<2.5){if(m==WAX)L=p.x<sin(p.y*.9)*1.3?.44:.86;if(m==GOLD&&p.x<0.)m=BRONZE;}if(m==AMBER)L=L*.5+.5;}`,
  Object.fromEntries(['filin', 'plongee', 'autrefois', 'canari', 'envers'].map((k, i) => [`relique-${k}`, { w: 32, h: 36, ox: 16, oy: 18, params: [i], yaw: 0.2, pitch: 0.14 }]))),

  M('objets-saga', LAMP + /* glsl */`
vec2 map(vec3 p){float k=uP[0];vec2 r=vec2(1e3,0);
 if(k<.5){ // le jeton de la treizième lampe
  r=vec2(max(length(p.xy)-10.,abs(p.z)-1.6),BRONZE);r=U(r,vec2(torus(p-vec3(0,0,1.2),9.4,1.),GOLD));r=vec2(max(r.x,-(length(p.xy-vec2(0,6.6))-1.7)),r.y);r=U(r,vec2(max(max(abs(p.x+3.)-.9,abs(p.y+1.6)-4.6),abs(p.z-1.8)-.7),GOLD));for(float i=0.;i<2.;i++)r=U(r,vec2(max(max(abs(length(p.xy-vec2(2.2,.6-i*4.4))-2.3)-.8,-p.x+1.6),abs(p.z-1.8)-.7),GOLD));}
 else if(k<1.5){ // le registre, ouvert à la page tachée
  for(float s=-1.;s<2.;s+=2.){vec3 q=p;q.x*=s;q.xz=rot(.24)*q.xz;r=U(r,vec2(rbox(q-vec3(6.6,0,0),vec3(6.4,9.4,1.6),.4),BOOT));r=U(r,vec2(rbox(q-vec3(6.4,0,1.6),vec3(5.8,8.8,1.),.3),WAX));}for(float i=0.;i<5.;i++){r=U(r,vec2(max(max(abs(p.y-5.6+i*2.6)-.4,abs(p.z-3.)-1.4),abs(p.x+6.)-4.+hash(i)*2.),CLOAK));}r=U(r,vec2(max(ell(p-vec3(6.,-1.,2.),vec3(4.,2.6,3.)),abs(p.z-3.)-1.6),CLOAK));}
 else if(k<2.5){ // une assiette, deux couverts
  r=vec2(max(ell(p-vec3(0,0,-4.),vec3(9.6,9.6,6.)),-ell(p-vec3(0,0,2.),vec3(7.,7.,3.))),WAX);r=U(r,vec2(max(abs(length(p.xy)-8.)-.4,abs(p.z-1.)-1.),CLOAK));for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(caps(p,vec3(s*12.,-8.,0),vec3(s*12.,3.,0),.8),IRON));r=U(r,vec2(ell(p-vec3(12.,6.,0),vec3(1.8,3.,.8)),IRON));for(float i=-1.;i<2.;i++)r=U(r,vec2(caps(p,vec3(-12.+i*1.3,3.,0),vec3(-12.+i*1.3,8.,0),.45),IRON));}
 else if(k<3.5){ // une petite chaussure cloutée
  r=vec2(smin(ell(p-vec3(4.,-4.,0),vec3(9.,4.4,5.)),cone2(p,vec3(-4.,-4.,0),vec3(-4.6,7.,0),5.,4.6),2.6),BOOT);r=vec2(max(r.x,-ell(p-vec3(-4.6,10.,0),vec3(3.6,5.,3.4))),BOOT);r=vec2(max(r.x,-p.y-7.6),BOOT);r=U(r,vec2(max(max(abs(p.y+7.8)-.9,abs(p.z)-4.6),max(-p.x-9.,p.x-12.)),IRON));for(float i=0.;i<3.;i++)r=U(r,vec2(caps(p,vec3(-1.4+i,3.-i*2.6,-3.6),vec3(-1.4+i,3.-i*2.6,3.6),.7),WAX));}
 else{r=miner(p+vec3(0,10.,0));}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){${WEFT}if(uP[0]>3.5&&m==AMBER)L=.72+.28*smoothstep(5.,0.,length(p.xy+vec2(0,1.6)));}`,
  Object.fromEntries(['jeton', 'registre', 'couvert', 'godillot', 'lampe'].map((k, i) => [`objet-${k}`, { w: 32, h: 34, ox: 16, oy: 17, params: [i], yaw: k === 'godillot' ? 0.4 : 0.16, pitch: 0.12, ramps: { ...LINEN, ...RUST } }]))),

  // La lampe d'un fondateur, éteinte dans sa niche
  M('lampe-fondateur', LAMP + /* glsl */`
vec2 map(vec3 p){vec2 r=miner(p-vec3(0,5.,0));r=U(r,vec2(rbox(p-vec3(0,2.2,0),vec3(9.,2.4,7.),1.),STONE));r=U(r,vec2(max(length(p.xz-vec2(6.,3.))-2.,abs(p.y-5.6)-.6),BRONZE));return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){${GRIT}if(m==AMBER)L=L*.5+.14;}`, { 'lampe-fondateur': { w: 24, h: 32, oy: 29, yaw: 0.2, pitch: 0.12, ramps: { ...PIT, ...RUST } } }),

  // ================================================================ La Fosse 13
  M('ratelier', LAMP + /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(rbox(p-vec3(0,34.,-4.),vec3(47.,30.,2.),.5),WOOD);for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(rbox(p-vec3(s*47.,32.,-2.),vec3(2.6,34.,4.),.6),WOOD));for(float i=0.;i<3.;i++)r=U(r,vec2(rbox(p-vec3(0,12.+i*22.,0),vec3(47.,1.4,6.),.4),WOOD));r=U(r,vec2(rbox(p-vec3(0,67.,-1.),vec3(51.,3.,6.),.6),WOOD));
 // cinq lampes de trop peu : les autres crochets sont vides
 for(float i=0.;i<14.;i++){float c=mod(i,7.),l=floor(i/7.);vec3 q=p-vec3(-39.+c*13.,34.+l*22.-1.4,2.);r=U(r,vec2(caps(q,vec3(0,0,0),vec3(0,-2.4,1.4),.7),BRONZE));if(hash(i+2.)>.72)r=U(r,miner(q+vec3(0,21.,-1.)));r=U(r,vec2(max(length(q.xy-vec2(4.4,1.4))-1.6,abs(q.z-4.4)-.6),BRONZE));}return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){${GRAIN}if(m==AMBER)L=L*.4+.1;}`, { ratelier: { w: 112, h: 80, oy: 74, yaw: 0.08, pitch: 0.1, seed: 3, ramps: { ...PIT, ...RUST } } }),

  M('benne', /* glsl */`
vec2 map(vec3 p){vec3 q=p;q.xy=rot(uP[0])*q.xy;q.y-=uP[0]*10.;float w=17.+(q.y-8.)*.22;float d=max(max(abs(q.x)-w,abs(q.z)-10.-(q.y-8.)*.14),abs(q.y-17.)-9.)*.9;vec2 r=vec2(max(d,-max(max(abs(q.x)-w+1.6,abs(q.z)-8.4),-q.y+10.)),IRON);r=U(r,vec2(rbox(q-vec3(0,26.,0),vec3(21.4,1.4,12.6),.5),BRONZE));r=vec2(max(r.x,-rbox(q-vec3(0,27.,0),vec3(18.6,6.,9.6),.3)),r.y);
 for(float s=-1.;s<2.;s+=2.){vec3 k=q-vec3(s*10.,5.,10.);r=U(r,vec2(max(length(k.xy)-5.,abs(k.z)-1.3),IRON));r=U(r,vec2(max(length(k.xy)-1.6,abs(k.z)-2.),BRONZE));r=U(r,vec2(rbox(q-vec3(s*8.,17.,11.4),vec3(1.4,9.,.9),.3),BRONZE));}
 if(uP[1]>.5)for(float i=0.;i<9.;i++){vec3 c=q-vec3(-14.+i*3.6,25.+hash(i)*5.-abs(i-4.)*.6,(hash(i+4.)-.5)*10.);r=U(r,vec2(ell(c,vec3(4.6,3.8,4.4))+(noise(c*.5+i)-.5)*2.6,STONE));}return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==IRON){L+=(noise(p*vec3(.3,.9,.3))-.5)*.2;if(fbm(p*.24)>.56)m=BRONZE;}if(m==STONE)L+=(noise(p*.9)-.5)*.5;}`,
  { benne: { w: 48, h: 42, oy: 37, params: [0, 1], yaw: 0.2, pitch: 0.14, seed: 3, ramps: { ...PIT, ...RUST } }, 'benne-versee': { w: 52, h: 46, oy: 40, params: [-0.7, 0], yaw: 0.2, pitch: 0.14, seed: 5, ramps: { ...PIT, ...RUST } } }),

  M('etai', /* glsl */`
vec2 map(vec3 p){float W=uP[0],H=uP[1];float j=(noise(p*.18)-.5)*2.;vec2 r=vec2(1e3,0);for(float s=-1.;s<2.;s+=2.){r=U(r,vec2(cone2(p,vec3(s*(W+4.),0,0),vec3(s*W,H,0),4.6,4.)+j*.5,WOOD));r=U(r,vec2(cone2(p,vec3(s*W,H-20.,0),vec3(s*(W-16.),H,0),2.4,2.2),WOOD));r=U(r,vec2(max(abs(length(p.xz-vec2(s*(W+.8),0))-5.)-.8,abs(p.y-H+26.)-1.),IRON));}
 r=U(r,vec2(caps(p.xyz,vec3(-W-9.,H+2.,0),vec3(W+9.,H+2.,0),4.8)+j*.6,WOOD));float x=mod(p.x+6.,12.)-6.;return U(r,vec2(max(rbox(vec3(x,p.y-H-8.,p.z),vec3(5.4,1.6,11.),.4),abs(p.x)-W-8.),WOOD));}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==WOOD){L+=(noise(p.y>uP[1]-4.?vec3(p.x*.1,p.y*.8,p.z*.8):vec3(p.x*.8,p.y*.1,p.z*.8))-.5)*.36;if(p.y<uP[1]-4.&&noise(p*vec3(.6,.08,.6)+9.)>.74)L-=.16;}}`,
  { 'etai-1': { w: 112, h: 112, oy: 108, params: [42, 92], seed: 2, ramps: PIT }, 'etai-2': { w: 88, h: 96, oy: 92, params: [30, 76], seed: 6, ramps: PIT } }),

  // Le vestiaire de la mine : les habits du jour montent au plafond, au bout d'une chaîne.
  M('vestiaire', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(1e3,0);for(float i=0.;i<4.;i++){float x=-33.+i*22.+(hash(i)-.5)*6.,l=16.+hash(i+3.)*30.;vec3 q=p-vec3(x,-l,(hash(i+5.)-.5)*8.);float y=mod(q.y,5.)-2.5;r=U(r,vec2(max(min(length(vec2(length(vec2(q.x,max(abs(y)-1.,0.)))-1.4,q.z))-.5,1e3),max(-q.y,q.y-l)),IRON));r=U(r,vec2(max(abs(length(q.xy+vec2(0,1.))-2.6)-.7,abs(q.z)-.7),IRON));
  float t=clamp(-(q.y+3.)/26.,0.,1.);float w=mix(4.4,7.4,t);float d=max(length(q.xz*vec2(1.,1.5))-w-sin(atan(q.z,q.x)*4.+i)*.8*t,max(q.y+3.,-q.y-29.-sin(q.x+i)*1.2));r=U(r,vec2(d*.6,mod(i,3.)<1.?CLOAK:mod(i,3.)<2.?BOOT:WAX));for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(cone2(q,vec3(s*4.4,-6.,0),vec3(s*8.4,-20.,1.),2.4,1.8),mod(i,3.)<1.?CLOAK:mod(i,3.)<2.?BOOT:WAX));
  // un cintre, une casquette par-dessus : ce sont des habits qui attendent leur propriétaire
  r=U(r,vec2(caps(q,vec3(-5.6,-5.4,0),vec3(5.6,-5.4,0),1.),WOOD));r=U(r,vec2(max(ell(q-vec3(0,-1.6,1.),vec3(5.,2.6,4.6)),-q.y-2.6),BRONZE));r=U(r,vec2(ell(q-vec3(2.,-2.6,3.4),vec3(4.,.8,2.6)),BRONZE));}return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==CLOAK||m==BOOT||m==WAX)L=L*.8+.16+(noise(p*vec3(.7,.1,.7))-.5)*.26;}`, { vestiaire: { w: 98, h: 92, oy: 2, seed: 4, ramps: { ...PIT, 17: ramp('1a1822 34303c 58525a 847c7c b0a89e d8d0bc'), 16: ramp('0e0a10 211820 3a2c30 5e4a44 8e7460') } } }),

  M('molette', /* glsl */`
vec2 map(vec3 p){float R=length(p.xy),a=atan(p.y,p.x);vec2 r=vec2(max(abs(R-56.)-3.4,abs(p.z)-4.),IRON);r=vec2(max(r.x,-(max(abs(p.z)-1.6,-(R-57.)))),IRON);float s=PI/7.,b=mod(a+s*.5,s)-s*.5;vec2 f=R*vec2(cos(b),sin(b));r=U(r,vec2(max(abs(length(vec2(f.y,p.z))-0.)-1.8,max(R-55.,-R+6.)),IRON));r=U(r,vec2(max(R-9.,abs(p.z)-6.),BRONZE));r=U(r,vec2(max(R-3.6,abs(p.z)-10.),IRON));return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==IRON&&fbm(p*.12)>.52)m=BRONZE;}`, { molette: { w: 126, h: 126, oy: 63, yaw: 0.24, seed: 3, ramps: { ...PIT, ...RUST } } }),

  M('cage-puits', /* glsl */`
vec2 map(vec3 p){float W=62.,H=74.;vec2 r=vec2(rbox(p-vec3(0,2.,0),vec3(W,3.,15.),.6),WOOD);r=U(r,vec2(rbox(p-vec3(0,H,0),vec3(W+2.,3.4,16.),.8),IRON));for(float s=-1.;s<2.;s+=2.)for(float z=-1.;z<2.;z+=2.)r=U(r,vec2(rbox(p-vec3(s*W,H*.5,z*14.),vec3(2.4,H*.5,2.),.4),IRON));
 for(float i=0.;i<2.;i++)r=U(r,vec2(caps(p,vec3(-W,28.+i*20.,-14.),vec3(W,28.+i*20.,-14.),1.1),IRON));float x=mod(p.x+W,10.)-5.;r=U(r,vec2(max(max(abs(x)-.6,abs(p.z+14.)-.6),abs(p.y-14.)-14.),IRON));
 r=U(r,vec2(caps(vec3(abs(p.x),p.yz),vec3(W-4.,H,0),vec3(0,H+30.,0),1.4),IRON));return U(r,vec2(length(p-vec3(0,H+30.,0))-4.,BRONZE));}
void surface(vec3 p,vec3 n,inout float m,inout float L){${GRAIN}if(m==IRON&&fbm(p*.16)>.55)m=BRONZE;if(p.z<-8.)L*=.7;}`, { 'cage-puits': { w: 138, h: 116, oy: 110, pitch: 0.12, seed: 2, ramps: { ...PIT, ...RUST } } }),

  M('tuyau', /* glsl */`
vec2 map(vec3 p){float X=uP[0];vec2 r=vec2(max(length(p.yz)-4.6,abs(p.x)-X),IRON);r=U(r,vec2(max(length(p.yz)-6.6,abs(mod(p.x+X,48.)-24.)-2.4),IRON));r=vec2(max(r.x,abs(p.x)-X),r.y);r=U(r,vec2(caps(p,vec3(14.,0,4.),vec3(14.,0,12.),1.6),BRONZE));r=U(r,vec2(max(abs(length(p.xy-vec2(14.,0))-7.)-1.2,abs(p.z-12.)-1.2),RED));for(float i=0.;i<3.;i++){float a=i*1.047;vec2 d=vec2(cos(a),sin(a));vec2 q=p.xy-vec2(14.,0);r=U(r,vec2(max(max(abs(dot(q,vec2(-d.y,d.x)))-.8,length(q)-7.),abs(p.z-12.)-.8),RED));}return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==IRON&&fbm(p*vec3(.1,.3,.3))>.5)m=BRONZE;}`, { tuyau: { w: 130, h: 22, oy: 11, params: [64], yaw: 0, pitch: 0.2, seed: 4, ramps: { ...PIT, ...RUST } } }),

  M('charbon', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(1e3,0);float W=uP[0];for(float i=0.;i<22.;i++){float u=hash(i)*2.-1.,k=1.-abs(u);vec3 c=p-vec3(u*W,hash(i+2.)*k*W*.62,(hash(i+5.)-.5)*14.*k);float s=2.6+hash(i+8.)*3.8;vec3 q=c;q.xy=rot(hash(i+4.)*3.)*q.xy;r=U(r,vec2(rbox(q,vec3(s,s*.76,s*.9),.6)+(noise(q*.4)-.5)*1.4,STONE));}return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){L=L*.9+(noise(p*.8)-.5)*.44;if(uP[1]>.5&&fbm(p*.3)>.62){m=AMBER;L=.6+noise(p*.9)*.5;}}`,
  { 'charbon-0': { w: 40, h: 22, oy: 18, params: [15, 0], seed: 2, pitch: 0.2, ramps: PIT }, 'charbon-1': { w: 66, h: 34, oy: 29, params: [27, 0], seed: 7, pitch: 0.2, ramps: PIT }, 'escarbilles': { w: 46, h: 24, oy: 20, params: [17, 1], seed: 4, pitch: 0.2, ramps: { ...PIT, 22: ramp('4a1410 a83a1c f08030 ffd878') } } }),

  // ================================================================ La Mer Noire
  M('crible', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(1e3,0);for(float s=-1.;s<2.;s+=2.)for(float z=-1.;z<2.;z+=2.)r=U(r,vec2(cone2(p,vec3(s*26.,0,z*9.),vec3(s*20.,40.,z*7.),2.6,2.2),WOOD));vec3 q=p-vec3(0,42.,0);q.xy=rot(.16)*q.xy;float d=max(abs(max(abs(q.x)-32.,abs(q.z)-12.))-1.4,abs(q.y)-5.);r=U(r,vec2(d,WOOD));float x=mod(q.x,4.)-2.,z2=mod(q.z,4.)-2.;r=U(r,vec2(max(min(length(vec2(x,q.y+3.)),length(vec2(z2,q.y+3.)))-.5,max(abs(q.x)-31.,abs(q.z)-11.)),IRON));for(float i=0.;i<7.;i++){vec3 c=q-vec3(-24.+i*7.,1.+hash(i)*2.,(hash(i+3.)-.5)*14.);r=U(r,vec2(rbox(c,vec3(3.4,2.8,3.),.8)+(noise(c*.5+i)-.5)*1.6,STONE));}return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){${POST}if(m==STONE)L+=(noise(p*.8)-.5)*.4;}`, { crible: { w: 78, h: 60, oy: 55, yaw: 0.2, pitch: 0.18, seed: 3, ramps: PIT } }),

  M('fumerolle', /* glsl */`
vec2 map(vec3 p){float R=length(p.xz);float h=16.;float w=mix(15.,5.,pow(clamp(p.y/h,0.,1.),.6));vec2 r=vec2((max(R-w,p.y-h)+(noise(p*.34)-.5)*4.)*.7,STONE);r=vec2(max(r.x,-(max(R-3.8,-p.y+4.))),STONE);r=U(r,vec2(max(R-4.2,abs(p.y-6.)-2.),AMBER));return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==STONE){L+=(noise(p*.7)-.5)*.3;if(crack(p*.14)<.07){m=AMBER;L=.62;}}else L=.92;}`, { fumerolle: { w: 36, h: 26, oy: 21, seed: 5, pitch: 0.2, ramps: { ...PIT, 22: ramp('4a1410 a83a1c f08030 ffd878') } } }),

  M('rails', /* glsl */`
vec2 map(vec3 p){vec3 q=p;q.y-=smoothstep(10.,50.,q.x)*10.;vec2 r=vec2(1e3,0);for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(max(rbox(vec3(0,q.y-4.4,q.z-s*7.),vec3(1.,1.8,1.3),.4),abs(q.x)-48.),IRON));float x=mod(q.x,13.)-6.5;return U(r,vec2(max(rbox(vec3(x,q.y-1.2,q.z),vec3(3.,1.6,11.),.5),abs(q.x)-42.),WOOD));}
void surface(vec3 p,vec3 n,inout float m,inout float L){${GRAIN}if(m==IRON&&n.y<.5)m=BRONZE;}`, { rails: { w: 102, h: 26, oy: 21, pitch: 0.24, seed: 2, ramps: { ...PIT, ...RUST } } }),

  M('molette-morte', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(1e3,0);p.xy=rot(-.2)*p.xy;for(float s=-1.;s<2.;s+=2.){r=U(r,vec2(cone2(p,vec3(s*30.,-8.,8.),vec3(s*9.,104.,4.),3.,2.2),IRON));r=U(r,vec2(cone2(p,vec3(s*30.,-8.,-8.),vec3(s*9.,104.,-4.),3.,2.2),IRON));}for(float i=0.;i<4.;i++){float y=12.+i*24.,w=30.-y*.2;r=U(r,vec2(caps(p,vec3(-w,y,7.),vec3(w,y,7.),1.5),IRON));r=U(r,vec2(caps(p,vec3(-w,y,7.),vec3(w-5.,y+24.,7.),1.1),IRON));}vec3 q=p-vec3(4.,108.,0);float R=length(q.xy);r=U(r,vec2(max(abs(R-18.)-2.,abs(q.z)-2.4),BRONZE));float s2=PI/3.,b=mod(atan(q.y,q.x)+s2*.5,s2)-s2*.5;return U(r,vec2(max(abs(R*sin(b))-.9,max(R-18.,abs(q.z)-1.)),BRONZE));}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==IRON&&fbm(p*.12)>.5)m=BRONZE;}`, { 'chevalement-mort': { w: 118, h: 134, ox: 46, oy: 128, yaw: 0.3, seed: 2, ramps: { ...PIT, ...RUST } } }),

  // ================================================================ Les Corons
  M('table-mise', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(rbox(p-vec3(0,24.,0),vec3(28.,1.8,13.),.5),WOOD);for(float s=-1.;s<2.;s+=2.)for(float z=-1.;z<2.;z+=2.)r=U(r,vec2(rbox(p-vec3(s*24.,12.,z*10.),vec3(1.8,12.,1.8),.3),WOOD));float hang=max(max(abs(p.x)-30.,abs(p.z)-14.4),abs(p.y-22.)-4.6-sin(p.x*.7)*.5);r=U(r,vec2(max(hang,-rbox(p-vec3(0,20.,0),vec3(28.6,5.,13.2),.2)),WAX));
 for(float i=0.;i<4.;i++){vec3 q=p-vec3(-19.+i*12.6,26.6,4.);r=U(r,vec2(max(length(q.xz)-4.,abs(q.y)-.6),GLASS));r=U(r,vec2(caps(q,vec3(5.,0,-2.),vec3(5.,0,2.),.5),IRON));if(i<3.)r=U(r,vec2(ell(q-vec3(0,1.,0),vec3(2.4,1.2,2.4)),AMBER));}
 r=U(r,vec2(cyl(p-vec3(2.,31.,-3.),4.4,4.6),IRON));r=U(r,vec2(max(abs(length(p.xy-vec2(2.,35.))-4.6)-.5,max(abs(p.z+3.)-.6,-p.y+35.)),IRON));r=U(r,vec2(cone2(p,vec3(-12.,26.,-4.),vec3(-12.,34.,-4.),1.6,1.),WAX));return U(r,vec2(ell(p-vec3(-12.,36.4,-4.),vec3(1.2,2.4,1.2)),uP[0]>.5?FLAMEM:BOOT));}
void surface(vec3 p,vec3 n,inout float m,inout float L){${GRAIN}if(m==WAX){L=L*.8+.2;if(p.y<22.&&mod(p.x,6.)<3.)L-=.08;}if(m==GLASS)L=L*.6+.3;}`, { 'table-mise': { w: 70, h: 46, oy: 42, params: [1], yaw: 0.1, pitch: 0.2, ramps: COSY }, 'table-froide': { w: 70, h: 46, oy: 42, params: [0], yaw: 0.1, pitch: 0.2, ramps: { ...PIT, ...LINEN } } }),

  M('poele', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(rbox(p-vec3(0,17.,0),vec3(13.,12.,9.),1.2),IRON);for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(cone2(p,vec3(s*10.,6.,6.),vec3(s*13.,0,8.),2.,1.4),IRON));r=U(r,vec2(rbox(p-vec3(0,30.,0),vec3(15.4,1.6,11.),.5),IRON));r=U(r,vec2(cyl(p-vec3(-6.,58.,-3.),3.4,28.),IRON));for(float i=0.;i<3.;i++)r=U(r,vec2(max(length(p.xz-vec2(-6.,-3.))-4.4,abs(p.y-40.-i*18.)-1.),BRONZE));
 r=U(r,vec2(max(length(p.xy-vec2(0,17.))-7.,abs(p.z-9.)-1.2),BRONZE));for(float i=-1.;i<2.;i++)r=U(r,vec2(rbox(p-vec3(i*4.,17.,10.4),vec3(1.2,3.6,.8),.3),uP[0]>.5?FLAMEM:VOID));r=U(r,vec2(ell(p-vec3(7.,35.,0),vec3(5.,4.4,5.)),BRONZE));r=U(r,vec2(cone2(p,vec3(10.,35.,0),vec3(15.,38.,0),1.4,.8),BRONZE));return U(r,vec2(max(abs(length(p.xy-vec2(7.,37.))-5.)-.6,max(abs(p.z)-.6,-p.y+38.)),BRONZE));}`, { poele: { w: 38, h: 94, oy: 90, params: [1], yaw: 0.2, ramps: { ...PIT, ...RUST } }, 'poele-froid': { w: 38, h: 94, oy: 90, params: [0], yaw: 0.2, ramps: PIT } }),

  M('facade', /* glsl */`
vec2 map(vec3 p){float W=62.,H=70.;vec2 r=vec2(max(max(abs(p.x)-W,abs(p.z)-12.),max(-p.y,p.y-H)),STONE);float t=abs(p.x)*.62+p.y-H-38.;r=U(r,vec2(max(max(t,abs(p.z)-12.),-p.y+H-2.)*.8,STONE));r=U(r,vec2(max(abs(t-1.6)*.85-1.8,max(abs(p.z)-16.,-p.y+H-3.)),CLOAK));if(uP[1]>.5)r=U(r,vec2(max(abs(t-4.4)*.85-2.4-noise(vec3(p.x*.1,0,p.z*.1))*2.,max(abs(p.z)-16.,-p.y+H-1.)),WAX));
 for(float s=-1.;s<2.;s+=2.){vec3 c=p-vec3(s*W*.5,H+30.,-2.);r=U(r,vec2(rbox(c,vec3(6.4,16.,6.),.5),STONE));r=U(r,vec2(cyl(c-vec3(0,18.,0),3.,3.4),RED));}
 for(float i=0.;i<2.;i++){float s=i*2.-1.;vec3 q=p-vec3(s*26.,33.,12.);r=U(r,vec2(max(rbox(q,vec3(11.6,15.,2.),.5),-rbox(q,vec3(8.6,12.,4.),.3)),BONE));r=U(r,vec2(rbox(q-vec3(0,0,-1.),vec3(9.,12.4,.8),.2),AMBER));r=U(r,vec2(min(max(abs(q.x)-.9,abs(q.y)-12.),max(abs(q.y-2.)-.9,abs(q.x)-9.))+max(0.,abs(q.z)-.6),BONE));for(float k=-1.;k<2.;k+=2.)r=U(r,vec2(rbox(q-vec3(k*15.4,0,.4),vec3(3.6,14.,1.),.3),GLASS));}
 {vec3 q=p-vec3(0,22.,12.);r=U(r,vec2(rbox(q,vec3(9.,22.,1.6),.4),GLASS));r=U(r,vec2(max(rbox(q,vec3(11.4,24.,1.8),.4),-rbox(q,vec3(8.8,22.,5.),.3)),BONE));r=U(r,vec2(length(q-vec3(6.,-2.,2.))-1.4,GOLD));}
 {vec3 q=p-vec3(0,H+10.,12.);r=U(r,vec2(max(length(q.xy)-8.,abs(q.z)-1.6),BONE));r=U(r,vec2(max(length(q.xy)-6.,abs(q.z)-2.2),AMBER));}return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==STONE){float r=floor(p.y/3.6);if(fract(p.y/3.6)<.24||fract(p.x/8.+mod(r,2.)*.5)<.12)L-=.15;L+=(noise(vec3(floor(p.x/8.+mod(r,2.)*.5),r,1.))-.5)*.26;}if(m==AMBER)L=uP[0]>.5?.72+.28*smoothstep(16.,0.,abs(p.y-32.)):.1+noise(p*.2)*.12;if(m==CLOAK){if(fract(p.x/6.)<.14)L-=.14;}if(m==GLASS&&fract(p.x/4.)<.2)L-=.14;if(m==BONE&&uP[0]<.5)L*=.7;}`,
  { 'facade-0': { w: 146, h: 138, oy: 132, params: [0, 1], yaw: 0.06, pitch: 0.06, seed: 2, ramps: { ...SNOW, 1: ramp('0a0a14 16141e 2a2430 443646 63505e 86707c a8969e cfc4c6'), 8: ramp('0a0c1a 161a30 26304c 3a4a6a 5a7090 8aa4b8'), 7: ramp('140a10 2c1418 4c2220 763832 a45c48 cc9470') } },
    'facade-1': { w: 146, h: 138, oy: 132, params: [1, 0], yaw: 0.06, pitch: 0.06, seed: 2, ramps: { 1: ramp('1a0c10 3a181a 622a22 923f2a bc6238 dc8c54 f0b87c ffe0ac'), 8: ramp('1a1020 34203a 563650 80546a ac7c84 d4aca0'), 14: ramp('0c1e24 164440 2c7060 5aa07c a4cf9c'), 22: ramp('8a4a1c d88a30 ffc860 fff2b8') } } }),

  M('pompe', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(rbox(p-vec3(0,5.,0),vec3(11.,5.,8.),.8),STONE);r=U(r,vec2(cone2(p,vec3(0,8.,0),vec3(0,38.,0),4.,3.2),IRON));r=U(r,vec2(ell(p-vec3(0,40.,0),vec3(4.4,3.4,4.4)),IRON));r=U(r,vec2(caps(p,vec3(2.,30.,0),vec3(10.,28.,0),1.7),IRON));r=U(r,vec2(caps(p,vec3(10.,28.,0),vec3(10.6,24.,0),1.8),IRON));r=U(r,vec2(caps(p,vec3(-2.,40.,0),vec3(-14.,34.,0),1.1),IRON));r=U(r,vec2(caps(p,vec3(-14.,34.,0),vec3(-16.,18.,0),1.1),IRON));vec3 q=p-vec3(12.,14.6,2.);r=U(r,vec2(max(abs(length(q.xz)-5.+q.y*-.12)-.7,abs(q.y)-4.6),WOOD));if(uP[0]>.5)r=U(r,vec2(ell(p-vec3(0,43.,0),vec3(5.,2.4,5.)),WAX));return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){${GRIT}${POST}}`, { pompe: { w: 38, h: 52, oy: 48, params: [1], yaw: 0.2, pitch: 0.14, ramps: { ...PIT, ...SNOW } }, 'pompe-jadis': { w: 38, h: 52, oy: 48, params: [0], yaw: 0.2, pitch: 0.14, ramps: { ...COSY, ...RUST } } }),

  M('congere', /* glsl */`
vec2 map(vec3 p){float W=uP[0];float h=(1.-pow(abs(p.x)/W,2.))*W*.34+(noise(vec3(p.x*.09,0,p.z*.12)+uSeed)-.5)*5.;return vec2(max(max(p.y-h*smoothstep(12.,0.,abs(p.z)),-p.y-1.),max(abs(p.x)-W,abs(p.z)-12.))*.6,WAX);}
void surface(vec3 p,vec3 n,inout float m,inout float L){L=L*.7+.34+(noise(p*.3)-.5)*.1;}`, { 'congere-0': { w: 54, h: 16, oy: 13, params: [25], seed: 2, pitch: 0.16, ramps: SNOW, outline: false }, 'congere-1': { w: 88, h: 24, oy: 21, params: [42], seed: 6, pitch: 0.16, ramps: SNOW, outline: false } }),

  M('croix', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(1e3,0);for(float i=0.;i<5.;i++){vec3 q=p-vec3(-36.+i*18.,0,(hash(i)-.5)*10.);q.xy=rot((hash(i+3.)-.5)*.3)*q.xy;float h=20.+hash(i+5.)*7.;r=U(r,vec2(rbox(q-vec3(0,h*.5,0),vec3(1.5,h*.5,1.2),.3),WOOD));r=U(r,vec2(rbox(q-vec3(0,h*.72,.4),vec3(5.6,1.3,1.1),.3),WOOD));r=U(r,vec2(ell(q-vec3(0,1.,0),vec3(8.,2.6,6.)),WAX));r=U(r,vec2(ell(q-vec3(0,h*.72+1.6,.4),vec3(5.4,1.,1.6)),WAX));if(i==2.)r=U(r,vec2(torus(q-vec3(0,h*.6,2.),3.4,1.1),MOSS));}return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){${POST}if(m==WAX)L=L*.6+.4;}`, { croix: { w: 92, h: 36, oy: 31, seed: 3, pitch: 0.12, ramps: { ...PIT, ...SNOW } } }),

  // ================================================================ Le Clocher
  M('cloche-aube', /* glsl */`
float bell(vec3 p,float k){float y=p.y;float w=mix(64.,34.,smoothstep(-52.,20.,y))+smoothstep(-40.,-58.,y)*9.-smoothstep(20.,46.,y)*20.;return max(length(p.xz)-w,abs(y+4.)-54.);}
vec2 map(vec3 p){float d=bell(p,0.);vec2 r=vec2(max(d,-(max(length(p.xz)-mix(56.,28.,smoothstep(-52.,20.,p.y)),p.y-14.)))*.8,BRONZE);for(float i=0.;i<3.;i++)r=U(r,vec2(max(abs(bell(p,0.))-1.6,abs(p.y+46.-i*30.)-1.6),GOLD));r=U(r,vec2(caps(p,vec3(-10.,56.,0),vec3(10.,56.,0),5.),BRONZE));r=U(r,vec2(torus(p-vec3(0,62.,0),7.,2.6),BRONZE));r=U(r,vec2(caps(p,vec3(0,20.,0),vec3(0,-52.,0),3.),IRON));r=U(r,vec2(length(p-vec3(0,-62.,0))-10.,IRON));
 // une petite main et une grande, moulées dans le bronze
 for(float s=-1.;s<2.;s+=2.){float k=s<0.?1.:.6;vec3 q=vec3(p.x-s*13.,p.y+16.,p.z);q.xy/=k;float R=length(p.xz)-mix(64.,34.,smoothstep(-52.,20.,p.y));float h=length(q.xy)-8.;for(float i=0.;i<5.;i++){float a=(i-2.)*.42+1.57;h=min(h,length(q.xy-clamp(dot(q.xy,vec2(cos(a),sin(a))),0.,18.-abs(i-2.)*2.)*vec2(cos(a),sin(a)))-2.4);}r=U(r,vec2(max(h*k,max(abs(R)-1.8,-p.z))*.7,GOLD));}return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==BRONZE){float v=noise(vec3(p.x*.12,p.y*.03,p.z*.12));if(v>.62)m=VERDI;L+=(noise(p*.3)-.5)*.1;}}`, { 'cloche-aube': { w: 152, h: 148, oy: 74, yaw: 0.1, pitch: 0.04, seed: 3, ramps: RUST } }),

  M('joug', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(rbox(p,vec3(74.,7.,9.),1.4),WOOD);for(float s=-1.;s<2.;s+=2.){r=U(r,vec2(rbox(p-vec3(s*50.,0,0),vec3(3.,8.4,10.4),.6),IRON));r=U(r,vec2(max(length(p.yz)-6.,abs(p.x-s*78.)-6.),IRON));r=U(r,vec2(rbox(p-vec3(s*80.,-15.,0),vec3(7.,14.,12.),1.),WOOD));}return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){${GRAIN}}`, { joug: { w: 180, h: 48, oy: 18, seed: 2, ramps: PIT } }),

  M('charpente', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(rbox(p-vec3(0,60.,0),vec3(5.,62.,5.),.8),WOOD);r=U(r,vec2(rbox(p-vec3(0,112.,0),vec3(60.,4.6,4.6),.8),WOOD));for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(caps(p,vec3(s*4.,66.,0),vec3(s*44.,110.,0),4.),WOOD));for(float i=0.;i<3.;i++)r=U(r,vec2(length(p-vec3(0,70.+i*18.,5.4))-1.4,IRON));return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==WOOD)L+=(noise(abs(p.x)<6.?vec3(p.x*.8,p.y*.1,p.z*.8):vec3(p.x*.1,p.y*.8,p.z*.8))-.5)*.34;}`, { charpente: { w: 128, h: 124, oy: 121, seed: 3, yaw: 0.14, ramps: { 11: ramp('120a10 281a1e 463030 6c4c40 9c7656 d2ac7c') } } }),

  M('nid', /* glsl */`vec2 map(vec3 p){float R=length(p.xz);vec2 r=vec2((max(abs(length(vec2(R-8.,p.y-4.)))-3.4,0.)+(noise(p*1.2)-.5)*2.4)*.6,WOOD);for(float i=0.;i<3.;i++)r=U(r,vec2(ell(p-vec3(-3.+i*3.,5.4,(i-1.)*1.4),vec3(2.,2.8,2.)),WAX));return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==WOOD)L=L*.6+noise(p*vec3(1.8,3.,1.8))*.5;}`, { nid: { w: 28, h: 16, oy: 12, pitch: 0.24, seed: 3, ramps: SNOW } }),

  // ================================================================ Le Quartier Muré
  M('mur-ferme', /* glsl */`
vec2 map(vec3 p){float W=38.,H=78.;float a=p.y>H-W?length(p.xy-vec2(0,H-W))-W:abs(p.x)-W;vec2 r=vec2(max(max(abs(a)-6.,abs(p.z)-8.),-p.y),STONE);r=U(r,vec2(max(max(a,abs(p.z)-3.),-p.y),RED));for(float s=-1.;s<2.;s+=2.){vec3 q=p-vec3(0,36.,4.);q.xy=rot(s*.72)*q.xy;r=U(r,vec2(rbox(q,vec3(34.,3.,1.4),.5),WOOD));}return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==RED){float r=floor(p.y/5.);if(fract(p.y/5.)<.24||fract(p.x/11.+mod(r,2.)*.5)<.1)L-=.24;L+=(noise(vec3(floor(p.x/11.+mod(r,2.)*.5),r,1.))-.5)*.3;}if(m==STONE){float R=atan(p.y-40.,p.x);if(fract(p.y>40.?R*4.:p.y/9.)<.12)L-=.24;}${GRAIN}}`, { 'mur-ferme': { w: 96, h: 90, oy: 86, seed: 3, ramps: { ...PIT, 7: ramp('12090e 291318 47211f 6e3529 9a573c c88a60') } } }),

  M('souliers', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(1e3,0);for(float i=0.;i<13.;i++){vec3 c=p-vec3(-54.+i*9.,0,(hash(i)-.5)*5.);float k=i==12.?.62:.86+hash(i+3.)*.2;for(float s=-1.;s<2.;s+=2.){vec3 q=(c-vec3(s*1.9,0,s))/k;float d=min(ell(q-vec3(.8,1.8,2.),vec3(1.8,2.,3.6)),cone2(q,vec3(.4,2.,-1.),vec3(0,6.4+hash(i+7.),-1.4),1.9,1.8));r=U(r,vec2(d*k,mod(i,3.)<1.?BOOT:WOOD));}}return r;}`, { souliers: { w: 122, h: 14, oy: 10, seed: 2, pitch: 0.2, ramps: { 16: ramp('0e0a10 211820 3a2c30 5e4a44 8e7460'), 11: ramp('0c0a0c 1e1614 38281f 5a402c 846244 b28e64') } } }),

  M('craie', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(1e3,0);for(float i=0.;i<20.;i++){float c=mod(i,10.),l=floor(i/10.);vec2 o=vec2(-50.+c*10.+floor(c/5.)*5.,30.-l*26.);vec3 q=p-vec3(o,0);if(mod(i,5.)<4.)r=U(r,vec2(caps(q,vec3((hash(i)-.5)*2.,-8.,0),vec3((hash(i+4.)-.5)*3.,8.,0),.8),WAX));else r=U(r,vec2(caps(q,vec3(-44.,-6.,0),vec3(-1.,6.,0),.8),WAX));}return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){L=.5+(noise(p*.9)-.5)*.9;}`, { craie: { w: 122, h: 54, oy: 27, seed: 4, outline: false, ramps: LINEN } }),

  M('banc-mine', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(rbox(p-vec3(0,14.,0),vec3(30.,1.8,7.),.5),WOOD);for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(rbox(p-vec3(s*22.,7.,0),vec3(2.,7.,6.),.4),WOOD));for(float i=0.;i<3.;i++){vec3 q=p-vec3(-18.+i*15.,18.,0);r=U(r,vec2(max(abs(length(q.xz)-3.6)-.6,abs(q.y)-2.6),IRON));}r=U(r,vec2(rbox(p-vec3(22.,17.4,0),vec3(4.,1.6,3.),.6),WAX));return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){${GRAIN}}`, { 'banc-mine': { w: 68, h: 26, oy: 22, yaw: 0.14, pitch: 0.2, ramps: PIT } }),

  // ================================================================ L'Envers
  M('main-geante', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(cone2(p,vec3(0,-6.,0),vec3(0,24.,0),13.,11.),BONE);r=S(r,vec2(rbox(p-vec3(0,42.,0),vec3(17.,18.,7.),6.),BONE),6.);for(float i=0.;i<4.;i++){float x=-13.+i*8.6,l=24.+(i==1.||i==2.?8.:0.);vec3 a=vec3(x,56.,0),b=vec3(x*1.3,56.+l*.6,uP[0]*7.),c=vec3(x*1.36,56.+l*(uP[0]>.5?.7:1.1),uP[0]*18.);r=S(r,vec2(cone2(p,a,b,4.8,4.2),BONE),1.6);r=S(r,vec2(cone2(p,b,c,4.2,3.),BONE),1.);}r=S(r,vec2(cone2(p,vec3(15.,34.,2.),vec3(28.,48.,5.),5.4,4.4),BONE),3.);r=S(r,vec2(cone2(p,vec3(28.,48.,5.),vec3(31.,62.,8.),4.4,3.),BONE),1.);return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){L=L*.86+.08+(noise(p*.24)-.5)*.12-smoothstep(.05,0.,crack(p*.05))*.2;}`, { 'main-ouverte': { w: 78, h: 106, oy: 94, params: [0], seed: 2, yaw: 0.2, ramps: PALE }, 'main-tendue': { w: 78, h: 96, oy: 86, params: [1], seed: 4, yaw: -0.3, ramps: PALE } }),

  M('porte-seule', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(max(rbox(p-vec3(0,36.,0),vec3(21.,37.,4.),.8),-rbox(p-vec3(0,34.,0),vec3(16.,34.,9.),.4)),BONE);vec3 q=p-vec3(-16.,34.,0);q.xz=rot(uP[0])*q.xz;q.x-=16.;r=U(r,vec2(rbox(q,vec3(15.6,33.,1.6),.4),uP[1]>.5?RED:CLOAK));for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(max(abs(rbox(q-vec3(0,s*15.,0),vec3(10.,12.,2.4),.2))-.8,abs(q.z)-2.4),uP[1]>.5?RED:CLOAK));return U(r,vec2(length(vec3(q.x-11.,q.y,abs(q.z)-2.6))-1.8,GOLD));}
void surface(vec3 p,vec3 n,inout float m,inout float L){${WEFT}}`, { 'porte-seule': { w: 58, h: 82, oy: 77, params: [0, 0], yaw: 0.2, seed: 2, ramps: PALE }, 'porte-ouverte': { w: 70, h: 82, ox: 30, oy: 77, params: [0.9, 1], yaw: 0.2, seed: 2, ramps: PALE } }),

  M('escalier-casse', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(1e3,0);for(float i=0.;i<9.;i++){if(i==5.)continue;vec3 q=p-vec3(-40.+i*10.,4.+i*7.+(i>5.?6.:0.),0);q.xy=rot((hash(i)-.5)*(i>5.?.5:.1))*q.xy;r=U(r,vec2(rbox(q,vec3(6.4,2.4,11.),.5),STONE));}return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){${GRIT}}`, { 'escalier-casse': { w: 104, h: 82, oy: 78, seed: 3, yaw: 0.2, pitch: 0.1, ramps: PALE } }),

  // ================================================================ La Remontée
  M('echelle', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(1e3,0);for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(max(length(p.xz-vec2(s*9.,0))-1.7,abs(p.y-64.)-64.),WOOD));float y=mod(p.y,11.)-5.5;r=U(r,vec2(max(length(vec2(y,p.z))-1.3,max(abs(p.x)-9.,abs(p.y-64.)-62.)),WOOD));return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){${POST}}`, { echelle: { w: 26, h: 132, oy: 129, seed: 2, ramps: PIT } }),

  M('lampions', LAMP + /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(1e3,0);float X=62.;float sag=-(1.-(p.x/X)*(p.x/X))*12.;r=vec2(max(length(p.yz-vec2(sag,0))-.8,abs(p.x)-X),WOOD);for(float i=0.;i<5.;i++){float x=-48.+i*24.;float y=-(1.-(x/X)*(x/X))*12.;r=U(r,miner(p-vec3(x,y-22.,0)));}return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==AMBER)L=.94;}`, { lampions: { w: 130, h: 42, oy: 6, seed: 2, ramps: RUST } }),
];
