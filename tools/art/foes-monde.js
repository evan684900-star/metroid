// Les ennemis des six régions. Chacun a une silhouette qu'on reconnaît de loin,
// et une posture d'avertissement qu'on ne confond avec rien d'autre.
import { ramp } from './ramps.js';
import { TAU, range, keyed, even, step, stand, K } from './poses.js';
import { KNIGHT } from './knight-glsl.js';

// ------------------------------------------------------------------ Phalène : elle vole vers la lumière, donc vers Eon
const phalene = {
  name: 'phalene', yaw: 0.72, pitch: 0.34,
  glsl: /* glsl */`
#define FUR 19.
#define HATE 29.
#define FLAP uP[0]
#define TILT uP[1]
#define FOLD uP[2]
#define PH uP[3]
#define RIP uP[4]
vec3 W(vec3 p,float s){vec3 q=p-vec3(0,2.4,s*1.8);q.z*=s;q.yz=rot(FLAP)*q.yz;q.xz=rot(-FOLD*1.1)*q.xz;return q;}
vec2 map(vec3 p){
 p.y-=15.;p.xy=rot(TILT)*p.xy;vec2 r=vec2(1e3,0);
 r=U(r,vec2((ell(p-vec3(1.5,.2,0),vec3(6.6,4.8,4.8))+(noise(p*1.5)-.5)*1.5)*.8,FUR));
 {vec3 a=vec3(-3,-.6,0),b=vec3(-13.,-4.6+sin(PH)*.8,0);float d=cone2(p,a,b,4.,1.);d+=sin(p.x*2.1)*.32;r=S(r,vec2(d,FUR),.8);}
 r=U(r,vec2(length(p-vec3(8.2,.8,0))-3.3,FUR));
 for(float s=-1.;s<2.;s+=2.){r=U(r,vec2(length(p-vec3(9.8,1.7,s*2.2))-1.6,HATE));
  vec3 a=vec3(9.4,3.4,s*1.2),b=vec3(14.5,10.,s*5.5);r=U(r,vec2(cone2(p,a,b,.55,.35),BONE));for(int i=1;i<5;i++){vec3 c=mix(a,b,float(i)*.22);r=U(r,vec2(cone2(p,c,c+vec3(1.7,-1.3,s*.6),.5,.25),BONE));r=U(r,vec2(cone2(p,c,c+vec3(-1.5,1.,s*.6),.5,.25),BONE));}
  vec3 q=W(p,s);float rag=(noise(vec3(q.xz*.62,s))-.5)*(1.4+RIP*7.);
  float f=max(length((q.xz-vec2(2.6,10.5))/vec2(8.2,11.6))-1.,-1.)*8.+rag;f=max(f,abs(q.y)-.55);r=U(r,vec2(f*.55,BONE));
  vec3 h=q+vec3(0,.7,0);float g=(length((h.xz-vec2(-7.2,7.))/vec2(6.4,8.4))-1.)*6.+rag;g=max(g,abs(h.y)-.5);r=U(r,vec2(g*.55,BONE));
  for(int i=0;i<3;i++){float k=float(i);r=U(r,vec2(cone2(p,vec3(3.-k*3.,-3,s*2.4),vec3(5.-k*3.4,-8.4+sin(PH+k)*.5,s*4.6),.7,.2),VOID));}}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){p.y-=15.;p.xy=rot(TILT)*p.xy;
 if(m==BONE&&abs(p.z)>2.){vec3 q=W(p,sign(p.z));float e=length(q.xz-vec2(4.6,13.2)),e2=length(q.xz-vec2(-7.,8.));L=L*.55+.3+(noise(vec3(q.xz*vec2(1.6,.4),1.))-.5)*.4;
  if(e<4.6)L=.12;if(e<3.4){m=ROSE;L=.62;}if(e<1.7){m=VOID;}if(e2<3.2){m=ROSE;L=.4;}if(e2<1.5)m=VOID;}
 if(m==FUR)L=L*.9+.08+(noise(p*1.3)-.5)*.3;if(m==HATE)L=.9;}`,
};
const flit = (o) => ({ params: [o.flap ?? 0, o.tilt ?? 0, o.fold ?? 0, o.ph ?? 0, o.rip ?? 0] });
phalene.sheet = { w: 68, h: 62, ox: 32, oy: 46, ramps: { 9: ramp('0f1d1c 24403a 4d705a 8fa97a d3d8a0 fbf6d0'), 19: ramp('140f16 33252c 664a3c a27d50 dcc188'), 23: ramp('5c1f48 a63f63 ff8a7a') } };
phalene.anims = {
  idle: { fps: 16, loop: true, frames: range(8, (t) => flit({ flap: Math.cos(t * TAU) * 0.85 + 0.25, ph: t * TAU, tilt: 0.1 })) },
  wind: { fps: 14, loop: false, frames: even(5).map((t) => flit({ flap: 0.4 + t * 0.95, tilt: 0.1 + t * 0.35, ph: t * 4 })) },
  dive: { fps: 14, loop: true, frames: range(2, (t) => flit({ flap: 0.35 + t * 0.2, tilt: -0.62, fold: 0.9, ph: t * 6 })) },
  hurt: { fps: 12, loop: false, frames: [flit({ flap: -0.6, tilt: 0.7, rip: 0.3 }), flit({ flap: 0.5, tilt: 0.35, rip: 0.15 })] },
  death: { fps: 11, loop: false, frames: even(8).map((t) => flit({ flap: 1.1 - t * 1.8, tilt: 0.6 + t * 1.6, rip: t * 1.2, fold: t * 0.6 })) },
};

