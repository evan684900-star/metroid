// Les ennemis de la treizième heure. Ce sont des objets de la chambre d'un enfant, grandis dans
// le noir : un cerf-volant, un coq de toit, un soldat à ressort, une mouche de montre, un
// réverbère, un pantin, un masque. Et les ombres des gens de la ville.
import { ramp } from './ramps.js';
import { TAU, range, keyed, even, step, stand, K } from './poses.js';

// ------------------------------------------------------------------ Milan : un cerf-volant dont on a lâché la ficelle
const milan = {
  name: 'milan', yaw: 0.66, pitch: 0.5,
  glsl: /* glsl */`
#define HATE 29.
#define BANK uP[0]
#define TILT uP[1]
#define FOLD uP[2]
#define PH uP[3]
#define RIP uP[4]
vec3 Q(vec3 p){p.y-=16.;p.xy=rot(TILT)*p.xy;p.yz=rot(BANK)*p.yz;return p;}
float lift(float z){return abs(z)*(.2+FOLD*1.1);}
vec2 map(vec3 p){
 vec3 q=Q(p);vec2 r=vec2(1e3,0);float az=abs(q.z),span=21.*(1.-FOLD*.42);
 // la toile : un losange tendu sur deux baguettes, ourlé, déchiré vers l'arrière
 {float y=q.y-lift(q.z)+sin(q.x*.42+PH)*.55+sin(az*.4-PH*2.)*.5;float w=(q.x>0.?q.x/10.:-q.x/17.)+az/span-1.;
  float d=w*7.5+(noise(vec3(q.xz*.55,2.))-.5)*(1.+RIP*10.);d=max(d,abs(y)-.5);r=U(r,vec2(d*.5,RED));
  r=U(r,vec2(max(abs(w*7.5+.5)-.55,abs(y)-.75)*.5,BONE));}
 r=U(r,vec2(cone2(q,vec3(-17.,.9,0),vec3(11.,.9,0),.85,.95),WOOD));
 for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(cone2(q,vec3(1.,.8,0),vec3(-.6,lift(span)+.8,s*span),.9,.6),WOOD));
 // le crâne d'oiseau, ficelé au nez
 {vec3 h=q-vec3(12.5,.9,0);float d=ell(h,vec3(4.4,3.6,3.3));d=smin(d,cone2(h,vec3(2.4,-.4,0),vec3(9.4,-3.2,0),2.1,.35),1.4);for(float s=-1.;s<2.;s+=2.){d=max(d,-ell(h-vec3(1.6,.9,s*2.7),vec3(1.7,1.5,1.4)));r=U(r,vec2(length(h-vec3(1.4,.8,s*2.))-1.,HATE));}
  r=U(r,vec2(d,BONE));r=U(r,vec2(cone2(h,vec3(1.8,-1.9,0),vec3(6.6,-4.6,0),1.1,.3),BONE));r=U(r,vec2(torus((h-vec3(-3.4,0,0)).zyx,3.,.75),GOLD));
  for(int i=0;i<3;i++){float k=float(i)-1.;r=U(r,vec2(cone2(h,vec3(-2.6,2.6,k*1.2),vec3(-7.8,6.4+cos(PH+k)*.6,k*4.),.9,.25),RED));}}
 // la queue de nœuds
 {vec3 a=vec3(-17.,.9,0);for(int i=0;i<6;i++){float k=float(i);vec3 b=a+vec3(-3.7,-.7+cos(PH-k*1.1)*1.3,sin(PH*.5-k)*1.1);r=U(r,vec2(cone2(q,a,b,.45,.45),BONE));if(i>0){r=U(r,vec2(cone2(q,a,a+vec3(-.9,2.7,1.8),.3,1.),mod(k,2.)<.5?GOLD:RED));r=U(r,vec2(cone2(q,a,a+vec3(-.9,-2.5,-1.6),.3,1.),mod(k,2.)<.5?GOLD:RED));}a=b;}}
 // serres
 for(float s=-1.;s<2.;s+=2.){vec3 k=vec3(1.+FOLD*7.,-5.5+FOLD*1.5,s*3.4);r=U(r,vec2(cone2(q,vec3(-1.,0,s*2.4),k,1.,.7),WOOD));for(float j=-1.;j<2.;j++)r=U(r,vec2(cone2(q,k,k+vec3(3.,-2.4,j*1.5),.75,.15),IRON));}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){vec3 q=Q(p);
 if(m==RED&&q.x>-17.4&&q.x<10.&&abs(q.z)<21.){if(q.x*q.z<0.)m=ROSE;L=L*.8+.13+(noise(vec3(q.xz*vec2(.5,1.6),1.))-.5)*.28;
  vec2 e=vec2(q.x+4.6,abs(q.z)-7.4);float o=length(e*vec2(1.,.8));if(o<4.2){m=BONE;L=.62;}if(o<2.6){m=VOID;}if(length(e-vec2(.8,-.5))<.9){m=BONE;L=.95;}}
 if(m==HATE)L=.9;}`,
};
const kite = (o) => ({ params: [o.bank ?? 0, o.tilt ?? 0, o.fold ?? 0, o.ph ?? 0, o.rip ?? 0] });
milan.sheet = { w: 76, h: 58, ox: 42, oy: 42, ramps: { 7: ramp('240a1a 541a2c 98303c d85a48 ffa070 ffe0b0'), 23: ramp('121a38 20386a 38649a 6aa0c0 b8dcd8 f0fae8') } };
milan.anims = {
  idle: { fps: 12, loop: true, frames: range(8, (t) => kite({ ph: t * TAU, bank: Math.sin(t * TAU) * 0.22, tilt: 0.06 + Math.cos(t * TAU) * 0.05, fold: 0.05 + Math.sin(t * TAU) * 0.06 })) },
  wind: { fps: 14, loop: false, frames: even(5).map((t) => kite({ ph: t * 5, tilt: 0.1 + t * 0.5, fold: -0.08 - t * 0.14, bank: Math.sin(t * 9) * 0.2 })) },
  dive: { fps: 16, loop: true, frames: range(3, (t) => kite({ ph: t * TAU, tilt: -0.72, fold: 0.85 + Math.sin(t * TAU) * 0.06 })) },
  hurt: { fps: 12, loop: false, frames: [kite({ tilt: 0.8, bank: 0.7, fold: 0.3, rip: 0.3 }), kite({ tilt: 0.4, bank: -0.5, fold: 0.1, rip: 0.15, ph: 2 })] },
  death: { fps: 11, loop: false, frames: even(8).map((t) => kite({ tilt: 0.7 + t * 2.2, bank: t * 3.4, fold: 0.2 + t * 0.6, rip: t * 1.2, ph: t * 7 })) },
};

