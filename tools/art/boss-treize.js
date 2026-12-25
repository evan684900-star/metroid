// Les cinq gardiens de la treizième heure : ceux qui avaient élevé une enfant, et celui
// qui a oublié qu'il était son père.
import { ramp } from './ramps.js';
import { TAU, deg, range, keyed, even, step, stand, K } from './poses.js';
import { KNIGHT } from './knight-glsl.js';

const cut = (glsl, from, to, by) => { const a = glsl.indexOf(from), b = glsl.indexOf(to, a); if (a < 0 || b < 0) throw new Error(`introuvable : ${from}`); return glsl.slice(0, a) + by + glsl.slice(b); };
/** Agrandit un volume sans toucher à ses proportions. */
const bigger = (glsl, k) => glsl.replace('vec2 map(vec3 p){', 'vec2 small(vec3 p){').replace('void surface(vec3 p,', 'void skin(vec3 p,')
  + `\nvec2 map(vec3 p){vec2 r=small(p/${k.toFixed(2)});return vec2(r.x*${k.toFixed(2)},r.y);}\nvoid surface(vec3 p,vec3 n,inout float m,inout float L){skin(p/${k.toFixed(2)},n,m,L);}`;
const RIG = /* glsl */`
#define HATE 29.
vec3 J(int i){return vec3(uP[i*3],uP[i*3+1],uP[i*3+2]);}
#define PH uP[36]
#define ANG uP[37]
#define TILTW uP[38]
#define NOD uP[39]
#define X1 uP[40]
#define GLOWS uP[41]
#define CAPE uP[42]
`;

// ------------------------------------------------------------------ La Nourrice : une montagne de linge propre, et deux bras pour tenir
const nourrice = {
  name: 'nourrice', yaw: 0.62, pitch: 0.05,
  glsl: /* glsl */`
#define PH uP[0]
#define SWING uP[1]
#define NOD uP[2]
#define PUFF uP[3]
#define LIFT uP[4]
#define FALL uP[5]
#define LOOK uP[12]
#define CRY uP[13]
vec3 HL(){return vec3(uP[6],uP[7],uP[8]);} vec3 HR(){return vec3(uP[9],uP[10],uP[11]);}
vec2 arm(vec3 p,vec3 o,vec3 h,float s){vec2 r=vec2(1e3,0);vec3 e=mix(o,h,.5)+vec3(-4.,-8.,s*8.);
 // manche bouffante, poignet serré, gant blanc
 float d=cone2(p,o,mix(o,e,.8),8.4,6.);d+=sin(atan(p.z-o.z,p.y-o.y)*6.)*.5;r=U(r,vec2(d*.85,CLOAK));r=U(r,vec2(cone2(p,e,h,4.,3.),CLOAK));vec3 v=normalize(h-e);r=U(r,vec2(max(length(p-h+v*2.)-4.4,abs(dot(p-h+v*2.,v))-1.4),WAX));
 r=U(r,vec2(ell(p-h-v*3.,vec3(4.2,3.8,3.4)),WAX));for(int i=0;i<4;i++){float k=float(i)-1.5;vec3 a=h+v*5.+vec3(0,k*1.7,k*1.2);r=U(r,vec2(caps(p,a,a+v*5.+vec3(1.,-1.6,0),1.15),WAX));}return r;}
vec2 map(vec3 p){vec2 r=vec2(1e3,0);p.y-=LIFT;p.xy-=vec2(0,96.);p.xy=rot(SWING)*p.xy;p.xy+=vec2(0,96.);
 // la jupe : un ballon de toile, gonflé par en dessous
 {float t=clamp((66.-p.y)/58.,0.,1.),a=atan(p.z,p.x);vec3 q=p;q.x+=sin(PH-t*3.)*3.*t*t;float w=mix(8.,31.+PUFF*9.,pow(sin(t*1.5),.8))-smoothstep(.82,1.,t)*(9.-PUFF*6.);w+=sin(a*9.+sin(p.y*.1)*1.2)*1.5*t+sin(a*4.-PH)*1.6*t;w*=1.-FALL*.12*t;float d=max(length(q.xz*vec2(1.,1.06))-w,max(p.y-66.,8.+sin(a*9.)*1.6+sin(a*3.+PH)*2.-p.y));d=smax(d,-(max(length(q.xz)-w+3.,p.y-30.)),1.);r=U(r,vec2(d*.5,CLOAK));
  // tablier amidonné, bretelles, poche, et ce qu'elle y a gardé
  float b=max(abs(length(q.xz*vec2(1.,1.06))-w-.9)-.6,abs(a+sin(p.y*.05)*.05)*max(w,8.)-10.-t*9.);b=max(b,max(p.y-67.,14.+sin(a*14.)*1.4-p.y));r=U(r,vec2(b*.5,WAX));vec3 s=vec3(w+1.8,40.,sin(PH)*.3);r=U(r,vec2(max(abs(length(q.xz*vec2(1.,1.06))-w-1.8)-.7,max(abs(p.y-38.)-5.,abs(a)*w-6.))*.5,BONE));r=U(r,vec2(ell(p-vec3(w-1.,45.,1.),vec3(2.6,4.6,2.4)),RED));r=U(r,vec2(length(p-vec3(w+.4,50.6,1.))-2.4,SKIN));
  // jupons
  for(int i=0;i<2;i++){float k=float(i);float ww=w-3.-k*3.5+sin(a*13.+k*2.)*1.4;r=U(r,vec2(max(abs(length(q.xz)-ww)-.7,max(p.y-15.,3.+k*-3.+sin(a*13.+k)*1.8+sin(PH+a*2.)*1.4-p.y))*.5,k<.5?WAX:ROSE));}
  for(float z=-1.;z<2.;z+=2.){vec3 f=vec3(4.+sin(PH+z)*2.,-3.+cos(PH+z)*1.5,z*7.);r=U(r,vec2(cone2(p,vec3(2.,14.,z*6.),f,3.2,2.4),WAX));r=U(r,vec2(ell(p-f-vec3(2.6,-1.,0),vec3(5.4,2.4,2.8)),BOOT));}}
 // buste et col
 vec3 che=vec3(1.,76.,0);{float d=ell(p-che,vec3(9.6,13.,11.4));d=smin(d,ell(p-che-vec3(5.,1.,0),vec3(7.4,7.,10.)),4.);r=U(r,vec2(d,CLOAK));for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(max(abs(ell(p-che,vec3(10.4,13.8,12.2)))-.6,abs(p.z-s*5.2)-1.5),WAX));for(int i=0;i<3;i++)r=U(r,vec2(length(p-che-vec3(11.8-float(i)*.3,4.-float(i)*4.,0))-1.,GOLD));vec3 q=p-che-vec3(1.,11.6,0);float a=atan(q.z,q.x);r=U(r,vec2((max(abs(length(q.xz)-9.-sin(a*10.)*.8)-1.4,abs(q.y+length(q.xz)*.16)-1.4))*.6,WAX));}
 // la tête : un visage de toile cousue, sous la cornette
 {vec3 q=p-vec3(3.,99.,0);q.xz=rot(LOOK)*q.xz;q.xy=rot(-NOD)*q.xy;r=U(r,vec2(ell(q,vec3(8.,9.4,7.8)),SKIN));for(float s=-1.;s<2.;s+=2.){vec3 e=q-vec3(7.2,1.,s*3.2);r=U(r,vec2(max(abs(length(e.yz-vec2(CRY*-.6,0))-1.7)-.36,max(abs(e.x)-1.4,e.y*(CRY>.5?1.:-1.)-.5)),VOID));r=U(r,vec2(ell(q-vec3(6.4,-2.6,s*4.4),vec3(1.4,1.2,1.5)),RED));if(CRY>.5)r=U(r,vec2(ell(q-vec3(7.6,-3.4-fract(PH*.3)*3.,s*3.4),vec3(.9,1.7,.8)),RUNE));}
  r=U(r,vec2(max(abs(length((q-vec3(6.6,-4.2,0)).yz+vec2(-1.6,0))-2.2)-.34,max(abs(q.x-7.)-1.6,q.y+4.4)),VOID));
  // cornette : deux ailes de drap raide
  float c=ell(q-vec3(-1.6,2.4,0),vec3(9.4,10.4,9.2));c=max(c,-ell(q-vec3(8.,-1.6,0),vec3(9.6,10.,7.8)));r=U(r,vec2(c,WAX));for(float s=-1.;s<2.;s+=2.){vec3 w=q-vec3(-1.,8.,s*6.);float f=sin(PH*1.+.6)*.12+PUFF*.2;w.yz=rot(s*(-.34-f))*w.yz;float u=clamp(w.z*s/30.,0.,1.);w.y-=u*u*9.-sin(u*3.1)*3.;float d=max(max(abs(w.y+abs(w.x)*.32)-1.1,abs(w.x+u*3.)-10.5*(1.-u*u*.55)),max(-w.z*s,w.z*s-30.));r=U(r,vec2(d*.6,WAX));}
  r=U(r,vec2(cone2(q,vec3(0,9.,0),vec3(-3.,16.,0),4.,1.4),WAX));}
 r=U(r,arm(p,che+vec3(0,7.,11.),HL(),1.));r=U(r,arm(p,che+vec3(0,7.,-11.),HR(),-1.));
 // un trousseau de clefs et un battoir à linge
 {vec3 q=p-HL()-vec3(4.,0,0);vec3 d=normalize(HL()-che);q.xy=rot(atan(d.y,d.x)+.2)*q.xy;r=U(r,vec2(cone2(q,vec3(-9.,0,0),vec3(16.,0,0),1.3,1.5),WOOD));vec3 b=q-vec3(27.,0,0);float e=rbox(b,vec3(11.,7.6,1.),.8);for(int i=0;i<3;i++)for(int j=0;j<2;j++)e=max(e,-(length(b.xy-vec2(float(i)*6.4-6.4,float(j)*6.-3.))-1.5));r=U(r,vec2(e,WOOD));}
 for(int i=0;i<4;i++){float k=float(i);vec3 o=vec3(8.-k*1.4,58.-k*2.5,13.+k*.6);r=U(r,vec2(caps(p,o,o+vec3(1.+sin(PH+k),-6.,1.),.6),GOLD));r=U(r,vec2(torus((p-o-vec3(1.+sin(PH+k),-8.,1.)).xzy,1.6,.5),GOLD));}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==WAX){L=L*.86+.12;float f=noise(p*vec3(.35,.06,.35));L-=smoothstep(.55,.8,f)*.18;}if(m==CLOAK){L=L*1.02+.03;L+=(noise(p*vec3(.3,.05,.3))-.5)*.26;}if(m==SKIN){L=L*.7+.28;if(abs(p.z)<.5&&fract(p.y*.6)<.5)L-=.24;}if(m==RED)L=L*.8+.14;}`,
};
const nurse = (o) => { const [a, b] = [o.left ?? [18, 58, 15], o.right ?? [17, 56, -15]]; return { params: [o.ph ?? 0, o.swing ?? 0, o.nod ?? 0, o.puff ?? 0, o.lift ?? 0, o.fall ?? 0, ...a, ...b, o.look ?? 0, o.cry ?? 0] }; };
const nurseT = (o, t) => nurse({ ...o, ph: t * 6 });
const N0 = { swing: 0, nod: 0.08, puff: 0.1, lift: 6, fall: 0, left: [18, 58, 15], right: [17, 56, -15] };
const NUP = { ...N0, nod: -0.24, puff: 0.5, lift: 12, left: [8, 108, 20], right: [4, 104, -20] };
const NDOWN = { ...N0, nod: 0.34, puff: 0.9, lift: 4, left: [34, 50, 14], right: [30, 48, -14] };
nourrice.sheet = { w: 188, h: 176, ox: 84, oy: 160, ramps: { 8: ramp('0b1228 16264a 28477a 4a78a8 86b4cc cfe6e4'), 20: ramp('5a4450 9a7c78 d4b8a0 f4e2c6 fffaea'), 17: ramp('2a2c48 5c6484 9aa6b8 d2dcdc f6faf0 ffffff'), 23: ramp('4c2440 8a4664 cc7c8c f4b8b0 ffe4d4') } };
nourrice.anims = {
  sleep: { fps: 5, loop: true, frames: range(6, (t) => nurse({ ...N0, lift: 2, nod: 0.4, ph: t * TAU, swing: Math.sin(t * TAU) * 0.04 })) },
  rise: { fps: 9, loop: false, frames: keyed([[0, { ...N0, lift: 2, nod: 0.4 }], [0.5, { ...N0, lift: 4, nod: 0.2, puff: 0.6 }], [1, { ...N0, puff: 0.2 }]], even(7), nurseT) },
  idle: { fps: 9, loop: true, frames: range(10, (t) => nurse({ ...N0, ph: t * TAU, swing: Math.sin(t * TAU) * 0.05, lift: 6 + Math.sin(t * TAU) * 2, puff: 0.12 + Math.sin(t * TAU + 1) * 0.1 })) },
  wind: { fps: 12, loop: false, frames: keyed([[0, N0], [1, NUP]], even(6), nurseT) },
  beat: { fps: 17, loop: false, frames: keyed([[0, NUP], [0.3, { ...NDOWN, left: [40, 72, 14] }], [0.45, NDOWN], [1, N0]], even(8), nurseT) },
  swing: { fps: 14, loop: true, frames: range(6, (t) => nurse({ ...N0, ph: t * TAU, puff: 0.6, nod: 0.1, left: [30, 74, 24], right: [28, 70, -24] })) },
  blow: { fps: 12, loop: true, frames: range(4, (t) => nurse({ ...N0, ph: t * TAU, puff: 1 + Math.sin(t * TAU) * 0.2, lift: 12, nod: -0.1, left: [22, 40, 26], right: [20, 38, -26] })) },
  hush: { fps: 9, loop: true, frames: range(4, (t) => nurse({ ...N0, ph: t * TAU, nod: 0.12, left: [15, 88 + Math.sin(t * TAU), 4], right: [16, 60, -18] })) },
  roar: { fps: 10, loop: false, frames: keyed([[0, N0], [0.4, { ...N0, nod: 0.3, puff: -0.2, left: [12, 60, 12], right: [12, 60, -12] }], [1, { ...NUP, puff: 1.1 }]], even(7), nurseT) },
  hurt: { fps: 11, loop: false, frames: [nurse({ ...N0, swing: 0.16, nod: -0.3, cry: 1, ph: 1, left: [10, 70, 20] }), nurse({ ...N0, swing: 0.08, nod: -0.1, cry: 1, ph: 2 })] },
  kneel: { fps: 9, loop: false, frames: keyed([[0, { ...N0, cry: 1 }], [1, { ...N0, lift: -6, nod: 0.44, cry: 1, left: [16, 84, 6], right: [15, 84, -6] }]], even(5), (o, t) => nurseT({ ...o, cry: 1 }, t)) },
  death: { fps: 7, loop: false, frames: keyed([[0, { ...N0, swing: 0.1, nod: -0.3 }], [0.4, { ...N0, lift: -4, nod: 0.3, left: [16, 84, 6], right: [15, 84, -6] }], [1, { ...N0, lift: -12, puff: -0.4, fall: 1, nod: 0.6, left: [20, 48, 6], right: [19, 48, -6] }]], even(12), (o, t) => nurseT({ ...o, cry: t < 0.7 ? 1 : 0 }, t)) },
};