// ------------------------------------------------------------------ Brame : ce qui reste d'un cerf quand la forêt s'en occupe
const brame = {
  name: 'brame', yaw: 0.42, pitch: 0.12,
  glsl: /* glsl */`
#define FUR 19.
#define HATE 29.
#define PH uP[0]
#define STR uP[1]
#define HEAD uP[2]
#define UPY uP[3]
#define TILT uP[4]
#define FALL uP[5]
#define BREATH uP[6]
vec2 beam(vec3 q,float s){vec2 r=vec2(1e3,0);vec3 a=vec3(-2,3.6,s*2.),b=vec3(-7,13.,s*7.),c=vec3(-3.,24.,s*11.),d=vec3(5.,31.,s*9.);
 r=U(r,vec2(cone2(q,a,b,1.7,1.45),WOOD));r=U(r,vec2(cone2(q,b,c,1.45,1.1),WOOD));r=U(r,vec2(cone2(q,c,d,1.1,.25),WOOD));
 r=U(r,vec2(cone2(q,a+vec3(-.5,2,s),vec3(6.5,11.,s*6.),1.1,.2),WOOD));r=U(r,vec2(cone2(q,b,vec3(1.,20.,s*4.5),1.,.2),WOOD));r=U(r,vec2(cone2(q,b,vec3(-15.,18.,s*9.),1.1,.2),WOOD));r=U(r,vec2(cone2(q,c,vec3(-10.,32.,s*13.),1.,.2),WOOD));
 for(int i=0;i<4;i++){float k=float(i);vec3 o=mix(b,c,k*.3)+vec3(-1.,0,0);float l=4.+3.*sin(k*2.3+s);r=U(r,vec2(cone2(q,o,o+vec3(sin(PH+k)*.6,-l,0),.7,.15),MOSS));}return r;}
vec2 map(vec3 p){
 p.y-=UPY;p.xy-=vec2(-8,24);p.xy=rot(TILT)*p.xy;p.xy+=vec2(-8,24);vec2 r=vec2(1e3,0);
 float d=ell(p-vec3(10,34.+BREATH*.6,0),vec3(10.5,10.8,8.2));d=smin(d,ell(p-vec3(-2,33.5,0),vec3(12.,8.2,7.)),4.);d=smin(d,ell(p-vec3(-13.5,33.,0),vec3(8.6,9.4,7.4)),4.);
 // flanc ouvert : les côtes, et la nuit dedans
 float hole=ell(p-vec3(-1.5,30.5,5.6),vec3(7.6,5.6,5.));d=smax(d,-hole,1.2);d+=(noise(p*vec3(.7,1.1,.7))-.5)*1.7;r=vec2(d*.8,FUR);
 r=U(r,vec2(ell(p-vec3(-1.5,31.5,0),vec3(9.,6.,4.6)),VOID));for(int i=0;i<4;i++){float k=float(i);vec3 q=p-vec3(-6.8+k*3.4,32.,0);q.xy=rot(.18)*q.xy;float t=torus(q.zyx*vec3(1.,.9,1.),6.4,.62);r=U(r,vec2(max(t,-q.z),BONE));}
 // garrot moussu
 r=S(r,vec2(ell(p-vec3(8,42.5,0),vec3(8.6,4.2,6.4))+(noise(p*.9)-.5)*2.6,MOSS),1.);
 // cou et tête : un crâne sans peau
 vec3 h0=vec3(15,38,0),h=mix(vec3(25.5,50.,0),vec3(29.5,30.,0),HEAD);r=S(r,vec2(cone2(p,h0,h+vec3(-2,-1,0),6.4,3.9)+(noise(p*.9)-.5)*1.4,FUR),1.5);r=U(r,vec2(cone2(p,mix(h0,h,.35)+vec3(1.,-5,0),mix(h0,h,.6)+vec3(1.,-10.+sin(PH)*.6,0),2.,.3),MOSS));
 {vec3 q=p-h;q.xy=rot(-.42+HEAD*-.42)*q.xy;float s=ell(q-vec3(.6,.6,0),vec3(5.,4.4,3.9));s=smin(s,cone2(q,vec3(2,-.2,0),vec3(11.2,-1.8,0),3.1,1.7),1.6);for(float z=-1.;z<2.;z+=2.){s=max(s,-ell(q-vec3(2.6,1.2,z*3.),vec3(2.1,1.7,1.8)));s=max(s,-ell(q-vec3(10.8,-1.,z*1.2),vec3(1.3,.8,.7)));r=U(r,vec2(length(q-vec3(2.4,1.1,z*2.2))-1.1,HATE));r=U(r,beam(q,z));r=U(r,vec2(cone2(q,vec3(-2,2.6,z*3.),vec3(-5.6,2.,z*8.4),1.4,.2),FUR));}
  r=U(r,vec2(s,BONE));float j=cone2(q,vec3(.6,-3.2,0),vec3(9.6,-5.-BREATH*1.4,0),1.5,.9);r=U(r,vec2(j,BONE));}
 // pattes
 for(int i=0;i<4;i++){float k=float(i),f=i<2?1.:-1.,s=mod(k,2.)<.5?1.:-1.,a=PH+(i<2?0.:2.2)+(s>0.?0.:PI*STR);float sw=cos(a)*8.*STR,li=max(0.,sin(a))*6.*STR;
  vec3 o=vec3(f>0.?11.:-14.,29.,s*4.8),ft=vec3((f>0.?12.:-15.)+sw,1.6+li-UPY*.8,s*5.4),kn=mix(o,ft,.5)+vec3(f*1.6+li*.55,2.,0);if(f<0.)kn+=vec3(-4.4,1.5,0);kn=mix(kn,o+vec3(5.,-6.,0),FALL);ft=mix(ft,o+vec3(-3.,-9.,0),FALL);
  r=S(r,vec2(cone2(p,o,kn,3.7,1.7),FUR),1.);r=U(r,vec2(cone2(p,kn,ft,1.5,1.05),BONE));r=U(r,vec2(cone2(p,ft+vec3(0,.6,0),ft+vec3(1.,-1.6,0),1.6,1.9),BOOT));}
 r=U(r,vec2(cone2(p,vec3(-21,37,0),vec3(-25.+sin(PH)*.8,30.,0),2.2,.4),MOSS));
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==FUR){L=L*.95+.02+(noise(p*vec3(.6,1.6,.6))-.5)*.3;if(n.y>.45&&noise(p*.35)>.5)m=MOSS;}if(m==HATE)L=.9;if(m==BONE)L=L*.9+.08-max(0.,noise(p*.6)-.55)*.6;if(m==MOSS)L+=(noise(p*1.6)-.5)*.3;}`,
};
const buck = (o) => ({ params: [o.ph ?? 0, o.str ?? 0, o.head ?? 0, o.up ?? 0, o.tilt ?? 0, o.fall ?? 0, o.breath ?? 0] });
brame.sheet = { w: 116, h: 108, ox: 52, oy: 100, ramps: { 19: ramp('0b1216 1a2a2b 34483e 5b6d4e 93996a d0cf9c'), 11: ramp('10151a 24302f 47524a 77806a b1b592 e6e3c0') } };
brame.anims = {
  idle: { fps: 7, loop: true, frames: range(6, (t) => buck({ breath: Math.sin(t * TAU), ph: t * TAU, up: Math.sin(t * TAU) * 0.4 })) },
  walk: { fps: 10, loop: true, frames: range(8, (t) => buck({ ph: t * TAU, str: 0.6, up: Math.abs(Math.sin(t * TAU)) * 0.8, head: 0.12 })) },
  wind: { fps: 10, loop: false, frames: even(6).map((t, i) => buck({ ph: [0, 1.4, 2.6, 1.2, 2.6, 3][i], str: 0.45, head: Math.min(1, t * 1.8), breath: t, up: -t * 1.2, tilt: 0.05 * t })) },
  charge: { fps: 18, loop: true, frames: range(6, (t) => buck({ ph: t * TAU, str: 1.5, head: 1, up: Math.abs(Math.sin(t * TAU)) * 2.4, tilt: Math.sin(t * TAU) * 0.05 })) },
  kick: { fps: 13, loop: false, frames: keyed([[0, { head: 0.4, tilt: 0, up: 0, ph: 1, str: 0.3 }], [0.4, { head: 0, tilt: 0.5, up: 2, ph: 2, str: 0.8 }], [0.6, { head: 0.9, tilt: -0.1, up: -1, ph: 3, str: 0.7 }], [1, { head: 0.1, tilt: 0, up: 0, ph: 3, str: 0.2 }]], even(7), buck) },
  hurt: { fps: 10, loop: false, frames: [buck({ head: 0.1, tilt: 0.24, up: 0.6, ph: 1, str: 0.7, breath: 1.6 }), buck({ head: 0.6, tilt: 0.06, up: -1.6, ph: 2, str: 0.8, breath: 1 })] },
  death: { fps: 9, loop: false, frames: even(9).map((t) => buck({ head: 0.4 + t * 0.7, tilt: Math.sin(Math.min(1, t * 1.4) * Math.PI) * 0.16, up: -t * t * 21, fall: t, ph: 1 + t, str: 0.7 - t * 0.5, breath: 1 - t })) },
};