// ------------------------------------------------------------------ Girouette : un coq de toit, qui montre d'où vient le coup
const girouette = {
  name: 'girouette', yaw: 0.34, pitch: 0.14,
  glsl: /* glsl */`
#define HATE 29.
#define TURN uP[0]
#define PH uP[1]
#define LEAN uP[2]
#define UPY uP[3]
#define BEAK uP[4]
#define FLAPS uP[5]
#define DROP_ uP[6]
vec3 T(vec3 p){p.y-=UPY;p.xy=rot(LEAN)*p.xy;return p;}
vec3 C(vec3 p){vec3 q=T(p)-vec3(0,36.-DROP_*23.,0);q.xz=rot(TURN)*q.xz;q.xy=rot(DROP_*1.4)*q.xy;return q;}
vec2 map(vec3 p){vec2 r=vec2(1e3,0);
 {vec3 q=T(p);
 // la pointe de toit sur laquelle elle sautille
 r=U(r,vec2(cone2(q,vec3(0,.8,0),vec3(0,8.,0),.5,3.),IRON));r=U(r,vec2(cone2(q,vec3(0,8,0),vec3(0,31.,0),1.5,1.15),IRON));r=U(r,vec2(length(q-vec3(0,10.4,0))-3.4,VERDI));r=U(r,vec2(torus((q-vec3(0,14.4,0)).xzy,2.,.7),GOLD));
 // les quatre vents
 for(int i=0;i<4;i++){float a=float(i)*1.5708+.5;vec3 d=vec3(cos(a),0,sin(a)),e=d*11.+vec3(0,20.,0);r=U(r,vec2(cone2(q,vec3(0,20.,0),e,.7,.6),IRON));vec3 k=q-e-d*1.8;r=U(r,vec2(max(max(abs(k.x),abs(k.z))-1.9,abs(k.y)-2.2)+.0+max(0.,.9-length(k.xy))*1.4,VERDI));}}
 vec3 q=C(p);float z=abs(q.z);
 // la flèche sous le coq
 r=U(r,vec2(cone2(q,vec3(-15.,-6.2,0),vec3(17.,-6.2,0),.8,.8),IRON));r=U(r,vec2(max(max(abs(q.y+6.2)-(23.4-q.x)*.62,16.6-q.x),z-.9)*.7,GOLD));
 for(float s=-1.;s<2.;s+=2.)for(int i=0;i<3;i++)r=U(r,vec2(cone2(q,vec3(-14.+float(i)*2.6,-6.2,0),vec3(-17.5+float(i)*2.6,-6.2+s*4.,0),.75,.4),GOLD));
 // le coq, découpé dans une tôle bombée
 float d=length((q.xy-vec2(0.,1.6))/vec2(9.,6.4))-1.;d*=5.6;
 {vec2 b=q.xy-vec2(6.8,8.);b=rot(-.42)*b;d=smin(d,(length(b/vec2(3.5,8.2))-1.)*3.3,2.4);}
 float w=1.7+FLAPS*.4;r=U(r,vec2(max(d,z-w*(1.-.18*clamp(d+3.,0.,3.)))*.75,BRONZE));
 {vec3 h=q-vec3(10.2,14.6,0);r=U(r,vec2(ell(h,vec3(3.9,3.6,2.3)),BRONZE));r=U(r,vec2(cone2(h,vec3(2.6,.4,0),vec3(8.4,-.6+BEAK*1.6,0),1.6,.2),GOLD));r=U(r,vec2(cone2(h,vec3(2.4,-.9,0),vec3(7.,-1.8-BEAK*2.6,0),1.2,.2),GOLD));
  for(int i=0;i<4;i++){float k=float(i);r=U(r,vec2(max(length(h.xy-vec2(2.6-k*2.1,4.2+sin(k*1.1)*.9))-1.75,z-.8),RED));}r=U(r,vec2(max(ell(h-vec3(2.6,-4.4,0),vec3(1.5,2.8,1.1)),z-1.),RED));for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(length(h-vec3(1.,.8,s*1.9))-1.15,HATE));}
 // la queue en faucilles
 for(int i=0;i<4;i++){float k=float(i),R=8.6+k*1.9;vec2 c=q.xy-vec2(-8.6-k*.9,2.6);float a=abs(length(c-vec2(0,0))-R)-1.05;a=max(a,-c.x-20.);a=max(a,c.x+.2-k*.4);a=max(a,-c.y-1.-k*1.4);r=U(r,vec2(max(a,z-.95)*.8,mod(k,2.)<.5?VERDI:BRONZE));}
 // l'aile
 {vec3 a=q-vec3(-.6,2.6,0);for(float s=-1.;s<2.;s+=2.)for(int i=0;i<3;i++){float k=float(i);vec3 o=vec3(2.-k*1.6,1.6-k*1.5,s*2.),e=o+vec3(-9.+k*1.6,1.-k*1.2+FLAPS*8.,s*(1.+FLAPS*8.));r=U(r,vec2(cone2(a,o,e,1.5,.6),VERDI));}}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){
 if(m==BRONZE||m==IRON){float k=fbm(p*.16+3.);L=L*.95+.02+(noise(p*.7)-.5)*.18;if(k>.56)m=VERDI;}
 if(m==VERDI)L=L*1.02+(noise(p*.9)-.5)*.2;if(m==HATE)L=.9;if(m==GOLD)L*=.86;}`,
};
const cock = (o) => ({ params: [o.turn ?? 0, o.ph ?? 0, o.lean ?? 0, o.up ?? 0, o.beak ?? 0, o.flaps ?? 0, o.drop ?? 0] });
girouette.sheet = { w: 74, h: 72, ox: 36, oy: 66, ramps: { 4: ramp('130d18 2c1c26 57352f 8a5a3a c08c50 ecc680 fff0bc') } };
girouette.anims = {
  idle: { fps: 9, loop: true, frames: range(8, (t) => cock({ turn: Math.sin(t * TAU) * 0.35, lean: Math.sin(t * TAU) * 0.02 })) },
  walk: { fps: 14, loop: true, frames: range(6, (t) => cock({ up: Math.sin(t * Math.PI) * 6, lean: Math.cos(t * TAU) * 0.12, turn: Math.sin(t * TAU) * 0.15, flaps: Math.sin(t * Math.PI) * 0.6 })) },
  wind: { fps: 13, loop: false, frames: even(5).map((t) => cock({ turn: -t * 1.1, lean: t * 0.16, beak: t, flaps: t * 0.9 })) },
  spin: { fps: 20, loop: true, frames: range(6, (t) => cock({ turn: t * TAU, lean: -0.05, beak: 0.6, flaps: 0.5 })) },
  crow: { fps: 14, loop: false, frames: keyed([[0, { lean: 0.16, beak: 1, flaps: 0.9, turn: -0.3 }], [0.3, { lean: -0.24, beak: 1.5, flaps: 1.2, turn: 0 }], [1, { lean: 0, beak: 0.1, flaps: 0, turn: 0 }]], even(7), (o) => cock(o)) },
  hurt: { fps: 12, loop: false, frames: [cock({ lean: 0.34, turn: 1.4, beak: 1.2, flaps: 1 }), cock({ lean: 0.16, turn: 0.7, beak: 0.6, flaps: 0.4 })] },
  daze: { fps: 10, loop: true, frames: range(8, (t) => cock({ turn: t * TAU, lean: Math.sin(t * TAU) * 0.12 + 0.1, beak: 0.3 })) },
  death: { fps: 11, loop: false, frames: even(8).map((t) => cock({ turn: t * 7, lean: 0.1 + t * 0.5, beak: 1.2 - t, flaps: 1 - t, drop: Math.min(1, t * t * 1.2) })) },
};