// ------------------------------------------------------------------ L'Horloger : il s'est mis dans sa plus belle horloge
let clock = cut(KNIGHT, ' // buste bombé', ' r=U(r,vec2(torus((p-pel-vec3(0,2.4,0)).xzy,5.,1.4),BOOT));', ` // une caisse d'horloge, vitrée ; le balancier lui sert de cœur
 {vec3 q=p-che-vec3(0,-1.,0);float d=rbox(q,vec3(7.6,13.,7.8),.8);d=max(d,-rbox(q-vec3(6.,-2.6,0),vec3(5.4,8.6,5.4),.4));r=U(r,vec2(d,WOOD));for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(rbox(q-vec3(0,s*12.6,0),vec3(8.8,1.1,9.),.4),GOLD));r=U(r,vec2(max(rbox(q-vec3(7.4,-2.6,0),vec3(.8,9.4,6.2),.3),-rbox(q-vec3(7.4,-2.6,0),vec3(3.,8.,4.8),.2)),GOLD));
  float a=sin(PH)*.42;vec3 b=q-vec3(5.4,5.4,0);b.yz=rot(a)*b.yz;r=U(r,vec2(max(length(b.xz)-.5,abs(b.y+5.6)-5.8),GOLD));r=U(r,vec2(ell(b-vec3(0,-11.6,0),vec3(1.1,2.9,2.9)),GLOWS>.6?HATE:BRONZE));r=U(r,vec2(rbox(q-vec3(1.6,-2.6,0),vec3(1.,8.8,5.6),.2),VOID));
  // fronton et boules
  float w=max(abs(q.x)-7.,max(abs(q.z)-9.+max(0.,q.y-13.)*1.5,abs(q.y-15.5)-2.6));r=U(r,vec2(w*.7,WOOD));for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(length(q-vec3(4.,16.4,s*7.4))-1.7,GOLD));
  // engrenages au dos
  for(int i=0;i<3;i++){float k=float(i);vec3 g=q-vec3(-9.4-k*.8,6.-k*7.,(k-1.)*4.);float t=atan(g.y,g.z)+PH*(mod(k,2.)<.5?.5:-.5);float gr=6.4-k*1.1;r=U(r,vec2(max(length(g.yz)-gr-step(0.,sin(t*10.))*1.1,abs(g.x)-.9)*.7,k<1.5?BRONZE:VERDI));}}
`);
clock = cut(clock, ' // tabard en lambeaux', ' // cape', ' // tablier de cuir\n {vec3 q=p-pel-vec3(0,1.,0);float t=clamp(-q.y/15.,0.,1.);float d=max(abs(q.x-5.6-t*1.4+abs(q.z)*.24+sin(PH-t*3.)*t)-.6,max(abs(q.z)-5.-t*1.6,abs(q.y+7.)-8.));r=U(r,vec2(d*.7,BOOT));for(int i=0;i<3;i++)r=U(r,vec2(caps(q,vec3(6.6,-3.,float(i)*3.-3.),vec3(7.4,-9.-hash(float(i))*3.,float(i)*3.-3.),.7),IRON));}\n');
clock = cut(clock, ' // cape', ' // épaulières et bras', ' // queue-de-pie\n for(float s=-1.;s<2.;s+=2.){vec3 q=p-pel-vec3(-5.,6.,s*3.4);float t=clamp(-q.y/26.,0.,1.);q.x+=t*(3.+CAPE*8.)+sin(PH-t*4.+s)*1.2*t;float d=rbox(vec3(q.x,q.y+13.,q.z),vec3(.8,13.,3.4*(1.-t*.7)+.4),.3);r=U(r,vec2(d*.55,RED));}\n');
clock = cut(clock, ' // épaulières et bras', ' // heaume fendu', ` // manches à revers et mains de laiton
 for(int s=0;s<2;s++){float z=s==0?1.:-1.;vec3 sh=che+vec3(0,3.6,z*8.8),e=J(7+s*2),h=J(8+s*2);r=U(r,vec2(ell(p-sh,vec3(4.2,4.,4.2)),RED));r=U(r,vec2(cone2(p,sh,e,3.2,2.4),RED));r=U(r,vec2(cone2(p,e,mix(e,h,.55),2.7,3.3),RED));r=U(r,vec2(cone2(p,mix(e,h,.5),h,2.,1.6),WAX));r=U(r,vec2(length(p-e)-2.4,BRONZE));r=U(r,vec2(length(p-h)-2.3,BRONZE));vec3 v=normalize(h-e);for(int i=0;i<3;i++){float k=float(i)-1.;r=U(r,vec2(caps(p,h+vec3(0,k,k),h+v*4.6+vec3(0,k*1.6,k),.7),GOLD));}}
`);
clock = cut(clock, ' // heaume fendu', ' // espadon', ` // un cadran pour visage, trois loupes, et de la fumée de cheveux
 {vec3 q=(p-hea-vec3(1.,4.6,0))/1.22;q.xz=rot(.62)*q.xz;q.xy=rot(-NOD)*q.xy;r=U(r,vec2(cone2(p,che+vec3(0,14.,0),hea,2.2,2.),BRONZE));float d=max(length(q.yz)-8.,abs(q.x)-2.8);r=U(r,vec2(d,BRONZE));r=U(r,vec2(max(length(q.yz)-7.,abs(q.x-2.6)-.6),WAX));r=U(r,vec2(max(abs(length(q.yz)-7.6)-.9,abs(q.x-2.6)-1.2),GOLD));
  for(int i=0;i<12;i++){float a=float(i)*.5236;r=U(r,vec2(rbox(q-vec3(3.2,cos(a)*5.6,sin(a)*5.6),vec3(.4,.5,.5),.1),VOID));}
  {vec3 h=q-vec3(3.6,0,0);vec3 g=h;g.yz=rot(PH*.5)*g.yz;r=U(r,vec2(cone2(g,vec3(0),vec3(0,4.4,0),.7,.35),VOID));g=h;g.yz=rot(PH*.08+2.)*g.yz;r=U(r,vec2(cone2(g,vec3(0),vec3(0,3.,0),.9,.5),VOID));}
  vec3 e=q-vec3(5.,2.,2.8);r=U(r,vec2(max(abs(length(e.yz)-2.4)-.6,abs(e.x)-2.2),GOLD));r=U(r,vec2(length(e)-1.9*GLOWS,HATE));e=q-vec3(5.6,5.4,4.6);e.xy=rot(-.7)*e.xy;r=U(r,vec2(max(abs(length(e.yz)-1.9)-.5,abs(e.x)-1.6),BRONZE));r=U(r,vec2(max(length(e.yz)-1.5,abs(e.x)-.5),GLASS));
  for(int i=0;i<7;i++){float k=float(i),a=1.2+k*.5;vec3 o=vec3(-1.4,sin(a)*6.4,cos(a)*7.);r=U(r,vec2(cone2(q,o,o+vec3(-6.-hash(k)*3.,sin(a)*4.+sin(PH+k)*.8,cos(a)*4.),2.3,.5),WAX));}
  r=U(r,vec2(cone2(q,vec3(3.6,-2.6,1.),vec3(5.,-5.6,6.),1.2,.3),WAX));r=U(r,vec2(cone2(q,vec3(3.6,-2.6,-1.),vec3(5.,-5.6,-6.),1.2,.3),WAX));}
`);
clock = cut(clock, ' // espadon', ' return r;}', ` // la grande aiguille
 {vec3 q=p-J(8);q.xy=rot(ANG)*q.xy;q.xz=rot(TILTW)*q.xz;r=U(r,vec2(cone2(q,vec3(-16.,0,0),vec3(38.,0,0),1.1,1.3),BONE));vec3 b=q-vec3(43.,0,0);float w=5.*(1.-clamp((q.x-40.)/24.,0.,1.))*smoothstep(33.,41.,q.x);r=U(r,vec2(max(max(abs(q.y)-w,abs(q.z)-1.+abs(q.y)*.16),max(33.-q.x,q.x-64.))*.6,BONE));r=U(r,vec2(max(abs(length(q.xy-vec2(28.,0))-4.)-1.,abs(q.z)-1.),GOLD));r=U(r,vec2(max(abs(length(q.xy-vec2(-18.,0))-3.4)-1.1,abs(q.z)-1.),GOLD));}
`);
clock = clock.replace('if(m==RED){', 'if(m==WAX)L=L*.55+.42;if(m==RED){');
const horloger = { name: 'horloger', yaw: 0.6, pitch: 0.08, glsl: bigger(clock, 1.36) };
const HC = K({ hands: [[7, -5, 0], [3, -8, 0]], ang: 62, grip: -9 });
const HCOIL = K({ y: -3, lean: -4, nod: 0.12, feet: [[6, 0], [-8, 0]], hands: [[-7, -4, 0], [2, -4, 0]], ang: 2, grip: 11 });
const HPIKE = K({ y: -5, lean: 9, nod: 0.1, feet: [[15, 0], [-10, 0]], hands: [[15, -3, 0], [5, -3, 0]], ang: 0, grip: -10, cape: 1.2 });
const HBACK = K({ y: -2, lean: -4, nod: 0, feet: [[6, 0], [-7, 0]], hands: [[-8, 3, 4], [0, 0, 0]], ang: 160, grip: 10 });
const HWIDE = K({ y: -3, lean: 7, nod: 0.14, feet: [[11, 0], [-8, 0]], hands: [[14, -6, 0], [6, -4, 0]], ang: -6, grip: -10, cape: 1 });
const HUP = K({ y: 1, lean: -2, nod: -0.4, feet: [[5, 0], [-5, 0]], hands: [[2, 17, 0], [-8, -4, 0]], ang: 92, grip: null, glow: 1.3 });
const HKNEEL = K({ y: -11, lean: 4, nod: 0.5, headY: -1, feet: [[8, 0], [-9, 0]], hands: [[11, -2, 0], [7, -6, 0]], ang: 80, grip: null, glow: 0.4 });
horloger.sheet = { w: 236, h: 178, ox: 96, oy: 142, ramps: { 7: ramp('0a1a1e 12363a 1f5a58 3c8a7c 7cc0a0 d0ecc0'), 6: ramp('0c0a12 1e1a24 3a3036 645248 9a8060 d8bc84'), 11: ramp('180a14 3a1822 6a3028 9c5432 cc8648 f0c47c'), 17: ramp('3a2c3c 7c6660 bca88c e8dab4 fffbea') } };
horloger.anims = {
  sleep: { fps: 3, loop: true, frames: [stand({ ...HKNEEL, glow: 0 })] },
  rise: { fps: 9, loop: false, frames: keyed([[0, { ...HKNEEL, glow: 0 }], [0.5, { ...HKNEEL, nod: 0, glow: 1 }], [1, HC]], even(7), stand) },
  idle: { fps: 8, loop: true, frames: range(8, (t) => stand({ ...HC, y: Math.sin(t * TAU) * 0.5 - 0.4, nod: Math.round(t * 4) % 2 ? 0.05 : -0.03, ph: t * TAU })) },
  walk: { fps: 11, loop: true, frames: range(8, (t) => stand({ ...HC, y: Math.abs(Math.sin(t * TAU)) * 1.2 - 1, lean: 2, feet: [step(t, 8, 5), step(t + 0.5, 8, 5)], ph: t * TAU, cape: 0.3 })) },
  coil: { fps: 13, loop: false, frames: keyed([[0, HC], [1, HCOIL]], even(5), stand) },
  pike: { fps: 18, loop: false, frames: keyed([[0, HCOIL], [0.25, HPIKE], [0.65, HPIKE], [1, HC]], [0, 0.12, 0.25, 0.45, 0.65, 0.84, 1], stand) },
  draw: { fps: 12, loop: false, frames: keyed([[0, HC], [1, HBACK]], even(5), stand) },
  reap: { fps: 18, loop: false, frames: keyed([[0, HBACK], [0.3, { ...HWIDE, ang: 40 * deg }], [0.45, HWIDE], [0.7, { ...HWIDE, ang: -50 * deg, hands: [[10, -10, 0], [4, -8, 0]] }], [1, HC]], [0, 0.16, 0.3, 0.45, 0.6, 0.8, 1], stand) },
  strike: { fps: 9, loop: false, frames: keyed([[0, HC], [0.4, HUP], [1, { ...HUP, nod: -0.5 }]], even(6), stand) },
  hold: { fps: 8, loop: true, frames: range(4, (t) => stand({ ...HUP, ph: t * TAU, y: 1 + Math.sin(t * TAU) * 0.6 })) },
  roll: { fps: 14, loop: false, frames: keyed([[0, { ...HBACK, grip: null, hands: [[4, 0, 4], [-10, 2, 0]] }], [0.4, K({ y: -5, lean: 9, nod: 0.3, feet: [[11, 0], [-8, 0]], hands: [[-4, -4, 6], [14, -14, 4]], ang: 150, grip: null })], [1, HC]], even(7), stand) },
  roar: { fps: 9, loop: false, frames: keyed([[0, HC], [0.5, { ...HUP, nod: 0 }], [1, HUP]], even(7), stand) },
  hurt: { fps: 11, loop: false, frames: [stand(K({ y: -0.6, lean: -6, nod: -0.5, feet: [[7, 0], [-5, 0]], hands: [[4, 2, 2], [-6, 4, 0]], ang: 100, grip: null }), 1), stand(K({ y: -2, lean: -3, nod: -0.2, feet: [[6, 0], [-5, 0]], hands: [[6, -4, 1], [-2, 0, 0]], ang: 80, grip: null }), 2)] },
  kneel: { fps: 9, loop: false, frames: keyed([[0, K({ y: -2, lean: -3, nod: -0.3, ang: 80, grip: null })], [1, HKNEEL]], even(5), stand) },
  death: { fps: 7, loop: false, frames: keyed([[0, K({ y: -2, lean: -5, nod: -0.4, ang: 90, grip: null, glow: 1.6 })], [0.35, HKNEEL], [0.7, { ...HKNEEL, nod: 0.1, glow: 1.2 }], [1, { ...HKNEEL, nod: 0.8, y: -13, headY: -3, glow: 0 }]], even(11), stand) },
};

