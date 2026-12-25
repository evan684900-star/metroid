// Les gardiens de Là-haut. Chacun obéit encore à un ordre que plus personne ne donne :
// tenir la grille, brûler ce qui reste, signer, crier, souffler, retenir, fermer.
import { ramp } from './ramps.js';
import { TAU, deg, range, keyed, even, step, stand, K } from './poses.js';
import { blend } from './eon-model.js';

const bigger = (glsl, k) => glsl.replace('vec2 map(vec3 p){', 'vec2 small(vec3 p){').replace('void surface(vec3 p,', 'void skin(vec3 p,')
  + `\nvec2 map(vec3 p){vec2 r=small(p/${k.toFixed(2)});return vec2(r.x*${k.toFixed(2)},r.y);}\nvoid surface(vec3 p,vec3 n,inout float m,inout float L){skin(p/${k.toFixed(2)},n,m,L);}`;
const posed = (...names) => (o = {}) => ({ params: names.map((n) => o[n] ?? 0) });
const RIG = /* glsl */`
#define HATE 29.
#define COAL 48.
#define EMB 49.
vec3 J(int i){return vec3(uP[i*3],uP[i*3+1],uP[i*3+2]);}
#define PH uP[36]
#define ANG uP[37]
#define TILTW uP[38]
#define NOD uP[39]
#define X1 uP[40]
#define GLOWS uP[41]
#define CAPE uP[42]
`;

// ------------------------------------------------------------------ Le Porion : il tient la grille. On ne lui a jamais dit d'arrêter
const porion = {
  name: 'porion', yaw: 0.56, pitch: 0.08,
  glsl: bigger(`${RIG}/* glsl */
vec2 map(vec3 p){vec3 pel=J(0),che=J(1),hea=J(2);vec2 r=vec2(1e3,0);
 for(int s=0;s<2;s++){float z=s==0?4.2:-4.2;vec3 hip=pel+vec3(0,0,z),k=J(3+s*2),f=J(4+s*2);r=U(r,vec2(cone2(p,hip,k,5.2,4.),CLOAK));r=U(r,vec2(cone2(p,k,f+vec3(0,4,0),3.9,3.4),CLOAK));r=U(r,vec2(max(abs(length((p-k-vec3(.6,0,0)).yz)-3.)-1.6,abs(p.x-k.x-2.8)-1.6),BOOT));vec3 q=p-f;r=U(r,vec2(max(ell(q-vec3(1.8,2.,0),vec3(6.6,4.,4.)),-q.y),BOOT));r=U(r,vec2(max(ell(q-vec3(3.8,1.6,0),vec3(5.,3.6,4.2)),2.8-q.x),IRON));}
 // un torse de charpente : le cuir, et les étais qu'il a pris sur lui
 {vec3 q=p-mix(pel,che,.62);float d=ell(q,vec3(9.8,12.6,11.));d=smin(d,ell(p-che-vec3(0,2.,0),vec3(8.8,6.6,12.6)),4.);r=U(r,vec2(d,CLOAK));float ap=max(abs(ell(q-vec3(.8,-3.,0),vec3(10.4,15.6,11.4)))-.6,max(-q.x+1.,abs(q.z)-7.6));r=U(r,vec2(ap*.8,BOOT));
  for(int i=0;i<2;i++){float s=i==0?1.:-1.;vec3 a=che+vec3(-8.,-16.,s*8.5),b=che+vec3(-7.,17.,s*5.);r=U(r,vec2(cone2(p,a,b,2.9,2.6),WOOD));r=U(r,vec2(max(abs(length((p-mix(a,b,.55)).xz)-3.)-.6,abs(p.y-mix(a,b,.55).y)-1.),IRON));}r=U(r,vec2(cone2(p,che+vec3(-8.,12.,-13.),che+vec3(-8.,11.,13.),2.5,2.5),WOOD));
  r=U(r,vec2(max(abs(ell(q,vec3(10.6,13.2,11.8)))-.7,abs(q.y+7.6)-1.5),IRON));}
 // la lampe au ceinturon, la seule qu'il n'a pas rendue
 {vec3 l=p-pel-vec3(10.4,3.4+sin(PH)*.4,4.);r=U(r,vec2(max(length(l.xz)-2.5,abs(l.y)-3.2),AMBER));r=U(r,vec2(max(length(l.xz)-3.1,abs(abs(l.y)-3.8)-1.),BRONZE));for(int i=0;i<4;i++){float a=float(i)*1.57+.4;r=U(r,vec2(caps(l,vec3(cos(a)*2.9,-3.4,sin(a)*2.9),vec3(cos(a)*2.9,3.4,sin(a)*2.9),.4),BRONZE));}r=U(r,vec2(torus(l-vec3(0,6.2,0),1.8,.5),IRON));}
 // bras
 for(int s=0;s<2;s++){float z=s==0?1.:-1.;vec3 sh=che+vec3(0,4.,z*11.),e=J(7+s*2)+vec3(0,0,z*2.),h=J(8+s*2);r=U(r,vec2(ell(p-sh,vec3(6.4,6.,6.)),CLOAK));r=U(r,vec2(cone2(p,sh,e,4.6,4.),CLOAK));r=U(r,vec2(cone2(p,e,h,4.,3.2),SKIN));r=U(r,vec2(max(abs(length(p-e)-4.3)-.8,abs(dot(p-e,normalize(h-e)))-1.6),CLOAK));r=U(r,vec2(length(p-h)-3.9,BOOT));}
 // tête : barrette de cuir bouilli, barbe en fil de fer
 {vec3 q=p-hea;q.xy=rot(-NOD)*q.xy;r=U(r,vec2(ell(q,vec3(5.4,5.8,5.4)),SKIN));r=U(r,vec2(ell(q-vec3(5.4,-.6,0),vec3(1.8,1.5,1.6)),SKIN));float c=max(ell(q-vec3(-.4,3.2,0),vec3(7.,5.6,7.)),-q.y+2.6);r=U(r,vec2(c,BOOT));r=U(r,vec2(max(length(q.xz*vec2(.86,1.))-7.6,abs(q.y-3.2+q.x*.08)-.8),BOOT));r=U(r,vec2(max(ell(q-vec3(-.4,3.2,0),vec3(7.6,6.2,1.2)),-q.y+2.6),IRON));
  for(float s=-1.;s<2.;s+=2.){r=U(r,vec2(length(q-vec3(4.6,1.,s*2.2))-1.3*GLOWS,HATE));}
  float b=ell(q-vec3(2.2,-5.2,0),vec3(5.2,6.4,5.6));b+=sin(q.z*3.+q.y*.6)*.45+sin(q.y*2.4+q.x*2.)*.3;b=max(b,q.y+1.4-abs(q.z)*.14);r=U(r,vec2(b*.7,IRON));}
 // la grille de l'accrochage, arrachée à ses gonds, qu'il porte comme un bouclier
 if(X1>.5){vec3 q=p-J(10)-vec3(3.4,-3.,-2.);q.xz=rot(.5)*q.xz;q.xy=rot(TILTW)*q.xy;float f=max(abs(q.x)-1.2,max(abs(q.y)-25.,abs(q.z)-14.));f=max(f,-max(abs(q.y)-22.6,abs(q.z)-11.8));r=U(r,vec2(f,IRON));for(int i=0;i<5;i++)r=U(r,vec2(max(length(vec2(q.x,q.z-(float(i)-2.)*4.8))-.9,abs(q.y)-24.),IRON));for(int i=0;i<3;i++)r=U(r,vec2(max(max(abs(q.x)-.8,abs(q.y-(float(i)-1.)*12.)-1.1),abs(q.z)-13.),BRONZE));r=U(r,vec2(box(q-vec3(1.4,6.,0),vec3(.6,3.6,6.)),RED));r=U(r,vec2(box(q-vec3(2.,6.,0),vec3(.5,.7,4.4)),BONE));}
 // la barre à mine
 {vec3 q=p-J(8);q.xy=rot(ANG)*q.xy;r=U(r,vec2(caps(q,vec3(-17.,0,0),vec3(37.,0,0),1.3),IRON));r=U(r,vec2(cone2(q,vec3(36.,0,0),vec3(46.,0,0),2.2,.3),BONE));vec3 h=q-vec3(35.,0,0);float k=abs(length(h.xy-vec2(-3.,6.5))-6.5)-1.2;k=max(max(k,abs(h.z)-1.),-h.x-3.);r=U(r,vec2(k*.8,BONE));r=U(r,vec2(max(length(q.yz)-2.,abs(q.x-20.)-1.2),BRONZE));}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==CLOAK){L=L*1.05+.02+(noise(p*vec3(.9,.3,.9))-.5)*.16;}if(m==SKIN)L=L*.7+.02+(noise(p*.7)-.5)*.14;if(m==AMBER)L=GLOWS>.3?.55+GLOWS*.42:.12;if(m==IRON){float k=fbm(p*.17+2.);if(k>.6)m=WOOD;}if(m==HATE)L=.92;vec3 l=J(0)+vec3(12.,3.,4.);if(m!=AMBER&&m!=HATE)L+=clamp(1.-length(p-l)/17.,0.,1.)*.3*GLOWS;}`, 1.42),
};
const gated = (o, t) => { const f = stand(o, t); f.params[40] = o.gate ?? 1; f.params[38] = o.tilt ?? 0; return f; };
const PC = K({ y: -2, lean: 1, nod: 0.05, feet: [[7, 0], [-6, 0]], hands: [[3, -10, 4], [11, -9, -4]], grip: null, ang: -66 });
const PBACK = K({ y: -4, lean: -4, nod: -0.05, feet: [[9, 0], [-7, 0]], hands: [[-10, 2, 5], [12, -8, -4]], grip: null, ang: -168 }), PWIDE = K({ y: -4, lean: 6, nod: 0.15, feet: [[12, 0], [-9, 0]], hands: [[15, -3, 3], [5, -10, -4]], grip: null, ang: 8 });
const PBASH0 = K({ y: -5, lean: -3, nod: 0.1, feet: [[9, 0], [-8, 0]], hands: [[-4, -10, 5], [5, -8, -4]], grip: null, ang: -100, tilt: 0.1 }), PBASH = K({ y: -4, lean: 9, nod: 0.2, feet: [[14, 0], [-10, 0]], hands: [[-6, -8, 5], [19, -4, -2]], grip: null, ang: -120, tilt: -0.14 });
const PUP = K({ y: 1, lean: -3, nod: -0.25, feet: [[7, 0], [-6, 0]], hands: [[2, 12, 3], [8, -4, -4]], grip: null, ang: 96 }), PDOWN = K({ y: -8, lean: 9, nod: 0.3, feet: [[13, 0], [-8, 0]], hands: [[14, -10, 3], [6, -10, -4]], grip: null, ang: -34 });
const PTWO = K({ y: -3, lean: 2, nod: 0.1, feet: [[8, 0], [-7, 0]], hands: [[7, -8, 3], [0, -8, -3]], grip: -9, ang: -30, gate: 0 }), P2BACK = K({ y: -4, lean: -5, nod: -0.05, feet: [[9, 0], [-8, 0]], hands: [[-9, 5, 4], [0, 0, 0]], grip: -9, ang: 160, gate: 0 }), P2CUT = K({ y: -6, lean: 9, nod: 0.25, feet: [[14, 0], [-10, 0]], hands: [[15, -8, 3], [0, 0, 0]], grip: -9, ang: -24, gate: 0 });
const PKNEEL = K({ y: -13, lean: 5, nod: 0.5, feet: [[8, 0], [-12, 0]], hands: [[11, -10, 4], [6, -12, -4]], grip: null, ang: -80, gate: 0 }), PSLEEP = K({ y: -9, lean: 4, nod: 0.6, feet: [[10, 0], [2, 0]], hands: [[4, -14, 4], [12, -10, -4]], grip: null, ang: -80 });
porion.sheet = { w: 214, h: 172, ox: 92, oy: 156, ramps: { 8: ramp('0a0a10 17181f 292b34 434650 666a70 989a94'), 20: ramp('100c10 2a2024 4c3a38 785c50 a88a74'), 22: ramp('3a1808 7a3c10 c07820 f0b840 fff0a0') } };
porion.anims = {
  sleep: { fps: 3, loop: true, frames: [gated({ ...PSLEEP, glow: 0 })] },
  rise: { fps: 9, loop: false, frames: keyed([[0, { ...PSLEEP, glow: 0 }], [0.45, { ...PSLEEP, nod: -0.1, glow: 1 }], [1, PC]], even(7), gated) },
  idle: { fps: 7, loop: true, frames: range(8, (t) => gated({ ...PC, y: -2 + Math.sin(t * TAU) * 0.7, nod: 0.05 + Math.sin(t * TAU) * 0.03, ph: t * TAU })) },
  walk: { fps: 9, loop: true, frames: range(8, (t) => gated({ ...PC, y: -3 + Math.abs(Math.sin(t * TAU)) * 1.6, lean: 3, feet: [step(t, 9, 5), step(t + 0.5, 9, 5)], ph: t * TAU })) },
  draw: { fps: 12, loop: false, frames: keyed([[0, PC], [1, PBACK]], even(5), gated) },
  sweep: { fps: 18, loop: false, frames: keyed([[0, PBACK], [0.28, { ...PWIDE, ang: 40 * deg }], [0.42, PWIDE], [0.7, { ...PWIDE, ang: -30 * deg }], [1, PC]], [0, 0.14, 0.28, 0.42, 0.6, 0.8, 1], gated) },
  brace: { fps: 12, loop: false, frames: keyed([[0, PC], [1, PBASH0]], even(4), gated) },
  bash: { fps: 14, loop: false, frames: keyed([[0, PBASH0], [0.2, PBASH], [0.75, PBASH], [1, PC]], [0, 0.1, 0.2, 0.45, 0.75, 1], gated) },
  raise: { fps: 12, loop: false, frames: keyed([[0, PC], [1, PUP]], even(5), gated) },
  slam: { fps: 16, loop: false, frames: keyed([[0, PUP], [0.25, PDOWN], [0.7, PDOWN], [1, PC]], [0, 0.12, 0.25, 0.45, 0.7, 0.85, 1], gated) },
  whistle: { fps: 9, loop: false, frames: keyed([[0, PC], [0.3, { ...PC, nod: -0.5, lean: -3, hands: [[3, -10, 4], [6, 5, 3]] }], [0.8, { ...PC, nod: -0.55, lean: -4, hands: [[3, -10, 4], [6, 6, 3]] }], [1, PC]], even(7), gated) },
  stand2: { fps: 7, loop: true, frames: range(8, (t) => gated({ ...PTWO, y: -3 + Math.sin(t * TAU) * 1, ph: t * TAU })) },
  run2: { fps: 13, loop: true, frames: range(8, (t) => gated({ ...PTWO, y: -5 + Math.abs(Math.sin(t * TAU)) * 2, lean: 7, feet: [step(t, 12, 6), step(t + 0.5, 12, 6)], ph: t * TAU })) },
  draw2: { fps: 14, loop: false, frames: keyed([[0, PTWO], [1, P2BACK]], even(4), gated) },
  cut2: { fps: 20, loop: false, frames: keyed([[0, P2BACK], [0.3, { ...P2CUT, ang: 60 * deg, hands: [[12, 8, 3], [0, 0, 0]] }], [0.45, P2CUT], [0.7, P2CUT], [1, PTWO]], [0, 0.15, 0.3, 0.45, 0.6, 0.8, 1], gated) },
  thrust2: { fps: 16, loop: false, frames: keyed([[0, { ...PTWO, lean: -5, hands: [[-6, -6, 3], [0, 0, 0]], ang: 0 }], [0.25, { ...PTWO, lean: 9, feet: [[15, 0], [-11, 0]], hands: [[17, -4, 2], [0, 0, 0]], ang: 2 * deg }], [0.7, { ...PTWO, lean: 9, feet: [[15, 0], [-11, 0]], hands: [[17, -4, 2], [0, 0, 0]], ang: 0 }], [1, PTWO]], [0, 0.12, 0.25, 0.45, 0.7, 1], gated) },
  leap: { fps: 8, loop: true, frames: [gated({ ...P2BACK, y: 3, feet: [[7, 10], [-7, 5]], ang: 110 * deg, hands: [[2, 13, 3], [0, 0, 0]] })] },
  roar: { fps: 10, loop: false, frames: keyed([[0, { ...PC, lean: 4 }], [0.4, { ...PTWO, lean: -6, nod: -0.5, hands: [[8, 8, 6], [6, 8, -8]], grip: null, ang: 80 * deg }], [1, { ...PTWO, lean: -6, nod: -0.55, hands: [[8, 9, 6], [6, 9, -8]], grip: null, ang: 84 * deg }]], even(6), gated) },
  hurt: { fps: 10, loop: false, frames: [gated({ ...PKNEEL, y: -6, lean: -5, nod: -0.4 }, 1), gated({ ...PKNEEL, y: -9, nod: 0.1 }, 2)] },
  kneel: { fps: 8, loop: false, frames: keyed([[0, { ...PTWO, lean: -4, nod: -0.3 }], [1, PKNEEL]], even(5), gated) },
  salute: { fps: 7, loop: false, frames: keyed([[0, PKNEEL], [0.5, { ...PC, gate: 0, hands: [[4, -12, 5], [7, 9, 4]] }], [1, { ...PC, gate: 0, nod: 0, lean: 0, hands: [[3, -13, 5], [6, 10.4, 5]], ang: -90 * deg }]], even(6), gated) },
  death: { fps: 7, loop: false, frames: keyed([[0, PKNEEL], [1, { ...PKNEEL, y: -16, nod: 0.8, lean: 9, glow: 0, ang: -100 * deg }]], even(6), gated) },
};