// ------------------------------------------------------------------ Remontoir : un soldat de fer-blanc, et deux cymbales
const remontoir = {
  name: 'remontoir', yaw: 0.52, pitch: 0.12,
  glsl: /* glsl */`
#define HATE 29.
#define PH uP[0]
#define STR uP[1]
#define ARMS uP[2]
#define KEY uP[3]
#define LEAN uP[4]
#define UPY uP[5]
#define NOD uP[6]
#define BURST uP[7]
vec3 B(vec3 p){p.y-=UPY;p.y-=9.;p.xy=rot(LEAN)*p.xy;p.y+=9.;return p;}
vec2 map(vec3 p){vec2 r=vec2(1e3,0);
 // jambes : deux bottes qui se dandinent
 for(int i=0;i<2;i++){float s=i==0?1.:-1.,a=PH+(s>0.?0.:PI);vec3 f=vec3(cos(a)*5.*STR,max(0.,sin(a))*3.4*STR,s*4.4);r=U(r,vec2(cone2(p,vec3(0,11.+UPY,s*3.8),f+vec3(0,3.,0),2.3,2.5),IRON));vec3 q=p-f;r=U(r,vec2(max(ell(q-vec3(1.8,1.4,0),vec3(5.4,3.6,3.5)),-q.y),BOOT));}
 vec3 q=B(p);
 // le tonneau : tôle peinte, cerclée, éventrée sur ses rouages
 {vec3 b=q-vec3(0,21.+BURST*1.,0);float w=8.8+cos(b.y*.24)*1.6;float d=max(length(b.xz)-w,abs(b.y)-9.5)-.4;float win=max(length(b.xy-vec2(5.8,.6)-b.z*vec2(.0))-4.8,-b.z);d=max(d,-win);r=U(r,vec2(d*.85,RED));r=U(r,vec2(length(b)-7.4,VOID));
  r=U(r,vec2(max(abs(length(b.xz)-w-.5)-.7,abs(abs(b.y)-7.8)-1.1),GOLD));
  if(b.z>-2.){vec2 g=b.xy-vec2(5.6,.8);g=rot(KEY*1.4)*g;float a=atan(g.y,g.x);float c=length(g)-3.5-smoothstep(-.2,.2,sin(a*8.))*.9;c=max(c,abs(b.z-6.4)-.7);c=max(c,-(length(g)-1.2));r=U(r,vec2(c*.7,GOLD));vec2 e=b.xy-vec2(2.6,-3.);e=rot(-KEY*1.4)*e;a=atan(e.y,e.x);c=length(e)-2.4-smoothstep(-.2,.2,sin(a*7.))*.8;r=U(r,vec2(max(c,abs(b.z-6.)-.6)*.7,BRONZE));}
  for(int i=0;i<3;i++)r=U(r,vec2(length(b-vec3(w*.76,-5.+float(i)*4.6,-w*.6))-1.,GOLD));}
 // la clé dans le dos
 {vec3 k=q-vec3(-9.6,22.,0);r=U(r,vec2(cone2(k,vec3(2.,0,0),vec3(-5.,0,0),1.1,1.),IRON));k.yz=rot(KEY)*k.yz;for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(torus((k-vec3(-7.,s*4.2,0)).zyx.yxz*vec3(1.,1.,1.),2.8,.95),GOLD));r=U(r,vec2(length(k-vec3(-6.4,0,0))-1.7,GOLD));}
 // la tête : joues peintes, shako
 {vec3 h=q-vec3(1.4,36.+BURST*9.,0);h.xy=rot(-NOD-BURST*.7)*h.xy;r=U(r,vec2(ell(h,vec3(6.4,6.,6.2)),SKIN));for(float s=-1.;s<2.;s+=2.){r=U(r,vec2(length(h-vec3(4.9,.8,s*2.7))-1.45,HATE));}
  r=U(r,vec2(ell(h-vec3(5.8,-1.6,0),vec3(1.6,1.2,1.2)),RED));r=U(r,vec2(ell(h-vec3(5.4,-3.4,0),vec3(1.4,.9,4.)),BOOT));
  float c=max(length(h.xz)-5.7-h.y*.1,abs(h.y-9.)-5.4);r=U(r,vec2(c,VOID));r=U(r,vec2(max(abs(length(h.xz)-6.4)-.6,abs(h.y-4.4)-.9),GOLD));r=U(r,vec2(max(length((h-vec3(5.,3.8,0)).xz*vec2(1.,.8))-4.2,abs(h.y-3.9)-.5),VOID));r=U(r,vec2(max(length(h.zy-vec2(0,9.4))-2.4,abs(h.x-6.3)-.5),GOLD));r=U(r,vec2(cone2(h,vec3(0,14.,0),vec3(-1.4,19.+sin(PH)*.5,0),1.4,2.1),RED));}
 // bras et cymbales
 for(float s=-1.;s<2.;s+=2.){vec3 o=q-vec3(1.,27.,s*9.6);float a=mix(.15,1.25,ARMS);vec3 e=vec3(7.,-1.+ARMS*2.,s*(3.+ARMS*6.)),h=vec3(14.-ARMS*5.,1.+ARMS*5.,s*(-7.4+ARMS*19.));r=U(r,vec2(length(o)-3.2,GOLD));r=U(r,vec2(cone2(o,vec3(0),e,2.3,1.9),RED));r=U(r,vec2(cone2(o,e,h,1.9,1.6),IRON));
  vec3 c=o-h;c.xz=rot(-s*ARMS*.75)*c.xz;float k=length(c.xy);float t=max(abs(c.z+s*.9-s*k*.12)-.6,k-8.2);t=min(t,max(length(c-vec3(0,0,s*.6))-2.6,-s*c.z));r=U(r,vec2(t*.8,BRONZE));}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){vec3 q=B(p);
 if(m==RED){L=L*.92+.04+(noise(p*.6)-.5)*.16;if(noise(p*.42+4.)>.7){m=IRON;L*=.8;}}
 if(m==BRONZE){L=L*.9+.1+sin(length(q.xy-vec2(14.,28.))*2.6)*.05;}
 if(m==SKIN){vec3 h=q-vec3(1.4,36.+BURST*9.,0);for(float s=-1.;s<2.;s+=2.)if(length(h-vec3(4.6,-1.8,s*4.))<1.7){m=RED;L=.62;}L-=smoothstep(.07,.0,crack(p*.15+1.))*.22;}
 if(m==HATE)L=.9;}`,
};
const toy = (o) => ({ params: [o.ph ?? 0, o.str ?? 0, o.arms ?? 0.5, o.key ?? 0, o.lean ?? 0, o.up ?? 0, o.nod ?? 0, o.burst ?? 0] });
remontoir.sheet = { w: 76, h: 72, ox: 32, oy: 66, ramps: { 7: ramp('1a0a1c 3d1430 74253c b0423e e07a50 ffc58a'), 20: ramp('33202c 7a5a5a c4a890 f4e6cc fffbea') } };
remontoir.anims = {
  idle: { fps: 8, loop: true, frames: range(4, (t) => toy({ ph: t * TAU, arms: 0.5 + Math.sin(t * TAU) * 0.05, key: t * Math.PI, nod: Math.round(t * 2) * 0.05 })) },
  walk: { fps: 13, loop: true, frames: range(8, (t) => toy({ ph: t * TAU, str: 1, arms: 0.45 + Math.sin(t * TAU * 2) * 0.12, key: t * Math.PI * 2, lean: Math.sin(t * TAU) * 0.08, up: Math.abs(Math.sin(t * TAU)) * 1.6 })) },
  wind: { fps: 12, loop: false, frames: even(5).map((t) => toy({ ph: 1, arms: 0.5 + t * 0.55, key: t * 2, lean: 0.06 + t * 0.14, nod: t * 0.2 })) },
  clash: { fps: 18, loop: false, frames: keyed([[0, { arms: 1.05, lean: 0.2 }], [0.2, { arms: -0.02, lean: -0.16 }], [0.45, { arms: 0.12, lean: -0.1 }], [0.6, { arms: -0.02, lean: -0.14 }], [1, { arms: 0.5, lean: 0 }]], even(8), (o, t) => toy({ ...o, key: 2 + t * 3, ph: 1 })) },
  spent: { fps: 5, loop: true, frames: range(3, (t) => toy({ arms: 0.32, lean: -0.3, nod: -0.4 + Math.sin(t * TAU) * 0.05, ph: 1 })) },
  hurt: { fps: 12, loop: false, frames: [toy({ arms: 0.9, lean: 0.3, nod: 0.5, up: 1 }), toy({ arms: 0.7, lean: 0.14, nod: 0.2 })] },
  death: { fps: 11, loop: false, frames: even(8).map((t) => toy({ arms: 0.8 + Math.sin(t * 12) * 0.3, lean: 0.2 - t * 0.7, key: t * 14, nod: t, burst: t * 1.5, ph: t * 5 })) },
};