// ------------------------------------------------------------------ L'Allumeur : un chapeau, deux échasses, et une perche qui n'allume plus
const allumeur = {
  name: 'allumeur', yaw: 0.58, pitch: 0.07,
  glsl: bigger(RIG + /* glsl */`
vec2 map(vec3 p){vec3 pel=J(0)+vec3(0,21.,0),che=J(1)+vec3(0,22.,0),hea=J(2)+vec3(0,23.,0);vec2 r=vec2(1e3,0);
 // échasses : deux perches de réverbère
 for(int s=0;s<2;s++){float z=s==0?3.6:-3.6;vec3 f=J(4+s*2),k=mix(pel,f,.46)+vec3(2.6,0,z*.6),hip=pel+vec3(0,0,z);r=U(r,vec2(cone2(p,hip,k,2.9,2.2),VOID+.0));r=U(r,vec2(cone2(p,hip,k,3.2,2.3),BOOT));r=U(r,vec2(cone2(p,k,f,1.2,1.3),VERDI));r=U(r,vec2(torus((p-k).xzy,2.2,.9),GOLD));r=U(r,vec2(torus((p-mix(k,f,.5)).xzy,1.5,.7),GOLD));vec3 q=p-f;r=U(r,vec2(max(cone2(q,vec3(0,5.,0),vec3(0,.4,0),1.6,3.8),-q.y),IRON));}
 // redingote trop longue, col relevé
 {vec3 q=p-pel;float t=clamp((che.y+6.-p.y)/34.,0.,1.);vec3 o=mix(che+vec3(0,6.,0),pel+vec3(-2.-CAPE*5.,-11.,0),t);o.x+=sin(PH-t*4.)*1.4*t*t;vec3 u=p-o;float a=atan(u.z,u.x);float w=mix(6.,9.6,pow(t,1.5))+sin(a*6.+PH*.3)*.7*t;float d=max(length(u.xz*vec2(1.,.92))-w,max(p.y-che.y-7.,pel.y-9.+sin(a*5.)*3.-p.y));d=smax(d,-max(abs(u.z)-1.-t*4.*step(.45,t),-u.x),.6);r=U(r,vec2(d*.6,CLOAK));for(int i=0;i<4;i++){float y=che.y+3.-float(i)*5.;vec3 b=vec3(che.x+7.-float(i)*.2,y,2.4);r=U(r,vec2(length(p-b)-.8,GOLD));}
  vec3 c=p-che-vec3(0,8.6,0);float ca=atan(c.z,c.x);r=U(r,vec2(max(abs(length(c.xz)-6.2-c.y*.24)-.7,max(abs(c.y)-3.6,1.2-abs(ca)*2.))*.7,CLOAK));}
 // écharpe de suie
 {vec3 q=p-hea-vec3(-1.,-6.,0);r=U(r,vec2(torus(q.xzy,4.4,1.9)+(noise(p)-.5)*.6,RED));for(int i=0;i<2;i++){float k=float(i);vec3 a=vec3(-3.,0,-2.+k*4.),b=a+vec3(-11.-CAPE*6.,-7.+sin(PH+k)*3.,k*2.),c=b+vec3(-9.,-4.+sin(PH+k+1.)*4.,0);r=U(r,vec2(cone2(q,a,b,1.7,1.9),RED));r=U(r,vec2(cone2(q,b,c,1.9,.7),RED));}}
 // visage : une lanterne éteinte ; dedans, une braise
 {vec3 q=(p-hea-vec3(.6,2.6,0))/1.42;q.xz=rot(.3)*q.xz;q.xy=rot(-NOD)*q.xy;float d=max(length(q.xz)-4.8+q.y*.1,abs(q.y)-5.2);d=max(d,-(length(q.xz)-4.2));for(int i=0;i<1;i++){}float a=atan(q.z,q.x);float bars=max(abs(length(q.xz)-4.8+q.y*.1)-.6,abs(fract(a*1.2732/2.+.25)-.5)*7.-.9);r=U(r,vec2(max(bars,abs(q.y)-5.4)*.7,GOLD));r=U(r,vec2(max(length(q.xz)-3.2,abs(q.y)-5.),GLASS));
  r=U(r,vec2(ell(q-vec3(1.8,-1.2,0),vec3(3.2,4.2,3.4)*GLOWS+.05),HATE));for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(ell(q-vec3(4.4,.8,s*1.9),vec3(1.,1.7,1.)*max(.1,GLOWS)),EYE));
  for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(max(length(q.xz)-6.,abs(q.y-s*5.2)-.8),BRONZE));
  // haut-de-forme à bougies
  vec3 h=q-vec3(-.6,6.,0);h.xy=rot(.12)*h.xy;r=U(r,vec2(max(length(h.xz)-9.6,abs(h.y+length(h.xz)*length(h.xz)*-.012)-.7)*.8,BOOT));float w=5.4+smoothstep(4.,15.,h.y)*1.6;r=U(r,vec2(max(length(h.xz+vec2(sin(h.y*.3)*.5,0))-w,abs(h.y-7.6)-7.4)*.85,BOOT));r=U(r,vec2(max(length(h.xz)-w-.4,abs(h.y-2.4)-1.3),RED));
  for(int i=0;i<4;i++){float k=float(i),b=k*1.4-.6;vec3 c=h-vec3(cos(b)*7.6,2.2,sin(b)*7.6);r=U(r,vec2(max(length(c.xz)-.95,abs(c.y)-2.-hash(k)*1.4),WAX));if(GLOWS>.4)r=U(r,vec2(ell(c-vec3(0,4.4,0),vec3(.7,1.5,.7)*GLOWS),FLAMEM));}}
 // bras interminables
 for(int s=0;s<2;s++){float z=s==0?1.:-1.;vec3 up=vec3(0,22.,0),sh=che+vec3(0,4.6,z*6.6),e=J(7+s*2)+up,h=J(8+s*2)+up;r=U(r,vec2(ell(p-sh,vec3(3.6,3.4,3.4)),CLOAK));r=U(r,vec2(cone2(p,sh,e,2.6,2.),CLOAK));r=U(r,vec2(cone2(p,e,h,2.2,2.6),CLOAK));r=U(r,vec2(length(p-h)-2.1,BOOT));vec3 v=normalize(h-e);for(int i=0;i<3;i++)r=U(r,vec2(caps(p,h+vec3(0,0,float(i)-1.),h+v*4.+vec3(0,-1.,(float(i)-1.)*1.5),.75),BOOT));}
 // la perche : un crochet pour éteindre, une mèche pour allumer
 {vec3 q=p-J(8)-vec3(0,22.,0);q.xy=rot(ANG)*q.xy;q.xz=rot(TILTW)*q.xz;r=U(r,vec2(cone2(q,vec3(-22.,0,0),vec3(46.,0,0),1.1,1.),WOOD));for(int i=0;i<3;i++)r=U(r,vec2(torus((q-vec3(-10.+float(i)*22.,0,0)).zyx,1.2,.7),GOLD));vec3 c=q-vec3(49.,0,0);r=U(r,vec2(max(abs(length(c.xy-vec2(0,-5.))-5.)-1.1,max(abs(c.z)-1.1,-c.x-c.y*.6-4.4)),IRON));r=U(r,vec2(cone2(c,vec3(-4.,0,0),vec3(-1.,6.6,0),1.3,.8),IRON));r=U(r,vec2(max(length(c.yz-vec2(6.,0))-1.6,abs(c.x+1.)-1.8),GOLD));if(X1>.02)r=U(r,vec2(ell(c-vec3(-1.,9.4,0),vec3(1.7,3.6,1.7)*X1),FLAMEM));}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==CLOAK){L=L*1.02+.03+(noise(p*vec3(.7,.1,.7))-.5)*.22;}if(m==HATE)L=.34+.2*L;if(m==GLASS)L=L*.6+.05;if(m==VERDI)L=L*.9+.1;if(m==BOOT)L=L*.95+(noise(p*.6)-.5)*.14;if(m==RED)L+=(noise(p*vec3(.5,.9,.9))-.5)*.2;}`, 1.24),
};
const lamp = (o, t) => { const s = stand(o, t); s.params[40] = o.fire ?? 0; return s; };
const L = (o) => K({ grip: 12, glow: 0.8, fire: 0, ...o });
const LC = L({ hands: [[6, -6, 0], [4, -4, 0]], ang: 76, grip: 14 });
const LBACK = L({ y: -3, lean: -4, nod: -0.1, feet: [[7, 0], [-8, 0]], hands: [[-8, 6, 3], [2, 6, 0]], ang: 150, grip: 14 });
const LSWEEP = L({ y: -5, lean: 8, nod: 0.24, feet: [[13, 0], [-9, 0]], hands: [[13, -8, 0], [4, -4, 0]], ang: -14, grip: -12, cape: 1.1 });
const LHIGH = L({ y: 0, lean: -3, nod: -0.24, feet: [[5, 0], [-6, 0]], hands: [[0, 15, 0], [-3, 7, 0]], ang: 112, grip: -11 });
const LCHOP = L({ y: -8, lean: 10, nod: 0.34, feet: [[14, 0], [-10, 0]], hands: [[14, -9, 0], [5, -5, 0]], ang: -26, grip: -12, cape: 1.2 });
const LSNUFF = L({ y: 1, lean: 3, nod: 0.1, feet: [[6, 0], [-5, 0]], hands: [[12, 4, 0], [4, 2, 0]], ang: 6, grip: -12 });
const LKNEEL = L({ y: -16, lean: 6, nod: 0.6, feet: [[12, 0], [-13, 0]], hands: [[10, -8, 0], [6, -9, 0]], ang: 20, grip: null, glow: 0.3 });
allumeur.sheet = { w: 232, h: 192, ox: 96, oy: 178, ramps: { 8: ramp('06060f 10101f 1d2036 343a56 5a6684 94a4b4'), 7: ramp('180a10 3a1420 6c2028 a84032 dc7844 ffc07a'), 14: ramp('0a1420 162a3a 28485a 487a88 90c0b8'), 16: ramp('07060e 14121e 282436 483f50 74646c a8968c') } };
allumeur.anims = {
  sleep: { fps: 4, loop: true, frames: range(4, (t) => lamp({ ...LC, nod: 0.5, glow: 0.12, ph: t * TAU }, 0)) },
  rise: { fps: 9, loop: false, frames: keyed([[0, { ...LC, nod: 0.5, glow: 0.12 }], [0.6, { ...LC, nod: 0.1, glow: 0.8 }], [1, LC]], even(6), lamp) },
  idle: { fps: 7, loop: true, frames: range(8, (t) => lamp({ ...LC, y: Math.sin(t * TAU) * 0.9, lean: Math.sin(t * TAU) * 1.4, nod: 0.08 + Math.sin(t * TAU + 1) * 0.05, ph: t * TAU })) },
  walk: { fps: 10, loop: true, frames: range(8, (t) => lamp({ ...LC, y: Math.abs(Math.sin(t * TAU)) * 2.6 - 1.4, lean: 3 + Math.sin(t * TAU) * 1.4, feet: [step(t, 13, 9), step(t + 0.5, 13, 9)], ph: t * TAU, cape: 0.5 })) },
  draw: { fps: 12, loop: false, frames: keyed([[0, LC], [1, LBACK]], even(5), lamp) },
  sweep: { fps: 17, loop: false, frames: keyed([[0, LBACK], [0.32, { ...LSWEEP, ang: 44 * deg }], [0.46, LSWEEP], [0.7, { ...LSWEEP, ang: -60 * deg, hands: [[8, -14, 0], [4, -8, 0]] }], [1, LC]], [0, 0.18, 0.32, 0.46, 0.62, 0.8, 1], lamp) },
  wind: { fps: 11, loop: false, frames: keyed([[0, LC], [1, LHIGH]], even(6), lamp) },
  chop: { fps: 18, loop: false, frames: keyed([[0, LHIGH], [0.3, { ...LCHOP, ang: 30 * deg }], [0.44, LCHOP], [0.78, LCHOP], [1, LC]], [0, 0.18, 0.3, 0.44, 0.62, 0.8, 1], lamp) },
  snuff: { fps: 9, loop: false, frames: keyed([[0, LC], [0.4, LSNUFF], [0.8, { ...LSNUFF, ang: -4 * deg }], [1, LC]], even(9), lamp) },
  stamp: { fps: 12, loop: false, frames: keyed([[0, LC], [0.45, L({ y: 6, lean: -4, nod: -0.2, feet: [[12, 24], [-5, 0]], hands: [[4, 6, 0], [-4, 6, 0]], ang: 80, grip: 12 })], [0.62, L({ y: -8, lean: 7, nod: 0.3, feet: [[14, 0], [-8, 0]], hands: [[8, -8, 0], [2, -6, 0]], ang: 70, grip: 12 })], [1, LC]], even(9), lamp) },
  light: { fps: 10, loop: true, frames: range(4, (t) => lamp({ ...LHIGH, fire: 0.9 + Math.sin(t * TAU) * 0.2, glow: 1.2, ph: t * TAU })) },
  burn: { fps: 17, loop: false, frames: keyed([[0, { ...LBACK, fire: 1.3 }], [0.32, { ...LSWEEP, ang: 44 * deg, fire: 1.5 }], [0.46, { ...LSWEEP, fire: 1.5 }], [0.7, { ...LSWEEP, ang: -60 * deg, fire: 1, hands: [[8, -14, 0], [4, -8, 0]] }], [1, LC]], [0, 0.18, 0.32, 0.46, 0.62, 0.8, 1], lamp) },
  roar: { fps: 9, loop: false, frames: keyed([[0, LC], [0.4, L({ y: -5, lean: 5, nod: 0.4, hands: [[6, -8, 0], [2, -6, 0]], ang: 80 })], [1, { ...LHIGH, glow: 1.5 }]], even(7), lamp) },
  hurt: { fps: 11, loop: false, frames: [lamp(L({ y: -1, lean: -8, nod: -0.5, feet: [[10, 4], [-6, 0]], hands: [[2, 8, 4], [-8, 6, 0]], ang: 120, grip: null, glow: 1.6 }), 1), lamp(L({ y: -2, lean: -4, nod: -0.2, feet: [[8, 0], [-6, 0]], hands: [[5, 0, 2], [-2, 0, 0]], ang: 96, grip: null }), 2)] },
  kneel: { fps: 9, loop: false, frames: keyed([[0, L({ y: -3, lean: -4, nod: -0.3, ang: 90, grip: null })], [1, LKNEEL]], even(5), lamp) },
  death: { fps: 7, loop: false, frames: keyed([[0, L({ y: -3, lean: -5, nod: -0.4, ang: 96, grip: null, glow: 1.6 })], [0.4, LKNEEL], [0.7, { ...LKNEEL, nod: 0.2, glow: 1.3, fire: 1 }], [1, { ...LKNEEL, y: -18, nod: 0.8, glow: 0.05, ang: 4 * deg }]], even(12), lamp) },
};

