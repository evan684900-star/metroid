// Le mobilier de la treizième heure : Hauts Vents, Grand Rouage, Ville sans Fenêtres,
// Théâtre des Ombres et la Chambre, avec les machines qui s'y jouent.
import { M } from './props-model.js';
import { ramp } from './ramps.js';

const LINEN = { 17: ramp('2a2438 4c4460 7c7490 b4acc0 e4dce0 fffaf0') };
const NIGHT = { 11: ramp('07070f 14142a 262644 424266 68688c 9c9cba'), 1: ramp('07070f 10101e 1c1c30 2c2c46 424262 626284 9090ae ccccda') };
const VELVET = { 7: ramp('14040c 2e0a1c 561430 8a2444 c0465c f0948c') };
const STAGE = { 11: ramp('120808 2a1410 4c281a 7a4628 ac723e e0ae68') };
const SLATE = { 1: ramp('0a0c18 151a2e 232c48 36446a 526590 7d91b8 b3c2da eef2f2') };
const GRAIN = 'if(m==WOOD)L+=(noise(vec3(p.x*.14,p.y*.8,p.z*.8))-.5)*.32;';
const WEFT = 'if(m==WAX||m==ROSE||m==RED||m==AMBER)L=L*.82+.2+(noise(p*vec3(.9,.2,.9))-.5)*.2;';

/** Une roue dentée de rayon R, à `n` dents et `k` rayons. */
const GEAR = /* glsl */`
vec2 gear(vec3 p,float R,float n,float k,float t,float mat){float r=length(p.xy),a=atan(p.y,p.x);
 float d=max(abs(r-R*.86)-R*.1-1.,abs(p.z)-t);float s=2.*PI/n,b=mod(a+s*.5,s)-s*.5;vec2 e=r*vec2(cos(b),sin(b));
 d=min(d,box(vec3(e-vec2(R*.98+1.,0),p.z),vec3(R*.06+1.6,R*PI/n*.5,t*.9))-.3);
 float s2=2.*PI/k,c=mod(a+s2*.5,s2)-s2*.5;vec2 f=r*vec2(cos(c),sin(c));d=min(d,max(max(abs(f.y)-R*.05-1.1,abs(p.z)-t*.6),max(-f.x,f.x-R*.8)));
 vec2 o=vec2(d*.8,mat);o=U(o,vec2(max(r-R*.2-1.,abs(p.z)-t*1.3),IRON));return U(o,vec2(max(r-R*.08-.8,abs(p.z)-t*1.8),GOLD));}
`;

export const LATE_PROPS = [
  // ================================================================ Machines
  M('presse', /* glsl */`
vec2 map(vec3 p){float W=uP[0]*.5-1.;vec2 r=vec2(rbox(p-vec3(0,17.,0),vec3(W-1.5,12.,9.),1.)+(noise(p*.3)-.5)*.5,IRON);
 r=U(r,vec2(rbox(p-vec3(0,27.6,0),vec3(W,3.6,11.),.8),BRONZE));r=U(r,vec2(rbox(p-vec3(0,7.6,0),vec3(W,2.4,11.),.8),BRONZE));
 float x=mod(p.x+W,8.)-4.;r=U(r,vec2(max(max(max(abs(x)-p.y*.72-.2,abs(p.z)-8.),max(-p.y,p.y-6.)),abs(p.x)-W)*.72,STONE));
 {vec3 q=vec3(mod(p.x+W,12.)-6.,p.y-27.6,p.z-11.);r=U(r,vec2(max(length(q)-1.7,abs(p.x)-W),GOLD));}
 r=U(r,vec2(torus(p-vec3(0,17.6,9.4),6.4,1.1),GOLD));r=U(r,vec2(max(length(p.xy-vec2(0,17.6))-4.4,abs(p.z-9.)-.8),RED));
 for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(rbox(p-vec3(s*(W-7.),17.6,9.),vec3(2.4,7.,1.6),.6),BRONZE));return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==IRON)L+=(noise(p*vec3(.2,.9,.2))-.5)*.2;if(m==STONE)L=L*.8+.2;if(m==BRONZE&&fbm(p*.2)>.6)m=VERDI;}`,
  Object.fromEntries([4, 5].map((w) => [`presse-${w}`, { w: w * 16 + 2, h: 36, oy: 34, params: [w * 16], seed: w }]))),

  M('buse', /* glsl */`vec2 map(vec3 p){vec2 r=vec2(cone2(p,vec3(0,-2,0),vec3(0,6.,0),8.,5.),BRONZE);r=vec2(max(r.x,p.y-7.),BRONZE);r=U(r,vec2(max(abs(length(p.xz)-5.4)-1.3,abs(p.y-8.)-1.6),IRON));for(float i=0.;i<6.;i++){float a=i*1.047;r=U(r,vec2(length(p-vec3(cos(a)*7.2,1.6,sin(a)*7.2))-1.3,GOLD));}return r;}`, { buse: { w: 24, h: 14, oy: 12, pitch: 0.24 } }),

  M('dent', /* glsl */`
vec2 map(vec3 p){float W=uP[0]*.5;vec2 r=vec2(rbox(p-vec3(0,-3.,0),vec3(W,3.,9.),.8),BRONZE);r=U(r,vec2(rbox(p-vec3(0,-7.4,0),vec3(W-5.,2.,6.),.8),IRON));r=U(r,vec2(max(length(p.xy-vec2(0,-9.))-6.,abs(p.z)-7.),IRON));r=U(r,vec2(max(length(p.xy-vec2(0,-9.))-2.4,abs(p.z)-9.),GOLD));
 {vec3 q=vec3(mod(p.x+W,16.)-8.,p.y+3.,p.z-9.);r=U(r,vec2(max(length(q)-1.5,abs(p.x)-W+2.),GOLD));}return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==BRONZE&&n.y>.5){L+=.08;if(mod(p.x,4.)<1.)L-=.2;}if(m==BRONZE&&fbm(p*.2)>.66)m=VERDI;}`,
  Object.fromEntries([3, 4].map((w) => [`dent-${w}`, { w: w * 16 + 4, h: 24, oy: 4, params: [w * 16], pitch: 0.12, seed: w }]))),

  M('roues', GEAR + /* glsl */`
vec2 map(vec3 p){float R=uP[0];vec2 r=gear(p,R,uP[1],uP[2],3.4,BRONZE);float d=length(p.xy);r=U(r,vec2(max(abs(d-R*.86)-1.,abs(p.z)-4.4),GOLD));return U(r,vec2(max(abs(d-R*.5)-1.6,abs(p.z)-2.2),IRON));}
void surface(vec3 p,vec3 n,inout float m,inout float L){L*=.86;if(m==BRONZE){L+=(noise(p*.2)-.5)*.16;if(fbm(p*.07+uSeed)>.56)m=VERDI;}}`,
  Object.fromEntries([[6, 24, 5], [8, 30, 6], [9, 34, 6]].map(([k, n, s]) => [`roue-${k}`, { w: k * 32 + 26, h: k * 32 + 26, oy: k * 16 + 13, params: [k * 16, n, s], seed: k, yaw: 0.16 }]))),

  M('engrenage', GEAR + /* glsl */`
vec2 map(vec3 p){vec2 r=gear(p,uP[0],uP[1],uP[2],3.,BRONZE);if(uP[3]>.5){vec3 q=p-vec3(uP[0]*1.42,uP[0]*.86,-2.);q.xy=rot(.2)*q.xy;r=U(r,gear(q,uP[0]*.62,floor(uP[1]*.62),4.,3.,VERDI));}return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){L*=.9;if(m==BRONZE&&fbm(p*.11+uSeed)>.55)m=VERDI;}`,
  { engrenage: { w: 116, h: 104, ox: 42, oy: 66, params: [32, 18, 5, 1], yaw: 0.24, seed: 2 }, 'engrenage-petit': { w: 52, h: 52, oy: 26, params: [19, 13, 4, 0], yaw: 0.2, seed: 5 } }),

  M('engrenage-sol', GEAR + /* glsl */`vec2 map(vec3 p){vec2 r=vec2(1e3,0);vec3 q=p-vec3(-4.,2.,0);q.yz=rot(1.35)*q.yz;r=U(r,gear(q,9.,11.,4.,1.4,BRONZE));q=p-vec3(8.,7.,-3.);q.xy=rot(.5)*q.xy;return U(r,gear(q,7.,9.,4.,1.3,VERDI));}`, { 'engrenage-sol': { w: 40, h: 22, oy: 18, pitch: 0.2 } }),

  M('machoire', GEAR + /* glsl */`
vec2 map(vec3 p){float H=uP[0],y=H-p.y;float x=mod(p.x+16.,8.)-4.;vec2 r=vec2(max(max(abs(x)-(y)*.44,abs(p.z)-3.+min(0.,(y-12.)*.16)),max(-y,y-12.))*.7,STONE);
 r=vec2(max(r.x,abs(p.x)-15.8),STONE);r=U(r,vec2(rbox(p-vec3(0,(H-11.)*.5,0),vec3(15.6,(H-11.)*.5,4.2),.6),IRON));r=U(r,vec2(rbox(p-vec3(0,H-15.,0),vec3(16.,2.,5.4),.5),BRONZE));
 r=U(r,vec2(rbox(p-vec3(0,(H-16.)*.5,0),vec3(3.,(H-16.)*.5,5.4),.6),BRONZE));for(float i=0.;i<8.;i++)for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(length(p-vec3(s*11.,5.+i*8.,4.2))-1.2+step(H-17.,5.+i*8.)*5.,GOLD));return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==IRON)L+=(noise(p*vec3(.9,.1,.5))-.5)*.24;if(m==STONE)L=L*.7+.34;if(m==BRONZE&&fbm(p*.2)>.6)m=VERDI;}`,
  { machoire: { w: 36, h: 84, oy: 82, params: [80], seed: 3 } }),

  M('brasero', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(max(ell(p-vec3(0,25.,0),vec3(12.5,8.5,12.5)),p.y-25.6),IRON);r=vec2(max(r.x,-ell(p-vec3(0,27.,0),vec3(10.4,6.,10.4))),IRON);r=U(r,vec2(max(abs(length(p.xz)-12.2)-1.2,abs(p.y-25.)-1.1),BRONZE));
 for(float i=0.;i<3.;i++){float a=i*2.094+.5;vec3 f=vec3(cos(a)*11.,0,sin(a)*11.);r=U(r,vec2(cone2(p,f,vec3(cos(a)*6.,19.,sin(a)*6.),1.7,1.3),IRON));r=U(r,vec2(length(p-f)-2.3,BRONZE));}
 r=U(r,vec2(max(abs(length(p.xz)-7.4)-.7,abs(p.y-9.)-.8),IRON));for(float i=0.;i<7.;i++)r=U(r,vec2(rbox(p-vec3((hash(i)-.5)*15.,24.+hash(i+3.)*3.,(hash(i+7.)-.5)*13.),vec3(2.6,1.8,2.4),.8),BOOT));return r;}`, { brasero: { w: 36, h: 36, oy: 33, pitch: 0.16, seed: 4 } }),

  M('dalle', /* glsl */`vec2 map(vec3 p){vec2 r=vec2(rbox(p-vec3(0,2.,0),vec3(15.,2.4,9.),.8),STONE);r=U(r,vec2(rbox(p-vec3(0,.4,0),vec3(17.4,1.4,11.),.6),BRONZE));return U(r,vec2(max(abs(length(p.xz*vec2(1.,1.5))-8.)-1.1,abs(p.y-4.4)-.4),RUNE));}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==RUNE)L=.9;}`, { dalle: { w: 40, h: 12, oy: 9, pitch: 0.34 } }),

  // La porte peinte : des traits à la craie d'or sur un mur, et treize chiffres.
  M('porte-heure', /* glsl */`