// ------------------------------------------------------------------ La Colère d'Aube : sept ans depuis cent ans, et une cloche au bout du bras
const colere = {
  name: 'colere', yaw: 0.42, pitch: 0.06,
  glsl: /* glsl */`
#define HATE 29.
#define INK 48.
#define PH uP[0]
#define LEAN uP[1]
#define HX uP[2]
#define HY uP[3]
#define BX uP[4]
#define BY uP[5]
#define NOD uP[6]
#define CRY uP[7]
#define FURY uP[8]
#define UPY uP[9]
#define BTURN uP[10]
#define CALM uP[11]
#define KNEEL uP[12]
vec3 B(vec3 p){p.y-=UPY;p.xy=rot(LEAN)*p.xy;return p;}
vec2 lathe(vec3 b,float k){b/=k;float t=clamp(b.y/20.,0.,1.);float R=mix(12.4,6.,pow(t,.55))+smoothstep(.16,0.,t)*2.6;float d=max(length(b.xz)-R,max(-b.y,b.y-20.));d=max(d,-max(length(b.xz)-R+2.,max(-b.y-3.,b.y-16.)));return vec2(d*.7*k,R);}
vec2 map(vec3 p){vec2 r=vec2(1e3,0);vec3 q=B(p);
 // la chemise de nuit, griffonnée au fusain
 {float t=clamp((31.-q.y)/27.,0.,1.),a=atan(q.z,q.x);vec3 w=q;w.x+=sin(PH-t*3.)*2.2*t*t*(1.-KNEEL);float R=mix(3.6,10.6,pow(t,.8))+sin(a*7.+PH)*.6*t+sin(a*3.)*.5*t;float hem=4.+sin(a*6.+PH)*1.4*(1.-CALM);float d=max(length(w.xz)-R,max(q.y-32.,hem-q.y));r=U(r,vec2(d*.6,BONE));r=U(r,vec2(max(length(w.xz)-R+1.2,max(q.y-28.,hem-2.-q.y))*.6,ROSE));
  for(float s=-1.;s<2.;s+=2.){vec3 f=vec3(1.+s*1.6+sin(PH+s)*1.6,.4+KNEEL*2.,s*3.);r=U(r,vec2(cone2(q,vec3(0,9.,s*2.6),f+vec3(0,1.,0),1.7,1.3),SKIN));r=U(r,vec2(ell(q-f-vec3(1.2,.4,0),vec3(3.,1.5,1.6)),SKIN));}}
 // tête trop grande, comme sur les dessins
 vec3 h=q-vec3(1.6,39.,0);h.xy=rot(-NOD)*h.xy;
 {r=U(r,vec2(ell(h,vec3(8.,8.2,7.8)),SKIN));for(float s=-1.;s<2.;s+=2.){r=U(r,vec2(ell(h-vec3(6.6,1.,s*3.1),vec3(1.7,2.5-CALM*1.4,1.9)),VOID));r=U(r,vec2(length(h-vec3(7.4,.8,s*3.))-1.15*(1.-CALM),HATE));r=U(r,vec2(ell(h-vec3(6.6,-2.6,s*4.4),vec3(1.2,1.2,1.5)),ROSE));if(CALM>.5)r=U(r,vec2(caps(h,vec3(7.6,-.6,s*3.1),vec3(7.2,-5.,s*3.4),.6),GLASS));}
  r=U(r,vec2(ell(h-vec3(7.,-4.6-CRY*.8,0),vec3(1.8,.6+CRY*2.6,1.+CRY*1.7)),VOID));}
 // les cheveux : une tempête au crayon noir
 {float d=ell(h-vec3(-1.4,1.4,0),vec3(8.6,8.8,8.8));d=max(d,(h.x-3.2-h.y*.35));r=U(r,vec2(d,INK));
  for(int i=0;i<13;i++){float k=float(i),a=.7+k*.36,z=(hash(k)-.5)*9.;float len=(9.+hash(k+3.)*9.)*(.7+FURY*1.7);vec3 o=vec3(-1.4+cos(a)*6.,1.4+sin(a)*7.,z*.7),d1=vec3(cos(a+.3*FURY)-.6,sin(a)*(.3+FURY)-.9+FURY*.8,(hash(k+7.)-.5)*.8);d1=normalize(d1);vec3 m1=o+d1*len*.5+vec3(0,sin(PH+k*1.3)*2.4,cos(PH+k)*1.6),e=o+d1*len+vec3(-2.,sin(PH*1.+k*1.3+1.)*4.4,sin(PH+k)*2.6);r=U(r,vec2(cone2(h,o,m1,2.6,1.7),INK));r=U(r,vec2(cone2(h,m1,e,1.7,.25),INK));}}
 // couronne de papier
 {vec3 c=h-vec3(-.4,7.6,0);c.xy=rot(.16)*c.xy;float a=atan(c.z,c.x);float top=2.6+abs(fract(a*.955+.5)-.5)*7.;r=U(r,vec2(max(abs(length(c.xz)-6.4)-.55,max(-c.y-1.,c.y-top))*.7,GOLD));}
 // bras ; la corde ; la cloche
 {vec3 o=vec3(.6,28.6,4.),e=vec3(HX,HY,4.4);r=U(r,vec2(cone2(q,o,mix(o,e,.6),2.6,2.),BONE));r=U(r,vec2(cone2(q,mix(o,e,.5),e,1.5,1.3),SKIN));r=U(r,vec2(length(q-e)-1.9,SKIN));
  vec3 o2=vec3(.6,28.6,-4.),e2=mix(vec3(HX-2.,HY-2.,-1.),vec3(6.,20.,-6.),CALM);r=U(r,vec2(cone2(q,o2,mix(o2,e2,.6),2.6,2.),BONE));r=U(r,vec2(cone2(q,mix(o2,e2,.5),e2,1.5,1.3),SKIN));
  if(CALM<.5){vec3 b=vec3(BX,BY,2.);vec3 z=q-e,dd=b-e;float t=clamp(dot(z,dd)/dot(dd,dd),0.,1.);float tw=sin(t*length(dd)*1.6)*.5;r=U(r,vec2(length(z-dd*t+vec3(tw,tw*.6,0))-1.2,WOOD));
   vec3 c=q-b;c.xy=rot(BTURN)*c.xy;c.y+=24.*1.15;vec2 l=lathe(c,1.15);r=U(r,vec2(l.x,BRONZE));for(int i=0;i<3;i++)r=U(r,vec2(max(abs(length(c.xz)/1.15-l.y-.2)-.6,abs(c.y-3.-float(i)*8.)-.8)*.8,GOLD));r=U(r,vec2(torus(c-vec3(0,25.4,0),2.6,1.1),IRON));r=U(r,vec2(length(c-vec3(sin(PH)*2.,-1.4,0))-3.2,IRON));r=U(r,vec2(max(max(length(c.xz)/1.15-l.y+1.,abs(c.y-9.)-8.),0.),VOID));}}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){vec3 q=B(p);if(m==BONE){float s=noise(vec3(q.x*.9+q.y*.9,q.y*.25-q.x*.2,q.z*.6));L=L*.8+.14;if(s>.6)L-=.36;}if(m==INK){L=L*1.1+.06;L+=(noise(q*vec3(1.4,.4,1.4))-.5)*.3;}if(m==SKIN||m==ROSE)L=L*.85+.14;if(m==HATE)L=.95;if(m==BRONZE){L=L*.96+.04;if(fbm(q*.13+3.)>.58)m=VERDI;}if(m==GOLD)L=L*.9+.08;}`,
};
const wrath = posed('ph', 'lean', 'hx', 'hy', 'bx', 'by', 'nod', 'cry', 'fury', 'up', 'bturn', 'calm', 'kneel');
const AC = { hx: 9, hy: 21, bx: 17, by: 1, fury: 0.5, up: 12, bturn: 0 }, wr = (o, t = 0) => wrath({ ...AC, ph: t * TAU, ...o });
const ABACK = { hx: -8, hy: 30, bx: -36, by: 34, lean: 0.24, nod: -0.1, fury: 0.7, up: 14, bturn: 1.2 }, AFWD = { hx: 13, hy: 26, bx: 50, by: 24, lean: -0.26, nod: 0.1, cry: 0.7, fury: 1, up: 12, bturn: -1.3 }, AUP = { hx: 6, hy: 42, bx: 4, by: 82, lean: 0.12, nod: -0.3, cry: 0.4, fury: 0.9, up: 14, bturn: 3.14 }, ADOWN = { hx: 13, hy: 14, bx: 34, by: 14, lean: -0.34, nod: 0.2, cry: 1, fury: 1, up: 8, bturn: 0.1 };
colere.sheet = { w: 180, h: 162, ox: 84, oy: 142, ramps: { 48: ramp('08070f 121222 22233c 3a3c5c 5c6084 8f94b0'), 9: ramp('2c2a44 5a5876 9492a8 c8c4c8 f0eae0 fffdf4'), 20: ramp('4a2c40 8a5a62 c89484 f0c8a8 ffe8d0'), 14: ramp('3a6a90 7ab0cc c0e8f0 f4ffff') } };
const ring = (n, at) => range(n, at);
colere.anims = {
  sleep: { fps: 5, loop: true, frames: range(6, (t) => wr({ up: 0, kneel: 1, nod: 0.6, hx: 6, hy: 16, bx: 24, by: 24, fury: 0.1 + Math.sin(t * TAU) * 0.05 }, t)) },
  rise: { fps: 9, loop: false, frames: keyed([[0, { ...AC, up: 0, kneel: 1, nod: 0.6, hx: 6, hy: 16, bx: 24, by: 24, fury: 0.1 }], [0.5, { ...AC, up: 4, nod: -0.2, cry: 0.4, fury: 0.8, kneel: 0 }], [1, { ...AC, kneel: 0 }]], even(7), (o, t) => wr(o, t)) },
  idle: { fps: 9, loop: true, frames: range(8, (t) => wr({ up: 12 + Math.sin(t * TAU) * 2, bx: 17 + Math.sin(t * TAU) * 3, by: 1 + Math.cos(t * TAU), bturn: Math.sin(t * TAU) * 0.12 }, t)) },
  draw: { fps: 13, loop: false, frames: keyed([[0, AC], [1, ABACK]], even(5), (o, t) => wr(o, t * 0.4)) },
  swing: { fps: 18, loop: false, frames: keyed([[0, ABACK], [0.2, { ...AFWD, hx: 4, hy: 14, bx: 0, by: -4, bturn: 0 }], [0.38, AFWD], [0.62, { ...AFWD, hy: 32, bx: 44, by: 50, bturn: -2 }], [1, AC]], [0, 0.1, 0.2, 0.3, 0.38, 0.5, 0.62, 0.8, 1], (o, t) => wr(o, t)) },
  raise: { fps: 13, loop: false, frames: keyed([[0, AC], [1, AUP]], even(5), (o, t) => wr(o, t * 0.4)) },
  slam: { fps: 17, loop: false, frames: keyed([[0, AUP], [0.16, { ...ADOWN, hx: 14, hy: 34, bx: 44, by: 56, bturn: 4.6, cry: 1 }], [0.3, { ...ADOWN, bturn: 6.3 }], [0.72, { ...ADOWN, bturn: 6.3 }], [1, { ...AC, bturn: 6.28 }]], [0, 0.08, 0.16, 0.3, 0.45, 0.72, 0.86, 1], (o, t) => wr(o, t)) },
  whirl: { fps: 18, loop: true, frames: ring(8, (t) => wr({ hx: Math.cos(t * TAU) * 9, hy: 25 + Math.sin(t * TAU) * 3, bx: Math.cos(t * TAU) * 52, by: 28 + Math.sin(t * TAU) * 12, bturn: -Math.cos(t * TAU) * 1.4, cry: 0.8, fury: 1, lean: Math.cos(t * TAU) * 0.1 }, t)) },
  cry: { fps: 12, loop: true, frames: range(6, (t) => wr({ cry: 1.2 + Math.sin(t * TAU * 2) * 0.2, nod: -0.34, fury: 1.3 + Math.sin(t * TAU) * 0.15, lean: 0.08, hx: 7, hy: 14 }, t)) },
  hurt: { fps: 10, loop: false, frames: [wr({ lean: 0.4, nod: -0.4, cry: 0.8, fury: 1.2, up: 8, bx: 30 }, 0.2), wr({ lean: 0.2, nod: 0.2, cry: 0.3, fury: 0.7, up: 4, bx: 26 }, 0.5)] },
  sob: { fps: 6, loop: true, frames: range(8, (t) => wr({ up: 0, kneel: 1, calm: 1, nod: 0.5 + Math.sin(t * TAU * 2) * 0.05, fury: 0, hx: 8, hy: 31 }, t)) },
  death: { fps: 7, loop: false, frames: keyed([[0, { ...AC, cry: 1, fury: 1.2 }], [0.45, { ...AC, up: 4, cry: 0.4, nod: 0.1, fury: 0.5 }], [0.55, { ...AC, up: 2, calm: 1, nod: 0.3, fury: 0.2, hx: 8, hy: 28 }], [1, { ...AC, up: 0, kneel: 1, calm: 1, nod: 0.5, fury: 0, hx: 8, hy: 31 }]], even(8), (o, t) => wr({ ...o, calm: Math.round(o.calm ?? 0) }, t)) },
};