// ------------------------------------------------------------------ Fouisseur : la mine a gardé l'habitude de creuser
const fouisseur = {
  name: 'fouisseur', yaw: 0.5, pitch: 0.16,
  glsl: /* glsl */`
#define FLESH 28.
#define HATE 29.
#define PH uP[0]
#define RISE uP[1]
#define JAW uP[2]
#define LEAN uP[3]
#define DIRT uP[4]
#define CLAW uP[5]
#define DROOP uP[6]
vec3 path(float t){return vec3(LEAN*(t*t*20.)+sin(PH+t*4.)*1.4*t+DROOP*t*t*26.,-14.+t*(62.*RISE+4.)-DROOP*t*t*t*42.*RISE,0);}
vec2 map(vec3 p){vec2 r=vec2(1e3,0);
 // corps annelé qui sort du sol
 for(int i=0;i<10;i++){float k=float(i)/10.;vec3 a=path(k),b=path(k+.1);float w=mix(9.4,6.8,k);float d=cone2(p,a,b,w,w-.3);r=S(r,vec2(d,FLESH),.9);vec3 c=mix(a,b,.5),t=normalize(b-a);float al=dot(p-c,t);vec3 q=p-c-t*al;float ring=max(abs(al)-1.7,length(q)-w-1.15);if(q.x<1.)r=U(r,vec2(ring*.8,IRON));
  if(i>2)r=U(r,vec2(cone2(p,c+vec3(-w*.8,1,0),c+vec3(-w-4.6,4.6,0),1.6,.2),BONE));}
 vec3 e=path(1.),f=normalize(normalize(path(1.)-path(.9))+vec3(.2+max(0.,LEAN)*3.4,-DROOP,.3));
 // tête foreuse : quatre mâchoires en étoile
 {vec3 q=p-e;vec3 up=normalize(cross(vec3(0,0,1),f));q=vec3(dot(q,f),dot(q,up),q.z);r=S(r,vec2(ell(q-vec3(2,0,0),vec3(8.,8.4,8.4)),FLESH),1.5);r.x=max(r.x,-ell(q-vec3(10.,0,0),vec3(7.,5.+JAW*1.6,5.+JAW*1.6)));r=U(r,vec2(length(q-vec3(4.5,0,0))-4.2,VOID));
  for(int i=0;i<4;i++){float a=float(i)*PI*.5+.78;vec2 o=vec2(cos(a),sin(a));vec3 b0=vec3(6.,o*7.),b1=vec3(12.+JAW*.5,o*(6.6+JAW*6.5)),b2=vec3(18.-JAW*1.5,o*(1.2+JAW*8.5));r=U(r,vec2(cone2(q,b0,b1,3.1,2.4),IRON));r=U(r,vec2(cone2(q,b1,b2,2.3,.2),BONE));for(int j=0;j<2;j++){vec3 c=mix(b0,b1,.45+.5*float(j));r=U(r,vec2(cone2(q,c,c+vec3(2.6,-o*3.2),.9,.15),BONE));}}
  for(float s=-1.;s<2.;s+=2.){r=U(r,vec2(length(q-vec3(3.6,5.6,s*5.2))-1.35,HATE));r=U(r,vec2(length(q-vec3(.6,6.8,s*4.))-.95,HATE));}
 }
 // pattes de taupe
 for(float s=-1.;s<2.;s+=2.){vec3 o=path(.72)+vec3(3.,0,s*6.),k=o+vec3(8.,4.+CLAW*8.,s*4.),h=k+vec3(5.+CLAW*3.,-8.+CLAW*13.,-s*2.);if(RISE>.3){r=U(r,vec2(cone2(p,o,k,2.6,2.),FLESH));r=U(r,vec2(cone2(p,k,h,2.4,3.2),IRON));for(float j=-1.;j<2.;j++)r=U(r,vec2(cone2(p,h,h+vec3(6.,-3.+CLAW*5.,j*2.2),1.3,.2),BONE));}}
 r.x=max(r.x,-p.y);
 // monticule de terre remuée
 if(DIRT>.02){float w=11.+DIRT*6.;float d=ell(p,vec3(w,3.4+DIRT*4.4,w*.7))+(noise(p*.5+PH*.3)-.5)*3.2;d=max(d,-p.y);r=S(r,vec2(d*.8,RUIN),.4);for(int i=0;i<6;i++){float a=float(i)*1.05+.4;vec3 c=vec3(cos(a)*w*.92,1.4+hash(float(i))*1.8,sin(a)*w*.6);r=U(r,vec2(rbox(p-c,vec3(2.2,1.8,2.)*(.6+hash(float(i)+9.)*.6),.6),RUIN));}}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==IRON){L=L+.06+(noise(p*.7)-.5)*.2;}if(m==FLESH)L=L*1.1+.05+(noise(p*.8)-.5)*.2;if(m==HATE)L=.9;if(m==RUIN)L=L*1.05+.03+(noise(p*.8)-.5)*.3;}`,
};
const worm = (o) => ({ params: [o.ph ?? 0, o.rise ?? 0, o.jaw ?? 0.2, o.lean ?? 0.2, o.dirt ?? 0.5, o.claw ?? 0, o.droop ?? 0] });
fouisseur.sheet = { w: 100, h: 98, ox: 42, oy: 88, ramps: { 2: ramp('0b0708 241813 463025 6e5038 a07c54 d2b07c'), 28: ramp('12080c 3a1a1c 6b332c a05f48 d49a70 f4d0a0'), 6: ramp('0c0a0c 201c20 40383a 6e645e a69a8a d8d0b8') } };
fouisseur.anims = {
  idle: { fps: 8, loop: true, frames: range(4, (t) => worm({ ph: t * TAU, rise: 0.02, dirt: 0.35 + Math.sin(t * TAU) * 0.08 })) },
  walk: { fps: 12, loop: true, frames: range(4, (t) => worm({ ph: t * TAU, rise: 0.1, dirt: 0.75 + Math.sin(t * TAU) * 0.2, lean: 0 })) },
  wind: { fps: 12, loop: false, frames: even(4).map((t, i) => worm({ ph: i * 2, rise: 0.05 + t * 0.12, dirt: 0.6 + t * 0.5, jaw: 1, lean: 0 })) },
  bite: { fps: 18, loop: false, frames: keyed([[0, { rise: 0.2, jaw: 1.2, dirt: 1.1, lean: 0, claw: 0 }], [0.25, { rise: 1.06, jaw: 1.3, dirt: 0.9, lean: 0, claw: 1 }], [0.45, { rise: 1, jaw: 0.05, dirt: 0.8, lean: 0.1, claw: 0.6 }], [1, { rise: 0.86, jaw: 0.3, dirt: 0.6, lean: 0.3, claw: 0 }]], even(8), (o, t) => worm({ ...o, ph: t * 5 })) },
  sway: { fps: 8, loop: true, frames: range(6, (t) => worm({ ph: t * TAU, rise: 0.84 + Math.sin(t * TAU) * 0.03, jaw: 0.35 + Math.sin(t * TAU) * 0.15, lean: 0.3 })) },
  spit: { fps: 14, loop: false, frames: keyed([[0, { rise: 0.84, jaw: 0.2, lean: 0.1, claw: 0 }], [0.45, { rise: 0.9, jaw: 0.1, lean: -0.7, claw: 0.7 }], [0.6, { rise: 0.84, jaw: 1.3, lean: 0.9, claw: 0.2 }], [1, { rise: 0.84, jaw: 0.35, lean: 0.3, claw: 0 }]], even(7), (o, t) => worm({ ...o, ph: t * 4 })) },
  dive: { fps: 14, loop: false, frames: even(5).map((t) => worm({ ph: 3 + t * 5, rise: 0.84 * (1 - t), jaw: 0.4, lean: 0.3 * (1 - t), dirt: 0.6 + Math.sin(t * Math.PI) * 0.5 })) },
  hurt: { fps: 11, loop: false, frames: [worm({ rise: 0.8, jaw: 1.1, lean: -0.8, claw: 1, ph: 1 }), worm({ rise: 0.76, jaw: 0.8, lean: -0.4, claw: 0.5, ph: 2 })] },
  death: { fps: 10, loop: false, frames: even(8).map((t) => worm({ rise: 0.84 - t * 0.2, jaw: 1.2 - t * 0.6, lean: 0.2, claw: 1 - t, droop: t * 1.1, ph: t * 6 })) },
};