float arc(vec2 q,float w,float h){float d=q.y>h-w?length(q-vec2(0,h-w))-w:abs(q.x)-w;return d;}
vec2 map(vec3 p){float j=(noise(p*.35)-.5)*1.1;vec2 q=p.xy;float d=arc(q,16.,72.)+j;vec2 r=vec2(max(max(abs(d+1.)-1.1,abs(p.z)-.8),-q.y),GOLD);float e=arc(q,11.6,66.)+j;r=U(r,vec2(max(max(abs(e)-.6,abs(p.z)-.7),-q.y+1.),AMBER));
 for(float s=-1.;s<2.;s+=2.){r=U(r,vec2(max(abs(rbox(vec3(q-vec2(s*5.,20.),0.),vec3(3.6,14.,1.),.1)+j)-.6,abs(p.z)-.7),AMBER));}
 r=U(r,vec2(max(abs(length(q-vec2(0,53.))-7.6)-.8,abs(p.z)-.8),GOLD));for(float i=0.;i<13.;i++){float a=i*2.*PI/13.+PI*.5;r=U(r,vec2(length(vec3(q-vec2(0,53.)-5.2*vec2(cos(a),sin(a)),p.z))-(i<1.?1.3:.7),i<1.?FLAMEM:GOLD));}
 r=U(r,vec2(caps(p,vec3(0,53.,0),vec3(0,57.6,0),.6),GOLD));r=U(r,vec2(caps(p,vec3(0,53.,0),vec3(-1.4,50.,0),.6),GOLD));r=U(r,vec2(length(p-vec3(8.6,32.,0))-1.7,GOLD));return vec2(r.x*.8,r.y);}