// ------------------------------------------------------------------ Le Grisou : ce qu'on ne voit pas, ce qu'on n'entend plus
const grisou = {
  name: 'grisou', yaw: 0.62, pitch: 0.04,
  glsl: /* glsl */`
#define HATE 29.
#define HAZE 48.
#define FIRE 49.
#define PH uP[0]
#define FLARE uP[1]
#define JAW uP[2]
#define LX uP[3]
#define LY uP[4]
#define RX uP[5]
#define RY uP[6]
#define LEAN uP[7]
#define TWIST uP[8]
#define NOD uP[9]
#define THIN uP[10]
#define CURLS uP[11]
vec2 wisp(vec3 p,vec3 a,vec3 b,float r1,float r2,float k){vec3 d=b-a,q=p-a;float t=clamp(dot(q,d)/dot(d,d),0.,1.);vec3 c=a+d*t+vec3(sin(t*7.+PH+k),cos(t*6.+PH*1.+k),sin(t*5.-PH+k))*(1.+t*2.4);return vec2((length(p-c)-mix(r1,r2,t)-(noise(p*.2+vec3(0,-PH*.7,k))-.5)*2.4)*.5,t);}
vec2 map(vec3 p){vec2 r=vec2(1e3,0);vec3 q=p;q.xy=rot(LEAN)*q.xy;float tk=1.-THIN*.55;
 // la traîne monte du sol en vrille
 for(int i=0;i<4;i++){float k=float(i),a=k*1.57+TWIST+PH*.5;vec3 o=vec3(cos(a)*(15.-FLARE*3.),1.,sin(a)*10.),m=vec3(cos(a+1.6)*9.,24.,sin(a+1.6)*7.),e=vec3(cos(a+2.8)*4.,46.,sin(a+2.8)*4.);r=U(r,vec2(wisp(p,o,m,1.4*tk,4.6*tk,k).x,HAZE));r=U(r,vec2(wisp(q,m,e,4.6*tk,6.4*tk,k).x,HAZE));}
 // une cage thoracique, et dedans, une petite cage vide
 vec3 c=q-vec3(1.,60.,0);
 for(int i=0;i<5;i++){float k=float(i);vec3 z=c-vec3(0,11.-k*5.2,0);z.xy=rot(.2)*z.xy;float R=12.6-abs(k-1.6)*1.7;float d=length(vec2(length(z.xz*vec2(1.,.9))-R,z.y))-1.5*tk;d=max(d,-(max(z.x-R*.7,0.)+(.0))-1e3);r=U(r,vec2(d*.7,mod(k,2.)<.5?HAZE:FIRE));}
 r=U(r,vec2(wisp(q,vec3(-5.,38.,0),vec3(-3.,78.,0),3.4*tk,3.*tk,9.).x,HAZE));
 {vec3 z=c-vec3(2.,1.,0);for(int i=0;i<6;i++){float a=float(i)*1.047+.3;r=U(r,vec2(caps(z,vec3(cos(a)*4.4,-5.,sin(a)*4.4),vec3(cos(a)*3.6,4.,sin(a)*3.6),.5),GOLD));}r=U(r,vec2(max(length(z.xz)-5.,abs(z.y+5.4)-.7),GOLD));r=U(r,vec2(max(abs(length(z-vec3(0,4.,0))-3.7)-.4,-z.y+4.),GOLD));r=U(r,vec2(length(z-vec3(0,-1.,0))-(2.+FLARE*1.6),FIRE));}
 // le crâne : un masque de flamme froide, deux trous, une plainte
 {vec3 h=q-vec3(7.,90.,0);h.xy=rot(-NOD)*h.xy;float d=ell(h,vec3(13.,14.6,12.6));d=smin(d,ell(h-vec3(3.,-10.-JAW*5.,0),vec3(9.4,6.6,8.6)),3.);d-=(noise(h*.22+vec3(0,-PH*.6,0))-.5)*1.8;for(float s=-1.;s<2.;s+=2.)d=smax(d,-ell(h-vec3(11.,1.6,s*5.4),vec3(5.6,5.4-JAW*.7,4.)),1.);d=smax(d,-ell(h-vec3(11.,-9.-JAW*3.,0),vec3(6.,1.8+JAW*6.,4.8+JAW)),1.);r=U(r,vec2(d*.7,HAZE));r=U(r,vec2(ell(h-vec3(.6,-1.,0),vec3(10.6,12.4,10.4)),VOID));for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(length(h-vec3(9.6,1.2,s*5.2))-1.9,HATE));
  for(int i=0;i<6;i++){float k=float(i),a=1.1+k*.42;vec3 o=vec3(cos(a)*9.6,sin(a)*11.6,(hash(k)-.5)*11.),e=o+vec3(cos(a)*11.-9.,11.+sin(PH+k)*4.+FLARE*13.,(hash(k+2.)-.5)*9.);r=U(r,vec2(wisp(h,o,e,4.6*tk,.4,k*2.).x,mod(k,2.)<.5?HAZE:FIRE));}}
 // deux bras trop longs
 for(int s=0;s<2;s++){float z=s==0?1.:-1.;vec3 o=vec3(0,71.,z*12.),h=s==0?vec3(RX,RY,z*13.):vec3(LX,LY,z*13.),e=mix(o,h,.5)+vec3(-9.,-3.,z*7.);r=U(r,vec2(wisp(q,o,e,5.4*tk,3.8*tk,z*3.).x,HAZE));r=U(r,vec2(wisp(q,e,h,3.8*tk,2.8*tk,z*5.).x,HAZE));vec3 v=normalize(h-e);for(int i=0;i<4;i++){float k=float(i)-1.5;vec3 f=h+v*2.+vec3(0,k*2.,k*1.6),g=f+v*9.+vec3(0,k*3.*(1.-CURLS)-CURLS*7.,k*2.);r=U(r,vec2(cone2(q,h,f,2.4,1.9),HAZE));r=U(r,vec2(cone2(q,f,g,1.9,.2),FIRE));}}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){float k=noise(p*vec3(.22,.13,.22)+vec3(0,-PH*.6,0));if(m==HAZE){L=L*.72+.2+(k-.5)*.5;if(k>.76-FLARE*.24){m=FIRE;L=(k-.62)*1.8+FLARE*.12;}}if(m==FIRE)L=clamp(L*.4+.35+FLARE*.3+(k-.5)*.6,.05,1.);if(m==HATE)L=.95;if(m==GOLD)L=L*.8+.1;}`,
};
const gas = posed('ph', 'flare', 'jaw', 'lx', 'ly', 'rx', 'ry', 'lean', 'twist', 'nod', 'thin', 'curls');
const GC = { lx: 16, ly: 44, rx: 18, ry: 40, jaw: 0.2, curls: 0.3 }, gz = (o, t = 0) => gas({ ...GC, ph: t * TAU, ...o });
const GWIDE = { lx: -20, ly: 84, rx: -24, ry: 88, lean: 0.16, nod: -0.2, jaw: 0.6, curls: 0 }, GCLAP = { lx: 38, ly: 56, rx: 38, ry: 54, lean: -0.16, nod: 0.1, jaw: 0.2, curls: 0.9 }, GPALM = { lx: 14, ly: 40, rx: 40, ry: 70, lean: -0.08, curls: 0, jaw: 0.4 };
grisou.sheet = { w: 168, h: 156, ox: 78, oy: 144, ramps: { 48: ramp('101830 1c3254 2c5478 4a86a4 86c0cc d0f0ec', { weight: 0.95 }), 49: ramp('3a4ab0 5a8af0 a0d8ff f4ffff', { glow: true }), 10: ramp('241c20 4c3a36 80644c b08e5c dcc088') } };
grisou.anims = {
  sleep: { fps: 6, loop: true, frames: range(6, (t) => gz({ thin: 1, nod: 0.4, ly: 30, ry: 28 }, t)) },
  rise: { fps: 9, loop: false, frames: keyed([[0, { ...GC, thin: 1, nod: 0.4 }], [0.6, { ...GWIDE, thin: 0.3 }], [1, { ...GC, thin: 0 }]], even(8), (o, t) => gz(o, t)) },
  idle: { fps: 10, loop: true, frames: range(8, (t) => gz({ ly: 44 + Math.sin(t * TAU) * 4, ry: 40 - Math.sin(t * TAU) * 4, nod: Math.sin(t * TAU) * 0.05 }, t)) },
  wind: { fps: 13, loop: false, frames: keyed([[0, GC], [1, GWIDE]], even(5), (o, t) => gz({ ...o, flare: t * 0.5 }, t * 0.5)) },
  clap: { fps: 17, loop: false, frames: keyed([[0, { ...GWIDE, flare: 0.5 }], [0.28, { ...GCLAP, flare: 1.4 }], [0.65, { ...GCLAP, flare: 1 }], [1, { ...GC, flare: 0 }]], [0, 0.14, 0.28, 0.42, 0.65, 0.82, 1], (o, t) => gz(o, t)) },
  breathe: { fps: 12, loop: true, frames: range(6, (t) => gz({ ...GWIDE, jaw: 1.3 + Math.sin(t * TAU) * 0.1, flare: 0.3, nod: -0.1, lean: -0.05 }, t)) },
  palm: { fps: 14, loop: false, frames: keyed([[0, GC], [0.4, { ...GPALM, rx: 6, ry: 78, flare: 0.6 }], [0.6, { ...GPALM, flare: 1 }], [1, GPALM]], even(6), (o, t) => gz(o, t)) },
  burn: { fps: 15, loop: true, frames: range(6, (t) => gz({ flare: 1.6 + Math.sin(t * TAU) * 0.2, jaw: 0.9, nod: -0.2, lx: 6, ly: 86, rx: 8, ry: 90, curls: 0 }, t)) },
  hurt: { fps: 11, loop: false, frames: [gz({ lean: 0.4, nod: -0.5, jaw: 1, flare: 1, thin: 0.3, lx: 30, ly: 70 }, 0.2), gz({ lean: 0.2, nod: -0.2, jaw: 0.6, thin: 0.2 }, 0.5)] },
  death: { fps: 8, loop: false, frames: even(9).map((t) => gz({ thin: 0.2 + t * 1.5, nod: 0.3 * t, jaw: 1 - t, flare: 1 - t * 1.4, ly: 44 - t * 30, ry: 40 - t * 30, twist: t * 5 }, t)) },
};