// ------------------------------------------------------------------ Mouche : une montre qui s'est lassée d'attendre
const mouche = {
  name: 'mouche', yaw: 0.6, pitch: 0.24,
  glsl: /* glsl */`
#define HATE 29.
#define FLAP uP[0]
#define TILT uP[1]
#define PH uP[2]
#define DART uP[3]
#define OPEN_ uP[4]
vec3 Q(vec3 p){p.y-=13.;p.xy=rot(TILT)*p.xy;return p;}
vec2 map(vec3 p){vec3 q=Q(p);vec2 r=vec2(1e3,0);
 // le corps : un boîtier de montre, cadran vers l'extérieur
 r=U(r,vec2(max(length(q.xy)-6.8,abs(q.z)-3.2)-.6,GOLD));r=U(r,vec2(max(length(q.xy)-5.7,abs(q.z)-4.1),BONE));for(float s=-1.;s<2.;s+=2.){float a=PH;vec2 e=vec2(sin(a),cos(a));r=U(r,vec2(caps(q-vec3(0,0,s*4.4),vec3(0),vec3(e*4.4,0),.55),VOID));r=U(r,vec2(caps(q-vec3(0,0,s*4.4),vec3(0),vec3(-e.y*2.8,e.x*2.8,0),.6),VOID));}
 // l'abdomen : un ressort
 for(int i=0;i<5;i++){float k=float(i);vec3 c=q-vec3(-7.6-k*2.3,-1.4-k*1.1-k*k*.12,0);c.xy=rot(.5)*c.xy;r=U(r,vec2(torus(c.zyx,3.5-k*.5,.75),BRONZE));}r=U(r,vec2(cone2(q,vec3(-6.,-1.,0),vec3(-18.,-8.4,0),1.4,.25),IRON));
 // la tête : deux loupes, et une aiguille en guise de trompe
 {vec3 h=q-vec3(8.4,1.8,0);r=U(r,vec2(ell(h,vec3(3.4,3.2,3.4)),BRONZE));for(float s=-1.;s<2.;s+=2.){r=U(r,vec2(length(h-vec3(1.5,1.4,s*2.7))-2.3,HATE));r=U(r,vec2(torus((h-vec3(1.8,1.4,s*3.6)),2.4,.55),GOLD));r=U(r,vec2(cone2(h,vec3(.6,3.,s),vec3(4.,7.,s*2.6),.4,.2),IRON));}
  vec3 t=vec3(9.+DART*7.,-3.-DART*.6,0);r=U(r,vec2(cone2(h,vec3(2.4,-.8,0),t,.9,.18),IRON));vec3 m=h-mix(vec3(2.4,-.8,0),t,.55);r=U(r,vec2(max(abs(length(m.xy)-1.7)-.45,abs(m.z)-.5),IRON));}
 // ailes de verre
 for(float s=-1.;s<2.;s+=2.)for(int i=0;i<2;i++){float k=float(i);vec3 w=q-vec3(-1.-k*2.,5.4,s*2.6);w.yz=rot(-s*(FLAP*(1.-k*.3)))*w.yz;w.xy=rot(.55+k*.5)*w.xy;float d=max((length((w.xy-vec2(0,8.6-k*1.6))/vec2(3.2,8.6-k*1.6))-1.)*3.,abs(w.z)-.45);r=U(r,vec2(d*.7,GLASS));r=U(r,vec2(max(abs((length((w.xy-vec2(0,8.6-k*1.6))/vec2(3.2,8.6-k*1.6))-1.)*3.)-.45,abs(w.z)-.6)*.7,GOLD));}
 // pattes
 for(float s=-1.;s<2.;s+=2.)for(int i=0;i<3;i++){float k=float(i)-1.;vec3 a=vec3(k*3.2,-5.6,s*2.),b=a+vec3(k*2.,-2.6,s*3.),c=b+vec3(k*1.4-.6,-4.4-OPEN_*2.,s*.6);r=U(r,vec2(cone2(q,a,b,.6,.5),IRON));r=U(r,vec2(cone2(q,b,c,.5,.2),IRON));}
 // le remontoir, sur le dos
 r=U(r,vec2(max(length((q-vec3(-3.4,8.4,0)).xz)-1.8,abs(q.y-8.4)-1.2),GOLD));
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){vec3 q=Q(p);if(m==BONE&&abs(q.z)>3.){float a=atan(q.y,q.x),k=length(q.xy);if(k>4.1&&k<5.4&&cos(a*12.)>.45){m=VOID;}L=.72+n.y*.1;}if(m==HATE)L=.9;if(m==GLASS)L=L*.8+.3;if(m==GOLD)L=L*.85+.04;}`,
};
const bug = (o) => ({ params: [o.flap ?? 0, o.tilt ?? 0, o.ph ?? 0, o.dart ?? 0, o.open ?? 0] });
mouche.sheet = { w: 58, h: 46, ox: 28, oy: 34, ramps: { 14: ramp('1c4058 3a7f90 7cc4c0 c8f0dc f4fff0') } };
mouche.anims = {
  idle: { fps: 20, loop: true, frames: range(8, (t, i) => bug({ flap: i % 2 ? 1.35 : 0.5, ph: Math.floor(t * 4) * TAU / 4, tilt: 0.06 })) },
  wind: { fps: 16, loop: false, frames: even(6).map((t, i) => bug({ flap: i % 2 ? 1.2 : 0.4, ph: t * 9, tilt: 0.1 + t * 0.4, dart: -t * 0.4, open: t })) },
  dart: { fps: 20, loop: true, frames: range(2, (t, i) => bug({ flap: i ? 1.5 : 1.2, tilt: -0.1, dart: 1, ph: 3 })) },
  hurt: { fps: 14, loop: false, frames: [bug({ flap: 0.2, tilt: 0.9, ph: 1, open: 1 }), bug({ flap: 1, tilt: 0.4, ph: 5, open: 0.5 })] },
  death: { fps: 12, loop: false, frames: even(7).map((t, i) => bug({ flap: i % 2 ? 1.4 : 0.7, tilt: 0.6 + t * 4, ph: t * 20, open: 1 })) },
};