void surface(vec3 p,vec3 n,inout float m,inout float L){L=.62+(noise(p*.8)-.5)*.5;if(m==FLAMEM)L=.95;}`, { 'porte-heure': { w: 40, h: 78, oy: 75, outline: false, seed: 6 } }),

  M('bocal', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(max(abs(length(p.xz)-7.+max(0.,p.y-4.)*.5)-.6,abs(p.y)-8.),GLASS);r=vec2(max(r.x,p.z-1.),GLASS);r=U(r,vec2(max(length(p.xz)-7.,abs(p.y+8.)-.8),GLASS));r=U(r,vec2(cyl(p-vec3(0,9.6,0),4.4,2.),WOOD));r=U(r,vec2(max(abs(length(p.xz)-4.8)-.6,abs(p.y-7.6)-.6),BRONZE));
 vec3 q=p-vec3(0,-2.6,1.);r=U(r,vec2(ell(q,vec3(3.4,3.8,3.2)),AMBER));for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(ell(q-vec3(s*1.4,.8,3.),vec3(.7,1.1,.6)),VOID));return U(r,vec2(ell(q-vec3(0,-1.3,3.),vec3(.9,1.,.6)),VOID));}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==AMBER)L=L*.4+.62;if(m==GLASS)L=L*.7+.24;}`, { bocal: { w: 20, h: 26, ox: 10, oy: 14, pitch: 0.1 } }),

  // ================================================================ Reliques et objets d'histoire
  M('reliques-treize', /* glsl */`
vec2 map(vec3 p){float k=uP[0];vec2 r=vec2(1e3,0);
 if(k<.5){ // l'Essor : une voile rouge gonflée, tenue par une épingle d'or
  vec3 q=p-vec3(0,2.,0);float R=length(q*vec3(1.,1.25,1.3));float d=max(abs(R-11.)-.9,-q.y-1.+abs(sin(atan(q.z,q.x)*3.))*1.4);r=U(r,vec2(d*.6,RED));for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(caps(p,vec3(s*10.,2.,0),vec3(0,-11.,0),.7),WAX));r=U(r,vec2(length(p-vec3(0,-11.,0))-2.2,GOLD));}
 else if(k<1.5){ // le Suspens : un sablier dont le sable ne tombe plus
  for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(cyl(p-vec3(0,s*11.,0),7.6,1.2),GOLD));for(float i=0.;i<3.;i++){float a=i*2.094+.5;r=U(r,vec2(caps(p,vec3(cos(a)*6.4,-11.,sin(a)*6.4),vec3(cos(a)*6.4,11.,sin(a)*6.4),.7),GOLD));}
  float w=1.+abs(p.y)*.5+sin(min(abs(p.y),9.)*.35)*1.2;r=U(r,vec2(max(length(p.xz)-w,abs(p.y)-9.8)*.7,GLASS));}
 else if(k<2.5){ // la Braise : un charbon dans une cage
  r=U(r,vec2(length(p)-5.4+(noise(p*.8)-.5)*3.,AMBER));for(float i=0.;i<4.;i++){float a=i*.785;vec3 q=p;q.xz=rot(a)*q.xz;r=U(r,vec2(torus(q,9.6,.7),IRON));}r=U(r,vec2(cyl(p-vec3(0,10.6,0),3.,1.),BRONZE));r=U(r,vec2(cyl(p+vec3(0,10.6,0),4.,1.4),BRONZE));r=U(r,vec2(torus(p-vec3(0,13.6,0),2.2,.6),BRONZE));}
 else{ // le Double : deux masques, l'un derrière l'autre
  for(float i=0.;i<2.;i++){vec3 q=p-vec3(i<1.?-3.6:4.,i<1.?-1.6:2.,i<1.?3.:-3.);q.xy=rot(i<1.?.16:-.16)*q.xy;float d=max(ell(q,vec3(7.4,9.4,4.)),-ell(q+vec3(0,0,2.6),vec3(6.4,8.4,4.)));for(float s=-1.;s<2.;s+=2.)d=max(d,-ell(q-vec3(s*2.8,1.6,3.),vec3(1.7,i<1.?2.1:.8,4.)));d=max(d,-ell(q-vec3(0,i<1.?-4.:-3.6,3.),vec3(2.6,i<1.?1.4:.6,4.)));r=U(r,vec2(d*.8,i<1.?BONE:GLASS));}}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==GLASS)L=L*.6+.36+(uP[0]>.5&&uP[0]<1.5&&(p.y<-5.||(p.y>3.))?.22:0.);if(m==AMBER)L=.5+noise(p*.9)*.55;if(m==RED)L=L*.8+.24;}`,
  Object.fromEntries(['essor', 'suspens', 'braise', 'double'].map((k, i) => [`relique-${k}`, { w: 32, h: 34, ox: 16, oy: 17, params: [i], yaw: 0.2, pitch: 0.12 }]))),

  // Quatre cubes de bois, une lettre chacun
  M('lettres', /* glsl */`
float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.))-1.15;}
float glyph(vec2 p,float k){float d;if(k<.5){d=min(seg(p,vec2(-3.6,-5.),vec2(0,5.)),seg(p,vec2(3.6,-5.),vec2(0,5.)));return min(d,seg(p,vec2(-2.2,-1.6),vec2(2.2,-1.6)));}
 if(k<1.5){d=min(seg(p,vec2(-3.4,5.),vec2(-3.4,-2.)),seg(p,vec2(3.4,5.),vec2(3.4,-2.)));return min(d,p.y<-1.8?abs(length(p-vec2(0,-1.8))-3.4)-1.15:1e3);}
 if(k<2.5){d=seg(p,vec2(-3.,-5.),vec2(-3.,5.));d=min(d,p.x>-1.?abs(length(p-vec2(-.6,2.5))-2.5)-1.15:1e3);d=min(d,p.x>-1.?abs(length(p-vec2(-.6,-2.5))-2.7)-1.15:1e3);return min(d,min(min(seg(p,vec2(-3.,5.),vec2(-.6,5.)),seg(p,vec2(-3.,0.),vec2(-.6,0.))),seg(p,vec2(-3.,-5.),vec2(-.6,-5.))));}
 d=seg(p,vec2(-3.,-5.),vec2(-3.,5.));return min(d,min(min(seg(p,vec2(-3.,5.),vec2(3.,5.)),seg(p,vec2(-3.,0.),vec2(2.,0.))),seg(p,vec2(-3.,-5.),vec2(3.,-5.))));}
vec2 map(vec3 p){vec2 r=vec2(rbox(p,vec3(9.4),1.6)+(noise(p*.4)-.5)*.5,WOOD);float d=max(glyph(p.xy,uP[0]),abs(p.z-9.4)-1.);r=U(r,vec2(d*.8,GOLD));float e=max(abs(max(abs(p.x),abs(p.y))-8.2)-.5,abs(p.z-9.4)-.5);return U(r,vec2(e,RED));}
void surface(vec3 p,vec3 n,inout float m,inout float L){${GRAIN}if(m==GOLD)L=L*.6+.4;}`,
  Object.fromEntries(['a', 'u', 'b', 'e'].map((k, i) => [`objet-lettre-${k}`, { w: 32, h: 32, ox: 16, oy: 16, params: [i], yaw: 0.42, pitch: 0.24, seed: i + 2, ramps: STAGE }]))),

  M('objets-treize', GEAR + /* glsl */`
vec2 map(vec3 p){float k=uP[0];vec2 r=vec2(1e3,0);
 if(k<.5){ // un chausson de laine
  r=vec2(smin(ell(p-vec3(4.,-4.,0),vec3(8.6,5.,5.4)),cone2(p,vec3(-4.,-4.,0),vec3(-5.,6.,0),5.4,5.),3.),ROSE);r=vec2(max(r.x,-ell(p-vec3(-5.,8.,0),vec3(4.,4.4,4.))),ROSE);r=U(r,vec2(torus((p-vec3(-5.,6.6,0)).xzy,4.6,1.5),WAX));r=U(r,vec2(length(p-vec3(1.,1.,4.6))-2.,WAX));}
 else if(k<1.5){vec3 q=p;q.xy=rot(.3)*q.xy;float d=max(rbox(q,vec3(6.,9.,3.),1.),-(length(q.xy-vec2(0,-11.))-5.));r=vec2(d,BRONZE);r=U(r,vec2(max(length(q.xy-vec2(0,3.))-2.6,abs(q.z)-3.6),GOLD));}
 else if(k<2.5){ // une boîte d'allumettes
  r=vec2(rbox(p-vec3(-1.,-3.,0),vec3(9.,3.4,6.),.4),RED);r=U(r,vec2(rbox(p-vec3(3.,-2.6,0),vec3(8.,2.2,5.),.3),WAX));for(float i=0.;i<4.;i++){vec3 a=vec3(-2.+i*3.,0,1.),b=a+vec3(3.+i*.6,10.+hash(i)*2.,0);r=U(r,vec2(caps(p,a,b,.8),WAX));r=U(r,vec2(length(p-b)-1.7,AMBER));}}
 else if(k<3.5){ // une marionnette sans fil
  r=vec2(ell(p-vec3(0,8.,0),vec3(4.4,4.6,4.)),WOOD);r=U(r,vec2(cone2(p,vec3(0,3.,0),vec3(0,-5.,0),2.8,4.6),RED));for(float s=-1.;s<2.;s+=2.){r=U(r,vec2(caps(p,vec3(s*3.,2.,0),vec3(s*8.,-3.,1.),1.2),WOOD));r=U(r,vec2(caps(p,vec3(s*2.,-6.,0),vec3(s*3.4,-13.,0),1.3),WOOD));r=U(r,vec2(length(p-vec3(s*1.6,8.6,3.6))-.9,VOID));}r=U(r,vec2(cone2(p,vec3(0,12.,0),vec3(0,15.,0),3.4,.4),GOLD));}
 else{ // le dessin : un escalier qui monte, un rond jaune
  vec3 q=p;q.xy=rot(-.08)*q.xy;q.z+=sin(q.x*.2)*.8;r=vec2(rbox(q,vec3(13.,14.,.7),.3)*.8,WAX);r=U(r,vec2(max(length(q.xy-vec2(6.4,8.4))-3.6,abs(q.z)-1.4),AMBER));float s=floor((q.x+12.)/4.);float y=-10.+s*3.2;r=U(r,vec2(max(max(abs(q.y-y)-.7,abs(q.z)-1.3),max(-q.x-11.,q.x-4.))*.7,CLOAK));r=U(r,vec2(max(max(abs(mod(q.x+12.+2.,4.)-2.)-.7,abs(q.y-y+1.6)-1.9),max(abs(q.z)-1.3,max(-q.x-11.,q.x-4.)))*.7,CLOAK));}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){${WEFT}if(m==AMBER)L=.9;if(uP[0]>3.5&&m==WAX)L=.82+(noise(p*.6)-.5)*.2;}`,
  Object.fromEntries(['chausson', 'dent', 'allumettes', 'marionnette', 'aube'].map((k, i) => [`objet-${k}`, { w: 32, h: 34, ox: 16, oy: 17, params: [i], yaw: 0.24, pitch: 0.1 }]))),

  // ================================================================ Hauts Vents
  M('corde-linge', /* glsl */`
vec2 map(vec3 p){float X=52.;float sag=-(1.-(p.x/X)*(p.x/X))*7.;vec2 r=vec2(max(length(p.yz-vec2(sag,0))-.8,abs(p.x)-X),WOOD);
 for(float i=0.;i<5.;i++){float x=-40.+i*20.+(hash(i)-.5)*5.,w=6.+hash(i+2.)*3.,l=15.+hash(i+4.)*20.,y=-(1.-(x/X)*(x/X))*7.;vec3 q=p-vec3(x,y,0);float blow=(-q.y)*(-q.y)*.006;q.x-=blow*8.;q.z+=sin(q.x*.5+q.y*.12)*1.6+blow*3.;
  float ww=i==1.||i==3.?w*(.62+.5*step(-7.,q.y)):w;float d=max(max(abs(q.z)-.7,abs(q.x)-ww),max(q.y,-q.y-l+sin(q.x*.6)*1.2));r=U(r,vec2(d*.6,i==2.?ROSE:i==4.?AMBER:WAX));for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(rbox(p-vec3(x+s*w*.7,y+1.,.8),vec3(.9,2.2,1.),.2),WOOD));}
 for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(length(p-vec3(s*X,0,0))-2.4,IRON));return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){${WEFT}}`, { 'corde-linge': { w: 116, h: 54, oy: 6, seed: 4, ramps: LINEN } }),

  M('panier', /* glsl */`
vec2 map(vec3 p){float w=mix(9.,12.5,clamp(p.y/13.,0.,1.));vec2 r=vec2((max(length(p.xz*vec2(1.,1.25))-w,abs(p.y-6.5)-6.5))*.8+sin(atan(p.z,p.x)*16.+floor(p.y/2.)*PI)*.35,WOOD);r=U(r,vec2(max(abs(length(p.xz*vec2(1.,1.25))-12.4)-1.,abs(p.y-13.)-1.),WOOD));for(float i=0.;i<4.;i++){vec3 q=p-vec3(-6.+i*4.,14.+hash(i)*3.,(hash(i+4.)-.5)*5.);r=U(r,vec2(ell(q,vec3(5.,4.,5.))+(noise(q*.5)-.5)*2.,i==2.?ROSE:WAX));}return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==WOOD&&mod(p.y,2.)<.8)L-=.16;${WEFT}}`, { panier: { w: 34, h: 28, oy: 24, seed: 3, pitch: 0.14, ramps: { ...LINEN, ...STAGE } } }),

  M('cerf-volant', /* glsl */`
vec2 map(vec3 p){vec3 q=p;q.xy=rot(.42)*q.xy;float d=max(abs(q.x)*1.25+abs(q.y-(q.y>0.?0.:0.))*(q.y>0.?1.1:.68)-15.,abs(q.z+q.x*q.x*.012)-.7);vec2 r=vec2(d*.6,q.x*q.y>0.?ROSE:AMBER);r=U(r,vec2(caps(q,vec3(0,13.6,.6),vec3(0,-22.,.6),.7),WOOD));r=U(r,vec2(caps(q,vec3(-12.,0,.6),vec3(12.,0,.6),.7),WOOD));
 vec3 a=vec3(0,-22.,0);for(float i=0.;i<6.;i++){vec3 b=a+vec3(sin(i*1.4)*5.,-6.,0);r=U(r,vec2(caps(q,a,b,.6),WAX));vec3 k=q-b;k.xy=rot(i*.7)*k.xy;r=U(r,vec2(max(max(abs(k.x)-3.2,abs(k.z)-.7),abs(k.y)-abs(k.x)*.6-.3)*.7,mod(i,2.)<1.?RED:WAX));a=b;}return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){${WEFT}}`, { 'cerf-volant': { w: 62, h: 84, ox: 24, oy: 24, seed: 2, ramps: LINEN } }),

  M('carillon', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(caps(p,vec3(0,0,0),vec3(0,-8.,0),.6),BOOT);r=U(r,vec2(max(length(p.xz)-9.,abs(p.y+9.)-1.),WOOD));for(float i=0.;i<6.;i++){float a=i*1.047+.3,l=14.+hash(i+1.)*12.;vec3 c=vec3(cos(a)*7.,-12.,sin(a)*7.);r=U(r,vec2(caps(p,c+vec3(0,3.,0),c,.3),BOOT));r=U(r,vec2(max(length(p.xz-c.xz)-1.6,abs(p.y-c.y+l*.5)-l*.5),BRONZE));}
 r=U(r,vec2(caps(p,vec3(0,-10.,0),vec3(0,-34.,0),.4),BOOT));r=U(r,vec2(length(p-vec3(0,-20.,0))-3.,WOOD));return U(r,vec2(max(max(abs(p.z)-.6,abs(p.x)-4.),abs(p.y+38.)-5.+abs(p.x)*.5),ROSE));}`, { carillon: { w: 26, h: 50, oy: 3, yaw: 0.2 } }),

  M('berceau', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(1e3,0);for(float s=-1.;s<2.;s+=2.){vec3 q=p-vec3(s*21.,0,0);float d=max(abs(length(q.yz-vec2(26.,0))-24.6)-1.6,max(abs(q.x)-1.8,q.y-7.));r=U(r,vec2(d,WOOD));r=U(r,vec2(rbox(q-vec3(0,18.,0),vec3(1.6,14.+(s<0.?8.:0.),12.),1.),WOOD));}
 float w=9.+(p.y-8.)*.22;float d=max(abs(abs(p.z)-w)-1.1,max(abs(p.x)-21.,abs(p.y-16.)-9.));r=U(r,vec2(max(d,-max(abs(mod(p.x,7.)-3.5)-2.2,abs(p.y-17.)-5.)),WOOD));r=U(r,vec2(rbox(p-vec3(0,7.6,0),vec3(21.,1.2,9.),.4),WOOD));r=U(r,vec2(ell(p-vec3(2.,19.,0),vec3(18.,6.,9.))+(noise(p*.3)-.5)*2.,WAX));r=U(r,vec2(ell(p-vec3(-14.,24.,0),vec3(6.,4.,7.)),WAX));
 r=U(r,vec2(max(abs(length((p-vec3(-20.,30.,0)).xy)-15.)-.8,max(abs(p.z)-12.,max(-p.x-20.+1.,-(p.y-32.)))),ROSE));return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){${GRAIN}${WEFT}}`, { berceau: { w: 58, h: 54, oy: 50, yaw: 0.34, pitch: 0.16, seed: 2, ramps: { ...LINEN, ...STAGE } } }),

  M('cheval-bois', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(1e3,0);for(float s=-1.;s<2.;s+=2.){vec3 q=p-vec3(0,0,s*6.);r=U(r,vec2(max(abs(length(q.xy-vec2(0,34.))-33.)-1.4,max(abs(q.z)-1.2,q.y-9.)),RED));}
 float b=ell(p-vec3(0,21.,0),vec3(12.,6.4,5.4));b=smin(b,cone2(p,vec3(9.,23.,0),vec3(14.,35.,0),4.6,3.4),3.);b=smin(b,cone2(p,vec3(13.4,36.,0),vec3(21.,32.,0),3.8,2.4),2.);r=U(r,vec2(b,WOOD));for(float s=-1.;s<2.;s+=2.)for(float i=-1.;i<2.;i+=2.)r=U(r,vec2(cone2(p,vec3(i*8.,18.,s*3.),vec3(i*12.,5.,s*6.),2.4,1.6),WOOD));
 for(float i=0.;i<6.;i++){vec3 a=vec3(7.+i*1.4,26.+i*2.6,0);r=U(r,vec2(cone2(p,a,a+vec3(-5.,1.,0),1.8,.5),WAX));}r=U(r,vec2(cone2(p,vec3(-11.,22.,0),vec3(-17.,12.,0),2.4,.6),WAX));r=U(r,vec2(rbox(p-vec3(-1.,27.,0),vec3(6.,1.6,5.4),.8),RED));r=U(r,vec2(length(vec3(p.x-15.4,p.y-36.4,abs(p.z)-3.2))-.9,VOID));return U(r,vec2(cone2(p,vec3(12.,38.,2.),vec3(11.4,42.,2.),1.3,.4),WOOD));}