// ------------------------------------------------------------------ Les Deux Mains : elles n'ont jamais appris à s'ouvrir
const mains = {
  name: 'mains', yaw: 0.5, pitch: 0.02,
  glsl: /* glsl */`
#define NIGHT 48.
#define STAR 49.
#define HATE 29.
#define PH uP[0]
#define C0 uP[1]
#define C1 uP[2]
#define C2 uP[3]
#define C3 uP[4]
#define C4 uP[5]
#define SPREAD uP[6]
#define TILT uP[7]
#define TURN uP[8]
#define UPY uP[9]
#define EYE_ uP[10]
#define SINK uP[11]
vec2 finger(vec3 p,vec3 o,float yw,float curl,float len,float w){vec2 r=vec2(1e3,0);vec3 a=o;float ang=0.;for(int i=0;i<3;i++){float k=float(i);ang+=curl*(.75+k*.35);float l=len*(1.-k*.2);vec3 d=vec3(sin(ang),cos(ang),yw*(1.-min(1.,ang*.4)));d=normalize(d);vec3 b=a+d*l;r=S(r,vec2(cone2(p,a,b,w*(1.-k*.14),w*(.88-k*.14)),NIGHT),.8);r=U(r,vec2(length(p-b)-w*(.96-k*.12),NIGHT));if(i==2)r=U(r,vec2(cone2(p,b-d*1.,b+d*(w*1.6)-vec3(0,0,0),w*.62,.4),BONE));a=b;}return r;}
vec3 Q(vec3 p){p.y-=UPY-SINK*110.;p.xy=rot(TILT)*p.xy;p.xz=rot(TURN)*p.xz;return p;}
vec2 map(vec3 p){vec2 r=vec2(1e3,0);vec3 q=Q(p);
 // l'avant-bras sort de la nuit, bandé de portes et de clous
 {float d=cone2(q,vec3(-3.,-60.,0),vec3(0,34.,0),17.,10.5);d+=(noise(q*.16)-.5)*2.;r=U(r,vec2(d,NIGHT));for(int i=0;i<3;i++){float y=2.+float(i)*13.;r=U(r,vec2(max(abs(length(q.xz-vec2(-.6,0))-14.+y*.085)-.9,abs(q.y-y+sin(atan(q.z,q.x)*2.)*1.4)-2.),IRON));}}
 // la paume
 {float d=ell(q-vec3(0,49.,0),vec3(9.4,17.5,16.4));d=smin(d,ell(q-vec3(3.6,42.,-9.),vec3(8.,11.,8.)),5.);d=smin(d,cone2(q,vec3(0,32.,0),vec3(0,42.,0),11.,12.),5.);float dent=ell(q-vec3(11.,49.,1.),vec3(5.,9.,8.));d=smax(d,-dent,2.);r=U(r,vec2(d,NIGHT));
  r=U(r,vec2(ell(q-vec3(5.4,49.,1.),vec3(3.6,6.4*EYE_+.1,6.6)),BONE));if(EYE_>.2){r=U(r,vec2(ell(q-vec3(8.,49.,1.),vec3(1.9,4.2*EYE_,3.6)),HATE));}}
 r=S(r,finger(q,vec3(1.,62.,-11.),-.34*SPREAD-.06,C1,14.5,5.2),1.5);r=S(r,finger(q,vec3(1.,65.,-3.6),-.1*SPREAD,C2,16.4,5.4),1.5);r=S(r,finger(q,vec3(1.,64.,4.),.14*SPREAD,C3,15.2,5.1),1.5);r=S(r,finger(q,vec3(.6,59.,11.),.4*SPREAD+.06,C4,12.,4.4),1.5);
 // le pouce
 {vec3 o=vec3(4.,41.,-13.);vec3 d1=normalize(vec3(.35+C0*.6,.6,-.8*(1.-C0*.7)));vec3 b=o+d1*14.,d2=normalize(vec3(.3+C0*1.2,.9-C0*.5,-.3+C0*.9)),c=b+d2*12.;r=S(r,vec2(cone2(q,o,b,7.,5.6),NIGHT),2.);r=U(r,vec2(cone2(q,b,c,5.6,4.),NIGHT));r=U(r,vec2(cone2(q,c-d2,c+d2*6.,3.4,.4),BONE));}
 r.x=max(r.x,-p.y);return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){vec3 q=Q(p);if(m==NIGHT){L=L*1.08+.04;vec3 g=floor(q*.42);if(hash3(g)>.955){m=STAR;L=.4+hash3(g+3.)*.6;}else if(crack(q*.07+2.)<.035){m=STAR;L=.15;}}if(m==HATE)L=.92;if(m==BONE)L=L*.8+.12;}`,
};
const hand = posed('ph', 'c0', 'c1', 'c2', 'c3', 'c4', 'spread', 'tilt', 'turn', 'up', 'eye', 'sink');
const all = (v, thumb = v) => ({ c0: thumb, c1: v, c2: v, c3: v, c4: v });
const HOPEN = { ...all(0.1, 0.1), spread: 1, eye: 1 }, HFIST = { ...all(1.25, 1), spread: 0, eye: 0 }, HCLAW = { ...all(0.6, 0.4), spread: 0.8, eye: 0.6 }, HPOINT = { c0: 0.9, c1: 0, c2: 1.25, c3: 1.25, c4: 1.25, spread: 0, eye: 0.3 };
mains.sheet = { w: 150, h: 168, ox: 70, oy: 160, ramps: { 48: ramp('0a0820 161338 27225a 443a86 6f63b4 a89cdc'), 49: ramp('8a7cf0 d8d0ff ffffff', { glow: true, weight: 1.6 }), 9: ramp('3a3460 7670a0 b8b2d0 ece8f4 ffffff') } };
mains.anims = {
  sleep: { fps: 4, loop: true, frames: [hand({ ...HFIST, sink: 0.75 })] },
  rise: { fps: 10, loop: false, frames: keyed([[0, { ...HFIST, sink: 0.9 }], [0.5, { ...HCLAW, sink: 0.25 }], [1, { ...HOPEN, sink: 0 }]], even(7), hand) },
  idle: { fps: 8, loop: true, frames: range(8, (t) => hand({ ...HCLAW, c1: 0.4 + Math.sin(t * TAU) * 0.12, c2: 0.4 + Math.sin(t * TAU - 0.6) * 0.12, c3: 0.4 + Math.sin(t * TAU - 1.2) * 0.12, c4: 0.4 + Math.sin(t * TAU - 1.8) * 0.12, up: Math.sin(t * TAU) * 2, turn: Math.sin(t * TAU) * 0.08 })) },
  clench: { fps: 13, loop: false, frames: keyed([[0, HCLAW], [1, { ...HFIST, up: 10, tilt: 0.12 }]], even(5), hand) },
  smash: { fps: 16, loop: false, frames: keyed([[0, { ...HFIST, up: 10, tilt: 0.1 }], [0.25, { ...HFIST, tilt: -1.1, up: -6 }], [0.7, { ...HFIST, tilt: -1.2, up: -8 }], [1, HCLAW]], [0, 0.12, 0.25, 0.45, 0.7, 0.85, 1], hand) },
  flatten: { fps: 14, loop: false, frames: keyed([[0, { ...HOPEN, up: 8 }], [0.3, { ...HOPEN, tilt: -1.25, up: -10 }], [0.75, { ...HOPEN, tilt: -1.3, up: -12 }], [1, HCLAW]], [0, 0.15, 0.3, 0.5, 0.75, 0.88, 1], hand) },
  point: { fps: 12, loop: false, frames: keyed([[0, HCLAW], [1, { ...HPOINT, tilt: -0.5 }]], even(4), hand) },
  flick: { fps: 16, loop: false, frames: [hand({ ...HFIST, c0: 0.7 }), hand({ ...HCLAW, c1: 0, c2: 0.1 }), hand({ ...HOPEN, c1: -0.1, c2: -0.1 }), hand({ ...HOPEN }), hand({ ...HCLAW })] },
  grab: { fps: 12, loop: false, frames: keyed([[0, { ...HOPEN, turn: 0.4 }], [0.4, { ...HCLAW, up: 6, turn: 0.2 }], [1, { ...HFIST, up: 4 }]], even(6), hand) },
  open: { fps: 7, loop: true, frames: range(6, (t) => hand({ ...HOPEN, eye: 1.1, up: Math.sin(t * TAU) * 1.5, spread: 1.15, turn: 0.3 })) },
  hurt: { fps: 11, loop: false, frames: [hand({ ...HOPEN, tilt: 0.3, eye: 1.3, up: -6 }), hand({ ...HCLAW, tilt: 0.12, up: -3 })] },
  death: { fps: 6, loop: false, frames: keyed([[0, HFIST], [0.5, { ...HCLAW, eye: 1 }], [1, { ...HOPEN, eye: 0.35, turn: 0.5, tilt: -0.1 }]], even(8), hand) },
};