// ------------------------------------------------------------------ Ombre : quelqu'un de la ville, moins le quelqu'un
const ombre = {
  name: 'ombre', yaw: 0.42, pitch: 0.06,
  glsl: /* glsl */`
#define HATE 29.
#define SHADE 28.
#define PH uP[0]
#define STR uP[1]
#define REACH uP[2]
#define LEAN uP[3]
#define SINK uP[4]
#define SWIPE uP[5]
#define EYES uP[6]
#define FRAY uP[7]
vec2 map(vec3 p){vec2 r=vec2(1e3,0);float g=1.-SINK;p.y/=max(.06,mix(1.,.08,SINK));
 vec3 q=p;q.x-=LEAN*pow(clamp(p.y/54.,0.,1.),1.6)*26.;float rag=(noise(vec3(p.x*.4,p.y*.22-PH*.6,p.z*.4))-.5);
 // un manteau sans pieds, qui traîne et se défait
 {float t=clamp(q.y/34.,0.,1.),w=mix(9.5+SINK*12.,5.,pow(t,.6))+rag*(3.4*(1.-t)+FRAY*9.)+sin(PH+q.y*.2)*.7*(1.-t);float d=max(length(q.xz*vec2(1.,1.15))-w,q.y-35.);d=max(d,-q.y);d=max(d,-(q.y-1.-noise(vec3(q.xz*.5,PH*.3))*5.*(1.-SINK)));r=vec2(d*.55,SHADE);}
 // col relevé, tête, chapeau
 {vec3 h=q-vec3(1.6,42.,0);r=S(r,vec2(ell(q-vec3(0,34.,0),vec3(6.,5.6,8.)),SHADE),2.);r=U(r,vec2(max(abs(length(h.xz-vec2(-.6,0))-5.4-h.y*.16)-.6,max(abs(h.y+4.)-3.6,h.x-1.8)),SHADE));r=U(r,vec2(ell(h,vec3(4.6,5.6,4.4))+rag*FRAY*8.,VOID));
  vec3 c=h-vec3(-.4,4.6,0);c.xy=rot(.12)*c.xy;r=U(r,vec2(max(length(c.xz*vec2(1.,1.1))-9.4,abs(c.y-c.x*.05)-.6)+rag*FRAY*6.,SHADE));r=U(r,vec2(max(length(c.xz)-5.+c.y*.08,abs(c.y-4.6)-4.8)+rag*FRAY*6.,SHADE));r=U(r,vec2(max(length(c.xz)-5.3,abs(c.y-1.4)-.8),RUNE));
  for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(ell(h-vec3(4.,.4,s*1.9),vec3(1.,1.3*EYES,1.1)),HATE));}
 // bras trop longs
 for(int i=0;i<2;i++){float s=i==0?1.:-1.;vec3 o=vec3(LEAN*14.,34.,s*7.),sw=vec3(cos(PH+s)*2.,0,0);vec3 h=mix(vec3(5.+LEAN*16.,7.,s*9.)+sw,vec3(32.,29.+s*6.-SWIPE*20.,s*4.),REACH);vec3 e=mix(o,h,.5)+vec3(-3.,-2.+REACH*7.,s*3.);r=U(r,vec2(cone2(q,o,e,2.3,1.6)+rag*FRAY*5.,SHADE));r=U(r,vec2(cone2(q,e,h,1.6,1.2)+rag*FRAY*5.,SHADE));for(int j=0;j<4;j++){float k=float(j)-1.5;vec3 d=normalize(mix(vec3(.25,-1.,k*.24),vec3(1.,-.25-SWIPE*.7+k*.24,k*.2),REACH));vec3 n1=h+d*4.;r=U(r,vec2(cone2(q,h,n1,.75,.55),SHADE));r=U(r,vec2(cone2(q,n1,n1+normalize(d+vec3(.2,-.7,0))*4.4,.55,.1),SHADE));}}
 r.x*=mix(1.,.2,SINK);return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==SHADE){L=L*.62+pow(1.-abs(n.z),3.)*.36+(noise(vec3(p.x*.5,p.y*.14,p.z*.5))-.5)*.16;}if(m==HATE)L=.95;if(m==RUNE)L=L*.5;}`,
};
const shade = (o) => ({ params: [o.ph ?? 0, o.str ?? 0, o.reach ?? 0, o.lean ?? 0, o.sink ?? 0, o.swipe ?? 0, o.eyes ?? 1, o.fray ?? 0] });
ombre.sheet = { w: 78, h: 72, ox: 28, oy: 66, ramps: { 28: ramp('05040f 0c0a20 171433 28224c 453b6c 7a6c9c'), 29: ramp('9fb4e8 dbe8ff ffffff', { weight: 1.9, glow: true }), 15: ramp('1c1a3c 3c3a6c 6a6aa0') } };
ombre.anims = {
  idle: { fps: 8, loop: true, frames: range(8, (t, i) => shade({ ph: t * TAU, eyes: i === 6 ? 0.1 : 1, lean: Math.sin(t * TAU) * 0.03 })) },
  walk: { fps: 10, loop: true, frames: range(8, (t) => shade({ ph: t * TAU, str: 1, lean: 0.2 + Math.sin(t * TAU) * 0.04, reach: 0.12 })) },
  wind: { fps: 12, loop: false, frames: even(5).map((t) => shade({ ph: t * 3, reach: t * 0.75, lean: -t * 0.22, swipe: -t * 0.6, eyes: 1 + t * 0.4 })) },
  swipe: { fps: 17, loop: false, frames: keyed([[0, { reach: 0.75, lean: -0.22, swipe: -0.6 }], [0.3, { reach: 1.1, lean: 0.5, swipe: 0.7 }], [0.55, { reach: 0.9, lean: 0.46, swipe: 1 }], [1, { reach: 0, lean: 0, swipe: 0 }]], even(8), (o, t) => shade({ ...o, ph: t * 4 })) },
  sink: { fps: 14, loop: false, frames: even(6).map((t) => shade({ ph: t * 4, sink: t, eyes: 1 - t * 0.9 })) },
  puddle: { fps: 8, loop: true, frames: range(4, (t) => shade({ ph: t * TAU, sink: 1, eyes: 0 })) },
  hurt: { fps: 12, loop: false, frames: [shade({ lean: -0.4, fray: 0.5, reach: 0.4, swipe: -1, eyes: 1.6 }), shade({ lean: -0.2, fray: 0.25, reach: 0.2, eyes: 1.2 })] },
  death: { fps: 11, loop: false, frames: even(8).map((t) => shade({ lean: -0.3, reach: 0.4 * (1 - t), swipe: -1, fray: 0.4 + t * 1.8, eyes: 1.6 - t * 1.6, ph: t * 8 })) },
};