// ------------------------------------------------------------------ Veilleur : une statue qui prend encore son tour de garde
const veilleur = {
  name: 'veilleur', yaw: 0.5, pitch: 0.1,
  glsl: /* glsl */`
#define HATE 29.
#define PH uP[0]
#define UPY uP[1]
#define LEAN uP[2]
#define EYE_ uP[3]
#define BREAK uP[8]
#define GLOWS uP[9]
#define TURN uP[10]
vec3 HL(){return vec3(uP[4],uP[5],13.);} vec3 HR(){return vec3(uP[6],uP[7],-13.);}
vec2 part(vec3 p,vec3 c,float k){return vec2(0);}
vec3 off(float k){return BREAK*(k<.5?vec3(0):k<1.5?vec3(-17.,-34.,4.):k<2.5?vec3(25.,-61.,10.):k<3.5?vec3(16.,-18.,0.):vec3(-9.,-17.,-4.));}
vec2 fist(vec3 p,vec3 h,vec3 o,float s){vec2 r=vec2(1e3,0);vec3 e=mix(o,h,.5)+vec3(-4.,-2.,s*3.);r=U(r,vec2(cone2(p,o,e,4.6,3.6),IRON));r=U(r,vec2(cone2(p,e,h,3.8,5.),STONE));vec3 q=p-h;r=U(r,vec2(rbox(q,vec3(7.6,7.4,6.6),1.6)+(noise(p*.5)-.5)*.9,STONE));r=U(r,vec2(rbox(q-vec3(0,4.8,0),vec3(8.3,1.2,7.3),.5),GOLD));for(int i=0;i<3;i++)r=U(r,vec2(rbox(q-vec3(6.8,-1.6,-4.2+float(i)*4.2),vec3(2.2,4.2,1.7),.8),STONE));return r;}
vec2 map(vec3 p){vec2 r=vec2(1e3,0);p.y-=UPY*(1.-BREAK);
 // socle : une robe de pierre cannelée
 {vec3 q=p-off(0.);float t=clamp(q.y/34.,0.,1.),a=atan(q.z,q.x);float w=mix(13.5,8.6,smoothstep(0.,1.,t))+abs(sin(a*5.))*1.4*(1.-t*.6);float d=max(length(q.xz*vec2(1.,1.1))-w,abs(q.y-17.)-17.);d+=(noise(q*.32)-.5)*1.4;r=U(r,vec2(d*.7,STONE));r=U(r,vec2(max(length(q.xz*vec2(1.,1.1))-14.8,abs(q.y-2.)-2.),STONE));r=U(r,vec2(max(length(q.xz*vec2(1.,1.1))-10.4,abs(q.y-33.)-1.6),GOLD));}
 // buste
 vec3 b=vec3(LEAN*4.,48.,0);{vec3 q=p-b-off(1.);q.xy=rot(-LEAN*.12)*q.xy;float d=rbox(q,vec3(11.5,13.,13.5),4.5);d=max(d,-(length(q-vec3(12.,1.5,0))-6.2));d+=(noise(q*.4)-.5)*1.3;r=U(r,vec2(d*.85,STONE));r=U(r,vec2(torus((q-vec3(10.6,1.5,0)).zyx,6.6,1.),GOLD));r=U(r,vec2(length(q-vec3(8.6,1.5,0))-3.4*GLOWS,HATE));r=U(r,vec2(rbox(q-vec3(0,11.5,0),vec3(9.,2.6,18.),1.2),STONE));r=U(r,vec2(rbox(q-vec3(0,14.4,0),vec3(7.6,.8,15.),.4),GOLD));if(n_(q)>0.)r.x=r.x;}
 // tête : un disque de cadran, un œil
 {vec3 q=p-b-vec3(2.+LEAN*2.,23.5,0)-off(2.);q.xz=rot(TURN)*q.xz;q.xy=rot(-LEAN*.14)*q.xy;float d=max(length(q.yz*vec2(1.,1.06))-9.6,abs(q.x)-4.2);d=max(d,-max(length(q.yz)-7.6,3.-q.x));r=U(r,vec2(d+(noise(q*.5)-.5)*.7,STONE));r=U(r,vec2(torus(q.zyx-vec3(0,0,3.8),8.6,.9),GOLD));for(int i=0;i<8;i++){float a=float(i)*.7854;vec3 c=vec3(0,cos(a)*11.4,sin(a)*11.4);r=U(r,vec2(cone2(q,c,c*1.42,1.5,.3),GOLD));}
  float o=max(ell(q-vec3(3.2,0,0),vec3(2.4,1.+EYE_*3.4,5.6)),-length(q-vec3(5.4,0,0))+1.7);r=U(r,vec2(o,EYE_>.12?HATE:VOID));r=U(r,vec2(max(length(q.yz)-7.9,abs(q.x-2.4)-.7),VOID));}
 vec3 sh=b+vec3(0,9.5,0);{vec2 f=fist(p-off(3.),HL(),sh+vec3(0,0,15.),1.);r=U(r,f);f=fist(p-off(4.),HR(),sh+vec3(0,0,-15.),-1.);r=U(r,f);}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==STONE){L=L*1.02+(noise(p*.35)-.5)*.22;float c=crack(p*.11+1.);L-=smoothstep(.07,0.,c)*.3;if(n.y>.5&&noise(p*.2+3.)>.52)m=MOSS;}if(m==GOLD)L=L*.8;if(m==HATE)L=.55+.45*n.x;}`.replace('if(n_(q)>0.)r.x=r.x;', '').replace('vec2 part(vec3 p,vec3 c,float k){return vec2(0);}\n', ''),
};
const watch = (o) => ({ params: [o.ph ?? 0, o.up ?? 0, o.lean ?? 0, o.eye ?? 0.1, ...(o.left ?? [4, 26]), ...(o.right ?? [4, 26]), o.broken ?? 0, o.glow ?? 0.5, o.turn ?? 0] });
veilleur.sheet = { w: 136, h: 118, ox: 58, oy: 108 };
veilleur.anims = {
  sleep: { fps: 1, loop: true, frames: [watch({ eye: 0, glow: 0.05 })] },
  idle: { fps: 6, loop: true, frames: range(6, (t) => watch({ eye: 0.75, glow: 0.8 + Math.sin(t * TAU) * 0.15, up: Math.sin(t * TAU) * 0.7 + 1, left: [5, 27 + Math.sin(t * TAU) * 1.2], right: [5, 27 + Math.sin(t * TAU + 1) * 1.2], turn: Math.sin(t * TAU) * 0.1 })) },
  walk: { fps: 9, loop: true, frames: range(8, (t) => watch({ eye: 0.7, glow: 0.8, up: Math.abs(Math.sin(t * TAU)) * 3.4, lean: 0.5 + Math.sin(t * TAU) * 0.3, left: [6 + Math.sin(t * TAU) * 9, 26], right: [6 - Math.sin(t * TAU) * 9, 26] })) },
  wind: { fps: 10, loop: false, frames: even(6).map((t) => watch({ eye: 0.8, glow: 0.8 + t * 0.4, up: t * 2, lean: -t * 1.4, left: [6 - t * 10, 27 + t * 58], right: [6 - t * 8, 27 + t * 60] })) },
  slam: { fps: 16, loop: false, frames: keyed([[0, { up: 2, lean: -1.4, left: [-4, 85], right: [-2, 87] }], [0.3, { up: -1, lean: 2.6, left: [26, 8], right: [25, 9] }], [0.6, { up: 0, lean: 2.4, left: [26, 7.6], right: [25, 7.6] }], [1, { up: 0.6, lean: 0.4, left: [8, 24], right: [8, 24] }]], [0, 0.16, 0.3, 0.44, 0.6, 0.8, 1], (o) => watch({ ...o, eye: 0.8, glow: 1 })) },
  gaze: { fps: 10, loop: false, frames: even(6).map((t) => watch({ eye: 0.3 + t * 0.9, glow: 0.8 + t * 0.4, up: 2, lean: 0.3, left: [2 - t * 6, 28], right: [2 - t * 6, 28] })) },
  hurt: { fps: 10, loop: false, frames: [watch({ eye: 0.2, glow: 1.2, lean: -1.8, left: [0, 30], right: [-4, 32], turn: 0.4 }), watch({ eye: 0.3, glow: 1, lean: -0.8, left: [2, 26], right: [0, 27], turn: 0.2 })] },
  death: { fps: 10, loop: false, frames: even(9).map((t) => watch({ eye: 0.5 * (1 - t), glow: 1.4 * (1 - t), broken: t * t, left: [4, 26 - t * 8], right: [4, 26 - t * 10], lean: t })) },
};