// ------------------------------------------------------------------ Le Terril : tout ce qu'on a remonté à la place des hommes
const terril = {
  name: 'terril', yaw: 0.86, pitch: 0.06,
  glsl: /* glsl */`
#define HATE 29.
#define COAL 48.
#define EMB 49.
#define HEAVE uP[0]
#define MOUTH uP[1]
#define LX uP[2]
#define LY uP[3]
#define RX uP[4]
#define RY uP[5]
#define HEAT uP[6]
#define SUNK uP[7]
#define FALL uP[8]
#define PH uP[9]
#define LOOK uP[10]
#define FL uP[11]
#define FR uP[12]
float crag(vec3 p){return (crack(p*.075)-.3)*-6.+(noise(p*.22)-.5)*3.;}
vec2 arm(vec3 p,vec3 o,vec3 h,float s,float fist){vec2 r=vec2(1e3,0);vec3 e=mix(o,h,.5)+vec3(-6.,13.,s*14.);
 for(int i=0;i<4;i++){float t=(float(i)+.5)/4.;vec3 c=t<.5?mix(o,e,t*2.):mix(e,h,t*2.-1.);float d=ell(p-c,vec3(13.-t*2.,11.5-t*1.5,12.));d-=crag(p+c)*.24;r=U(r,vec2(d*.6,COAL));}
 r=U(r,vec2(cone2(p,o,e,5.,5.),EMB));r=U(r,vec2(cone2(p,e,h,5.,5.),EMB));
 // le poing : une meule de pierre, trois doigts
 float d=ell(p-h,vec3(15.,13.,14.))-crag(p*1.1+4.)*.2;r=U(r,vec2(d*.6,COAL));for(int i=0;i<3;i++){float k=float(i)-1.;vec3 a=h+vec3(8.,2.,k*9.),b=a+vec3(9.-fist*5.,-3.-fist*8.,k*2.),c=b+vec3(5.-fist*12.,-7.,0);r=U(r,vec2((cone2(p,a,b,6.4,5.4)-crag(p)*.1)*.8,COAL));r=U(r,vec2((cone2(p,b,c,5.4,3.)-crag(p)*.1)*.8,COAL));}return r;}
vec2 map(vec3 p){vec2 r=vec2(1e3,0);p.y+=SUNK*150.+FALL*50.;vec3 q=p;q.x+=sin(PH)*1.2*q.y*.01;
 // la montagne
 {float y=clamp(q.y/118.,0.,1.),a=atan(q.z,q.x);float R=mix(74.,10.,pow(y,.8))+HEAVE*5.*sin(y*3.1)-FALL*20.*y;R+=sin(a*5.+y*7.)*2.4;float d=max((length(q.xz*vec2(1.,1.25))-R)*.72,q.y-116.);d-=crag(q);
  // la gueule et les deux foyers
  vec3 m=q-vec3(R*.8,42.-MOUTH*7.,0);float mo=ell(m,vec3(26.,4.+MOUTH*15.,19.+MOUTH*5.));d=smax(d,-mo,3.);for(float s=-1.;s<2.;s+=2.)d=smax(d,-ell(q-vec3(R*.8+3.,72.,s*13.),vec3(14.,7.4,7.6)),2.);r=U(r,vec2(d*.5,COAL));
  r=U(r,vec2(max(length(q.xz*vec2(1.,1.25))-R+15.,q.y-100.)*.6,EMB));
  for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(length(q-vec3(R*.8-2.,71.+LOOK*3.,s*13.))-4.4,HATE));
  // des dents : des étais plantés de travers
  for(int i=0;i<6;i++){float k=float(i)-2.5;for(float v=-1.;v<2.;v+=2.){vec3 o=vec3(R*.84+3.-abs(k)*2.,42.-MOUTH*7.+v*(5.+MOUTH*15.),k*6.4);r=U(r,vec2(cone2(q,o,o+vec3(2.,-v*(8.+MOUTH*2.),sin(k*3.)*2.),2.3,1.5),WOOD));}}}
 // au sommet : la molette du puits, et une épave de passerelle
 {vec3 w=q-vec3(-4.,122.,0);w.xy=rot(.3)*w.xy;float R=length(w.xy);r=U(r,vec2(max(abs(R-15.)-1.5,abs(w.z)-1.8),IRON));vec2 g=rot(PH*.5)*w.xy;for(int i=0;i<4;i++){g=rot(.785)*g;r=U(r,vec2(max(max(abs(g.y)-.8,abs(g.x)-15.),abs(w.z)-1.),IRON));}for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(cone2(q,vec3(-22.+s*7.,92.,s*9.),vec3(-4.,122.,s*3.),2.1,1.7),WOOD));}
 {vec3 b=q-vec3(-40.,62.,30.);b.xy=rot(.7)*b.xy;r=U(r,vec2(max(box(b,vec3(24.,1.2,1.2)),-1e3),IRON));r=U(r,vec2(box(b+vec3(0,0,6.),vec3(24.,1.2,1.2)),IRON));for(int i=0;i<5;i++)r=U(r,vec2(box(b-vec3(float(i)*10.-20.,-1.4,-3.),vec3(1.4,1.,5.)),WOOD));}
 vec2 a1=arm(q,vec3(22.,60.,-44.),vec3(LX,LY,-46.),-1.,FL);r=U(r,a1);vec2 a2=arm(q,vec3(22.,60.,44.),vec3(RX,RY,46.),1.,FR);r=U(r,a2);
 r.x=max(r.x,-(p.y-SUNK*150.-FALL*50.));return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){vec3 q=p;q.y+=SUNK*150.+FALL*50.;if(m==COAL){float k=fract(q.y*.12+noise(q*.05)*2.);L=L*1.06+.05+(k-.5)*.12;float c=crack(q*.075);if(c<.05+HEAT*.07&&noise(q*.04+vec3(0,-PH*.2,0))>.42-HEAT*.12){m=EMB;L=.35+HEAT*.5;}L+=clamp(1.-length(q-vec3(66.,46.,0))/42.,0.,1.)*HEAT*.3;}if(m==EMB)L=max(L,.3+HEAT*.5+(noise(q*.2+vec3(0,-PH,0))-.5)*.5);if(m==HATE)L=.95;if(m==WOOD||m==IRON)L=L*1.1+.05;}`,
};
const peak = posed('heave', 'mouth', 'lx', 'ly', 'rx', 'ry', 'heat', 'sunk', 'fall', 'ph', 'look', 'fl', 'fr');
const TC = { mouth: 0.1, lx: 62, ly: 13, rx: 58, ry: 13, heat: 0.35, fl: 0.6, fr: 0.6 }, tp = (o, t = 0) => peak({ ...TC, ph: t * TAU, ...o });
const TUP = { rx: 40, ry: 112, fr: 1, heave: 1, look: 1, mouth: 0.3 }, TDOWN = { rx: 112, ry: 12, fr: 1, heave: -0.6, mouth: 0.4, heat: 0.6 }, TBOTH = { lx: 34, ly: 116, rx: 38, ry: 114, fl: 1, fr: 1, heave: 1.2, look: 1, mouth: 0.5 }, TBDOWN = { lx: 96, ly: 12, rx: 104, ry: 12, fl: 1, fr: 1, heave: -0.8, mouth: 0.6, heat: 0.7 };
terril.sheet = { w: 250, h: 176, ox: 104, oy: 168 };
terril.anims = {
  sleep: { fps: 4, loop: true, frames: range(4, (t) => tp({ heat: 0.05, mouth: 0, sunk: 0.35 }, t)) },
  rise: { fps: 9, loop: false, frames: keyed([[0, { ...TC, heat: 0.05, mouth: 0, sunk: 0.35 }], [0.6, { ...TC, sunk: 0, mouth: 1, heat: 1, heave: 1, look: 1 }], [1, TC]], even(8), (o, t) => tp(o, t)) },
  idle: { fps: 7, loop: true, frames: range(8, (t) => tp({ heave: Math.sin(t * TAU) * 0.6, ly: 13 + Math.max(0, Math.sin(t * TAU)) * 2, heat: 0.35 + Math.sin(t * TAU) * 0.08 }, t)) },
  raise: { fps: 11, loop: false, frames: keyed([[0, TC], [1, { ...TC, ...TUP }]], even(5), (o, t) => tp(o, t * 0.4)) },
  slam: { fps: 15, loop: false, frames: keyed([[0, { ...TC, ...TUP }], [0.24, { ...TC, ...TDOWN }], [0.7, { ...TC, ...TDOWN }], [1, TC]], [0, 0.12, 0.24, 0.45, 0.7, 0.85, 1], (o, t) => tp(o, t * 0.5)) },
  raise2: { fps: 11, loop: false, frames: keyed([[0, TC], [1, { ...TC, ...TBOTH }]], even(5), (o, t) => tp(o, t * 0.4)) },
  slam2: { fps: 15, loop: false, frames: keyed([[0, { ...TC, ...TBOTH }], [0.24, { ...TC, ...TBDOWN }], [0.75, { ...TC, ...TBDOWN }], [1, TC]], [0, 0.12, 0.24, 0.5, 0.75, 1], (o, t) => tp(o, t * 0.5)) },
  gape: { fps: 10, loop: true, frames: range(6, (t) => tp({ mouth: 1.1 + Math.sin(t * TAU) * 0.08, heat: 1, heave: 0.5, look: 0.6, lx: 44, rx: 40 }, t)) },
  choke: { fps: 9, loop: true, frames: range(6, (t) => tp({ mouth: 0.8 + Math.sin(t * TAU * 2) * 0.2, heat: 0.8, heave: Math.sin(t * TAU * 2) * 1.2, look: -1, fall: 0.12, lx: 80, ly: 11, rx: 76, ry: 11 }, t)) },
  hurt: { fps: 9, loop: false, frames: [tp({ mouth: 0.9, heave: -1.4, heat: 1, look: 1 }, 0.2), tp({ mouth: 0.4, heave: -0.6, heat: 0.6 }, 0.5)] },
  death: { fps: 6, loop: false, frames: even(9).map((t) => tp({ mouth: 0.9 - t * 0.7, heat: 1 - t, fall: t * 0.9, heave: -t, look: -t, lx: 80, ly: 11 - t * 4, rx: 86, ry: 11 - t * 4 }, t)) },
};