// ------------------------------------------------------------------ Réverbère : il n'éclaire plus, alors il mange la lumière des autres
const reverbere = {
  name: 'reverbere', yaw: 0.46, pitch: 0.1,
  glsl: /* glsl */`
#define HATE 29.
#define PH uP[0]
#define STR uP[1]
#define BOW uP[2]
#define JAW uP[3]
#define GLOWS uP[4]
#define LEAN uP[5]
#define FALL uP[6]
vec3 post(float t){float a=BOW*t*t;return vec3(sin(a)*30.*t+LEAN*t*18.,14.+(cos(a*.9))*46.*t-FALL*t*36.,0);}
vec2 map(vec3 p){vec2 r=vec2(1e3,0);
 // trois racines de fonte
 for(int i=0;i<3;i++){float k=float(i),a=PH+k*2.094,s=k-1.;vec3 f=vec3((k==1.?-9.:7.)+cos(a)*5.*STR,max(0.,sin(a))*5.*STR,s*8.),o=vec3(0,13.,s*1.5),m1=mix(o,f,.55)+vec3((k==1.?-3.:3.),5.,s*2.);r=U(r,vec2(cone2(p,o,m1,2.3,1.7),IRON));r=U(r,vec2(cone2(p,m1,f+vec3(0,1.,0),1.7,1.2),IRON));for(float j=-1.;j<2.;j++)r=U(r,vec2(cone2(p,f+vec3(0,1.2,0),f+vec3(k==1.?-3.4:3.6,.5,j*2.2),1.1,.25),IRON));}
 r=U(r,vec2(ell(p-vec3(0,14.,0),vec3(4.6,4.2,4.6)),IRON));r=U(r,vec2(torus((p-vec3(0,15.4,0)).xzy,4.1,.9),BRONZE));
 // le fût, cannelé, qui plie
 for(int i=0;i<7;i++){float k=float(i)/7.;r=U(r,vec2(cone2(p,post(k),post(k+.1429),2.1-k*.5,2.05-k*.5),IRON));}
 {vec3 c=p-post(.55);r=U(r,vec2(ell(c,vec3(3.2,1.5,3.2)),BRONZE));c=p-post(.82);r=U(r,vec2(ell(c,vec3(2.8,1.3,2.8)),BRONZE));}
 // la potence
 vec3 e=post(1.);r=U(r,vec2(cone2(p,post(.86),e+vec3(7.,3.,0),1.3,1.),IRON));{vec3 c=p-post(.86)-vec3(4.4,-1.6,0);r=U(r,vec2(max(abs(length(c.xy)-3.)-.6,abs(c.z)-.7),BRONZE));}
 // la lanterne, qui sert de gueule
 {vec3 h=p-e-vec3(9.5,-1.5,0);h.xy=rot(BOW*.55-.1+FALL)*h.xy;float up=h.y;vec3 a=h-vec3(0,1.6+JAW*2.,0),b=h-vec3(JAW*-1.5,-7.6-JAW*3.4,0);b.xy=rot(JAW*.55)*b.xy;
  float t=max(max(abs(a.x),abs(a.z))-7.2+max(0.,a.y)*1.1,abs(a.y-3.)-3.2);r=U(r,vec2(t*.65,VERDI));r=U(r,vec2(cone2(a,vec3(0,6.,0),vec3(0,10.,0),1.4,.3),BRONZE));r=U(r,vec2(max(max(abs(a.x),abs(a.z))-7.6,abs(a.y+.2)-.8),BRONZE));
  for(float s=-1.;s<2.;s+=2.)for(float z=-1.;z<2.;z+=2.)r=U(r,vec2(cone2(h,vec3(s*5.6,2.+JAW*2.,z*5.6),vec3(s*4.6,2.+JAW*2.-8.*(1.-JAW*.55),z*4.6),.75,.3+JAW*.0),IRON));
  r=U(r,vec2(rbox(h-vec3(0,-2.4,0),vec3(4.4,4.4,4.4),1.),GLASS));
  r=U(r,vec2(max(max(abs(b.x),abs(b.z))-5.2-max(0.,b.y)*.3,abs(b.y+.6)-1.6),BRONZE));for(int i=0;i<5;i++){float k=float(i)-2.;r=U(r,vec2(cone2(a,vec3(k*2.8,-1.,5.6),vec3(k*2.6,-4.4,5.4),.9,.15),BONE));r=U(r,vec2(cone2(b,vec3(k*2.,.6,4.6),vec3(k*2.,3.4,4.8),.8,.15),BONE));if(abs(k)<2.){r=U(r,vec2(cone2(a,vec3(7.,-1.,k*2.8),vec3(6.6,-4.4,k*2.6),.9,.15),BONE));r=U(r,vec2(cone2(b,vec3(5.,.6,k*2.),vec3(5.2,3.4,k*2.),.8,.15),BONE));}}
  r=U(r,vec2(length(h-vec3(1.4,-2.2,1.2))-1.6-GLOWS*2.4,HATE));}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==IRON){L=L*.95+.03+(noise(p*.6)-.5)*.2;if(fbm(p*.15+2.)>.62)m=VERDI;}if(m==GLASS){L=L*.5+.08+GLOWS*.55;if(GLOWS>.45)m=AMBER;}if(m==HATE)L=.9;}`,
};
const lamp = (o) => ({ params: [o.ph ?? 0, o.str ?? 0, o.bow ?? 0.35, o.jaw ?? 0, o.glow ?? 0, o.lean ?? 0, o.fall ?? 0] });
reverbere.sheet = { w: 104, h: 86, ox: 36, oy: 80, ramps: { 6: ramp('07080f 10131f 1c2434 30404e 526878 8ca4a6') } };
reverbere.anims = {
  sleep: { fps: 4, loop: true, frames: [lamp({ bow: 0.02 })] },
  idle: { fps: 8, loop: true, frames: range(6, (t) => lamp({ bow: 0.42 + Math.sin(t * TAU) * 0.05, jaw: 0.12 + Math.sin(t * TAU) * 0.08, ph: t * TAU, glow: 0.1 })) },
  walk: { fps: 10, loop: true, frames: range(8, (t) => lamp({ ph: t * TAU, str: 1, bow: 0.5 + Math.sin(t * TAU * 2) * 0.05, jaw: 0.2, glow: 0.1, lean: Math.sin(t * TAU) * 0.08 })) },
  wind: { fps: 11, loop: false, frames: even(6).map((t) => lamp({ bow: 0.42 - t * 0.7, jaw: t * 0.9, lean: -t * 0.5, glow: 0.1 })) },
  bite: { fps: 17, loop: false, frames: keyed([[0, { bow: -0.28, jaw: 0.9, lean: -0.5 }], [0.28, { bow: 1.5, jaw: 1, lean: 0.5 }], [0.42, { bow: 1.6, jaw: 0, lean: 0.5 }], [1, { bow: 0.45, jaw: 0.1, lean: 0 }]], even(9), (o) => lamp({ ...o, glow: 0.2 })) },
  drink: { fps: 12, loop: true, frames: range(4, (t) => lamp({ bow: 0.9, jaw: 1, glow: 0.5 + Math.sin(t * TAU) * 0.3, lean: 0.2, ph: t * TAU })) },
  hurt: { fps: 12, loop: false, frames: [lamp({ bow: -0.3, jaw: 1, lean: -0.6, glow: 0.7 }), lamp({ bow: 0.1, jaw: 0.5, lean: -0.3, glow: 0.3 })] },
  death: { fps: 10, loop: false, frames: even(8).map((t) => lamp({ bow: 0.4 + t * 1.4, jaw: 1 - t * 0.4, lean: 0.3 * t, glow: 0.9 * (1 - t), fall: t * t * 1.1 })) },
};