void surface(vec3 p,vec3 n,inout float m,inout float L){${GRAIN}if(m==WOOD&&length(fract(p.xy*.16)-.5)<.2)L+=.2;}`, { 'cheval-bois': { w: 56, h: 48, oy: 44, yaw: 0.3, seed: 3, ramps: { ...LINEN, ...STAGE } } }),

  M('girouette-morte', /* glsl */`
vec2 map(vec3 p){p.xy=rot(.12)*p.xy;vec2 r=vec2(cone2(p,vec3(0,0,0),vec3(0,64.,0),2.,1.2),IRON);r=U(r,vec2(caps(p,vec3(-14.,46.,0),vec3(14.,46.,0),.9),IRON));for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(length(p-vec3(s*14.,46.,0))-2.,BRONZE));
 vec3 q=p-vec3(0,66.,0);float d=max(smin(ell(q-vec3(-2.,2.,0),vec3(9.,6.,3.)),cone2(q,vec3(5.,4.,0),vec3(10.,12.,0),3.6,2.8),3.),abs(q.z)-1.);d=min(d,max(length(vec3(q.xy-vec2(-13.,9.),0))-7.+abs(sin(atan(q.y-9.,q.x+13.)*4.))*2.,abs(q.z)-1.));d=min(d,max(max(abs(q.x-14.)*.5+abs(q.y-11.)-2.4,abs(q.z)-1.),0.));r=U(r,vec2(d*.8,BRONZE));return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==BRONZE&&fbm(p*.2)>.45)m=VERDI;}`, { 'girouette-morte': { w: 56, h: 92, oy: 88, seed: 2 } }),

  // ================================================================ Grand Rouage
  M('etabli', GEAR + /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(rbox(p-vec3(0,25.,0),vec3(33.,2.2,12.),.5),WOOD);for(float s=-1.;s<2.;s+=2.)for(float z=-1.;z<2.;z+=2.)r=U(r,vec2(rbox(p-vec3(s*28.,12.,z*9.),vec3(2.4,12.,2.4),.4),WOOD));r=U(r,vec2(rbox(p-vec3(0,8.,0),vec3(28.,1.2,9.),.3),WOOD));r=U(r,vec2(rbox(p-vec3(16.,20.,8.),vec3(10.,3.,4.),.4),WOOD));r=U(r,vec2(length(p-vec3(16.,20.,12.6))-1.4,GOLD));
 r=U(r,gear(p-vec3(-19.,37.,2.),9.,11.,4.,1.6,BRONZE));{vec3 q=p-vec3(2.,28.6,3.);q.yz=rot(1.5)*q.yz;r=U(r,gear(q,7.,9.,4.,1.,VERDI));}r=U(r,vec2(cyl(p-vec3(19.,31.,0),4.,4.),GLASS));for(float i=0.;i<3.;i++)r=U(r,vec2(caps(p,vec3(18.+i,33.,0),vec3(15.+i*4.,44.,0),.6),IRON));r=U(r,vec2(rbox(p-vec3(-6.,13.,2.),vec3(9.,4.,6.),.5),BRONZE));return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){${GRAIN}}`, { etabli: { w: 76, h: 52, oy: 48, yaw: 0.16, pitch: 0.16, seed: 3, ramps: STAGE } }),

  M('horloge', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(rbox(p-vec3(0,38.,0),vec3(9.,32.,6.),1.),WOOD);r=U(r,vec2(rbox(p-vec3(0,4.,0),vec3(12.4,4.,8.4),.8),WOOD));r=U(r,vec2(rbox(p-vec3(0,72.,0),vec3(12.,10.,7.6),1.),WOOD));{vec3 q=p-vec3(0,82.,0);r=U(r,vec2(max(length(q.xy)-11.,max(abs(q.z)-7.,-q.y)),WOOD));}r=U(r,vec2(length(p-vec3(0,95.,0))-2.6,GOLD));
 r=U(r,vec2(max(length(p.xy-vec2(0,73.))-8.4,abs(p.z-7.8)-.8),WAX));r=U(r,vec2(torus(p-vec3(0,73.,8.4),8.6,1.),GOLD));r=U(r,vec2(caps(p,vec3(0,73.,9.),vec3(uP[0]*5.,73.+uP[1]*5.,9.),.7),BOOT));r=U(r,vec2(caps(p,vec3(0,73.,9.),vec3(-uP[1]*3.,73.+uP[0]*3.,9.),.8),BOOT));
 r=vec2(max(r.x,-rbox(p-vec3(0,38.,7.),vec3(6.,23.,4.),.4)),r.y);r=U(r,vec2(caps(p,vec3(0,60.,4.),vec3(-2.6,24.,4.),.6),BRONZE));r=U(r,vec2(max(length(p.xy-vec2(-2.8,21.))-4.,abs(p.z-4.)-1.),GOLD));return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==WOOD)L+=(noise(p*vec3(.8,.12,.8))-.5)*.3;if(m==WAX){L=.8;vec2 q=p.xy-vec2(0,73.);float a=atan(q.y,q.x);if(length(q)>6.&&length(q)<7.6&&abs(fract(a*12./6.2832+.5)-.5)<.12)L=.1;}}`, { horloge: { w: 34, h: 104, oy: 100, params: [0.5, 0.86], yaw: 0.22, seed: 2, ramps: { ...STAGE, ...LINEN } } }),

  M('caisse-horloges', GEAR + /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(max(rbox(p-vec3(0,9.,0),vec3(17.,9.,11.),.6),-rbox(p-vec3(0,14.,0),vec3(15.,10.,9.),.4)),WOOD);for(float i=0.;i<5.;i++){vec3 q=p-vec3(-12.+i*6.,17.+hash(i)*5.,(hash(i+3.)-.5)*8.);q.xy=rot((hash(i+6.)-.5)*1.4)*q.xy;float R=5.+hash(i+9.)*2.4;r=U(r,vec2(max(length(q.xy)-R,abs(q.z)-1.6),mod(i,2.)<1.?WAX:BRONZE));r=U(r,vec2(torus(q-vec3(0,0,1.4),R,.9),GOLD));r=U(r,vec2(caps(q,vec3(0,0,2.),vec3(0,R*.7,2.),.5),BOOT));}return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){${GRAIN}if(m==WAX)L=.78;}`, { 'caisse-horloges': { w: 44, h: 36, oy: 32, yaw: 0.26, pitch: 0.18, seed: 5, ramps: { ...STAGE, ...LINEN } } }),

  M('tonneaux', /* glsl */`
vec2 barrel(vec3 p){float w=8.+cos(p.y*.15)*2.2;vec2 r=vec2(max(length(p.xz)-w,abs(p.y)-11.)*.9,WOOD);r=vec2(max(r.x,-(max(length(p.xz)-w+1.4,-(p.y-9.6)))),WOOD);return U(r,vec2(max(abs(length(p.xz)-w)-.7,abs(abs(p.y)-6.4)-1.2),IRON));}
vec2 map(vec3 p){vec2 r=barrel(p-vec3(-11.,11.,0));r=U(r,barrel(p-vec3(11.,11.,-3.)));return U(r,barrel(vec3(p.y-31.,p.x*1.,p.z+2.).xyz));}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==WOOD){L+=(noise(p*vec3(.5,.1,.5))-.5)*.2;}}`, { tonneaux: { w: 50, h: 46, oy: 42, yaw: 0.2, pitch: 0.16, ramps: STAGE } }),

  // ================================================================ Ville sans Fenêtres
  M('reverbere', /* glsl */`
vec2 map(vec3 p){p.x+=smoothstep(30.,90.,p.y)*uP[0];vec2 r=vec2(cone2(p,vec3(0,0,0),vec3(0,78.,0),2.6,1.5),IRON);r=U(r,vec2(max(length(p.xz)-6.,abs(p.y-3.)-3.),IRON));for(float i=0.;i<3.;i++)r=U(r,vec2(ell(p-vec3(0,10.+i*22.,0),vec3(3.6,1.8,3.6)),BRONZE));r=U(r,vec2(caps(p,vec3(-8.,70.,0),vec3(8.,70.,0),.9),IRON));
 vec3 q=p-vec3(0,88.,0);float w=5.+(q.y+8.)*.22;float a=max(abs(q.x),abs(q.z));r=U(r,vec2(max(abs(a-w)-.8,max(abs(q.y)-8.,-(min(abs(abs(q.x)-w),1e3)+max(0.,1.6-abs(abs(q.x)-abs(q.z))))))*.7,IRON));r=U(r,vec2(max(max(a-w-1.6+(q.y-8.)*1.1,abs(q.y-10.5)-3.),0.),IRON));r=U(r,vec2(length(q-vec3(0,15.,0))-1.8,BRONZE));r=U(r,vec2(max(a-w-.6,abs(q.y+8.6)-1.),BRONZE));return U(r,vec2(max(a-w+1.4,abs(q.y)-6.),VOID));}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==VOID)L=.16;}`, { 'reverbere-mort': { w: 34, h: 112, oy: 108, params: [5], yaw: 0.3, ramps: { 6: ramp('05060c 0e111c 1c2132 31384e 525c76 8a96ac') } } }),

  M('toits', /* glsl */`
vec2 map(vec3 p){float W=uP[0],H=uP[1];float a=max(abs(p.x)*(H/W)+p.y-H,abs(p.z)-14.);vec2 r=vec2(max(a,-p.y)*.72,WOOD);float t=abs(p.x)*(H/W)+p.y-H;r=U(r,vec2(max(abs(t-1.)*.72-1.4,max(abs(p.z)-17.,max(-p.y-2.,abs(p.x)-W-5.)))+(noise(p*.5)-.5)*.8,STONE));
 vec3 c=p-vec3(W*uP[2],H*.7,-3.);r=U(r,vec2(rbox(c,vec3(6.,H*.5,6.),.5),RUIN));r=U(r,vec2(rbox(c-vec3(0,H*.5,0),vec3(7.6,2.,7.6),.5),RUIN));for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(cyl(c-vec3(s*3.,H*.5+4.,0),2.2,3.4),RED));
 // une lucarne murée
 vec3 l=p-vec3(-W*uP[2]*.3,H*.34,14.);r=U(r,vec2(max(rbox(l,vec3(8.,8.,2.),.4),l.y+abs(l.x)-10.),RUIN));r=U(r,vec2(max(rbox(l-vec3(0,-1.,1.4),vec3(5.,5.6,1.4),.2),l.y+abs(l.x)-6.),RED));return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==STONE){float r=floor(p.y/4.);if(fract(p.y/4.)<.24||abs(fract(p.x/7.+mod(r,2.)*.5)-.5)>.44)L-=.2;L+=(noise(vec3(floor(p.x/7.),r,1.))-.5)*.2;}if(m==WOOD){vec2 q=vec2(p.x,p.y);if(fract(q.y/6.)<.16||fract(q.x/12.+floor(q.y/6.)*.5)<.09)L-=.16;L*=.7;}if(m==RED)if(fract(p.y/3.)<.3)L-=.2;if(m==RUIN)if(fract(p.y/5.)<.2)L-=.14;}`,
  { 'maison-1': { w: 172, h: 84, oy: 80, params: [74, 52, 0.4], yaw: 0.1, pitch: 0.08, seed: 2, ramps: { ...NIGHT, ...SLATE, 7: ramp('1a0a0c 341418 561e1e 843222 b05028 d88a50') } }, 'maison-2': { w: 158, h: 98, oy: 94, params: [66, 64, -0.46], yaw: 0.1, pitch: 0.08, seed: 6, ramps: { ...NIGHT, 1: ramp('0c0a16 1a1628 2c2440 44385a 645276 8c789a bca8bc e8d8dc'), 7: ramp('1a0a0c 341418 561e1e 843222 b05028 d88a50') } } }),

  M('cheminee', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(rbox(p-vec3(0,17.,0),vec3(10.,18.,8.),.5),STONE);r=U(r,vec2(rbox(p-vec3(0,36.,0),vec3(12.4,2.2,10.4),.5),STONE));for(float i=-1.;i<2.;i++){vec3 q=p-vec3(i*7.,43.,0);r=U(r,vec2(max(abs(length(q.xz)-2.6+q.y*.06)-.9,abs(q.y)-5.-i*1.4),RED));}return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==STONE&&p.y<34.){float r=floor(p.y/4.);if(fract(p.y/4.)<.24||fract(p.x/8.+mod(r,2.)*.5)<.13)L-=.2;L+=(noise(vec3(floor(p.x/8.+mod(r,2.)*.5),r,1.))-.5)*.24;}}`, { cheminee: { w: 32, h: 58, oy: 54, yaw: 0.3, pitch: 0.12, seed: 3, ramps: { ...NIGHT, 7: ramp('1a0a0c 341418 561e1e 843222 b05028 d88a50') } } }),

  M('charrette', /* glsl */`