// ------------------------------------------------------------------ Choriste : on lui a pris la voix, pas l'habitude de chanter
const choriste = {
  name: 'choriste', yaw: 0.86, pitch: 0.1,
  glsl: /* glsl */`
#define HATE 29.
#define PH uP[0]
#define ARMS uP[1]
#define MOUTH uP[2]
#define TILT uP[3]
#define FALL uP[4]
vec2 map(vec3 p){vec2 r=vec2(1e3,0);p.xy=rot(TILT)*p.xy;float drop=FALL*30.;
 // soutane à plis
 {float H=34.*(1.-FALL*.78);float t=clamp(1.-p.y/H,0.,1.),a=atan(p.z,p.x);float w=mix(5.4,11.4+FALL*7.,pow(t,.8))+sin(a*8.+PH*.5)*(.5+t*.9);float d=max(length(p.xz)-w,p.y-H);d=max(d,-p.y);r=U(r,vec2(d*.62,RED));r=U(r,vec2(max(abs(length(p.xz)-w)-.5,abs(p.y-1.6)-1.1)*.7,GOLD));}
 p.y+=drop;
 // surplis blanc, déchiré
 {float t=clamp((40.-p.y)/20.,0.,1.),a=atan(p.z,p.x);float w=mix(6.,10.2,t)+sin(a*7.+1.)*.8*t;float d=abs(length(p.xz*vec2(1.,.92))-w)-.7;d=max(d,p.y-40.);d=max(d,20.+noise(vec3(a*2.6,1.,4.))*9.-p.y);r=U(r,vec2(d*.6,BONE));}
 r=U(r,vec2(ell(p-vec3(0,37.,0),vec3(6.6,5.2,8.2)),BONE));
 // fraise plissée
 {vec3 q=p-vec3(.6,42.4,0);float a=atan(q.z,q.x);float d=max(length(q.xz)-8.4-sin(a*16.)*.5,abs(q.y+sin(a*16.)*.5)-1.3);r=U(r,vec2(d*.6,BONE));}
 // tête de porcelaine : yeux cousus, bouche grande ouverte
 {vec3 q=p-vec3(1.6,51.4,0);q.xy=rot(MOUTH*.34)*q.xy;float d=ell(q,vec3(6.6,7.8,6.));float o=ell(q-vec3(6.4,-3.2-MOUTH*.6,0),vec3(3.4,1.2+MOUTH*2.9,1.5+MOUTH*1.3));d=smax(d,-o,.4);r=U(r,vec2(d,SKIN));r=U(r,vec2(ell(q-vec3(1.,-2.6,0),vec3(4.,4.,3.6)),MOUTH>.35?HATE:VOID));
  for(float s=-1.;s<2.;s+=2.){r=U(r,vec2(caps(q,vec3(5.7,1.5,s*1.2),vec3(4.6,1.1,s*4.),.42),VOID));for(int i=0;i<3;i++){float k=float(i);vec3 c=mix(vec3(5.8,1.5,s*1.2),vec3(4.8,1.2,s*3.8),k*.45);r=U(r,vec2(caps(q,c+vec3(.2,.9,0),c+vec3(.2,-1.,0),.24),RED));}}
  float c=ell(q-vec3(-1.6,3.6,0),vec3(6.2,5.,6.3));c=max(c,-(q.y-2.));r=U(r,vec2(c,VOID));}
 // manches et mains
 for(float s=-1.;s<2.;s+=2.){vec3 sh=vec3(0,39,s*7.),el=mix(vec3(4.,30.,s*10.),vec3(-3.,37.,s*15.),ARMS),h=mix(vec3(11.4,33.,s*3.6),vec3(-3.-s*3.,54.+sin(PH+s)*.8,s*20.),ARMS);r=U(r,vec2(cone2(p,sh,el,3.,3.8),BONE));r=U(r,vec2(max(cone2(p,el,mix(el,h,.8),3.6,5.),-cone2(p,mix(el,h,.6),h,1.,4.)),BONE));r=U(r,vec2(cone2(p,mix(el,h,.7),h,1.5,1.3),SKIN));for(int f=0;f<3;f++)r=U(r,vec2(cone2(p,h,h+mix(vec3(2.4,-.6,(float(f)-1.)*1.),vec3(.8,3.4,(float(f)-1.)*1.8),ARMS),.7,.3),SKIN));}
 // antiphonaire ouvert
 if(ARMS<.5){vec3 q=p-vec3(13.6,35.,0);q.xy=rot(.5)*q.xy;for(float s=-1.;s<2.;s+=2.){vec3 k=q;k.z-=s*3.6;k.yz=rot(s*.28)*k.yz;r=U(r,vec2(rbox(k,vec3(4.4,.55,3.7),.2),WOOD));r=U(r,vec2(rbox(k-vec3(0,.8,0),vec3(3.9,.5,3.3),.2),WAX));}}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==RED)L=L*.9+(noise(p*vec3(.9,.1,.9))-.5)*.25;if(m==BONE)L=L*.86+.04+(noise(p*vec3(.7,.15,.7))-.5)*.2;if(m==SKIN){L=L*.9+.12;L-=smoothstep(.05,0.,crack(p*.16+4.))*.35;}if(m==HATE)L=.8;}`,
};
const sing = (o) => ({ params: [o.ph ?? 0, o.arms ?? 0, o.mouth ?? 0.15, o.tilt ?? 0, o.fall ?? 0] });
choriste.sheet = { w: 68, h: 80, ox: 30, oy: 72, ramps: { 20: ramp('2c2433 5f5566 a09a9c d8d2c2 fffbe8'), 9: ramp('1e1a2c 45405a 807c8c bcb8b0 ece6d2') } };
choriste.anims = {
  idle: { fps: 6, loop: true, frames: range(6, (t) => sing({ ph: t * TAU, tilt: Math.sin(t * TAU) * 0.03, mouth: 0.15 + 0.12 * Math.max(0, Math.sin(t * TAU * 2)) })) },
  walk: { fps: 9, loop: true, frames: range(6, (t) => sing({ ph: t * TAU * 2, tilt: 0.05 + Math.sin(t * TAU) * 0.05, mouth: 0.2 })) },
  wind: { fps: 10, loop: false, frames: even(6).map((t) => sing({ ph: t * 4, arms: t < 0.3 ? 0 : (t - 0.3) / 0.7, mouth: 0.1 + t * 0.3, tilt: 0.12 * t })) },
  sing: { fps: 12, loop: true, frames: range(4, (t) => sing({ ph: t * TAU, arms: 1, mouth: 0.95 + Math.sin(t * TAU) * 0.12, tilt: -0.05 })) },
  hurt: { fps: 11, loop: false, frames: [sing({ arms: 0.8, mouth: 0.8, tilt: 0.3, ph: 1 }), sing({ arms: 0.3, mouth: 0.4, tilt: 0.14, ph: 2 })] },
  death: { fps: 9, loop: false, frames: even(8).map((t) => sing({ arms: 0.7 * (1 - t), mouth: 0.9 - t * 0.8, tilt: 0.1 - t * 0.3, fall: t * t, ph: t * 5 })) },
};