// ------------------------------------------------------------------ La Compagnie : trois messieurs, une table, un tampon
const compagnie = {
  name: 'compagnie', yaw: 0.52, pitch: 0.12,
  glsl: /* glsl */`
#define HATE 29.
#define PAPER 48.
#define PH uP[0]
#define GO uP[1]
#define UPY uP[2]
#define LEAN uP[3]
#define STAMP uP[4]
#define AGE uP[5]
#define TALK uP[6]
#define FALL uP[7]
#define OPEN uP[8]
#define SX uP[9]
vec3 Q(vec3 p){p.y-=UPY;p.xy=rot(LEAN)*p.xy;return p;}
vec2 sir(vec3 p,float id){vec2 r=vec2(1e3,0);float fat=id<.5?1.35:id<1.5?.82:1.05;p.y-=sin(PH+id*2.)*.6+(id>.5&&id<1.5?4.:0.);p.xy=rot(-.1*TALK*sin(PH*2.+id)-FALL*.6*(id-1.))*p.xy;
 float t=clamp((24.-p.y)/26.,0.,1.);r=U(r,vec2(max(length(p.xz*vec2(1.,.8))-mix(4.6,8.4*fat,t),max(p.y-25.,-p.y-4.))*.8,CLOAK));r=U(r,vec2(ell(p-vec3(4.4*fat,8.,0),vec3(4.6*fat,8.,5.*fat)),RED));for(int i=0;i<3;i++)r=U(r,vec2(length(p-vec3(8.4*fat,13.-float(i)*4.4,0))-.9,GOLD));r=U(r,vec2(max(ell(p-vec3(2.4,20.,0),vec3(4.6,6.,3.4)),-p.x+1.),BONE));
 vec3 h=p-vec3(3.,31.,0);r=U(r,vec2(ell(h,vec3(5.2*mix(1.,fat,.5),6.2,5.*mix(1.,fat,.5))),SKIN));r=U(r,vec2(ell(h-vec3(5.6,-.4,0),vec3(1.8,1.6,1.4)),SKIN));for(float s=-1.;s<2.;s+=2.){r=U(r,vec2(ell(h-vec3(4.2,1.2,s*2.1),vec3(1.2,.8,1.)),HATE));if(id>1.5)r=U(r,vec2(cone2(h,vec3(5.4,-2.4,s*.6),vec3(3.6,-3.8,s*5.6),1.6,.3),WAX));if(id<.5)r=U(r,vec2(ell(h-vec3(1.4,-2.4,s*4.8),vec3(3.6,3.6,2.4)),WAX));}if(id>.5&&id<1.5){r=U(r,vec2(torus((h-vec3(5.4,1.2,2.2)).zyx,2.1,.45),GOLD));}r=U(r,vec2(ell(h-vec3(4.8,-3.4-TALK*.8,0),vec3(1.2,.6+TALK*1.4,1.8)),VOID));
 vec3 k=h-vec3(-.4,4.6,0);k.xy=rot(.12-FALL*.8)*k.xy;r=U(r,vec2(max(length(k.xz)-8.,abs(k.y)-.8),CLOAK));r=U(r,vec2(max(length(k.xz)-5.2,abs(k.y-(id>.5&&id<1.5?8.:5.4))-(id>.5&&id<1.5?8.:5.4)),CLOAK));r=U(r,vec2(max(abs(length(k.xz)-5.5)-.4,abs(k.y-2.)-1.1),RED));
 for(float s=-1.;s<2.;s+=2.){vec3 a=vec3(0,21.,s*6.6*fat),e=vec3(5.,11.,s*10.*fat),g=vec3(14.,6.+sin(PH+id+s)*.8,s*5.);r=U(r,vec2(cone2(p,a,e,3.2,2.7),CLOAK));r=U(r,vec2(cone2(p,e,g,2.7,2.1),CLOAK));r=U(r,vec2(ell(p-g,vec3(2.8,1.8,2.2)),WAX));}return r;}
vec2 book(vec3 p,float id){vec2 r=vec2(1e3,0);p.y-=sin(PH+id*2.)*.8;for(int i=0;i<5;i++){float k=float(i);vec3 q=p-vec3(sin(k*2.3+id)*1.6,3.+k*6.2,0);q.xz=rot(sin(k*1.7+id*3.)*.35)*q.xz;q.xy=rot(FALL*(.4+k*.3)*(id-1.+.3))*q.xy;r=U(r,vec2(rbox(q,vec3(8.6,2.9,7.2),.6),mod(k+id,2.)<.5?RED:CLOAK));r=U(r,vec2(box(q-vec3(.8,0,.6),vec3(8.4,2.1,7.)),PAPER));}
 vec3 h=p-vec3(1.,37.,0);h.xy=rot(.16*sin(PH+id)+TALK*.2)*h.xy;for(float s=-1.;s<2.;s+=2.){vec3 z=h;z.xy=rot(s*(.2+TALK*.5+OPEN*.4))*z.xy;r=U(r,vec2(rbox(z-vec3(0,s*2.2,0),vec3(8.8,1.1,7.6),.4),RED));r=U(r,vec2(box(z-vec3(.6,s*1.,0),vec3(8.4,.8,7.2)),PAPER));}for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(length(h-vec3(8.6,3.4+TALK,s*3.4))-1.5,HATE));
 vec3 k=h-vec3(-.6,6.4+TALK*2.,0);r=U(r,vec2(max(length(k.xz)-8.,abs(k.y)-.8),CLOAK));r=U(r,vec2(max(length(k.xz)-5.2,abs(k.y-6.)-6.),CLOAK));r=U(r,vec2(max(abs(length(k.xz)-5.5)-.4,abs(k.y-2.)-1.1),RED));return r;}
vec2 map(vec3 p){vec2 r=vec2(1e3,0);vec3 q=Q(p);
 // la table marche : quatre paires de souliers vernis
 for(int i=0;i<8;i++){float k=float(i),s=mod(k,2.)<.5?1.:-1.,c=floor(k*.5);float x=-39.+c*26.,a=PH+k*2.2;vec3 f=vec3(x+cos(a)*6.*GO,max(0.,sin(a))*5.*GO-UPY,s*13.),kn=vec3(x+3.+cos(a)*2.*GO,12.+max(0.,sin(a))*3.*GO,s*13.);r=U(r,vec2(cone2(q,vec3(x,24.,s*12.),kn,3.6,2.8),CLOAK));r=U(r,vec2(cone2(q,kn,f+vec3(0,2.4,0),2.7,2.2),CLOAK));r=U(r,vec2(max(ell(q-f-vec3(2.2,1.2,0),vec3(5.2,2.6,2.8)),-(q.y-f.y)),BOOT));}
 {vec3 t=q-vec3(0,27.,0);r=U(r,vec2(rbox(t,vec3(50.,2.6,18.),.8),WOOD));float dr=max(max(abs(abs(t.x)-50.)-.7,0.),0.);float hem=-13.+sin(t.x*.5)*1.2+sin(t.z*.6)*1.;float cl=max(rbox(t-vec3(0,-4.,0),vec3(51.4,8.,19.4),1.),-rbox(t-vec3(0,-6.,0),vec3(50.2,9.6,18.2),1.));cl=max(cl,hem-t.y);r=U(r,vec2(cl*.8,VERDI));r=U(r,vec2(max(cl-.2,abs(t.y-hem-1.6)-.8)*.8,GOLD));
  // sur le tapis vert : l'encrier, la lampe, les liasses
  r=U(r,vec2(max(length(t.xz-vec2(26.,9.))-2.6,abs(t.y-5.)-2.6),VOID));r=U(r,vec2(cone2(t,vec3(26.,6.,9.),vec3(21.,18.,11.),.4,1.3),BONE));for(int i=0;i<3;i++){float k=float(i);vec3 l=t-vec3(-28.+k*22.,4.4+k*.4,13.);l.xz=rot(k*1.3)*l.xz;r=U(r,vec2(rbox(l,vec3(5.6,2.+k*.4,4.),.3),PAPER));r=U(r,vec2(max(rbox(l,vec3(5.8,2.2+k*.4,4.2),.3),abs(l.x)-.8),RED));}}
 for(int i=0;i<3;i++){float k=float(i);vec3 o=q-vec3(-30.+k*29.,29.,-6.);r=U(r,AGE>.5?sir(o-vec3(0,0,0),k):book(o,k));}
 // le tampon : grand comme un homme
 if(STAMP>-90.){vec3 s=p-vec3(SX,STAMP,8.);r=U(r,vec2(rbox(s-vec3(0,6.,0),vec3(18.,6.,14.),1.),IRON));r=U(r,vec2(rbox(s-vec3(0,.4,0),vec3(16.6,1.6,12.6),.4),RED));r=U(r,vec2(cone2(s,vec3(0,12.,0),vec3(0,32.,0),4.4,3.),WOOD));r=U(r,vec2(ell(s-vec3(0,37.,0),vec3(8.,8.,8.)),WOOD));r=U(r,vec2(max(length(s.xz)-6.,abs(s.y-13.)-1.6),GOLD));}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){vec3 q=Q(p);if(m==PAPER){L=L*.8+.16;if(fract(q.y*.8)<.35)L-=.2;}if(m==CLOAK)L=L*1.08+.04;if(m==VERDI)L=L*.8+(noise(q*.6)-.5)*.1;if(m==HATE)L=.9;if(m==SKIN||m==WAX)L=L*.85+.12;}`,
};
const board = posed('ph', 'go', 'up', 'lean', 'stamp', 'age', 'talk', 'fall', 'open', 'sx');
compagnie.sheet = { w: 176, h: 152, ox: 82, oy: 142, ramps: { 48: ramp('3a3040 6c5e66 a8988e dccdb0 f6ead0 fffdf0'), 8: ramp('07070f 12121f 1f2033 34374f 555a74 8d92a4'), 5: ramp('0c1a18 16342c 245646 3c8064 74ac88'), 20: ramp('3a1f2a 7a4a44 b8806a e6b890 fbe2c0') } };
const brd = (o, t = 0) => board({ stamp: -99, ph: t * TAU, ...o });
const company = (age) => ({
  idle: { fps: 7, loop: true, frames: range(8, (t) => brd({ age, up: 1 + Math.sin(t * TAU) * 0.8 }, t)) },
  walk: { fps: 11, loop: true, frames: range(8, (t) => brd({ age, go: 1, up: 2 + Math.abs(Math.sin(t * TAU)) * 1.4, lean: -0.03 }, t)) },
  talk: { fps: 9, loop: true, frames: range(6, (t) => brd({ age, talk: 0.6 + Math.sin(t * TAU) * 0.5, up: 1 }, t)) },
  coil: { fps: 11, loop: false, frames: even(4).map((t) => brd({ age, up: -t * 6, lean: t * 0.09, go: 0.4 }, t * 0.3)) },
  charge: { fps: 14, loop: true, frames: range(4, (t) => brd({ age, go: 1.5, up: 3 + Math.abs(Math.sin(t * TAU)) * 2, lean: -0.09, talk: 0.8 }, t)) },
  vote: { fps: 9, loop: false, frames: even(6).map((t) => brd({ age, talk: t, up: 4 * t, stamp: 60 + t * 28, sx: 62 }, t * 0.5)) },
  stamp: { fps: 16, loop: false, frames: [brd({ age, stamp: 88, sx: 62, up: 4 }), brd({ age, stamp: 40, sx: 66, up: 1 }), brd({ age, stamp: 0, sx: 68, up: -4, lean: -0.05 }), brd({ age, stamp: 0, sx: 68, up: -3 }), brd({ age, stamp: 1, sx: 68 }), brd({ age, stamp: 14, sx: 66, up: 1 })] },
});
const present = company(0), alive = company(1);
compagnie.anims = {
  sleep: { fps: 5, loop: true, frames: range(4, (t) => brd({ age: 0, up: -4 }, t)) }, rise: { fps: 9, loop: false, frames: even(6).map((t) => brd({ age: 0, up: -4 + t * 5, talk: Math.sin(t * 9) * 0.5 + 0.5 }, t)) },
  ...present, ...Object.fromEntries(Object.entries(alive).map(([k, a]) => [`${k}-jadis`, a])),
  hurt: { fps: 10, loop: false, frames: [brd({ age: 0, lean: 0.12, talk: 1, up: 3 }, 0.2), brd({ age: 0, lean: 0.05, talk: 0.4 }, 0.5)] },
  scatter: { fps: 9, loop: true, frames: range(6, (t) => brd({ age: 0, talk: 1, open: 1, up: 3, fall: 0.2 + Math.sin(t * TAU) * 0.05 }, t)) },
  death: { fps: 7, loop: false, frames: even(8).map((t) => brd({ age: 0, up: -t * 17, lean: t * 0.12, fall: t * 1.3, talk: 1 - t }, t * 0.6)) },
};