vec2 map(vec3 p){vec3 q=p-vec3(0,18.,0);q.xy=rot(-.1)*q.xy;vec2 r=vec2(max(rbox(q,vec3(24.,6.,11.),.5),-rbox(q-vec3(0,4.,0),vec3(22.4,7.,9.6),.3)),WOOD);r=U(r,vec2(caps(q,vec3(20.,-3.,8.),vec3(46.,-9.,8.),1.3),WOOD));r=U(r,vec2(caps(q,vec3(20.,-3.,-8.),vec3(46.,-9.,-8.),1.3),WOOD));
 vec3 w=p-vec3(-4.,12.,13.);float R=length(w.xy),a=atan(w.y,w.x);r=U(r,vec2(max(abs(R-11.)-1.4,abs(w.z)-1.3),IRON));float s=PI/4.,b=mod(a+s*.5,s)-s*.5;r=U(r,vec2(max(max(abs(R*sin(b))-.9,abs(w.z)-1.),R-11.),WOOD));r=U(r,vec2(max(R-2.8,abs(w.z)-2.2),IRON));
 for(float i=0.;i<4.;i++){vec3 c=q-vec3(-15.+i*10.,8.+hash(i)*3.,(hash(i+3.)-.5)*8.);r=U(r,vec2(ell(c,vec3(6.4,5.,6.))+(noise(c*.4)-.5)*2.,i==1.?ROSE:WAX));}return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){${GRAIN}${WEFT}}`, { charrette: { w: 84, h: 44, ox: 34, oy: 40, yaw: 0.2, pitch: 0.12, seed: 3, ramps: { ...STAGE, 17: ramp('14121e 2c2838 4c4658 787084 aca4ac dcd4cc') } } }),

  M('lampes', /* glsl */`