// ------------------------------------------------------------------ Pantin : ses fils montent plus haut que le plafond
const pantin = {
  name: 'pantin', yaw: 0.5, pitch: 0.08,
  glsl: /* glsl */`
#define HATE 29.
vec3 J(int i){return vec3(uP[i*3],uP[i*3+1],uP[i*3+2]);}
#define PH uP[36]
#define ANG uP[37]
#define TILTW uP[38]
#define NOD uP[39]
#define STRINGS uP[41]
vec2 map(vec3 p){vec3 pel=J(0),che=J(1),hea=J(2);vec2 r=vec2(1e3,0);
 for(int s=0;s<2;s++){float z=s==0?3.2:-3.2;vec3 hip=pel+vec3(0,-1.,z),k=J(3+s*2),f=J(4+s*2);r=U(r,vec2(cone2(p,hip,k+vec3(0,1.2,0),2.2,1.7),WOOD));r=U(r,vec2(length(p-k)-2.1,BRONZE));r=U(r,vec2(cone2(p,k-vec3(0,1.2,0),f+vec3(0,3,0),2.,1.5),BONE));vec3 q=p-f;r=U(r,vec2(max(ell(q-vec3(2.2,1.4,0),vec3(4.8,2.7,2.5)),-q.y),VOID));r=U(r,vec2(length(q-vec3(6.4,3.2,0))-1.1,GOLD));}
 r=U(r,vec2(ell(p-pel,vec3(4.6,3.6,5.)),WOOD));r=U(r,vec2(length(p-mix(pel,che,.42))-2.4,BRONZE));
 // pourpoint losangé et basques
 {vec3 q=p-che;float d=ell(q-vec3(0,.6,0),vec3(5.6,7.2,6.8));r=U(r,vec2(d,RED));for(int i=0;i<3;i++)r=U(r,vec2(length(q-vec3(5.6-abs(float(i)-1.)*.4,4.-float(i)*3.6,0))-1.,GOLD));vec3 b=p-pel-vec3(0,1.,0);float a=atan(b.z,b.x),t=clamp(-b.y/7.,0.,1.);float w=5.4+t*2.6;float s=abs(length(b.xz)-w)-.5;s=max(s,-7.+abs(sin(a*4.))*3.4-b.y);s=max(s,b.y);r=U(r,vec2(s*.6,RED));}
 // fraise
 {vec3 q=p-hea+vec3(1.,6.4,0);float a=atan(q.z,q.x);r=U(r,vec2(max(abs(q.y-sin(a*11.)*.7)-.7,length(q.xz)-7.6)*.6,BONE));}
 for(int s=0;s<2;s++){float z=s==0?1.:-1.;vec3 sh=che+vec3(0,3.6,z*8.),e=J(7+s*2),h=J(8+s*2);r=U(r,vec2(length(p-sh)-2.5,BRONZE));r=U(r,vec2(ell(p-mix(sh,e,.4),vec3(3.4,3.8,3.4)),RED));r=U(r,vec2(cone2(p,sh,e,1.8,1.6),WOOD));r=U(r,vec2(length(p-e)-1.9,BRONZE));r=U(r,vec2(cone2(p,e,h,1.7,1.3),BONE));r=U(r,vec2(length(p-h)-2.,WOOD));
  if(STRINGS>.1)r=U(r,vec2(caps(p,h+vec3(0,1,0),vec3(h.x*.35,96.,z*7.),.32),BONE));}
 // la tête : visage peint, mâchoire à charnière, bonnet à grelots
 {vec3 q=p-hea;q.xy=rot(-NOD)*q.xy;r=U(r,vec2(ell(q,vec3(5.4,6.2,5.)),BONE));r=U(r,vec2(cone2(q,vec3(4.6,-.4,0),vec3(9.4,-1.,0),1.5,.5),WOOD));for(float s=-1.;s<2.;s+=2.){r=U(r,vec2(length(q-vec3(4.4,1.6,s*2.3))-1.2,HATE));
   vec3 b=vec3(-2.,5.,s*2.),c=vec3(-3.,11.,s*7.),d=vec3(1.+sin(PH+s)*1.,8.5,s*12.);r=U(r,vec2(cone2(q,b,c,4.,2.),s>0.?RED:VOID));r=U(r,vec2(cone2(q,c,d,2.,.7),s>0.?RED:VOID));r=U(r,vec2(length(q-d-vec3(.4,-1.4,0))-1.7,GOLD));}
  r=U(r,vec2(max(abs(length(q.xz)-5.4)-.7,abs(q.y-3.8)-.8),GOLD));if(STRINGS>.1)r=U(r,vec2(caps(p,hea+vec3(0,8,0),vec3(0,96.,0),.32),BONE));}
 // sabre de bois
 {vec3 q=p-J(8);q.xy=rot(ANG)*q.xy;q.xz=rot(TILTW)*q.xz;float y=q.y-pow(max(q.x-4.,0.)/28.,2.)*5.;r=U(r,vec2(max(max(abs(y)-2.2+max(0.,q.x-22.)*.22,abs(q.z)-.75),max(4.-q.x,q.x-32.))*.8,WOOD));r=U(r,vec2(caps(q,vec3(-4,0,0),vec3(4,0,0),1.1),BOOT));r=U(r,vec2(max(length(q.yz)-3.6,abs(q.x-4.)-.7),GOLD));}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){vec3 hea=J(2),q=p-hea;q.xy=rot(-NOD)*q.xy;
 if(m==RED){vec3 c=p-J(1);float a=atan(c.z,c.x)*3.2,b=c.y*.42;if(sin(a+b)*sin(a-b)>0.&&length(c)<9.5){m=VOID;m=GLASS;}L=L*.9+.04;}
 if(m==BONE&&length(q)<8.){L=L*.8+.2;for(float s=-1.;s<2.;s+=2.){if(length(q-vec3(4.,-1.8,s*3.4))<1.5){m=RED;L=.66;}vec2 e=vec2(q.y-1.6,q.z-s*2.3);if(q.x>2.&&abs(e.y)<.6&&abs(e.x)<3.4&&length(e)>1.2){m=VOID;}}if(q.x>2.&&abs(q.y+3.2+abs(q.z)*-.16)<.5&&abs(q.z)<3.4){m=VOID;}L-=smoothstep(.06,.0,crack(p*.17+2.))*.25;}
 if(m==WOOD)L=L+(noise(p*vec3(1.6,.3,1.6))-.5)*.24;if(m==HATE)L=.9;}`,
};
pantin.sheet = { w: 96, h: 92, ox: 40, oy: 76, ramps: { 14: ramp('0e1030 1c2458 34488a 5f86b4 a8cad0'), 11: ramp('1c0f14 402419 744528 a8743c d8ac64 f8dca0') } };
const puppet = (o, t) => { const s = stand(K(o), t); s.params[41] = o.strings ?? 1; return s; };
pantin.anims = {
  idle: { fps: 7, loop: true, frames: range(6, (t) => puppet({ y: 2 + Math.sin(t * TAU) * 1.2, nod: 0.35, headY: -1.5, hands: [[6, -6 + Math.sin(t * TAU) * 1.5, 0], [-3, -13, 0]], grip: null, ang: -72, feet: [[3, 1 + Math.sin(t * TAU)], [-3, 0.4]] }, t * 2)) },
  walk: { fps: 12, loop: true, frames: range(8, (t) => { const [ax, ay] = step(t, 7, 8), [bx, by] = step(t + 0.5, 7, 8); return puppet({ y: 1.5 + Math.abs(Math.sin(t * TAU)) * 2.4, nod: Math.sin(t * TAU) * 0.25, lean: 1, feet: [[ax, ay], [bx, by]], hands: [[7, 2 + Math.sin(t * TAU) * 6, 0], [-4, -4 - Math.sin(t * TAU) * 6, 0]], grip: null, ang: 35 }, t); }) },
  wind: { fps: 13, loop: false, frames: even(5).map((t) => puppet({ y: 1 + t * 9, lean: -t * 3, nod: -0.3 * t, feet: [[4, 2 + t * 12], [-5, t * 7]], hands: [[-2 - t * 5, 4 + t * 12, 0], [8, 6 + t * 5, 0]], grip: null, ang: 60 + t * 95 }, t)) },
  slash: { fps: 19, loop: false, frames: keyed([[0, { y: 10, lean: -3, hx: -7, hy: 16, ang: 155 }], [0.28, { y: 1, lean: 7, hx: 14, hy: 2, ang: -28 }], [0.5, { y: 0, lean: 6, hx: 11, hy: -8, ang: -66 }], [1, { y: 1, lean: 0, hx: 6, hy: -6, ang: -72 }]], even(8), (o, t) => puppet({ y: o.y, lean: o.lean, feet: [[9 - t * 4, o.y > 6 ? 8 : 0], [-7, 0]], hands: [[o.hx, o.hy, 0], [-6, 4 - t * 10, 0]], grip: null, ang: o.ang }, t)) },
  drop: { fps: 14, loop: false, frames: even(6).map((t) => puppet({ y: 2 - t * 15, lean: t * 4, nod: 0.3 + t * 0.6, headY: -t * 3, feet: [[7, 0], [-9, 0]], hands: [[8, -10 - t * 4, 0], [-4, -12 - t * 4, 0]], grip: null, ang: -60 + t * 55, strings: 1 - t * 1.2 }, t)) },
  limp: { fps: 4, loop: true, frames: [puppet({ y: -13, lean: 4, nod: 0.9, headY: -3, feet: [[7, 0], [-9, 0]], hands: [[8, -14, 0], [-4, -16, 0]], grip: null, ang: -5, strings: 0 }, 1)] },
  hurt: { fps: 12, loop: false, frames: [puppet({ y: 4, lean: -6, nod: -0.7, feet: [[6, 5], [-2, 2]], hands: [[2, 8, 0], [-8, 6, 0]], grip: null, ang: 80 }, 0.2), puppet({ y: 3, lean: -3, nod: -0.3, feet: [[5, 2], [-3, 1]], hands: [[5, 0, 0], [-6, -2, 0]], grip: null, ang: 10 }, 0.5)] },
  death: { fps: 11, loop: false, frames: even(8).map((t) => puppet({ y: 4 - t * 20, lean: -5 + t * 12, nod: -0.7 + t * 1.9, headX: t * 7, headY: -t * 14, feet: [[9 + t * 6, 0], [-9 - t * 5, 0]], hands: [[8 + t * 5, 4 - t * 18, 0], [-10, 2 - t * 16, 0]], grip: null, ang: 60 - t * 70, strings: 0 }, t)) },
};