// ------------------------------------------------------------------ Noyé : il ne nage pas, il marche au fond
const noye = {
  name: 'noye', yaw: 0.55, pitch: 0.12,
  glsl: /* glsl */`
#define FLESH 28.
#define HATE 29.
vec3 J(int i){return vec3(uP[i*3],uP[i*3+1],uP[i*3+2]);}
#define PH uP[36]
#define NOD uP[39]
#define GAPE uP[40]
#define SINK uP[41]
#define MELT uP[42]
vec2 map(vec3 p){vec2 r=vec2(1e3,0);p.y+=SINK;vec3 pel=J(0),che=J(1),hea=J(2);
 for(int s=0;s<2;s++){float z=s==0?3.6:-3.6;vec3 hip=pel+vec3(0,0,z),k=J(3+s*2),f=J(4+s*2);r=S(r,vec2(cone2(p,hip,k,3.8,2.4),FLESH),1.);r=S(r,vec2(cone2(p,k,f+vec3(0,2,0),2.5,2.),FLESH),1.);r=U(r,vec2(ell(p-f-vec3(2.2,1.2,0),vec3(4.8,1.7,2.4)),FLESH));}
 // ventre gonflé, dos voûté, vertèbres
 {float d=ell(p-che-vec3(-.6,-1.,0),vec3(7.,8.2,7.6));d=smin(d,ell(p-mix(pel,che,.35)-vec3(1.6,0,0),vec3(6.8,6.6,6.6)),3.);d+=(noise(p*.6)-.5)*1.1;r=S(r,vec2(d*.85,FLESH),1.);for(int i=0;i<5;i++){vec3 c=mix(pel,che,.1+float(i)*.26)+vec3(-6.2-float(i)*.25,2.,0);r=U(r,vec2(length(p-c)-1.35,BONE));}}
 // guenilles et algues
 {vec3 q=p-pel-vec3(0,3,0);float t=clamp(-q.y/13.,0.,1.),a=atan(q.z,q.x);float w=6.4+t*2.4+sin(a*6.+PH)*.7*t;float d=abs(length(q.xz)-w)-.6;d=max(d,-13.+noise(vec3(a*3.,1.,1.))*9.-q.y);d=max(d,q.y-1.);r=U(r,vec2(d*.6,BOOT));}
 for(int i=0;i<7;i++){float k=float(i);vec3 o=che+vec3(-5.+hash(k)*9.,5.-hash(k+4.)*5.,(hash(k+9.)-.5)*15.);float l=7.+hash(k+2.)*11.;r=U(r,vec2(cone2(p,o,o+vec3(-1.5+sin(PH+k)*1.4,-l,0),1.1,.25),MOSS));}
 for(int s=0;s<2;s++){float z=s==0?1.:-1.;vec3 sh=che+vec3(1.,3.,z*7.2),e=J(7+s*2),h=J(8+s*2);r=S(r,vec2(cone2(p,sh,e,2.7,1.8),FLESH),1.);r=U(r,vec2(cone2(p,e,h,2.,1.6),FLESH));for(int f=0;f<4;f++){float k=float(f)-1.5;r=U(r,vec2(cone2(p,h,h+vec3(4.8,-2.2-abs(k)*.4,k*1.7),.85,.2),BONE));}}
 // tête : mâchoire décrochée, cheveux trempés
 {vec3 q=p-hea+vec3(0,1.,0);q.xy=rot(-NOD)*q.xy;float d=ell(q,vec3(5.6,6.,5.));for(float s=-1.;s<2.;s+=2.){d=max(d,-ell(q-vec3(4.4,.8,s*2.3),vec3(2.4,1.7,1.6)));r=U(r,vec2(length(q-vec3(3.6,.8,s*2.2))-1.05,HATE));}d=max(d,-ell(q-vec3(5.4,-4.,0),vec3(3.4,1.4+GAPE*1.6,2.4)));r=S(r,vec2(d,FLESH),.6);
  r=U(r,vec2(cone2(q,vec3(-.5,-3.6,0),vec3(4.4,-6.4-GAPE*3.,0),2.7,1.7),FLESH));r=U(r,vec2(ell(q-vec3(1.4,-4.,0),vec3(2.6,3.,2.4)),VOID));
  float c=ell(q-vec3(-1.2,2.,0),vec3(6.,5.6,5.8));c=max(c,-(q.y-.6+q.x*.25));r=U(r,vec2(c,BOOT));for(int i=0;i<8;i++){float a=float(i)*.62-2.2;vec3 o=vec3(cos(a+3.14)*4.6*.8,2.6,sin(a+3.14)*5.2);float l=9.+hash(float(i))*7.;if(o.x<3.4)r=U(r,vec2(cone2(q,o,o+vec3(-.8+sin(PH+float(i))*1.,-l,o.z*.12),1.5,.3),BOOT));}}
 if(SINK>.1)r.x=max(r.x,SINK-p.y);
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==FLESH){L=L*1.04+.05+(noise(p*.6)-.5)*.24;if(noise(p*.32+8.)>.66)m=MOSS;}if(m==HATE)L=.9;if(m==BOOT)L=L*1.1+(noise(p*vec3(.8,.12,.8))-.5)*.3;}`,
};
const NK = (o) => K({ y: -5, lean: 9, headX: 3, headY: -4, nod: 0.24, glow: 0, cape: 0, tilt: 0, hands: [[13, -17, 0], [11, -18, 0]], feet: [[5, 0], [-5, 0]], ...o, grip: null });
const sunk = (gape, sink = 0) => (o, t) => { const f = stand(o, t); f.params[40] = gape; f.params[41] = sink; return f; };
noye.sheet = { w: 92, h: 68, ox: 40, oy: 60, ramps: { 28: ramp('08121f 14303c 2a5560 4f8584 8fb8a4 d4e8c4'), 16: ramp('060812 10182a 1e2c44 34506a 5a8090'), 3: ramp('0a1c22 124038 217058 46a070 9ad48a') } };
noye.anims = {
  rise: { fps: 12, loop: false, frames: even(7).map((t) => sunk(0.4, 46 * (1 - t))(NK({ hands: [[13, 6 - t * 23, 0], [11, 4 - t * 22, 0]], ph: t * 5 }))) },
  idle: { fps: 6, loop: true, frames: range(6, (t) => sunk(0.25)(NK({ y: -5 + Math.sin(t * TAU) * 0.7, ph: t * TAU }))) },
  walk: { fps: 9, loop: true, frames: range(8, (t) => sunk(0.3)(NK({ y: -5 + Math.abs(Math.sin(t * TAU)) * 1.6, lean: 9 + Math.sin(t * TAU) * 1.4, feet: [step(t, 7, 3), step(t + 0.5, 7, 3)], hands: [[12 - Math.sin(t * TAU) * 5, -17, 0], [12 + Math.sin(t * TAU) * 5, -18, 0]], ph: t * TAU }))) },
  wind: { fps: 11, loop: false, frames: keyed([[0, NK({})], [1, NK({ y: -8, lean: 1, nod: -0.3, hands: [[-6, 6, 4], [-8, 5, 0]] })]], even(5), sunk(0.9)) },
  grab: { fps: 15, loop: false, frames: keyed([[0, NK({ y: -8, lean: 1, nod: -0.3, hands: [[-6, 6, 4], [-8, 5, 0]] })], [0.35, NK({ y: -7, lean: 15, headX: 5, nod: 0.1, hands: [[23, -2, 0], [22, -4, 0]], feet: [[12, 0], [-8, 0]] })], [0.6, NK({ y: -8, lean: 15, headX: 5, nod: 0.4, hands: [[20, -13, -2], [19, -15, 2]], feet: [[12, 0], [-8, 0]] })], [1, NK({})]], even(7), sunk(1)) },
  hurt: { fps: 11, loop: false, frames: [sunk(1)(NK({ y: -4, lean: -5, nod: -0.7, headY: 0, hands: [[8, -2, 4], [4, -6, 0]] }), 1), sunk(0.6)(NK({ y: -6, lean: 2, nod: -0.2, hands: [[10, -10, 2], [8, -12, 0]] }), 2)] },
  death: { fps: 10, loop: false, frames: even(8).map((t) => sunk(1 - t * 0.5, t * t * 40)(NK({ y: -5 - t * 6, lean: 4 + t * 8, nod: t * 0.9, hands: [[10, -8 - t * 6, 3], [6, -12, 0]], ph: t * 6 }))) },
};