vec2 lamp(vec3 p,float s){p/=s;vec2 r=vec2(max(length(p.xz)-5.,abs(p.y-1.2)-1.2),BRONZE);r=U(r,vec2(cone2(p,vec3(0,2.,0),vec3(0,6.,0),3.4,2.),BRONZE));r=U(r,vec2(ell(p-vec3(0,11.,0),vec3(4.,5.6,4.)),GLASS));r=U(r,vec2(max(abs(length(p.xz)-1.8)-.5,abs(p.y-17.)-2.),GLASS));r=U(r,vec2(torus(p-vec3(0,14.,0),8.,.5),IRON));return vec2(r.x*s,r.y);}
vec2 map(vec3 p){vec2 r=lamp(p-vec3(-13.,0,2.),1.);r=U(r,lamp(p-vec3(1.,0,-4.),1.35));r=U(r,lamp(p-vec3(13.,0,4.),.8));vec3 q=p-vec3(6.,4.,9.);q.xy=rot(1.4)*q.xy;return U(r,lamp(q,.8));}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==GLASS)L=L*.6+.16;}`, { lampes: { w: 50, h: 36, oy: 32, pitch: 0.14, ramps: { 14: ramp('120e18 2a2030 4c3a40 806050 c8985c ffe0a0') } } }),

  M('fontaine', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(max(abs(length(p.xz*vec2(1.,1.5))-37.)-3.,abs(p.y-6.)-6.),STONE);r=U(r,vec2(max(abs(length(p.xz*vec2(1.,1.5))-37.)-4.6,abs(p.y-12.)-1.6),STONE));r=U(r,vec2(max(length(p.xz*vec2(1.,1.5))-35.,abs(p.y-3.)-3.),VOID));r=U(r,vec2(cone2(p,vec3(0,0,0),vec3(0,34.,0),7.,4.),STONE));r=U(r,vec2(max(max(length(p.xz)-14.+(33.-p.y)*1.1,abs(p.y-33.)-6.),0.),STONE));
 // des mains de pierre qui cachent un visage
 vec3 q=p-vec3(0,50.,0);r=U(r,vec2(cone2(q,vec3(0,-16.,0),vec3(0,-4.,0),6.,4.6),STONE));r=U(r,vec2(ell(q-vec3(0,3.,0),vec3(6.4,8.,6.4)),STONE));for(float s=-1.;s<2.;s+=2.){r=S(r,vec2(cone2(q,vec3(s*7.,-10.,1.),vec3(s*9.,-2.,6.),3.,2.2),STONE),1.);r=S(r,vec2(cone2(q,vec3(s*9.,-2.,6.),vec3(s*3.,4.,7.),2.2,1.8),STONE),1.);for(float i=0.;i<4.;i++)r=U(r,vec2(caps(q,vec3(s*3.4,3.+i*.6,7.4),vec3(s*(.6+i*.2),2.4+i*2.,7.6),.9),STONE));}return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==STONE){L+=(noise(p*.3)-.5)*.16-smoothstep(.05,0.,crack(p*.07))*.24;}}`, { fontaine: { w: 96, h: 72, oy: 66, pitch: 0.14, seed: 2, ramps: NIGHT } }),

  // ================================================================ Théâtre des Ombres
  M('affiche', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(rbox(p-vec3(0,24.,0),vec3(15.,22.,1.),.4),GOLD);r=U(r,vec2(rbox(p-vec3(0,24.,1.),vec3(12.6,19.6,.8),.2),WAX));vec2 q=p.xy-vec2(0,22.);float s=floor((q.x+10.)/3.4);r=U(r,vec2(max(max(abs(q.y+10.-s*2.8)-.8,abs(p.z-2.)-.5),abs(q.x)-9.)*.7,RED));r=U(r,vec2(max(length(q-vec2(5.4,12.))-3.,abs(p.z-2.)-.6),AMBER));r=U(r,vec2(max(max(abs(q.x)-9.,abs(q.y+16.)-.8),abs(p.z-2.)-.5),BOOT));return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==WAX)L=.74+(noise(p*.3)-.5)*.24;if(m==AMBER)L=.9;}`, { affiche: { w: 38, h: 52, oy: 48, yaw: 0.06, ramps: LINEN } }),

  M('portemanteau', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(cone2(p,vec3(0,3.,0),vec3(0,64.,0),1.7,1.3),WOOD);for(float i=0.;i<4.;i++){float a=i*1.571+.4;r=U(r,vec2(cone2(p,vec3(0,8.,0),vec3(cos(a)*11.,0,sin(a)*11.),1.5,1.3),WOOD));r=U(r,vec2(caps(p,vec3(0,58.,0),vec3(cos(a)*9.,63.,sin(a)*9.),1.),WOOD));}
 for(float s=-1.;s<2.;s+=2.){vec3 q=p-vec3(s*8.,58.,3.);float t=clamp(-q.y/36.,0.,1.);float d=max(length(q.xz*vec2(1.,1.4))-mix(3.,8.,sqrt(t))-sin(atan(q.z,q.x)*5.)*.8*t,max(q.y,-q.y-36.-sin(q.x)*1.4));r=U(r,vec2(d*.6,s<0.?RED:CLOAK));}
 {vec3 q=p-vec3(0,67.,0);r=U(r,vec2(max(length(q.xz)-8.,abs(q.y)-.7),BOOT));r=U(r,vec2(cyl(q-vec3(0,4.6,0),4.8,4.6),BOOT));r=U(r,vec2(max(abs(length(q.xz)-4.9)-.5,abs(q.y-2.)-1.),RED));}return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){${WEFT}if(m==CLOAK)L=L*.8+.2;}`, { portemanteau: { w: 46, h: 82, oy: 78, seed: 2, ramps: { ...STAGE, ...VELVET } } }),

  M('rideaux', /* glsl */`
vec2 map(vec3 p){float H=uP[0],W=uP[1],tie=H*.34;vec2 r=vec2(1e3,0);float s=uP[2];float t=abs(p.y-tie)/(H*.66);float w=mix(W*.34,W,p.y>tie?pow(clamp(t,0.,1.),.7):clamp(t*1.1,0.,.55));float x=p.x*s+W;float f=sin(x*.72+sin(p.y*.05)*2.)*2.2+sin(x*1.9)*.6;
 float d=max(max(abs(p.z+f*.5)-2.2,max(-x+0.,x-w*2.)),max(-p.y,p.y-H));r=vec2(d*.5,RED);r=U(r,vec2(max(max(abs(p.z)-4.2,abs(p.y-tie)-1.8),max(-x,x-W*.72))*.8,GOLD));r=U(r,vec2(cone2(p,vec3(s*(-W+W*.66),tie,4.),vec3(s*(-W+W*.66),tie-12.,4.),2.4,1.4),GOLD));
 r=U(r,vec2(max(max(abs(p.z+f*.5)-2.8,abs(p.y-3.)-2.4),max(-x,x-w*2.))*.6,GOLD));float v=abs(mod(p.x,18.)-9.);r=U(r,vec2(max(max(abs(p.z-4.)-1.6,abs(p.x)-W-2.),max(p.y-H-1.,-p.y+H-9.-sqrt(max(0.,81.-v*v))*.8))*.6,RED));return U(r,vec2(rbox(p-vec3(0,H,3.),vec3(W+3.,1.8,3.4),.6),GOLD));}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==RED)L=L*.84+.14+(noise(p*vec3(.9,.07,.9))-.5)*.16;}`,
  { rideau: { w: 58, h: 104, oy: 99, params: [94, 24, 1], seed: 2, ramps: VELVET }, 'rideau-scene': { w: 96, h: 206, oy: 201, params: [194, 42, 1], seed: 4, ramps: VELVET } }),

  M('siege', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(rbox(p-vec3(0,11.,1.),vec3(8.4,2.6,7.),1.4),RED);r=U(r,vec2(max(rbox(p-vec3(0,21.,-6.),vec3(8.4,10.,2.),1.4),length(p.xy-vec2(0,18.))-13.6),RED));r=U(r,vec2(max(abs(max(abs(p.x)-9.,length(p.xy-vec2(0,18.))-14.2))-.9,max(abs(p.z+6.)-2.4,-p.y+10.)),GOLD));for(float s=-1.;s<2.;s+=2.){r=U(r,vec2(rbox(p-vec3(s*9.4,15.,0),vec3(1.3,1.3,7.),.5),WOOD));r=U(r,vec2(rbox(p-vec3(s*9.4,7.,0),vec3(1.4,7.,5.),.4),IRON));}return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==RED){L=L*.86+.12;if(p.z>-5.&&p.y>12.&&length(fract(vec2(p.x*.2,p.y*.2))-.5)<.14)m=GOLD;}}`, { siege: { w: 30, h: 38, oy: 35, yaw: -0.5, pitch: 0.14, ramps: { ...VELVET, ...STAGE } } }),

  M('decor-lune', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(1e3,0);float R=length(p.xy-vec2(0,96.));float d=max(max(R-30.,-(length(p.xy-vec2(13.,102.))-25.)),abs(p.z)-1.6);r=vec2(d*.9,AMBER);r=U(r,vec2(caps(p,vec3(-14.,150.,0),vec3(-14.,122.,0),.5),BOOT));r=U(r,vec2(caps(p,vec3(9.,150.,0),vec3(9.,124.,0),.5),BOOT));
 // un escalier peint, qui monte vers elle
 for(float i=0.;i<9.;i++){vec3 q=p-vec3(-64.+i*13.,i*3.5+3.5,-4.);r=U(r,vec2(rbox(q,vec3(7.,3.5+i*3.5,2.),.3),WOOD));}
 for(float i=0.;i<6.;i++){vec2 c=vec2((hash(i)-.5)*120.,80.+hash(i+4.)*56.);vec2 q=p.xy-c;float a=atan(q.y,q.x);r=U(r,vec2(max(length(q)-4.+sin(a*5.+1.)*1.7,abs(p.z)-1.),GOLD));r=U(r,vec2(max(abs(q.x)-.3,max(abs(p.z)-.3,max(-q.y+3.,p.y-150.))),BOOT));}return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==AMBER)L=.7+(noise(p*.16)-.5)*.4;if(m==WOOD){L=L*.8+.1+(fract((p.y)/7.)<.16?-.2:0.);}}`, { 'decor-lune': { w: 152, h: 156, oy: 151, seed: 3, ramps: { 11: ramp('0c0a1e 1c1a3a 302e5a 4c4c80 7478a8 a8b0d0'), 22: ramp('4a2c10 a8742c f0c860 fff4c0') } } }),

  M('malle', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(rbox(p-vec3(0,8.,0),vec3(17.,8.,10.),.8),BOOT);vec3 q=p-vec3(0,16.,-10.);q.yz=rot(uP[0])*q.yz;q.z-=10.;r=U(r,vec2(max(max(length(q.yz*vec2(1.6,1.))-10.,abs(q.x)-17.),-q.y),BOOT));for(float s=-1.;s<2.;s++){r=U(r,vec2(rbox(p-vec3(s*13.,8.,0),vec3(1.4,8.4,10.6),.3),BRONZE));}r=U(r,vec2(rbox(p-vec3(0,14.,10.4),vec3(3.,2.6,.9),.3),GOLD));
 if(uP[0]>.1)for(float i=0.;i<4.;i++){vec3 c=p-vec3(-11.+i*7.,17.+hash(i)*3.,2.);r=U(r,vec2(ell(c,vec3(5.6,3.6,6.))+(noise(c*.4)-.5)*2.,i==0.?RED:i==1.?WAX:i==2.?AMBER:ROSE));}return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){${WEFT}if(m==BOOT)L+=(noise(p*.5)-.5)*.2;}`, { malle: { w: 46, h: 40, oy: 36, params: [1.1], yaw: 0.24, pitch: 0.16, seed: 4, ramps: VELVET } }),

  M('papiers', /* glsl */`vec2 map(vec3 p){vec2 r=vec2(1e3,0);for(float i=0.;i<6.;i++){vec3 q=p-vec3((hash(i+uSeed)-.5)*28.,.6+hash(i+3.)*2.,(hash(i+6.)-.5)*9.);q.xz=rot(hash(i+9.)*3.)*q.xz;q.xy=rot((hash(i+2.)-.5)*.8)*q.xy;q.y+=q.x*q.x*.03;r=U(r,vec2(rbox(q,vec3(4.6,.5,3.4),.1)*.8,WAX));}return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){L=.62+(noise(p*.5)-.5)*.5;}`, { papiers: { w: 40, h: 12, oy: 9, pitch: 0.4, seed: 3, ramps: LINEN } }),

  // ================================================================ La Chambre
  M('lit', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(rbox(p-vec3(-33.,20.,0),vec3(2.2,20.,14.),1.),WOOD);r=U(r,vec2(max(length(p.yz-vec2(38.,0))-14.,abs(p.x+33.)-2.2),WOOD));r=U(r,vec2(rbox(p-vec3(33.,13.,0),vec3(2.2,13.,14.),1.),WOOD));r=U(r,vec2(rbox(p-vec3(0,9.,0),vec3(33.,3.,13.),.8),WOOD));for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(length(vec3(p.x-s*33.,p.y-(s<0.?40.:27.),p.z-13.))-2.8,GOLD));
 r=U(r,vec2(rbox(p-vec3(0,15.,0),vec3(31.,4.,12.),2.),WAX));r=U(r,vec2(ell(p-vec3(-23.,22.,0),vec3(7.,4.,9.)),WAX));
 // la couverture, repoussée de l'intérieur
 {vec3 q=p-vec3(12.,18.,0);float h=3.4+sin(q.x*.3+1.)*1.6+smoothstep(-6.,-14.,q.x)*4.;r=U(r,vec2(max(rbox(q,vec3(18.,h,14.4),2.)*.7+(noise(p*.3)-.5)*1.6,-q.y-9.),AMBER));}
 // un ours, bordé
 r=U(r,vec2(ell(p-vec3(-14.,23.,5.),vec3(3.4,3.6,3.)),BOOT));for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(length(p-vec3(-14.+s*2.6,26.4,5.))-1.4,BOOT));return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){${GRAIN}${WEFT}if(m==AMBER){vec2 g=fract(p.xz*.09)-.5;if(abs(g.x)<.09)m=ROSE;}}`, { lit: { w: 82, h: 60, oy: 55, yaw: 0.16, pitch: 0.24, seed: 2, ramps: { ...LINEN, ...STAGE, 22: ramp('3a2408 7a5010 c08a20 f0c850 fff0a8') } } }),

  M('dessin-escalier', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(1e3,0);for(float i=0.;i<11.;i++){float x=-44.+i*8.,y=-30.+i*6.;r=U(r,vec2(caps(p,vec3(x,y,0),vec3(x+8.,y+(hash(i)-.5),0),.8),AMBER));r=U(r,vec2(caps(p,vec3(x+8.,y,0),vec3(x+8.,y+6.,0),.8),AMBER));}
 float R=length(p.xy-vec2(38.,42.));r=U(r,vec2(max(abs(R-9.)-1.,abs(p.z)-.8),GOLD));r=U(r,vec2(max(R-8.,abs(p.z)-.4),FLAMEM));for(float i=0.;i<9.;i++){float a=i*.698;r=U(r,vec2(caps(p,vec3(38.+cos(a)*12.,42.+sin(a)*12.,0),vec3(38.+cos(a)*(16.+hash(i)*3.),42.+sin(a)*(16.+hash(i)*3.),0),.7),GOLD));}
 // un petit bonhomme, sur la septième marche, et une grande main qui le tient
 {vec3 q=p-vec3(8.,7.,0);r=U(r,vec2(max(abs(length(q.xy-vec2(0,12.))-3.)-.7,abs(p.z)-.8),WAX));r=U(r,vec2(caps(q,vec3(0,9.,0),vec3(0,3.,0),.7),WAX));for(float s=-1.;s<2.;s+=2.){r=U(r,vec2(caps(q,vec3(0,3.,0),vec3(s*2.4,-1.,0),.7),WAX));r=U(r,vec2(caps(q,vec3(0,7.,0),vec3(s*4.,9.,0),.7),WAX));}r=U(r,vec2(max(abs(length(q.xy-vec2(0,18.))-2.6)-.5,abs(p.z)-.8),GOLD));}
 return vec2(r.x*.8,r.y);}
void surface(vec3 p,vec3 n,inout float m,inout float L){L=.7+(noise(p*.9)-.5)*.6;if(m==FLAMEM)L=.86+(noise(p*.6)-.5)*.3;}`, { 'dessin-escalier': { w: 122, h: 112, ox: 56, oy: 66, outline: false, seed: 5, ramps: LINEN } }),

  M('tabouret', /* glsl */`vec2 map(vec3 p){vec2 r=vec2(cyl(p-vec3(0,14.,0),7.4,1.4),WOOD);for(float i=0.;i<3.;i++){float a=i*2.094+.6;r=U(r,vec2(cone2(p,vec3(cos(a)*4.,13.,sin(a)*4.),vec3(cos(a)*7.,0,sin(a)*7.),1.4,1.2),WOOD));}return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){${GRAIN}}`, { tabouret: { w: 24, h: 22, oy: 18, pitch: 0.2, ramps: STAGE } }),
];