// ------------------------------------------------------------------ Le Grand Silence : la forme de toutes les portes fermées
const grandSilence = {
  name: 'grand-silence', yaw: 0.8, pitch: 0.05,
  glsl: /* glsl */`
#define HATE 29.
#define DOOR 48.
#define LIGHT 49.
#define PH uP[0]
#define LEAN uP[1]
#define LX uP[2]
#define LY uP[3]
#define RX uP[4]
#define RY uP[5]
#define AJAR uP[6]
#define SHED uP[7]
#define NOD uP[8]
#define UPY uP[9]
#define LPALM uP[10]
#define RPALM uP[11]
#define FALL uP[12]
#define HEADO uP[13]
// une porte : son cadre, son battant qui s'entrouvre, sa poignée
vec2 door(vec3 q,vec2 b,float open,float id){vec2 r=vec2(1e3,0);r=U(r,vec2(max(max(abs(q.y)-b.y-1.6,abs(q.z)-b.x-1.6),abs(q.x)-1.5),STONE));r.x=max(r.x,-max(max(abs(q.y)-b.y,abs(q.z)-b.x),abs(q.x)-3.));if(open>.03)r=U(r,vec2(max(max(abs(q.y)-b.y,abs(q.z)-b.x),abs(q.x+.4)-.4),LIGHT));vec3 z=q-vec3(.6,0,-b.x);z.xz=rot(open)*z.xz;z.z-=b.x;float d=max(max(abs(z.y)-b.y+.3,abs(z.z)-b.x+.3),abs(z.x)-1.1);float pan=max(max(abs(abs(z.y)-b.y*.48)-b.y*.34,abs(z.z)-b.x*.62),abs(z.x-1.1)-.5);d=max(d,-pan);float w=mod(id*1.7+.3,4.);r=U(r,vec2(d,w<1.?DOOR:w<2.?RED:w<3.?VERDI:CLOAK));r=U(r,vec2(length(z-vec3(1.8,-.6,b.x*.72))-1.1,GOLD));return vec2(r.x*.85,r.y);}
vec3 B(vec3 p){p.y-=UPY;p.x+=LEAN*p.y*.18+LEAN*p.y*p.y*.0008;return p;}
vec2 limb(vec3 p,vec3 o,vec3 h,float s,float palm){vec2 r=vec2(1e3,0);vec3 e=mix(o,h,.5)+vec3(-10.,2.,s*15.);for(int i=0;i<4;i++){float t=(float(i)+.6)/4.;vec3 c=t<.5?mix(o,e,t*2.):mix(e,h,t*2.-1.),v=t<.5?normalize(e-o):normalize(h-e);vec3 q=p-c;float a=atan(v.y,v.x)-1.5708;q.xy=rot(-a)*q.xy;q.xz=rot(float(i)*.5*s)*q.xz;r=U(r,door(q,vec2(6.4-t*1.,11.-t*1.5),AJAR*.5*mod(float(i),2.),float(i)));}
 r=U(r,vec2(cone2(p,o,e,3.4,3.),IRON));r=U(r,vec2(cone2(p,e,h,3.,2.6),IRON));
 // la main : quatre battants autour d'un gond
 for(int i=0;i<4;i++){float k=float(i)-1.5;vec3 q=p-h-vec3(4.,0,0);q.yz=rot(k*.42*palm)*q.yz;q.xy=rot(-.5+palm*.9)*q.xy;q-=vec3(3.,10.,k*(4.6));r=U(r,vec2(rbox(q,vec3(1.2,10.-abs(k)*1.4,2.2),.4),DOOR));r=U(r,vec2(length(q-vec3(1.4,-4.,0))-.9,GOLD));}r=U(r,vec2(length(p-h)-5.4,IRON));return r;}
vec2 map(vec3 p){vec2 r=vec2(1e3,0);vec3 q=B(p);
 // la traîne : gravats, gonds, chaînes
 {float a=atan(q.z,q.x);float d=max(length(q.xz*vec2(1.,1.1))-mix(38.,17.,clamp(q.y/36.,0.,1.))+(crack(q*.12)-.3)*5.,max(q.y-40.,-p.y));r=U(r,vec2(d*.5,RUIN));}
 // le corps : trois étages de portes, tournées dans tous les sens
 for(int j=0;j<4;j++){float y=float(j);if(y>=4.-SHED)continue;float R=21.-y*2.2+sin(PH+y)*.8;for(int i=0;i<5;i++){float k=float(i),a=k*1.2566+y*.63+.3+sin(PH*.5+y)*.05;vec3 c=q-vec3(cos(a)*R,30.+y*25.+sin(k*2.+y)*3.,sin(a)*R);c.xz=rot(a)*c.xz;c.xy=rot(.1*sin(k*3.+y*2.)-.06+FALL*.7)*c.xy;c.yz=rot(.12*sin(k*5.+y))*c.yz;r=U(r,door(c,vec2(9.6-y*.5,15.5-y*.7),AJAR*(.35+.65*mod(k+y,2.)),k+y));}}
 r=U(r,vec2(cone2(q,vec3(0,20.,0),vec3(0,132.,0),13.,6.),VOID));if(SHED>.5)r=U(r,vec2(cone2(q,vec3(0,126.-SHED*24.,0),vec3(0,134.,0),3.6,3.6),IRON));
 // la tête : la première porte, celle d'en haut, clouée de planches
 {vec3 h=q-vec3(5.,146.,0);h.xy=rot(-NOD)*h.xy;r=U(r,door(h,vec2(15.,22.),HEADO,.2));r=U(r,vec2(max(rbox(h+vec3(7.,0,0),vec3(6.,23.,16.),2.),-1e3),STONE));for(int i=0;i<3;i++){float k=float(i)-1.;vec3 b=h-vec3(3.6,k*14.+3.,0);b.yz=rot(k*.24+.1)*b.yz;if(HEADO<.2)r=U(r,vec2(rbox(b,vec3(.9,2.4,20.),.3),WOOD));}
  if(HEADO<.2){r=U(r,vec2(length(h.xyz-vec3(2.6,5.,-1.))-4.4,VOID));r=U(r,vec2(length(h-vec3(4.4,5.,-1.))-2.4,HATE));r=U(r,vec2(max(abs(h.z+1.)-1.+h.y*.1,max(abs(h.y+3.)-6.,abs(h.x-2.4)-.8)),VOID));}
  // une couronne de clés
  for(int i=0;i<7;i++){float a=float(i)*.52-1.57;vec3 o=vec3(-3.,24.,sin(a)*15.),e=o+vec3(-2.,12.+cos(a)*8.,sin(a)*6.);r=U(r,vec2(cone2(h,o,e,1.2,1.),GOLD));r=U(r,vec2(torus(h-e-vec3(0,2.6,0),2.4,.8),GOLD));}}
 if(FALL<.95){r=U(r,limb(q,vec3(0,112.-SHED*10.,-22.),vec3(LX,LY,-30.),-1.,LPALM));r=U(r,limb(q,vec3(0,112.-SHED*10.,22.),vec3(RX,RY,30.),1.,RPALM));}
 r.x=max(r.x,-p.y);return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){vec3 q=B(p);if(m==DOOR||m==RED||m==VERDI||m==CLOAK)L=L*1.04+.04+(noise(q*vec3(.9,.12,.9))-.5)*.22;if(m==LIGHT)L=.2+AJAR*.3+(noise(q*.12+PH)-.5)*.7;if(m==HATE)L=.95;if(m==RUIN||m==STONE)L=L*1.05+.03;}`,
};
const hush = posed('ph', 'lean', 'lx', 'ly', 'rx', 'ry', 'ajar', 'shed', 'nod', 'up', 'lpalm', 'rpalm', 'fall', 'heado');
const SC = { lx: 26, ly: 60, rx: 30, ry: 54, lpalm: 0.4, rpalm: 0.4 }, sl = (o, t = 0) => hush({ ...SC, ph: t * TAU, ...o });
const SUP = { rx: 14, ry: 168, rpalm: 1, lean: 1.2, nod: -0.14 }, SDOWN = { rx: 80, ry: 14, rpalm: 0, lean: -2.6, nod: 0.24 }, SWIDE = { lx: -12, ly: 126, rx: -14, ry: 130, lpalm: 1, rpalm: 1, lean: 1.6, nod: -0.1, ajar: 0.4 }, SCLOSE = { lx: 58, ly: 82, rx: 58, ry: 78, lpalm: 0, rpalm: 0, lean: -1.8, nod: 0.12 };
grandSilence.sheet = { w: 232, h: 210, ox: 106, oy: 200, ramps: { 48: ramp('120c14 2a1c22 4c3432 7a5642 ac8458 dcb880'), 49: ramp('c07820 f0b840 fff0a0 fffdf0', { glow: true }), 7: ramp('200a12 48141e 7a2630 a8483c d08a60'), 5: ramp('0e1a1c 1a3638 2e5a54 4e8674 8eb498'), 8: ramp('0a0c1c 181e38 2c3a5c 4a6284 7e98b0'), 1: ramp('0e0c14 201c2a 3a3546 5e586a 8c8690 c0bab4 eae4d4'), 2: ramp('0c0a12 1c1824 342e3e 544c5a 7c7280') } };
const shut = (shed) => ({
  idle: { fps: 7, loop: true, frames: range(8, (t) => sl({ shed, ly: 60 + Math.sin(t * TAU) * 4, ry: 54 - Math.sin(t * TAU) * 4, ajar: 0.1 * shed }, t)) },
  raise: { fps: 11, loop: false, frames: keyed([[0, SC], [1, { ...SC, ...SUP }]], even(5), (o, t) => sl({ ...o, shed }, t * 0.3)) },
  slam: { fps: 15, loop: false, frames: keyed([[0, { ...SC, ...SUP }], [0.25, { ...SC, ...SDOWN }], [0.7, { ...SC, ...SDOWN }], [1, SC]], [0, 0.12, 0.25, 0.45, 0.7, 1], (o, t) => sl({ ...o, shed }, t * 0.3)) },
  wide: { fps: 11, loop: false, frames: keyed([[0, SC], [1, { ...SC, ...SWIDE }]], even(5), (o, t) => sl({ ...o, shed }, t * 0.3)) },
  close: { fps: 16, loop: false, frames: keyed([[0, { ...SC, ...SWIDE }], [0.3, { ...SC, ...SCLOSE }], [0.7, { ...SC, ...SCLOSE }], [1, SC]], [0, 0.15, 0.3, 0.5, 0.7, 1], (o, t) => sl({ ...o, shed }, t * 0.3)) },
});
grandSilence.anims = {
  sleep: { fps: 3, loop: true, frames: [sl({ lean: -1.4, nod: 0.4, lx: 30, ly: 22, rx: 34, ry: 20 })] },
  rise: { fps: 8, loop: false, frames: keyed([[0, { ...SC, lean: -1.4, nod: 0.4, lx: 30, ly: 22, rx: 34, ry: 20 }], [0.6, { ...SC, ...SWIDE }], [1, SC]], even(8), (o, t) => sl(o, t)) },
  ...shut(0), ...Object.fromEntries(Object.entries(shut(1)).map(([k, a]) => [`${k}-1`, a])), ...Object.fromEntries(Object.entries(shut(2)).map(([k, a]) => [`${k}-2`, a])),
  still: { fps: 6, loop: true, frames: range(4, (t) => sl({ ...SWIDE, ajar: 0, nod: 0, shed: 1 }, t)) },
  hurt: { fps: 10, loop: false, frames: [sl({ lean: 2.4, nod: -0.4, ajar: 1, shed: 1 }, 0.2), sl({ lean: 1, nod: -0.1, ajar: 0.6, shed: 1 }, 0.4)] },
  open: { fps: 7, loop: true, frames: range(6, (t) => sl({ shed: 2, ajar: 1.3 + Math.sin(t * TAU) * 0.1, nod: -0.1, lx: -4, ly: 100, rx: -6, ry: 104, lpalm: 1, rpalm: 1 }, t)) },
  death: { fps: 7, loop: false, frames: keyed([[0, { ...SC, shed: 2, ajar: 1.2, lean: 1.4 }], [0.5, { ...SC, shed: 2, ajar: 1.6, lean: -1, nod: 0.3, lx: 30, ly: 20, rx: 34, ry: 18, heado: 0 }], [0.7, { ...SC, shed: 2, ajar: 1.7, lean: -1, nod: 0.16, lx: 30, ly: 16, rx: 34, ry: 14, heado: 0.8 }], [1, { ...SC, shed: 2, ajar: 1.8, lean: -0.8, nod: 0.1, lx: 30, ly: 12, rx: 34, ry: 12, heado: 1.6 }]], even(9), (o, t) => sl(o, t)) },
};

export const SAGA_BOSSES = { porion, colere, grisou, mains, terril, compagnie, 'grand-silence': grandSilence };