// ------------------------------------------------------------------ Maître Fil : il tient tout le monde, et personne ne le tient
const maitre = {
  name: 'maitre-fil', yaw: 0.5, pitch: 0.04,
  glsl: /* glsl */`
#define HATE 29.
#define PH uP[0]
#define SWAY uP[1]
#define NOD uP[2]
#define OPENF uP[3]
#define GLOWS uP[4]
#define FALL uP[5]
#define SMILE uP[6]
vec3 H(int i){return vec3(uP[8+i*3],uP[9+i*3],uP[10+i*3]);}
vec2 hand(vec3 p,vec3 h,float s,float cross){vec2 r=vec2(1e3,0);vec3 q=p-h;q.z*=s;
 r=U(r,vec2(rbox(q,vec3(3.6,4.8,5.4),2.2),WAX));r=U(r,vec2(max(length(q.xz)-6.6,abs(q.y-6.)-1.6),GOLD));for(int i=0;i<4;i++){float k=float(i);vec3 a=vec3(2.,-3.,-4.4+k*3.),b=a+vec3(4.+sin(PH+k)*.8,-5.-OPENF*2.,(k-1.5)*OPENF*1.4),c=b+vec3(-1.+OPENF*3.,-5.5,0);r=U(r,vec2(cone2(q,a,b,1.8,1.6),WAX));r=U(r,vec2(cone2(q,b,c,1.6,.9),WAX));}
 r=U(r,vec2(cone2(q,vec3(2.,0,-5.),vec3(6.,-5.,-8.),1.9,1.3),WAX));
 if(cross>.5){vec3 x=q-vec3(5.,-10.,0);x.xz=rot(.3+sin(PH)*.1)*x.xz;r=U(r,vec2(rbox(x,vec3(10.,.9,1.3),.3),WOOD));r=U(r,vec2(rbox(x-vec3(1.,0,0),vec3(1.3,.9,9.),.3),WOOD));for(int i=0;i<4;i++){float k=float(i);vec3 o=k<2.?vec3(k*18.-9.,0,0):vec3(1.,0,(k-2.5)*16.);r=U(r,vec2(max(length((x-o).xz)-.36,abs(x.y+17.)-17.),BONE));}}
 return r;}
vec2 sleeve(vec3 p,vec3 o,vec3 h,float s){vec2 r=vec2(1e3,0);vec3 w=h+vec3(0,8.,0),e=mix(o,w,.5)+vec3(-6.,-9.,s*8.);float d=cone2(p,o,e,5.4,4.4);r=U(r,vec2(d,RED));float t=clamp(dot(p-e,w-e)/dot(w-e,w-e),0.,1.);d=cone2(p,e,w,4.4,7.2);d+=sin(t*24.)*.35;r=U(r,vec2(d*.9,RED));r=U(r,vec2(max(length(p-w)-8.4,abs(p.y-w.y+1.)-2.),WAX));return r;}
vec2 map(vec3 p){vec2 r=vec2(1e3,0);p.xy-=vec2(0,150.);p.xy=rot(SWAY)*p.xy;p.xy+=vec2(0,150.);p.y+=FALL;
 // manteau de velours : le rideau lui-même, froncé
 {float t=clamp((112.-p.y)/74.,0.,1.),a=atan(p.z,p.x);float w=mix(11.,26.,pow(t,.8));w+=sin(a*11.+sin(p.y*.07+PH*.3))*2.2*t+.6;vec3 q=p;q.x+=sin(PH-t*3.)*3.*t*t;float d=max(length(q.xz*vec2(1.,.9))-w,max(p.y-112.,36.+sin(a*11.)*2.4+sin(a*3.+PH)*3.-p.y));float slit=abs(a)*w-1.6-t*7.;r=U(r,vec2(max(d,-max(slit,-q.x))*.5,RED));r=U(r,vec2(max(length(q.xz*vec2(1.,.9))-w+3.,max(p.y-108.,46.+sin(a*7.)*2.-p.y))*.5,VOID));
  r=U(r,vec2(max(abs(length(q.xz*vec2(1.,.9))-w)-.9,abs(p.y-39.-sin(a*11.)*2.4-sin(a*3.+PH)*3.)-1.6)*.5,GOLD));for(int i=0;i<9;i++){float b=float(i)*.62-2.5;vec3 o=vec3(cos(b)*w,33.+sin(b*3.+PH)*3.,sin(b)*w*1.1);if(t>.5)r=U(r,vec2(cone2(q,o+vec3(0,4.,0),o-vec3(0,4.,0),.8,1.7),GOLD));}
  // sous le rideau : rien, des fils qui pendent
  for(int i=0;i<6;i++){float k=float(i);vec3 o=vec3(sin(k*2.1)*13.,44.,cos(k*2.9)*13.);vec3 b=o+vec3(sin(PH+k)*3.,-24.-hash(k)*16.,0);r=U(r,vec2(caps(p,o,b,.42),BONE));r=U(r,vec2(ell(p-b,vec3(1.6,2.2,1.6)),mod(k,2.)<.5?GOLD:WOOD));}}
 // jabot, chaîne
 {vec3 q=p-vec3(8.,108.,0);for(int i=0;i<3;i++){float k=float(i);vec3 u=q-vec3(3.+k*.6,-k*5.,0);r=U(r,vec2(ell(u,vec3(3.4,3.6,6.4-k*1.2))+sin(u.z*1.8)*.7,WAX));}r=U(r,vec2(length(q-vec3(7.,-1.,0))-1.9,HATE));}
 {vec3 q=p-vec3(0,115.,0);float a=atan(q.z,q.x);r=U(r,vec2(max(abs(length(q.xz)-9.-abs(q.y)*.0)-6.4,abs(q.y+sin(a*14.)*1.3)-1.3)*.6,WAX));}
 // la tête : porcelaine, monocle, sourire peint, cheveux en rideau
 {vec3 q=p-vec3(3.,128.,0);q.xy=rot(-NOD)*q.xy;float d=ell(q,vec3(8.4,11.6,8.));d=smin(d,ell(q-vec3(2.,-7.4,0),vec3(5.,5.4,4.8)),3.);r=U(r,vec2(d,SKIN));r=U(r,vec2(cone2(q,vec3(7.,2.,0),vec3(13.6,-3.,0),1.9,.7),SKIN));for(float s=-1.;s<2.;s+=2.){r=U(r,vec2(ell(q-vec3(7.2,2.6,s*3.6),vec3(1.4,1.1+GLOWS*.5,1.9)),VOID));r=U(r,vec2(length(q-vec3(8.,2.6,s*3.6))-1.*GLOWS,HATE));r=U(r,vec2(caps(q,vec3(7.6,6.,s*1.6),vec3(5.6,8.,s*6.),.8),WOOD));r=U(r,vec2(ell(q-vec3(6.,-3.,s*5.),vec3(1.2,1.6,1.6)),ROSE));}
  r=U(r,vec2(torus((q-vec3(8.2,2.4,3.6)).zyx,3.3,.6),GOLD));r=U(r,vec2(max(abs(length((q-vec3(6.4,-4.+SMILE*3.,0)).yz)-4.8)-.6,max(abs(q.x-6.6)-2.6,q.y*SMILE+5.2*SMILE)),RED));for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(max(ell(q-vec3(4.6,-10.,s*3.),vec3(1.,3.4,.5)),-q.y-14.),VOID));
  float h=ell(q-vec3(-2.6,3.6,0),vec3(9.6,11.4,9.6));h=max(h,-ell(q-vec3(8.6,-2.4,0),vec3(10.,12.4,8.6)));h+=sin(atan(q.z,q.y)*12.)*.4;r=U(r,vec2(h*.9,WOOD));for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(cone2(q,vec3(-2.,8.,s*6.),vec3(-6.,17.+sin(PH+s)*.8,s*13.),4.,.6),WOOD));
  // haut-de-forme minuscule
  vec3 t=q-vec3(-1.,14.,4.);t.yz=rot(.24)*t.yz;r=U(r,vec2(max(length(t.xz)-5.6,abs(t.y)-.6),VOID));r=U(r,vec2(max(length(t.xz)-3.4,abs(t.y-4.)-4.),RED));r=U(r,vec2(max(length(t.xz)-3.7,abs(t.y-1.4)-.8),GOLD));}
 // quatre bras
 vec3 sh=vec3(0,106.,0);
 r=U(r,sleeve(p,sh+vec3(0,0,11.),H(0),1.));r=U(r,hand(p,H(0),1.,1.));r=U(r,sleeve(p,sh+vec3(0,0,-11.),H(1),-1.));r=U(r,hand(p,H(1),-1.,1.));
 r=U(r,sleeve(p,sh+vec3(-3.,-12.,12.),H(2),1.));r=U(r,hand(p,H(2),1.,0.));r=U(r,sleeve(p,sh+vec3(-3.,-12.,-12.),H(3),-1.));r=U(r,hand(p,H(3),-1.,0.));
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==RED){L=L*1.04+(noise(p*vec3(.4,.04,.4))-.5)*.3;}if(m==SKIN){L=L*.78+.22;L-=smoothstep(.05,.0,crack(p*.1+3.))*.4;}if(m==WAX)L=L*.86+.12;if(m==HATE)L=.9;}`,
};
const M0 = { sway: 0, nod: 0.1, open: 0.3, glow: 1, fall: 0, smile: 1, h: [[38, 92, 26], [30, 104, -30], [24, 74, 18], [16, 70, -22]] };
const master = (o) => ({ params: [o.ph ?? 0, o.sway ?? 0, o.nod ?? 0.1, o.open ?? 0.3, o.glow ?? 1, o.fall ?? 0, o.smile ?? 1, 0, ...o.h.flat()] });
const masterT = (o, t) => master({ ...o, ph: t * 5 });
const MUP = { ...M0, nod: -0.2, open: 1.2, h: [[34, 138, 28], [28, 140, -32], [26, 118, 24], [20, 116, -26]] };
const MDOWN = { ...M0, nod: 0.36, open: 0.2, h: [[46, 60, 22], [40, 64, -24], [34, 54, 16], [28, 56, -18]] };
const MWIDE = { ...M0, open: 1.4, nod: 0, h: [[30, 106, 52], [22, 110, -54], [30, 78, 44], [22, 78, -46]] };
maitre.sheet = { w: 184, h: 178, ox: 76, oy: 172, ramps: { 7: ramp('16040e 380a1e 6c1228 a82434 dc4c40 ff9468'), 20: ramp('463a4c 8a7c86 c8c0bc f0eadc fffdf4'), 17: ramp('2c2a44 62607c a4a6b0 dcdcd4 fbfaee'), 11: ramp('0a0614 1a1026 30203c 503858 7c5c78 b490a0'), 23: ramp('4c2038 a03c50 e87c7c ffc0ac') } };
maitre.anims = {
  sleep: { fps: 5, loop: true, frames: range(6, (t) => master({ ...M0, glow: 0.05, nod: 0.5, ph: t * TAU, sway: Math.sin(t * TAU) * 0.02 })) },
  rise: { fps: 9, loop: false, frames: keyed([[0, { ...M0, glow: 0.05, nod: 0.5 }], [0.5, { ...M0, nod: 0.2, glow: 1 }], [1, M0]], even(6), masterT) },
  idle: { fps: 9, loop: true, frames: range(10, (t) => master({ ...M0, ph: t * TAU, sway: Math.sin(t * TAU) * 0.03, nod: 0.1 + Math.sin(t * TAU + 1) * 0.06, h: M0.h.map(([x, y, z], i) => [x + Math.sin(t * TAU + i * 1.6) * 3, y + Math.cos(t * TAU + i * 1.9) * 5, z]) })) },
  wind: { fps: 11, loop: false, frames: keyed([[0, M0], [1, MUP]], even(6), masterT) },
  drop: { fps: 16, loop: false, frames: keyed([[0, MUP], [0.35, MDOWN], [0.7, MDOWN], [1, M0]], even(8), masterT) },
  play: { fps: 12, loop: true, frames: range(8, (t) => master({ ...MWIDE, ph: t * TAU * 2, sway: Math.sin(t * TAU) * 0.05, h: MWIDE.h.map(([x, y, z], i) => [x, y + Math.sin(t * TAU + i * 1.57) * 14, z]) })) },
  stitch: { fps: 12, loop: true, frames: range(4, (t) => master({ ...M0, ph: t * TAU, nod: 0.2, open: 0, h: [[42, 96 + Math.sin(t * TAU) * 10, 12], [36, 90 - Math.sin(t * TAU) * 10, -8], M0.h[2], M0.h[3]] })) },
  bow: { fps: 9, loop: false, frames: keyed([[0, M0], [1, { ...M0, nod: 0.7, sway: -0.12, h: [[20, 88, 12], [26, 110, -46], [22, 72, 16], [14, 70, -30]] }]], even(5), masterT) },
  roar: { fps: 9, loop: false, frames: keyed([[0, M0], [0.4, MDOWN], [1, MWIDE]], even(7), masterT) },
  hurt: { fps: 11, loop: false, frames: [master({ ...M0, sway: 0.12, nod: -0.4, open: 1.4, smile: -0.6, ph: 1 }), master({ ...M0, sway: 0.06, nod: -0.1, open: 0.8, smile: -0.4, ph: 2 })] },
  kneel: { fps: 9, loop: false, frames: keyed([[0, { ...M0, nod: -0.3, smile: -0.6 }], [1, { ...MDOWN, fall: 34, nod: 0.6, glow: 0.4, smile: -0.8 }]], even(5), masterT) },
  death: { fps: 7, loop: false, frames: keyed([[0, { ...M0, nod: -0.4, open: 1.4, smile: -0.8, glow: 1.4 }], [0.4, { ...MDOWN, fall: 30, nod: 0.4, smile: -0.8 }], [0.7, { ...MDOWN, fall: 36, nod: 0.1, smile: 1, open: 0.6, glow: 0.8 }], [1, { ...MDOWN, fall: 42, nod: 0.9, open: 0, glow: 0, smile: 0.6 }]], even(12), masterT) },
};