// ------------------------------------------------------------------ Masque : il rit et il pleure, jamais au bon moment
const masque = {
  name: 'masque', yaw: 0.5, pitch: 0.06,
  glsl: /* glsl */`
#define HATE 29.
#define FACE uP[0]
#define TILT uP[1]
#define PH uP[2]
#define OPEN_ uP[3]
#define BREAK uP[4]
#define SWAY uP[5]
vec3 Q(vec3 p){p.y-=24.;p.xy=rot(TILT)*p.xy;p.xz=rot(FACE)*p.xz;return p;}
float shell(vec3 q){float w=8.6-max(0.,-q.y-2.)*.42;float d=(length(vec2(q.z/w,q.y/11.6))-1.)*8.;float x=q.x-4.6+dot(q.yz,q.yz)*.034;return smax(d,abs(x)-1.1,.7);}
vec2 half_(vec3 q,float sad,float mat,vec2 r){
 float d=shell(q);vec2 e=vec2(abs(q.z)-3.5,q.y-2.2);e=rot(sad>.5?.5:-.3)*e;float eye=(length(e/vec2(2.5,1.5))-1.)*1.5;d=max(d,-max(eye,-q.x));
 float my=q.y+5.4+(sad>.5?-1.:1.)*(-q.z*q.z*.12+1.4);float mo=max(abs(my)-.9-OPEN_*1.7*(1.-abs(q.z)*.16),abs(q.z)-4.8);d=max(d,-max(mo,-q.x));r=U(r,vec2(d*.75,mat));
 r=U(r,vec2(cone2(q,vec3(5.4,1.6,0),vec3(6.8,-1.6,0),.7,1.3),mat));r=U(r,vec2(length(vec3(e.x,e.y,0.)+vec3(0,0,q.x-3.))-1.05,HATE));
 return r;}
vec2 map(vec3 p){vec3 q=Q(p);vec2 r=vec2(1e3,0);vec3 a=q,b=q;b.xz=-b.xz;a.z-=BREAK*3.;a.y+=BREAK*2.;b.y-=BREAK*3.;
 r=half_(a,0.,BONE,r);r=half_(b,1.,SKIN,r);
 r=U(r,vec2((length(vec2(q.z/8.4,q.y/11.))-1.)*8.+max(0.,abs(q.x)-2.6)*4.,VOID));
 // le tour doré, et la collerette
 r=U(r,vec2(max(abs((length(vec2(q.z/8.9,(q.y)/11.9))-1.)*8.)-.7,abs(q.x)-1.5)*.7,GOLD));
 {vec3 c=q-vec3(0,-12.6,0);float g=atan(c.z,c.x);r=U(r,vec2(max(abs(c.y-sin(g*10.+PH)*.9)-.8,length(c.xz)-10.4)*.6,ROSE));r=U(r,vec2(max(abs(c.y+2.-cos(g*9.-PH)*.8)-.7,length(c.xz)-8.)*.6,BONE));}
 // rubans
 vec3 s=p;s.y-=24.;s.xy=rot(TILT)*s.xy;for(float z=-1.;z<2.;z+=2.){vec3 o=vec3(-3.,1.,z*8.);for(int i=0;i<5;i++){float k=float(i);vec3 n1=o+vec3(-3.6-SWAY,-2.6+cos(PH-k*1.2+z)*1.9,z*sin(PH+k)*.9);r=U(r,vec2(cone2(s,o,n1,1.2-k*.12,1.1-k*.14),k<4.?RED:GOLD));o=n1;}}
 // aigrette
 for(int i=0;i<3;i++){float k=float(i)-1.;vec3 o=vec3(0,11.4,k*2.4),e=vec3(-2.+cos(PH+k)*.8,20.-abs(k)*2.6,k*7.);r=U(r,vec2(cone2(q,o,e,1.,2.),k==0.?RED:ROSE));}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){vec3 q=Q(p);
 if((m==BONE||m==SKIN)&&abs(q.x)>1.4){float f=sign(q.x);L=L*.8+.22;if(length(vec2(abs(q.z)-5.6,q.y+2.4))<1.7&&m==BONE){m=RED;L=.7;}if(m==SKIN&&abs(abs(q.z)-3.7)<.55&&q.y<1.&&q.y>-7.){m=RUNE;L=.5;}L-=smoothstep(.06,.0,crack(p*.12+4.))*.35;if(BREAK>.1&&crack(p*.12+4.)<.12*BREAK){m=VOID;}}
 if(m==HATE)L=.95;if(m==RED||m==ROSE)L=L*.9+.06;}`,
};
const mask = (o) => ({ params: [o.face ?? 0, o.tilt ?? 0, o.ph ?? 0, o.open ?? 0, o.brk ?? 0, o.sway ?? 0] });
masque.sheet = { w: 66, h: 66, ox: 34, oy: 58, ramps: { 20: ramp('1c1c38 48507a 8a9ab8 ccd8dc f4fbf4'), 23: ramp('240d2c 4c1c50 8a3a78 cc6c9c f4b8c4') } };
masque.anims = {
  idle: { fps: 9, loop: true, frames: range(8, (t) => mask({ ph: t * TAU, tilt: Math.sin(t * TAU) * 0.08 })) },
  sad: { fps: 9, loop: true, frames: range(8, (t) => mask({ face: Math.PI, ph: t * TAU, tilt: Math.sin(t * TAU) * 0.08 - 0.1 })) },
  turn: { fps: 18, loop: false, frames: even(6).map((t) => mask({ face: t * Math.PI, ph: t * 4 })) },
  back: { fps: 18, loop: false, frames: even(6).map((t) => mask({ face: Math.PI * (1 + t), ph: t * 4 })) },
  laugh: { fps: 14, loop: true, frames: range(4, (t) => mask({ ph: t * TAU, tilt: 0.24 + Math.sin(t * TAU) * 0.12, open: 0.7 + Math.sin(t * TAU) * 0.4 })) },
  weep: { fps: 12, loop: true, frames: range(4, (t) => mask({ face: Math.PI, ph: t * TAU, tilt: -0.24 + Math.sin(t * TAU) * 0.05, open: 0.6 + Math.sin(t * TAU) * 0.3 })) },
  hurt: { fps: 12, loop: false, frames: [mask({ face: 0.8, tilt: 0.7, open: 1, brk: 0.3 }), mask({ face: 0.3, tilt: 0.3, open: 0.6, brk: 0.15 })] },
  death: { fps: 11, loop: false, frames: even(8).map((t) => mask({ face: t * 5, tilt: 0.4 + t, open: 1 - t * 0.5, brk: 0.3 + t * 1.8, ph: t * 7, sway: t * 2 })) },
};

export const TREIZE_FOES = { milan, girouette, remontoir, mouche, ombre, reverbere, pantin, masque };