// ------------------------------------------------------------------ Méduse d'âme : un visage qu'on n'a pas eu le temps d'oublier
const meduse = {
  name: 'meduse', yaw: 0.95, pitch: 0.02,
  glsl: /* glsl */`
#define SPIRIT 30.
#define HATE 29.
#define PH uP[0]
#define PULSE uP[1]
#define LEN uP[2]
#define GLOWS uP[3]
#define TILT uP[4]
#define SAG uP[5]
vec2 map(vec3 p){vec2 r=vec2(1e3,0);p.y-=40.;p.xy=rot(TILT)*p.xy;float R=12.5-PULSE*2.6+SAG*3.,H=10.+PULSE*3.4-SAG*6.;
 {vec3 q=p;float a=atan(q.z,q.x);float d=ell(q,vec3(R,H,R));d=max(d,-ell(q-vec3(0,-1.8,0),vec3(R-1.4,H-1.,R-1.4)));d=max(d,-q.y-2.+sin(a*9.+PH)*1.1);
  // la cloche s'entrouvre sur le visage
  d=max(d,-ell(q-vec3(R*.8,.2,0),vec3(8.,7.2,7.4)));r=U(r,vec2(d*.7,SPIRIT));r=U(r,vec2(max(torus((q-vec3(0,-2.,0)).xzy,R-.4,.9+sin(a*9.+PH)*.4),ell(q-vec3(0,-2,0),vec3(R+3.,4.,R+3.)))*.8,FUNGUS));
  for(int i=0;i<6;i++){float b=float(i)*1.047+.5;r=U(r,vec2(max(abs(dot(q.xz,vec2(-sin(b),cos(b))))-.42,abs(ell(q,vec3(R+.4,H+.4,R+.4)))-.5)+step(q.y,-1.)*9.,FUNGUS));}}
 {vec3 q=p-vec3(4.4,-.8,0);float d=ell(q,vec3(4.6,5.8,4.6));for(float s=-1.;s<2.;s+=2.){d=max(d,-ell(q-vec3(3.6,1.,s*1.7),vec3(1.8,1.3,1.)));r=U(r,vec2(length(q-vec3(2.7,1.,s*1.7))-.8*GLOWS,HATE));}d=max(d,-ell(q-vec3(4.,-2.4,0),vec3(1.6,1.1+GLOWS*.6,.9)));r=U(r,vec2(d,BONE));}
 for(int i=0;i<9;i++){float k=float(i),b=k*.698+.2;vec3 o=vec3(cos(b)*(R-2.4),-2.,sin(b)*(R-2.4));float l=(13.+7.*hash(k))*LEN;for(int j=0;j<4;j++){float t=float(j)/4.,u=t+.25;vec3 A=o*(1.-t*.4)+vec3(sin(PH-t*4.+k)*2.6*t,-2.-l*t,0),B=o*(1.-u*.4)+vec3(sin(PH-u*4.+k)*2.6*u,-2.-l*u,0);A.y+=2.;B.y+=2.;r=U(r,vec2(cone2(p,A,B,1.1-t*.6,1.1-u*.6),mod(k,3.)<.5?FUNGUS:SPIRIT));}
  if(GLOWS>1.05)r=U(r,vec2(length(p-(o*.6+vec3(sin(PH-4.+k)*2.6,-l,0)))-1.7,FUNGUS));}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==SPIRIT)L=L*.8+.16+.2*pow(1.-abs(n.x),2.);if(m==FUNGUS)L=.4+.4*L+GLOWS*.12;if(m==HATE)L=.9;if(m==BONE)L=L*.8+.24;}`,
};
const jelly = (o) => ({ params: [o.ph ?? 0, o.pulse ?? 0, o.len ?? 1, o.glow ?? 1, o.tilt ?? 0, o.sag ?? 0] });
meduse.sheet = { w: 60, h: 72, ox: 28, oy: 64, ramps: { 30: ramp('121a4a 23367e 3f63b4 74a6dc bfe6f4'), 21: ramp('3a1a66 7a3aa8 cf6fd6 ffb4ea fff0ff', { glow: true }) } };
meduse.anims = {
  idle: { fps: 9, loop: true, frames: range(8, (t) => jelly({ ph: t * TAU, pulse: Math.max(0, Math.sin(t * TAU)), len: 1 + Math.max(0, -Math.sin(t * TAU)) * 0.16 })) },
  wind: { fps: 11, loop: false, frames: even(6).map((t) => jelly({ ph: t * 5, pulse: t * 1.6, len: 1 - t * 0.55, glow: 1 + t * 0.5 })) },
  shock: { fps: 14, loop: true, frames: range(4, (t) => jelly({ ph: t * TAU, pulse: -0.7 + Math.sin(t * TAU) * 0.3, len: 1.45, glow: 1.6 })) },
  hurt: { fps: 11, loop: false, frames: [jelly({ ph: 1, pulse: 1.4, len: 0.6, tilt: 0.5, glow: 1.3 }), jelly({ ph: 2, pulse: 0.5, len: 0.9, tilt: 0.24, glow: 1 })] },
  death: { fps: 10, loop: false, frames: even(8).map((t) => jelly({ ph: t * 6, pulse: 0.4, len: 1 + t * 0.4, tilt: t * 0.5, glow: 1 - t, sag: t * 1.2 })) },
};