// ------------------------------------------------------------------ Le Roi d'Hier : Eon, le soir où il a donné l'ordre
let king = cut(KNIGHT, ' // tabard en lambeaux', ' // cape', ' // tunique brodée\n {vec3 q=p-pel-vec3(0,2,0);float t=clamp(-q.y/19.,0.,1.);q.x-=t*1.2+sin(PH-t*3.)*t*1.2;float a=atan(q.z,q.x);float w=5.8+t*3.+sin(a*8.)*.4*t;float d=abs(length(q.xz)-w)-.6;d=max(d,max(-19.+sin(a*8.)*.8-q.y,q.y));d=max(d,(abs(abs(a)-1.57)-1.57+.34)*w*-1.);r=U(r,vec2(d*.6,CLOAK));r=U(r,vec2(max(abs(length(q.xz)-w)-1.,abs(q.y+17.6)-.9)*.6,GOLD));}\n');
king = cut(king, ' // cape', ' // épaulières et bras', ` // grand manteau du sacre : velours et hermine
 {vec3 q=p-che-vec3(-5.,6.,0);float t=clamp(-q.y/42.,0.,1.);q.x+=t*(5.+CAPE*11.)+sin(PH-t*4.)*1.8*t;float a=q.z*.3;float d=rbox(vec3(q.x+cos(q.z*.8+t*2.)*.9,q.y+21.,q.z),vec3(1.1,21.,8.+t*6.),.5);r=U(r,vec2(d*.55,RED));r=U(r,vec2(max(rbox(vec3(q.x+cos(q.z*.8+t*2.)*.9,q.y+21.,q.z),vec3(1.7,21.6,8.6+t*6.),.5),-(abs(q.y+39.)<3.?-1.:abs(q.z)-7.4-t*6.))*.55,WAX));
  vec3 c=p-che-vec3(0,8.,0);r=U(r,vec2(torus((c*vec3(1.,1.6,.9)).xzy,7.4,3.)*.6+(noise(p*.8)-.5)*.7,WAX));}
`);
king = cut(king, ' // heaume fendu', ' // espadon', ` // son visage. On l'a déjà vu, sans la couronne
 {vec3 q=(p-hea-vec3(.4,3.,0))/1.3;q.xz=rot(.2)*q.xz;q.xy=rot(-NOD)*q.xy;float d=ell(q,vec3(5.4,6.6,5.2));d=smin(d,ell(q-vec3(1.6,-3.4,0),vec3(3.6,3.,3.4)),2.);r=U(r,vec2(d,SKIN));r=U(r,vec2(cone2(q,vec3(4.6,1.,0),vec3(6.8,-1.4,0),1.1,.8),SKIN));for(float s=-1.;s<2.;s+=2.){r=U(r,vec2(ell(q-vec3(4.6,1.,s*2.2),vec3(1.1,.9,1.3)),VOID));r=U(r,vec2(length(q-vec3(5.3,1.,s*2.2))-.72*GLOWS,HATE));}
  // barbe courte, cheveux clairs
  float b=ell(q-vec3(2.,-4.6,0),vec3(4.4,3.8,4.4));b=max(b,-ell(q-vec3(5.2,-2.4,0),vec3(2.2,1.2,2.4)));r=U(r,vec2(b+sin(q.z*4.)*.2,BONE));float h=ell(q-vec3(-1.8,1.6,0),vec3(6.4,7.,6.6));h=max(h,-ell(q-vec3(6.4,-.6,0),vec3(7.4,7.4,5.6)));h=smin(h,cone2(q,vec3(-3.,0,0),vec3(-6.4,-8.+sin(PH)*.6,0),5.,2.4),2.);r=U(r,vec2(h+sin(atan(q.z,q.y)*9.)*.25,BONE));
  // couronne : douze pointes, une manque
  float a=atan(q.z,q.x+1.);vec3 c=q-vec3(-1.4,6.4,0);c.xy=rot(-.14)*c.xy;float k=length(c.xz);r=U(r,vec2(max(abs(k-5.4)-.7,abs(c.y)-1.2),GOLD));float n=floor(a/.5236+.5);float t=a-n*.5236;if(X1<.5||n!=0.){float hh=3.8+(mod(n,2.)<.5?2.:0.);r=U(r,vec2(max(abs(k-5.5-max(0.,c.y)*.1)-.7,max(abs(t)*6.-1.3*(1.-c.y/hh),max(-c.y,c.y-hh)))*.7,GOLD));}for(int i=0;i<3;i++){float b=float(i)*1.0472-1.0472;r=U(r,vec2(length(c-vec3(cos(b)*6.1,0,sin(b)*6.1))-1.1,i==1?HATE:RUNE));}}
`).replace('r=U(r,vec2(cone2(p,sh+vec3(0,4.4,z*2.),sh+vec3(-1.6,10.,z*4.),1.3,.2),BONE));', '').replace(/#define FALLEN uP\[40\]/, '#define X1 uP[40]');
const hier = { name: 'hier', yaw: 0.6, pitch: 0.08, glsl: bigger(king, 1.12) };
const roi = (o, t) => { const s = stand(o, t); s.params[40] = 0; return s; };
const KC = K({ hands: [[6, -8, 0], [3, -9, 0]], ang: -58, grip: null, cape: 0.05 });
const KHIGH = K({ y: 0.4, lean: -3, nod: -0.1, feet: [[6, 0], [-5, 0]], hands: [[-2, 13, 0], [-3, 11, 0]], ang: 118, cape: -0.1 });
const KCHOP = K({ y: -5, lean: 8, headX: 1, nod: 0.2, feet: [[12, 0], [-8, 0]], hands: [[13, -6, 0], [9, -6, 0]], ang: -22, cape: 1 });
const KBACK = K({ y: -3, lean: -2, nod: 0.06, feet: [[7, 0], [-6, 0]], hands: [[-9, -4, 3], [-4, -6, 0]], ang: 184 });
const KSWEEP = K({ y: -4, lean: 7, headX: 1, nod: 0.12, feet: [[11, 0], [-8, 0]], hands: [[14, -3, 0], [9, -4, 0]], ang: 4, cape: 1.1 });
const KCOIL = K({ y: -4, lean: -4, nod: 0.1, feet: [[6, 0], [-9, 0]], hands: [[-7, -3, 0], [-3, -4, 0]], ang: 2 });
const KTHRUST = K({ y: -6, lean: 11, headX: 1, nod: 0.1, feet: [[17, 0], [-13, 0]], hands: [[15, -2, 0], [11, -3, 0]], ang: 0, cape: 1.4 });
const KCAST = K({ y: 0, lean: -2, nod: -0.16, feet: [[5, 0], [-6, 0]], hands: [[-5, -8, 0], [13, 8, 6]], ang: -80, grip: null, cape: 0.6, glow: 1.4 });
const KKNEEL = K({ y: -11, lean: 4, nod: 0.5, headY: -1, feet: [[8, 0], [-9, 0]], hands: [[11, 0, 0], [9, 1, 0]], ang: 270, glow: 0.4 });
hier.sheet = { w: 196, h: 144, ox: 82, oy: 128, ramps: { 10: ramp('4c2418 945020 dc9834 ffdc74 fffbd8', { weight: 2 }), 6: ramp('0c0c1c 1c1f3a 343c60 5c6c90 98b0c0 e0f0ea'), 7: ramp('1a0616 400c26 7a1a34 b83a3c e87850 ffc88c'), 8: ramp('0a0a28 161a4a 2a3a7c 4a6cac 84a8cc d0e8ec'), 20: ramp('48283a 86545a c08c7c ecc4a0 fff0d4'), 17: ramp('3a3450 807c94 c4c4cc f0f0ec ffffff') } };
hier.anims = {
  sleep: { fps: 5, loop: true, frames: range(4, (t) => roi({ ...KC, nod: 0.3, hands: [[9, -4, 0], [7, -4, 0]], ang: -90 * deg, ph: t * TAU })) },
  rise: { fps: 9, loop: false, frames: keyed([[0, { ...KC, nod: 0.3, hands: [[9, -4, 0], [7, -4, 0]], ang: -90 * deg }], [0.6, { ...KC, nod: -0.1, hands: [[8, 0, 0], [5, -6, 0]] }], [1, KC]], even(6), roi) },
  idle: { fps: 7, loop: true, frames: range(8, (t) => roi({ ...KC, y: Math.sin(t * TAU) * 0.6, nod: 0.02 + Math.sin(t * TAU) * 0.03, ph: t * TAU })) },
  walk: { fps: 12, loop: true, frames: range(8, (t) => roi({ ...KC, y: Math.abs(Math.sin(t * TAU)) * 1.2 - 1, lean: 2, feet: [step(t, 9, 4), step(t + 0.5, 9, 4)], ph: t * TAU, cape: 0.4 })) },
  dash: { fps: 14, loop: true, frames: range(3, (t) => roi({ ...KBACK, y: -5, lean: 11, nod: 0.2, feet: [[14, 1], [-12, 3]], cape: 1.9, ph: t * TAU })) },
  wind: { fps: 14, loop: false, frames: keyed([[0, KC], [1, KHIGH]], even(5), roi) },
  chop: { fps: 20, loop: false, frames: keyed([[0, KHIGH], [0.25, { ...KCHOP, ang: 34 * deg }], [0.4, KCHOP], [0.76, KCHOP], [1, KC]], [0, 0.2, 0.32, 0.42, 0.6, 0.8, 1], roi) },
  draw: { fps: 14, loop: false, frames: keyed([[0, { ...KC, ang: -120 * deg }], [1, { ...KBACK, ang: -176 * deg }]], even(4), roi) },
  sweep: { fps: 20, loop: false, frames: keyed([[0, { ...KBACK, ang: -176 * deg }], [0.3, { ...KSWEEP, ang: -30 * deg }], [0.44, KSWEEP], [0.7, { ...KSWEEP, ang: 86 * deg, hands: [[8, 9, 0], [6, 8, 0]] }], [1, { ...KC, ang: 60 * deg }]], [0, 0.16, 0.3, 0.44, 0.6, 0.8, 1], roi) },
  coil: { fps: 14, loop: false, frames: keyed([[0, KC], [1, KCOIL]], even(4), roi) },
  thrust: { fps: 18, loop: false, frames: keyed([[0, KCOIL], [0.25, KTHRUST], [0.7, KTHRUST], [1, KC]], [0, 0.12, 0.25, 0.45, 0.7, 0.86, 1], roi) },
  cast: { fps: 12, loop: false, frames: keyed([[0, KC], [0.4, { ...KCAST, hands: [[-5, -8, 0], [4, -4, 6]] }], [1, KCAST]], even(6), roi) },
  leap: { fps: 10, loop: true, frames: range(2, (t) => roi(K({ y: 3, lean: 3, nod: 0.3, feet: [[6, 9], [-6, 6]], hands: [[-1, 13, 0], [-3, 11, 0]], ang: 124, cape: -0.9 }), t)) },
  stab: { fps: 13, loop: false, frames: keyed([[0, { ...KCHOP, y: -9 }], [0.5, KCHOP], [1, KC]], even(6), roi) },
  roar: { fps: 9, loop: false, frames: keyed([[0, KC], [0.5, K({ y: 0, lean: -3, nod: -0.2, hands: [[8, 4, 0], [-8, -4, 0]], ang: 60, grip: null, cape: 0.5 })], [1, K({ y: 1, lean: -4, nod: -0.3, hands: [[9, 12, 0], [-10, -2, 0]], ang: 84, grip: null, cape: 0.9, glow: 1.4 })]], even(7), roi) },
  hurt: { fps: 11, loop: false, frames: [roi(K({ y: -0.6, lean: -6, nod: -0.5, feet: [[7, 0], [-5, 0]], hands: [[4, -2, 2], [-4, -4, 0]], ang: 30, grip: null }), 1), roi(K({ y: -2, lean: -3, nod: -0.2, feet: [[6, 0], [-5, 0]], hands: [[5, -6, 1], [0, -6, 0]], ang: 0, grip: null }), 2)] },
  kneel: { fps: 9, loop: false, frames: keyed([[0, K({ y: -2, lean: -3, nod: -0.3, ang: 300 })], [1, KKNEEL]], even(5), roi) },
  death: { fps: 7, loop: false, frames: keyed([[0, K({ y: -2, lean: -5, nod: -0.4, ang: 300 })], [0.35, KKNEEL], [0.7, { ...KKNEEL, nod: 0, glow: 1 }], [1, { ...KKNEEL, nod: 0.7, glow: 0 }]], even(11), roi) },
};

export const TREIZE_BOSSES = { nourrice, horloger, allumeur, 'maitre-fil': maitre, hier };