// ------------------------------------------------------------------ Duelliste : la garde du palais, polie jusqu'au bout de la lame
const cut = (glsl, from, to, by) => { const a = glsl.indexOf(from), b = glsl.indexOf(to, a); return glsl.slice(0, a) + by + glsl.slice(b); };
let court = cut(KNIGHT, ' // espadon', ' return r;}', ` // rapière : une aiguille et sa coquille
 {vec3 q=p-J(8);q.xy=rot(ANG)*q.xy;q.xz=rot(TILTW)*q.xz;float t=clamp((q.x-4.)/46.,0.,1.);r=U(r,vec2(max(length(q.yz)-mix(1.3,.45,t),max(3.-q.x,q.x-50.)),BONE));r=U(r,vec2(max(abs(length(q-vec3(-1.,0,0))-4.8)-.7,1.6-q.x),GOLD));r=U(r,vec2(caps(q,vec3(-5,0,0),vec3(3,0,0),1.),BOOT));r=U(r,vec2(length(q-vec3(-6.4,0,0))-1.7,GOLD));}
`);
court = cut(court, ' // heaume fendu', ' // espadon'.length ? ' // rapière' : '', ` // masque de cour, tricorne et plume
 {vec3 q=p-hea;q.xy=rot(-NOD)*q.xy;float d=ell(q,vec3(4.9,6.2,4.6));r=U(r,vec2(d,VOID));float m=ell(q-vec3(.8,-.2,0),vec3(4.9,6.,4.5));m=max(m,-(q.x-1.2));for(float s=-1.;s<2.;s+=2.)m=max(m,-ell(q-vec3(5.,1.,s*1.9),vec3(2.4,.8,1.2)));m=max(m,-(abs(q.y+3.-q.z*q.z*.12)-.35)-step(abs(q.z),2.6)*0.-step(2.6,abs(q.z))*9.);r=U(r,vec2(m,WAX));for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(length(q-vec3(3.7,1.,s*1.9))-.95*GLOWS,HATE));
  vec3 h=q-vec3(-.4,5.2,0);float a=atan(h.z,h.x);float R=9.4+cos(a*3.)*1.6;float b=max(length(h.xz)-R,abs(h.y-smoothstep(4.,9.,length(h.xz))*3.4+cos(a*3.)*.8)-.8);r=U(r,vec2(b*.6,RED));r=U(r,vec2(ell(h-vec3(0,1.6,0),vec3(5.,3.8,5.)),RED));r=U(r,vec2(max(abs(length(h.xz)-R)-.5,abs(h.y-3.3+cos(a*3.)*.8)-.8)*.6,GOLD));
  vec3 a0=vec3(-2,3.,-3.),a1=vec3(-9.,8.+sin(PH)*.6,-4.),a2=vec3(-17.,3.+sin(PH+1.)*1.4,-5.);r=U(r,vec2(cone2(h,a0,a1,1.,2.1),WAX));r=U(r,vec2(cone2(h,a1,a2,2.1,.4),WAX));}
`);
court = court.replace('r=U(r,vec2(cone2(p,sh+vec3(0,4.4,z*2.),sh+vec3(-1.6,10.,z*4.),1.3,.2),BONE));', 'r=U(r,vec2(torus((p-e-vec3(0,1.,0)).xzy,2.9,.5),GOLD));')
  .replace('vec3(5.6,4.8,5.2)', 'vec3(4.4,4.,4.2)').replace('vec3(6.4,4.6,5.8)', 'vec3(5.,3.8,4.6)').replaceAll('3.9,3.1),IRON', '3.,2.3),CLOAK').replace('3.3,2.5),IRON', '2.6,1.9),IRON').replace('if(m==BONE&&q.x>4.5&&abs(q.y)<5.){m=IRON;L=L*.45+.42;if(abs(q.y)<1.1&&q.x<36.)L-=.24;L-=max(0.,noise(p*.5)-.55)*.7;}', 'if(m==BONE)L=L*.5+.5;if(m==WAX)L=L*.8+.2;').replace('vec3(7.6,8.2,8.6)', 'vec3(6.4,8.,7.4)').replace('-(length(q-vec3(0,-.4,0))-4.4)', '-(length(q-vec3(0,-.4,0))-4.4)');
const duelliste = { name: 'duelliste', yaw: 0.6, pitch: 0.08, glsl: court };
const EG = K({ y: -2, lean: 2, nod: 0.04, feet: [[8, 0], [-7, 0]], hands: [[13, -4, 0], [-8, 7, 0]], ang: 14, cape: 0.2, grip: null });
const TAUNT = K({ y: 0.6, lean: -1, nod: -0.12, feet: [[4, 0], [-4, 0]], hands: [[8, 6, 0], [-7, -5, 0]], ang: 82, cape: 0, grip: null });
const COIL = K({ y: -6, lean: -5, nod: 0.12, feet: [[7, 0], [-9, 0]], hands: [[-2, -3, 2], [-9, 9, 0]], ang: 2, cape: 0, grip: null });
const LUNGE = K({ y: -8, lean: 12, headX: 2, nod: 0.06, feet: [[18, 0], [-14, 0]], hands: [[17, -1, 0], [-14, 6, 0]], ang: 0, cape: 1.1, grip: null });
const PARRY = K({ y: -2, lean: -3, nod: 0, feet: [[7, 0], [-6, 0]], hands: [[11, 2, -4], [-7, 4, 0]], ang: 108, cape: 0, grip: null });
const FLASH = K({ y: -3, lean: 7, nod: 0.06, feet: [[11, 0], [-8, 0]], hands: [[15, -8, 0], [-9, 8, 0]], ang: -48, cape: 0.7, grip: null });
duelliste.sheet = { w: 150, h: 92, ox: 58, oy: 80, ramps: { 6: ramp('0c0a14 1e1a2a 3c3446 6e6272 a89a9e e2d6c8'), 7: ramp('1a0a1c 3a1230 6a1c40 a8324c dc6a52 ffc28a'), 5: ramp('24130a 7d4a1a b87c2c edbc50 fff2b8') } };
duelliste.anims = {
  idle: { fps: 8, loop: true, frames: range(8, (t) => stand({ ...EG, y: -2 + Math.sin(t * TAU) * 0.8, ang: EG.ang + Math.sin(t * TAU) * 0.08, ph: t * TAU })) },
  walk: { fps: 11, loop: true, frames: range(6, (t) => stand({ ...EG, y: -2 + Math.abs(Math.sin(t * Math.PI)) * 1.6, feet: [[8 + Math.max(0, Math.sin(t * TAU)) * 5, Math.max(0, Math.sin(t * TAU)) * 2.4], [-7 + Math.max(0, -Math.sin(t * TAU)) * 5, Math.max(0, -Math.sin(t * TAU)) * 2]], ph: t * TAU, cape: 0.4 })) },
  salute: { fps: 9, loop: false, frames: keyed([[0, EG], [0.4, TAUNT], [0.75, TAUNT], [1, EG]], even(8), stand) },
  wind: { fps: 13, loop: false, frames: keyed([[0, EG], [1, COIL]], even(5), stand) },
  lunge: { fps: 18, loop: false, frames: keyed([[0, COIL], [0.25, LUNGE], [0.65, LUNGE], [1, EG]], [0, 0.12, 0.25, 0.45, 0.65, 0.85, 1], stand) },
  parry: { fps: 14, loop: false, frames: keyed([[0, EG], [1, PARRY]], even(4), stand) },
  riposte: { fps: 19, loop: false, frames: keyed([[0, PARRY], [0.3, FLASH], [0.6, LUNGE], [0.8, LUNGE], [1, EG]], even(8), stand) },
  hop: { fps: 13, loop: false, frames: keyed([[0, EG], [0.5, K({ y: 5, lean: -4, feet: [[8, 6], [-3, 8]], hands: [[12, 0, 0], [-9, 9, 0]], ang: 24, cape: -0.5, grip: null })], [1, EG]], even(5), stand) },
  hurt: { fps: 11, loop: false, frames: [stand(K({ y: -1, lean: -7, nod: -0.4, feet: [[7, 0], [-6, 0]], hands: [[6, 4, 2], [-9, -2, 0]], ang: 60, grip: null }), 1), stand(K({ y: -2, lean: -3, nod: -0.1, feet: [[7, 0], [-6, 0]], hands: [[9, -2, 1], [-8, 2, 0]], ang: 30, grip: null }), 2)] },
  death: { fps: 10, loop: false, frames: keyed([[0, K({ y: -1, lean: -7, nod: -0.4, hands: [[6, 4, 2], [-9, -2, 0]], ang: 60, grip: null })], [0.4, K({ y: -9, lean: 2, nod: 0.3, feet: [[8, 0], [-8, 0]], hands: [[9, -9, 2], [6, -8, 0]], ang: -70, grip: null })], [0.7, K({ y: -11, lean: 6, nod: 0.7, headY: -2, feet: [[9, 0], [-9, 0]], hands: [[11, -13, 2], [8, -12, 0]], ang: -20, glow: 0.4, grip: null })], [1, K({ y: -15, lean: 10, nod: 1.1, headX: 3, headY: -7, feet: [[9, 0], [-10, 0]], hands: [[12, -15, 2], [9, -14, 0]], ang: -4, glow: 0, grip: null })]], even(9), stand) },
};

export const WORLD_FOES = { phalene, brame, fouisseur, veilleur, choriste, noye, meduse, duelliste };
