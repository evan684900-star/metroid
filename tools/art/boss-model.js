// Les cinq gardiens du cadran. Plus grands que l'écran d'un téléphone, et chacun
// porte sur lui ce qu'il a fait : une lanterne, une couronne, une cloche, une bouche, un éclat.
import { ramp } from './ramps.js';
import { TAU, deg, range, keyed, even, step, stand, K } from './poses.js';
import { KNIGHT } from './knight-glsl.js';

const cut = (glsl, from, to, by) => { const a = glsl.indexOf(from), b = glsl.indexOf(to, a); return glsl.slice(0, a) + by + glsl.slice(b); };
/** Agrandit un volume sans toucher à ses proportions. */
const grow = (glsl, k) => glsl.replace('vec2 map(vec3 p){', 'vec2 small(vec3 p){') + `\nvec2 map(vec3 p){vec2 r=small(p/${k.toFixed(2)});return vec2(r.x*${k.toFixed(2)},r.y);}`;
const shrinkSurface = (glsl, k) => glsl.replace('void surface(vec3 p,', `void skin(vec3 p,`) + `\nvoid surface(vec3 p,vec3 n,inout float m,inout float L){skin(p/${k.toFixed(2)},n,m,L);}`;

// ------------------------------------------------------------------ Le Gardien Sans Visage
const gardien = {
  name: 'gardien', yaw: 0.56, pitch: 0.08,
  glsl: shrinkSurface(grow(/* glsl */`
#define HATE 29.
vec3 J(int i){return vec3(uP[i*3],uP[i*3+1],uP[i*3+2]);}
#define PH uP[36]
#define ANG uP[37]
#define TILTW uP[38]
#define NOD uP[39]
#define FACE uP[40]
#define GLOWS uP[41]
#define CAPE uP[42]
vec2 map(vec3 p){vec2 r=vec2(1e3,0);vec3 pel=J(0),che=J(1),hea=J(2);
 for(int s=0;s<2;s++){float z=s==0?1.:-1.;vec3 hip=pel+vec3(0,0,z*5.),k=J(3+s*2),f=J(4+s*2);k.z=z*7.;f.z=z*7.4;r=U(r,vec2(cone2(p,hip,k,5.4,4.6),BOOT));r=U(r,vec2(rbox(p-mix(k,f,.45),vec3(4.6,5.6,4.4),1.4)+(noise(p*.6)-.5)*.8,STONE));r=U(r,vec2(max(length((p-k).xz)-5.,abs(p.y-k.y)-1.)*.8,GOLD));vec3 q=p-f;r=U(r,vec2(max(ell(q-vec3(2.,1.6,0),vec3(7.6,4.4,5.4)),-q.y),IRON));}
 // le torse : une cage de fonte autour d'une lanterne
 {vec3 q=p-che;float d=ell(q,vec3(12.,11.4,13.));d=smin(d,ell(q-vec3(-6.,5.,0),vec3(9.6,8.6,12.4)),4.);d+=(noise(p*.45)-.5)*1.4;d=smax(d,-ell(q-vec3(9.6,-1.4,0),vec3(7.,7.4,7.6)),1.);r=U(r,vec2(d*.85,STONE));
  r=U(r,vec2(ell(q-vec3(5.6,-1.6,0),vec3(4.6,5.6+sin(PH*2.)*.3,4.8)*(.45+GLOWS*.55)),HATE));for(int i=0;i<4;i++){float a=(float(i)-1.5)*.52;vec3 c=q-vec3(3.6,-1.4,0);c.xz=rot(a)*c.xz;r=U(r,vec2(max(torus(c.xyz,8.8,.8),-c.x+1.),IRON));}r=U(r,vec2(torus((q-vec3(8.6,-1.4,0)).zyx,8.,1.2),GOLD));
  // rivets et sangle
  r=U(r,vec2(max(abs(dot(q,normalize(vec3(.1,.6,.75))))-1.4,abs(d)-.9)*.8,BOOT));for(int i=0;i<5;i++){float a=float(i)*.5-1.;r=U(r,vec2(length(q-vec3(cos(a)*-2.+2.,sin(a)*10.,12.4*cos(a)))-1.,GOLD));}}
 // étais brisés et cristaux plantés dans le dos
 r=U(r,vec2(rbox(rot3(p-che-vec3(-11.,11.,4.),.5),vec3(1.8,9.,1.8),.4),WOOD));r=U(r,vec2(rbox(rot3(p-che-vec3(-13.,8.,-6.),.9),vec3(1.7,10.,1.7),.4),WOOD));for(int i=0;i<4;i++){float k=float(i);vec3 o=che+vec3(-9.-k*1.2,4.+k*1.6,-7.+k*4.6);r=U(r,vec2(cone2(p,o,o+vec3(-5.-k,6.+hash(k)*5.,(k-1.5)*1.4),1.9,.2),RUNE));}
 r=U(r,vec2(torus((p-pel-vec3(0,2.6,0)).xzy,8.2,1.9),BOOT));for(int i=0;i<5;i++){float a=float(i)*.42-.4;vec3 c=pel+vec3(cos(a)*9.6,-1.6,sin(a)*9.6);r=U(r,vec2(rbox(p-c,vec3(1.4,2.9,1.4),.4),BRONZE));}
 // la tête : un galet lisse sous un casque à chandelles
 {vec3 q=p-hea;q.xy=rot(-NOD)*q.xy;r=U(r,vec2(ell(q-vec3(.6,-.4,0),vec3(4.6,6.,4.9)),FACE>.5?VOID:WAX));if(FACE>.5)for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(length(q-vec3(4.4,.4,s*1.7))-.8,HATE));float c=ell(q-vec3(-.4,1.6,0),vec3(6.6,6.4,6.8));c=max(c,-(q.y-1.8));r=U(r,vec2(c,BRONZE));r=U(r,vec2(max(length(q.xz-vec2(.8,0))-8.2,abs(q.y-2.)-.6),BRONZE));
  for(int i=0;i<3;i++){float k=float(i)-1.;vec3 c0=vec3(2.-abs(k)*2.,7.4-abs(k)*.8,k*3.4);r=U(r,vec2(cyl(q-c0,1.05,2.+k*.4),WAX));r=U(r,vec2(ell(q-c0-vec3(0,3.8+k*.4,0),vec3(.8,1.6*GLOWS+.05,.8)),FLAMEM));}}
 // épaules, bras, poings
 for(int s=0;s<2;s++){float z=s==0?1.:-1.;vec3 sh=che+vec3(0,4.6,z*13.),e=J(7+s*2)+vec3(0,0,z*7.),h=J(8+s*2)+vec3(0,0,z*7.);r=U(r,vec2(ell(p-sh-vec3(0,1.,z),vec3(7.4,6.6,6.8))+(noise(p*.5)-.5)*1.2,STONE));r=U(r,vec2(max(ell(p-sh-vec3(0,1.,z),vec3(8.,7.2,7.4)),abs(p.y-sh.y+2.)-1.),GOLD));r=U(r,vec2(cone2(p,sh,e,4.4,3.9),BOOT));r=U(r,vec2(cone2(p,e,h,4.6,5.4)+(noise(p*.6)-.5)*.8,STONE));r=U(r,vec2(length(p-e)-4.6,IRON));r=U(r,vec2(rbox(p-h,vec3(4.6,4.4,4.6),1.6),IRON));}
 // le marteau : une enclume au bout d'une traverse
 {vec3 q=p-J(8)-vec3(0,0,7.);q.xy=rot(ANG)*q.xy;q.xz=rot(TILTW)*q.xz;r=U(r,vec2(rbox(q-vec3(8.,0,0),vec3(17.,1.5,1.5),.5),WOOD));vec3 h=q-vec3(27.,0,0);float d=rbox(h,vec3(6.4,10.4,6.6),1.2);d=max(d,dot(h,normalize(vec3(.3,1.,0)))-10.6);r=U(r,vec2(d+(noise(h*.5)-.5)*.6,IRON));for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(rbox(h-vec3(0,s*7.4,0),vec3(7.,1.3,7.2),.4),GOLD));r=U(r,vec2(cone2(h,vec3(5.,0,0),vec3(13.,0,0),3.,.3),IRON));}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==STONE){L=L*1.05+(noise(p*.5)-.5)*.2;vec3 q=p*vec3(1.,1.,1.);float g=abs(fract(q.y*.42+noise(vec3(floor(q.y*.42),floor(q.x*.7),1.))*.3)-.5);if(n.z>.35&&g>.36&&noise(vec3(floor(p.x*.9),floor(p.y*.42),3.))>.42)L-=.2;L-=smoothstep(.06,0.,crack(p*.14))*.25;}if(m==WAX){L=L*.8+.24;}if(m==HATE)L=.55+.45*L;if(m==IRON)L=L+.04+(noise(p*.8)-.5)*.2;}`.replace('vec2 map(vec3 p){', 'vec3 rot3(vec3 q,float a){q.xy=rot(a)*q.xy;return q;}\nvec2 map(vec3 p){'), 1.62), 1.62),
};
const GK = (o) => K({ y: -4, lean: 4, headX: 6, headY: -5, nod: 0.1, grip: null, tilt: 0, glow: 1, feet: [[7, 0], [-7, 0]], hands: [[9, -17, 0], [8, -18, 0]], ang: 250, ...o });
const bare = (o, t) => { const f = stand(o, t); f.params[40] = o.face ?? 0; return f; };
const GCARRY = GK({ hands: [[-4, -12, 0], [10, -16, 0]], ang: 170 });
const GHIGH = GK({ y: -1, lean: -3, headX: 3, nod: -0.2, hands: [[-6, 14, 0], [4, 12, 0]], ang: 122 });
const GSLAM = GK({ y: -9, lean: 11, nod: 0.3, feet: [[13, 0], [-9, 0]], hands: [[14, -14, 0], [12, -14, 0]], ang: -18 });
const GBACK = GK({ y: -6, lean: -3, nod: 0, feet: [[8, 0], [-9, 0]], hands: [[-13, -8, 4], [6, -8, 0]], ang: 192 });
const GSWEEP = GK({ y: -6, lean: 8, nod: 0.12, feet: [[12, 0], [-9, 0]], hands: [[16, -10, 0], [2, -12, 0]], ang: 4 });
const GKNEEL = GK({ y: -13, lean: 7, nod: 0.6, headY: -7, feet: [[8, 0], [-9, 0]], hands: [[12, -15, 0], [10, -15, 0]], ang: -12, glow: 0.5 });
const GROAR = GK({ y: 0, lean: -5, headX: 3, headY: 0, nod: -0.5, feet: [[8, 0], [-8, 0]], hands: [[-2, 10, 6], [3, 11, 0]], ang: 100, glow: 1.3 });
gardien.sheet = { w: 212, h: 176, ox: 98, oy: 160, ramps: { 15: ramp('1a5a70 3aa8b0 a8fff0', { weight: 1.3, glow: true }), 17: ramp('2c2433 6a5a60 a89c98 dcd4c4 fffaea') } };
gardien.anims = {
  sleep: { fps: 3, loop: true, frames: range(2, (t) => bare({ ...GKNEEL, glow: 0.12 + t * 0.1, ph: t }, 0)) },
  rise: { fps: 8, loop: false, frames: keyed([[0, { ...GKNEEL, glow: 0.2 }], [0.5, { ...GKNEEL, y: -8, headY: -4, nod: 0.1, glow: 0.8 }], [1, GCARRY]], even(7), bare) },
  idle: { fps: 6, loop: true, frames: range(8, (t) => bare({ ...GCARRY, y: -4 + Math.sin(t * TAU) * 0.9, headY: -5 + Math.sin(t * TAU - 0.7) * 0.5, glow: 0.95 + Math.sin(t * TAU) * 0.1, ph: t * TAU })) },
  walk: { fps: 9, loop: true, frames: range(8, (t) => bare({ ...GCARRY, y: -4 + Math.abs(Math.sin(t * TAU)) * 1.8, lean: 5 + Math.sin(t * TAU), feet: [step(t, 9, 5), step(t + 0.5, 9, 5)], ph: t * TAU })) },
  wind: { fps: 10, loop: false, frames: keyed([[0, GCARRY], [1, GHIGH]], even(7), bare) },
  slam: { fps: 18, loop: false, frames: keyed([[0, GHIGH], [0.28, GK({ y: -6, lean: 9, hands: [[16, 2, 0], [13, 0, 0]], feet: [[12, 0], [-9, 0]], ang: 34 })], [0.42, GSLAM], [0.8, GSLAM], [1, GK({ y: -6, lean: 7, hands: [[10, -14, 0], [10, -15, 0]], ang: -30 })]], [0, 0.2, 0.34, 0.42, 0.6, 0.8, 1], bare) },
  draw: { fps: 10, loop: false, frames: keyed([[0, GCARRY], [1, GBACK]], even(6), bare) },
  sweep: { fps: 17, loop: false, frames: keyed([[0, { ...GBACK, ang: -168 * deg }], [0.32, { ...GSWEEP, ang: -40 * deg }], [0.46, GSWEEP], [0.7, { ...GSWEEP, ang: 70 * deg, hands: [[12, 2, 0], [2, -12, 0]] }], [1, { ...GCARRY, ang: 150 * deg }]], [0, 0.18, 0.32, 0.46, 0.6, 0.76, 1], bare) },
  charge: { fps: 12, loop: true, frames: range(6, (t) => bare(GK({ y: -7 + Math.abs(Math.sin(t * TAU)) * 2, lean: 13, headX: 5, nod: 0.3, feet: [step(t, 12, 6), step(t + 0.5, 12, 6)], hands: [[-10, -10, 0], [15, -4, -4]], ang: 178 }), t * 6)) },
  roar: { fps: 9, loop: false, frames: keyed([[0, GCARRY], [0.35, GK({ y: -8, lean: 7, nod: 0.3, hands: [[4, -14, 0], [8, -14, 0]], ang: 200 })], [0.6, GROAR], [1, { ...GROAR, nod: -0.62 }]], even(8), bare) },
  hurt: { fps: 10, loop: false, frames: [bare(GK({ y: -5, lean: -4, nod: -0.4, headY: -2, hands: [[4, -6, 4], [2, -10, 0]], ang: 220, glow: 1.4 }), 1), bare(GK({ y: -8, lean: 2, nod: 0.1, hands: [[6, -14, 2], [8, -14, 0]], ang: 236 }), 2)] },
  kneel: { fps: 9, loop: false, frames: keyed([[0, GK({ y: -5, lean: -2, nod: -0.2 })], [1, { ...GKNEEL, glow: 1.5 }]], even(5), bare) },
  death: { fps: 7, loop: false, frames: keyed([[0, GK({ y: -6, lean: -4, nod: -0.5, glow: 1.6, hands: [[6, -4, 4], [2, -8, 0]], ang: 230 })], [0.4, { ...GKNEEL, glow: 1.2 }], [0.6, { ...GKNEEL, glow: 0.9, nod: 0.2, headY: -5 }], [1, { ...GKNEEL, glow: 0.05, nod: 0.9, headY: -9, y: -15 }]], even(12), (o, t) => bare({ ...o, face: t > 0.52 ? 1 : 0 }, t)) },
};

// ------------------------------------------------------------------ Le Chevalier du Silence
let hush = cut(KNIGHT, ' // heaume fendu', ' // espadon', ` // une cloche à la place de la tête
 {vec3 q=p-hea-vec3(.4,.6,0);q.xy=rot(-NOD)*q.xy;float y=clamp((q.y+7.)/15.,0.,1.);float w=mix(8.2,4.2,pow(y,.42))-smoothstep(.12,0.,y)*-1.4;float d=max(length(q.xz)-w,abs(q.y-.4)-7.4);d=max(d,-max(length(q.xz)-w+1.2,q.y-5.));d=max(d,-max(max(abs(q.y+1.)-.7,abs(abs(q.z)-2.2)-1.6),-q.x));r=U(r,vec2(d*.7,BRONZE));for(int i=0;i<2;i++)r=U(r,vec2(max(length(q.xz)-w-.55,abs(q.y-(i==0?-5.:4.2))-.6)*.7,GOLD));r=U(r,vec2(torus(q-vec3(0,9.6,0),2.2,.8),GOLD));r=U(r,vec2(ell(q-vec3(0,-1.,0),vec3(4.6,5.6,4.6)),VOID));for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(length(q-vec3(4.4,-1.,s*2.1))-1.05*GLOWS,HATE));
  // la fêlure
  r.x=max(r.x,-max(abs(q.z-3.2+sin(q.y*1.3)*.6)-.32,max(-q.x+1.,-(q.y-.8))));}
`);
// Plantée dans le sol, l'épée s'y arrête ; uP[40] : en l'air, elle dépasse sous ses pieds.
hush = hush.replace(/ return r;\}\nvoid surface/, ' if(uP[40]<.5)r.x=max(r.x,-p.y);return r;}\nvoid surface').replace('mix(3.9,3.,t)*(1.-smoothstep(.86,1.,t)*.96)', 'mix(4.4,3.8,t)*(1.-smoothstep(.9,1.,t)*.96)').replace('q.x-49.', 'q.x-60.').replace('clamp((q.x-5.)/44.,0.,1.)', 'clamp((q.x-5.)/55.,0.,1.)').replace('t*(4.+CAPE*7.)', 't*(6.+CAPE*11.)');
const silence = { name: 'silence', yaw: 0.6, pitch: 0.08, glsl: shrinkSurface(grow(hush, 1.5), 1.5) };
const SCARRY = K({ hands: [[6, -9, 0], [4, -9, 0]], ang: 206, cape: 0.1 });
const SHIGH = K({ y: 0.4, lean: -3.4, nod: -0.14, feet: [[6, 0], [-5, 0]], hands: [[-3, 12, 0], [-1, 11, 0]], ang: 124, cape: -0.1 });
const SCHOP = K({ y: -5, lean: 8, headX: 1, nod: 0.24, feet: [[11, 0], [-7, 0]], hands: [[12, -7, 0], [9, -7, 0]], ang: -20, cape: 0.9 });
const SBACK = K({ y: -2, lean: -3, nod: 0.04, feet: [[6, 0], [-6, 0]], hands: [[-8, -5, 3], [-4, -6, 0]], ang: 186, cape: 0 });
const SSWEEP = K({ y: -3, lean: 6, headX: 1, nod: 0.12, feet: [[10, 0], [-7, 0]], hands: [[13, -4, 0], [10, -4, 0]], ang: 2, cape: 1 });
const STHRUST = K({ y: -6, lean: 11, headX: 1, nod: 0.1, feet: [[16, 0], [-12, 0]], hands: [[14, -3, 0], [11, -3, 0]], ang: 0, cape: 1.2 });
const SCOIL = K({ y: -4, lean: -4, nod: 0.1, feet: [[6, 0], [-9, 0]], hands: [[-7, -4, 0], [-3, -4, 0]], ang: 2, cape: 0 });
const SKNEEL = K({ y: -11, lean: 3, nod: 0.5, headY: -1, feet: [[8, 0], [-9, 0]], hands: [[11, 0, 0], [10, 1, 0]], ang: 270, cape: 0.1 });
const SDOWN = K({ y: 2, lean: 3, nod: 0.3, feet: [[4, 7], [-4, 9]], hands: [[7, 7, 0], [5, 8, 0]], ang: 272, cape: -0.9 });
silence.sheet = { w: 260, h: 172, ox: 112, oy: 156, ramps: { 7: ramp('07060e 16131f 2c2838 4c4658 7d7585 c0b4ac'), 6: ramp('07070e 14151f 262a3a 454c60 7a8698 c8d2d4'), 4: ramp('120c14 2c1c26 543230 8a5a38 c4934c f4d688 fff6cc') } };
silence.anims = {
  sleep: { fps: 3, loop: true, frames: [stand({ ...SKNEEL, glow: 0 })] },
  rise: { fps: 8, loop: false, frames: keyed([[0, { ...SKNEEL, glow: 0 }], [0.4, { ...SKNEEL, nod: 0.1, glow: 1 }], [1, SCARRY]], even(7), stand) },
  idle: { fps: 7, loop: true, frames: range(8, (t) => stand({ ...SCARRY, y: Math.sin(t * TAU) * 0.6 - 0.6, nod: Math.sin(t * TAU) * 0.04, ph: t * TAU })) },
  walk: { fps: 10, loop: true, frames: range(8, (t) => stand({ ...SCARRY, y: Math.abs(Math.sin(t * TAU)) * 1.4 - 1.4, lean: 1.8, nod: 0.05 + Math.sin(t * TAU) * 0.05, feet: [step(t, 8, 4), step(t + 0.5, 8, 4)], ph: t * TAU, cape: 0.4 })) },
  dash: { fps: 14, loop: true, frames: range(3, (t) => stand({ ...SBACK, y: -5, lean: 11, nod: 0.2, feet: [[13, 1], [-12, 3]], hands: [[-10, -8, 0], [-6, -8, 0]], ang: 184 * deg, cape: 1.7, ph: t * TAU })) },
  wind: { fps: 11, loop: false, frames: keyed([[0, SCARRY], [1, SHIGH]], even(6), stand) },
  chop: { fps: 19, loop: false, frames: keyed([[0, SHIGH], [0.25, K({ y: -3, lean: 6, headX: 1, nod: 0.1, feet: [[10, 0], [-7, 0]], hands: [[13, 4, 0], [10, 3, 0]], ang: 30, cape: 1 })], [0.4, SCHOP], [0.78, SCHOP], [1, { ...SCARRY, ang: -40 * deg, y: -2 }]], [0, 0.2, 0.32, 0.42, 0.6, 0.8, 1], stand) },
  draw: { fps: 12, loop: false, frames: keyed([[0, SCARRY], [1, SBACK]], even(5), stand) },
  sweep: { fps: 18, loop: false, frames: keyed([[0, { ...SBACK, ang: -174 * deg }], [0.3, { ...SSWEEP, ang: -34 * deg }], [0.42, SSWEEP], [0.66, { ...SSWEEP, ang: 84 * deg, hands: [[8, 9, 0], [6, 8, 0]] }], [1, { ...SCARRY, ang: 160 * deg }]], [0, 0.16, 0.3, 0.42, 0.6, 0.8, 1], stand) },
  coil: { fps: 12, loop: false, frames: keyed([[0, SCARRY], [0.01, { ...SCARRY, ang: -154 * deg }], [1, SCOIL]], even(5), stand) },
  thrust: { fps: 18, loop: false, frames: keyed([[0, SCOIL], [0.25, STHRUST], [0.7, STHRUST], [1, { ...SCARRY, ang: -20 * deg }]], [0, 0.12, 0.25, 0.45, 0.7, 0.86, 1], stand) },
  toll: { fps: 11, loop: false, frames: keyed([[0, SCARRY], [0.3, K({ y: 1, lean: -5, nod: -0.7, hands: [[4, -6, 6], [-6, -6, 0]], ang: 236, grip: null })], [0.55, K({ y: -4, lean: 8, nod: 0.6, feet: [[8, 0], [-7, 0]], hands: [[4, -12, 6], [0, -13, 0]], ang: 236, grip: null })], [0.8, K({ y: -3, lean: 5, nod: 0.2, feet: [[8, 0], [-7, 0]], hands: [[4, -12, 6], [0, -13, 0]], ang: 236, grip: null })], [1, SCARRY]], even(10), stand) },
  plunge: { fps: 12, loop: true, frames: range(2, (t) => { const f = stand({ ...SDOWN, ph: t * 5 }); f.params[40] = 1; return f; }) },
  stab: { fps: 12, loop: false, frames: keyed([[0, K({ y: -9, lean: 7, nod: 0.4, feet: [[8, 0], [-9, 0]], hands: [[9, -2, 0], [7, -1, 0]], ang: 270, cape: 0.8 })], [0.6, K({ y: -8, lean: 5, nod: 0.3, feet: [[8, 0], [-9, 0]], hands: [[9, 0, 0], [7, 1, 0]], ang: 268, cape: 0.2 })], [1, { ...SCARRY, ang: 230 * deg }]], even(6), stand) },
  hurt: { fps: 11, loop: false, frames: [stand(K({ y: -0.6, lean: -6, nod: -0.5, feet: [[7, 0], [-5, 0]], hands: [[4, -2, 2], [-2, -4, 0]], ang: 40, grip: null }), 1), stand(K({ y: -2, lean: -3, nod: -0.2, feet: [[6, 0], [-5, 0]], hands: [[5, -6, 1], [1, -6, 0]], ang: 20, grip: null }), 2)] },
  kneel: { fps: 9, loop: false, frames: keyed([[0, K({ y: -2, lean: -3, nod: -0.3, ang: 300 })], [1, SKNEEL]], even(5), stand) },
  death: { fps: 7, loop: false, frames: keyed([[0, K({ y: -2, lean: -5, nod: -0.4, ang: 300 })], [0.35, SKNEEL], [0.7, { ...SKNEEL, nod: 0.1, glow: 1.2 }], [1, { ...SKNEEL, nod: 0.8, y: -13, headY: -3, glow: 0 }]], even(11), stand) },
};

// ------------------------------------------------------------------ La Reine des Murmures
const reine = {
  name: 'reine', yaw: 0.72, pitch: 0.06,
  glsl: /* glsl */`
#define HATE 29.
#define PH uP[0]
#define LEAN uP[1]
#define NOD uP[6]
#define BLOOM uP[7]
#define GAPE uP[8]
#define SINK uP[9]
#define SPREAD uP[10]
#define WILT uP[11]
vec3 HL(){return vec3(uP[2],uP[3],uP[12]);} vec3 HR(){return vec3(uP[4],uP[5],-uP[12]);}
vec2 arm(vec3 p,vec3 o,vec3 h,float s){vec2 r=vec2(1e3,0);vec3 e=mix(o,h,.46)+vec3(-5.,-5.,s*7.);r=U(r,vec2(cone2(p,o,e,3.,2.3)+(noise(p*.8)-.5)*.8,WOOD));r=U(r,vec2(cone2(p,e,h,2.5,1.8)+(noise(p*.8)-.5)*.7,WOOD));vec3 d=normalize(h-e);for(int i=0;i<4;i++){float k=float(i)-1.5;vec3 a=h+d*(6.+abs(k))+vec3(0,k*2.6*(.5+SPREAD),k*2.4);r=U(r,vec2(cone2(p,h,a,1.5,.9),WOOD));r=U(r,vec2(cone2(p,a,a+d*(6.)+vec3(0,k*1.-2.4,0),.9,.15),BONE));}
 for(int i=0;i<4;i++){float k=float(i);vec3 a=mix(o,h,.2+k*.2);a+=(e-mix(o,h,.46))*(1.-abs(.46-(.2+k*.2))*1.7);r=U(r,vec2(cone2(p,a,a+vec3(sin(PH+k)*1.6,-7.-hash(k+s)*9.,0),1.,.2),MOSS));}return r;}
vec2 map(vec3 p){vec2 r=vec2(1e3,0);p.y+=SINK;
 // la robe est une souche : racines, écorce, et les ailes de phalènes cousues dessus
 {float t=clamp(1.-p.y/62.,0.,1.),a=atan(p.z,p.x);vec3 q=p;q.x-=LEAN*pow(1.-t,2.)*10.;float w=mix(6.4,17.,pow(t,1.7))+pow(t,7.)*17.*(.5+.5*sin(a*5.+1.))+sin(a*6.+p.y*.16)*2.1*t+sin(a*11.-p.y*.1)*.8*t;float d=max(length(q.xz*vec2(1.,1.08))-w,p.y-62.);d+=(noise(p*vec3(.5,.12,.5))-.5)*2.6;d=max(d,-p.y);r=U(r,vec2(d*.5,WOOD));
  // lambeaux d'écorce claire et d'ailes, longs, irréguliers, qui suivent la torsion du tronc
  for(int i=0;i<13;i++){float k=float(i),b=k*.483+.1,h=58.-hash(k)*16.,l=22.+hash(k+7.)*26.;vec3 A=vec3(cos(b),0,sin(b)),o=vec3(0);float t0=1.-h/62.,t1=min(1.,1.-(h-l)/62.);float w0=mix(6.4,17.,pow(t0,1.7))+1.,w1=mix(6.4,17.,pow(t1,1.7))+3.;b+=.34;vec3 B=vec3(cos(b),0,sin(b));vec3 pa=A*w0+vec3(0,h,0),pb=B*w1+vec3(0,h-l,0);vec3 v=pb-pa,u=q-pa;float t=clamp(dot(u,v)/dot(v,v),0.,1.);vec3 c=u-v*t;vec3 N=normalize(mix(A,B,t)),T=normalize(cross(N,v));float ww=(1.4+3.4*sin(t*2.6))*(1.-t*t*.7);float f=max(abs(dot(c,N)+sin(t*9.+k)*.6)-.6,abs(dot(c,T))-ww);f=max(f,length(c)-ww-1.);r=U(r,vec2(f*.6,mod(k,3.)<.5?ROSE:mod(k,3.)<1.5?BONE:MOSS));}
  for(int i=0;i<7;i++){float b=float(i)*.898+.3;vec3 o=vec3(cos(b)*17.,5.,sin(b)*15.),m=vec3(cos(b)*30.,2.6,sin(b)*22.);r=U(r,vec2(cone2(p,o,m,4.6,2.2),WOOD));r=U(r,vec2(cone2(p,m,m+vec3(cos(b)*11.,-3.6,sin(b)*7.),2.2,.4),WOOD));}}
 vec3 che=vec3(LEAN*10.,72.,0);
 // taille d'osier, côtes ouvertes sur une lueur
 {vec3 q=p-che;float d=ell(q-vec3(0,1.,0),vec3(8.4,11.4,10.2));d=smin(d,cone2(q,vec3(0,-6.,0),vec3(-LEAN*2.,-15.,0),6.4,5.4),3.);d=smax(d,-ell(q-vec3(8.4,-1.,0),vec3(4.+BLOOM*3.4,7.6,3.+BLOOM*4.2)),.8);d+=(noise(p*vec3(.7,.25,.7))-.5)*1.5;r=U(r,vec2(d*.8,WOOD));r=U(r,vec2(ell(q-vec3(3.4,-1.,0),vec3(3.6+BLOOM,5.4,3.4+BLOOM)),BLOOM>.4?HATE:RUNE));
  for(int i=0;i<4;i++){vec3 c=q-vec3(1.4,5.-float(i)*3.6,0);r=U(r,vec2(max(torus(c.xzy,8.4+BLOOM*1.6,.75),-(abs(c.z)-1.-BLOOM*4.6)*step(0.,c.x)),BONE));}}
 // épaules de mousse et cape d'ailes
 for(float s=-1.;s<2.;s+=2.){r=U(r,vec2(ell(p-che-vec3(-.4,8.,s*9.6),vec3(5.2,4.6,5.4))+(noise(p*.9)-.5)*2.4,MOSS));
  vec3 q=p-che-vec3(-6.,5.,s*7.);q.yz=rot(s*(.34+SPREAD*.7))*q.yz;q.x+=sin(q.y*.12+PH)*2.;float L=52.*(1.-WILT*.4);float t=clamp(-q.y/L,0.,1.);float d=max(abs(q.x)-.7,abs(q.z)-(4.+t*12.));d=max(d,q.y);d=max(d,-L+noise(vec3(q.z*.4,s,3.))*17.-q.y);r=U(r,vec2(d*.5,ROSE));}
 // cou, visage et couronne
 vec3 hea=che+vec3(2.5+LEAN*3.,24.-WILT*6.,0);r=U(r,vec2(cone2(p,che+vec3(0,9.,0),hea+vec3(-1.,-5.,0),3.4,2.5),SKIN));
 {vec3 q=p-hea;q.xy=rot(-NOD)*q.xy;float d=ell(q,vec3(6.,8.2,5.6));for(float s=-1.;s<2.;s+=2.){d=max(d,-ell(q-vec3(5.4,1.4,s*2.4),vec3(1.8,1.,1.7)));r=U(r,vec2(ell(q-vec3(4.7,1.4,s*2.4),vec3(1.,.7,1.2)),HATE));r=U(r,vec2(caps(q,vec3(5.2,-.4,s*2.4),vec3(4.7,-4.6,s*2.2),.32),RUNE));}
  d=max(d,-ell(q-vec3(5.4,-4.4,0),vec3(3.,.4+GAPE*3.4,2.7)));r=U(r,vec2(d,SKIN));if(GAPE>.2)r=U(r,vec2(ell(q-vec3(1.4,-4.,0),vec3(3.4,3.4,3.)),HATE));
  // bouche cousue
  for(int i=0;i<5;i++){float z=(float(i)-2.)*1.15;r=U(r,vec2(caps(q,vec3(5.3-abs(z)*.3,-3.4,z),vec3(5.2-abs(z)*.3,-5.5-GAPE*3.,z+.3),.26),VOID));}
  // voile de lianes
  {float c=ell(q-vec3(-2.,1.6,0),vec3(6.6,8.4,6.8));c=max(c,q.x-1.6-q.y*.2);r=U(r,vec2(c+(noise(p*.8)-.5)*1.2,MOSS));for(int i=0;i<8;i++){float k=float(i),z=(k-3.5)*1.7;vec3 o=vec3(-4.+abs(z)*.6,4.,z);r=U(r,vec2(cone2(q,o,o+vec3(-5.+sin(PH+k*.7)*2.,-24.-hash(k)*16.,z*.7),1.7,.3),MOSS));}}
  // ramure couronnée de lueurs
  for(float s=-1.;s<2.;s+=2.){vec3 a=vec3(-1.,7.,s*3.),b=vec3(-6.,17.,s*11.),c=vec3(-1.,29.,s*16.),e=vec3(7.,35.,s*12.);r=U(r,vec2(cone2(q,a,b,1.9,1.6),WOOD));r=U(r,vec2(cone2(q,b,c,1.6,1.1),WOOD));r=U(r,vec2(cone2(q,c,e,1.1,.2),WOOD));r=U(r,vec2(cone2(q,b,vec3(2.,25.,s*7.),1.2,.2),WOOD));r=U(r,vec2(cone2(q,b,vec3(-15.,22.,s*14.),1.2,.2),WOOD));r=U(r,vec2(cone2(q,c,vec3(-9.,38.,s*20.),1.,.2),WOOD));r=U(r,vec2(cone2(q,a,vec3(6.,15.,s*4.),1.3,.2),WOOD));
   for(int i=0;i<3;i++){vec3 l=i==0?e:i==1?vec3(-9.,38.,s*20.):vec3(2.,25.,s*7.);r=U(r,vec2(length(q-l+vec3(0,2.6+sin(PH+float(i))*.5,0))-1.5*(1.-WILT),RUNE));}}}
 {vec2 a=arm(p,che+vec3(0,7.5,11.),HL(),1.);r=U(r,a);a=arm(p,che+vec3(0,7.5,-11.),HR(),-1.);r=U(r,a);}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==WOOD){L=L*1.08+.02+(noise(p*vec3(.9,.16,.9))-.5)*.36;if(n.y>.5&&noise(p*.3)>.48)m=MOSS;}if(m==ROSE){vec3 q=p;float e=length(fract(q.yz*.062+.2)-.5);L=L*.7+.16+(noise(p*vec3(.3,.9,.9))-.5)*.3;if(e<.16)L=.75;if(e<.08)m=VOID;}if(m==BONE)L=L*.85+(noise(p*vec3(.9,.2,.9))-.5)*.3;if(m==SKIN)L=L*.8+.24;if(m==HATE)L=.85;if(m==RUNE)L=.7;if(m==MOSS)L+=(noise(p*1.1)-.5)*.3;}`,
};
const R0 = { lean: 0, left: [22, 52], right: [24, 46], nod: 0, bloom: 0, gape: 0, sink: 0, spread: 0.2, wilt: 0, wide: 13 };
const queen = (o) => { const q = { ...R0, ...o }; return { params: [q.ph ?? 0, q.lean, ...q.left, ...q.right, q.nod, q.bloom, q.gape, q.sink, q.spread, q.wilt, q.wide] }; };
const live = (o, t) => queen({ ...o, ph: t * 4 });
reine.sheet = { w: 176, h: 172, ox: 82, oy: 160, ramps: { 11: ramp('0a0d12 1a2024 303a34 505a44 838462 c4bd8c f0e8be'), 9: ramp('16201f 34493e 6a8062 a7b588 e6e4b4'), 23: ramp('1c0f26 40204a 7a3a68 b8607c f0a48c'), 20: ramp('2c2433 5f5566 a09a9c dcd6c6 fffbe8') } };
reine.anims = {
  sleep: { fps: 4, loop: true, frames: range(4, (t) => queen({ lean: 0.3, nod: 0.6, wilt: 0.5, left: [16, 34], right: [18, 32], ph: t * TAU })) },
  rise: { fps: 9, loop: false, frames: keyed([[0, { ...R0, lean: 0.3, nod: 0.6, wilt: 0.5, left: [16, 34], right: [18, 32] }], [0.5, { ...R0, lean: 0.1, nod: 0.1, wilt: 0.1, left: [20, 60], right: [22, 56], spread: 0.8 }], [1, R0]], even(8), live) },
  idle: { fps: 8, loop: true, frames: range(8, (t) => queen({ lean: Math.sin(t * TAU) * 0.08, nod: Math.sin(t * TAU + 1) * 0.06, left: [22, 52 + Math.sin(t * TAU) * 2], right: [24, 46 - Math.sin(t * TAU) * 2], ph: t * TAU })) },
  torn: { fps: 9, loop: true, frames: range(8, (t) => queen({ lean: 0.2 + Math.sin(t * TAU) * 0.12, nod: 0.12 + Math.sin(t * TAU + 1) * 0.12, gape: 0.7 + Math.sin(t * TAU) * 0.2, bloom: 0.5, spread: 0.7, left: [25, 56 + Math.sin(t * TAU) * 4], right: [26, 42 - Math.sin(t * TAU) * 3], ph: t * TAU })) },
  wind: { fps: 11, loop: false, frames: keyed([[0, R0], [1, { ...R0, lean: -0.6, left: [-26, 84], right: [20, 50], nod: -0.1, spread: 1 }]], even(6), live) },
  sweep: { fps: 17, loop: false, frames: keyed([[0, { ...R0, lean: -0.6, left: [-26, 84], nod: -0.1, spread: 1 }], [0.3, { ...R0, lean: 0.9, left: [52, 50], nod: 0.2, spread: 0.9 }], [0.5, { ...R0, lean: 1.1, left: [50, 14], nod: 0.3, spread: 0.7 }], [0.75, { ...R0, lean: 0.8, left: [30, 10], nod: 0.2 }], [1, R0]], [0, 0.16, 0.3, 0.42, 0.55, 0.75, 1], live) },
  call: { fps: 11, loop: false, frames: keyed([[0, R0], [0.6, { ...R0, lean: -0.2, left: [20, 108], right: [18, 112], nod: -0.3, spread: 1.2, bloom: 0.6, wide: 24 }], [1, { ...R0, lean: -0.2, left: [22, 110], right: [20, 114], nod: -0.34, spread: 1.3, bloom: 0.7, wide: 26 }]], even(7), live) },
  root: { fps: 13, loop: false, frames: keyed([[0, R0], [0.35, { ...R0, lean: -0.2, left: [18, 80], right: [20, 82], nod: -0.1 }], [0.6, { ...R0, lean: 0.7, left: [30, 5], right: [28, 5], nod: 0.5, spread: 1 }], [1, { ...R0, lean: 0.6, left: [30, 5], right: [28, 5], nod: 0.46, spread: 1 }]], even(8), live) },
  whisper: { fps: 10, loop: true, frames: range(4, (t) => queen({ lean: 0.3, left: [12, 88], right: [14, 90], nod: 0.1, gape: 0.35 + Math.sin(t * TAU) * 0.15, wide: 9, ph: t * TAU })) },
  hurt: { fps: 10, loop: false, frames: [queen({ lean: -0.7, nod: -0.5, left: [10, 70], right: [6, 66], spread: 1, bloom: 0.6, ph: 1 }), queen({ lean: -0.3, nod: -0.2, left: [16, 58], right: [14, 54], bloom: 0.3, ph: 2 })] },
  kneel: { fps: 9, loop: false, frames: keyed([[0, { ...R0, lean: -0.3, nod: -0.3 }], [1, { ...R0, lean: 0.9, nod: 0.5, left: [28, 8], right: [30, 10], bloom: 1, wilt: 0.4 }]], even(5), live) },
  sink: { fps: 13, loop: false, frames: even(7).map((t) => queen({ sink: t * t * 150, left: [18, 60 + t * 40], right: [16, 58 + t * 40], ph: t * 5 })) },
  emerge: { fps: 14, loop: false, frames: even(7).map((t) => queen({ sink: (1 - t) * (1 - t) * 150, left: [24, 90 - t * 38], right: [22, 88 - t * 42], spread: 1 - t * 0.7, ph: t * 5 })) },
  death: { fps: 7, loop: false, frames: keyed([[0, { ...R0, lean: -0.5, nod: -0.5, gape: 1, bloom: 1, left: [12, 90], right: [10, 88], spread: 1.2 }], [0.35, { ...R0, lean: 0.5, nod: 0.3, gape: 0.4, bloom: 0.8, left: [24, 40], right: [22, 36], wilt: 0.3 }], [0.65, { ...R0, lean: 0.4, nod: 0.1, gape: 0, bloom: 0.3, left: [16, 46], right: [15, 46], wilt: 0.5, wide: 6 }], [1, { ...R0, lean: 0.4, nod: 0.7, gape: 0, bloom: 0, left: [13, 44], right: [13, 44], wilt: 1, wide: 5 }]], even(12), live) },
};

// ------------------------------------------------------------------ Le Dévoreur d'Échos : autour d'un petit garçon, tout ce qu'on lui a fait avaler
const devoreur = {
  name: 'devoreur', yaw: 0.74, pitch: 0.06,
  glsl: /* glsl */`
#define FLESH 28.
#define HATE 29.
#define PH uP[0]
#define MAW uP[1]
#define SQ uP[2]
#define UPY uP[3]
#define TILT uP[4]
#define GLUT uP[5]
#define LEGS uP[6]
#define SHOW uP[7]
#define WIDE uP[8]
vec2 map(vec3 p){vec2 r=vec2(1e3,0);p.y-=UPY;p.xy-=vec2(0,30);p.xy=rot(TILT)*p.xy;p.xy+=vec2(0,30);
 float H=1.-SQ*.34,W=1.+SQ*.22;vec3 c=vec3(-4.,36.*H,0);
 // le ventre
 {vec3 q=p-c;float d=ell(q,vec3((39.+GLUT*4.)*W,(34.+GLUT*3.)*H,(33.+GLUT*4.)*W));d+=(noise(p*.07)-.5)*5.;{float b=atan(q.z,q.x+30.);d-=pow(max(0.,sin(q.y*.2+cos(b*2.)*1.4)),6.)*1.5;}
  // bourrelets de lèvres
  d=smin(d,abs(ell(q-vec3(27.*W,4.*H,0),vec3(16.,mix(2.4,18.5,MAW),27.*(.75+WIDE*.25))))-2.8+step(q.x,14.)*30.+max(0.,q.x-31.-WIDE*2.)*1.2,3.5);
  // la gueule fend tout l'avant
  vec3 g=q-vec3(27.*W,4.*H,0);float a=mix(1.2,19.,MAW);float m=ell(g,vec3(30.,a,26.*(.75+WIDE*.25)));d=smax(d,-m,2.);r=U(r,vec2(d*.7,FLESH));
  float inn=ell(q-vec3(-2.,2.,0),vec3(31.*W,25.*H,26.*W));r=U(r,vec2(inn,VOID));
  // dents : deux rangées, trop petites pour la bouche
  for(int i=0;i<16;i++){float b=float(i)*.3927+.19,sb=sin(b),cb=cos(b);float ry=mix(1.6,17.,MAW),rz=25.*(.75+WIDE*.25);vec3 o=c+vec3(27.*W+6.-abs(cb)*2.,4.*H+sb*ry,cb*rz);float z=(3.6+hash(float(i))*3.4)*min(1.,.3+MAW*1.4);vec3 u=vec3(.12,-sb,-cb*.75);r=U(r,vec2(cone2(p,o-u*1.4,o+u*z,2.5,.3),BONE));}
  // au fond, son visage
  if(SHOW>.02){vec3 f=q-vec3(17.+SHOW*9.,1.,0);f/=1.35;float h=ell(f,vec3(6.4,7.6,6.2));for(float s=-1.;s<2.;s+=2.)h=max(h,-ell(f-vec3(5.6,.8,s*2.5),vec3(1.9,1.5,1.5)));h=max(h,-ell(f-vec3(6.,-3.6,0),vec3(1.7,1.5,1.3)));r=U(r,vec2(h,SKIN));float b=ell(f-vec3(-1.4,3.,0),vec3(6.6,6.4,6.8));b=max(b,-(f.y-2.4));r=U(r,vec2(b,WOOD));for(int i=0;i<2;i++)r=U(r,vec2(torus((f-vec3(-1.,-8.4,0)).xzy,7.+float(i),1.3),WAX));r=U(r,vec2(ell(f-vec3(-3.,-15.,0),vec3(6.,8.,8.)),RED));}
 }
 // yeux : un chœur entier, un peu partout
 for(int i=0;i<7;i++){float k=float(i),a=.5+k*.36,b=(hash(k)-.5)*1.7;vec3 n=normalize(vec3(cos(a)*cos(b),sin(a)*.95+.2,sin(b)+.42));vec3 e=c+n*vec3(38.*W,33.*H,32.*W);r=U(r,vec2(ell(p-e,vec3(4.4,3.4,4.4)),FLESH));r=U(r,vec2(length(p-e-n*2.6)-1.9-hash(k+4.)*.8,HATE));}
 // robes d'enfants avalées, qui dépassent en collerettes
 for(int i=0;i<2;i++){float k=float(i);vec3 q=p-c-vec3(-12.-k*9.,(12.-k*9.)*H,0);q.xy=rot(.5+k*.3)*q.xy;float a=atan(q.z,q.y);float d=abs(length(q.yz)-(30.-k*3.)*W-sin(a*12.)*1.2)-1.;d=max(d,abs(q.x+sin(a*12.)*.8)-2.6);r=U(r,vec2(d*.5,k<.5?RED:WAX));}
 // bras et jambes d'une taille d'enfant, sous tout ça
 for(float s=-1.;s<2.;s+=2.){float w=sin(PH+s*1.57);vec3 o=vec3(12.,14.*H,s*22.),k=vec3(20.+w*3.*LEGS,8.+LEGS*2.,s*30.),h=vec3(27.+w*5.*LEGS,1.6-UPY*.0+max(0.,w)*3.*LEGS,s*27.);r=U(r,vec2(cone2(p,o,k,6.,4.),FLESH));r=U(r,vec2(cone2(p,k,h,4.,3.),FLESH));for(int i=0;i<4;i++){float f=float(i)-1.5;r=U(r,vec2(cone2(p,h,h+vec3(6.,-.6,f*2.6),1.7,.5),BONE));}
  o=vec3(-20.,12.*H,s*20.);k=vec3(-26.-w*2.*LEGS,8.,s*29.);h=vec3(-19.-w*4.*LEGS,1.8+max(0.,-w)*3.*LEGS,s*31.);r=U(r,vec2(cone2(p,o,k,7.4,5.),FLESH));r=U(r,vec2(cone2(p,k,h,5.,3.4),FLESH));r=U(r,vec2(ell(p-h-vec3(4.,-.6,0),vec3(7.4,2.2,4.)),FLESH));}
 for(int i=0;i<6;i++){float k=float(i);vec3 o=c+vec3(-22.+k*7.,(31.-abs(k-2.5)*2.)*H,(hash(k)-.5)*26.);r=U(r,vec2(cone2(p,o,o+vec3(-6.+sin(PH+k),9.+hash(k+2.)*7.,(hash(k+5.)-.5)*6.),2.,.3),FUNGUS));}
 r.x=max(r.x,-(p.y+UPY)*step(-.1,-UPY));
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==FLESH){L=L*1.02+.02+(noise(p*.5)-.5)*.12;float v=abs(noise(p*.09+4.)-.5);if(v<.016+GLUT*.014)L+=.14+GLUT*.16;if(p.y>52.&&noise(p*.4)>.55)L-=.14;}if(m==HATE)L=.85;if(m==SKIN)L=L*.5+.5;if(m==WAX||m==RED)L=L*.9+(noise(p*.8)-.5)*.2;}`,
};
const maw = (o) => ({ params: [o.ph ?? 0, o.maw ?? 0.05, o.sq ?? 0, o.up ?? 0, o.tilt ?? 0, o.glut ?? 0, o.legs ?? 0, o.show ?? 0, o.wide ?? 1] });
const gulp = (o, t) => maw({ ...o, ph: t * 4 });
devoreur.sheet = { w: 156, h: 116, ox: 74, oy: 104, ramps: { 28: ramp('0a0818 1c1434 332250 553a70 86608a bd94a4 ecd0c4'), 21: ramp('3a1a66 7a3aa8 cf6fd6 ffb4ea', { glow: true }), 20: ramp('2c2433 6a5f70 b4aeb0 ece6da fffdf4') } };
devoreur.anims = {
  sleep: { fps: 4, loop: true, frames: range(6, (t) => maw({ sq: 0.5 + Math.sin(t * TAU) * 0.06, maw: 0.02, ph: t * TAU })) },
  rise: { fps: 9, loop: false, frames: keyed([[0, { sq: 0.5, maw: 0.02, tilt: 0, show: 0 }], [0.45, { sq: -0.1, maw: 0.1, tilt: 0.12, show: 0 }], [0.75, { sq: -0.1, maw: 1, tilt: 0.16, show: 0.4 }], [1, { sq: 0, maw: 0.1, tilt: 0, show: 0 }]], even(9), gulp) },
  idle: { fps: 8, loop: true, frames: range(8, (t) => maw({ sq: Math.sin(t * TAU) * 0.08, maw: 0.12 + Math.sin(t * TAU) * 0.05, ph: t * TAU })) },
  walk: { fps: 11, loop: true, frames: range(8, (t) => maw({ sq: Math.sin(t * TAU * 2) * 0.08, maw: 0.14, legs: 1, tilt: Math.sin(t * TAU) * 0.05, ph: t * TAU })) },
  inhale: { fps: 10, loop: true, frames: range(4, (t) => maw({ maw: 0.94 + Math.sin(t * TAU) * 0.06, sq: -0.14, tilt: 0.06, show: 0.5, ph: t * TAU, wide: 1.1 })) },
  gulp: { fps: 13, loop: false, frames: keyed([[0, { maw: 1, sq: -0.14, glut: 0, show: 0.5 }], [0.3, { maw: 0.02, sq: 0.2, glut: 0.6, show: 0 }], [1, { maw: 0.04, sq: 0.1, glut: 1, show: 0 }]], even(6), gulp) },
  spit: { fps: 14, loop: false, frames: keyed([[0, { maw: 0.04, sq: 0.2, glut: 1, tilt: 0.1, show: 0 }], [0.3, { maw: 0.02, sq: 0.36, glut: 1.1, tilt: 0.14, show: 0 }], [0.5, { maw: 0.8, sq: -0.2, glut: 0.2, tilt: -0.14, show: 0.6 }], [1, { maw: 0.2, sq: 0, glut: 0, tilt: 0, show: 0 }]], even(8), gulp) },
  crouch: { fps: 12, loop: false, frames: even(5).map((t) => maw({ sq: t * 0.8, maw: 0.05, legs: 0.4, ph: t * 3 })) },
  leap: { fps: 10, loop: true, frames: range(2, (t) => maw({ sq: -0.3, up: 8, maw: 0.3, legs: 1, tilt: 0.1, ph: t * 4 })) },
  land: { fps: 14, loop: false, frames: keyed([[0, { sq: 1, maw: 0.02, glut: 0.4 }], [0.4, { sq: 0.6, maw: 0.05, glut: 0.2 }], [1, { sq: 0, maw: 0.1, glut: 0 }]], even(6), gulp) },
  bite: { fps: 16, loop: false, frames: keyed([[0, { maw: 0.7, sq: 0, tilt: 0.16, show: 0.2 }], [0.3, { maw: 1, sq: -0.1, tilt: 0.2, show: 0.4 }], [0.5, { maw: 0.02, sq: 0.1, tilt: -0.18, show: 0 }], [1, { maw: 0.1, sq: 0, tilt: 0, show: 0 }]], even(8), gulp) },
  hurt: { fps: 10, loop: false, frames: [maw({ maw: 0.6, sq: 0.2, tilt: 0.24, show: 0.4, ph: 1 }), maw({ maw: 0.3, sq: 0.3, tilt: 0.1, show: 0.1, ph: 2 })] },
  kneel: { fps: 9, loop: false, frames: keyed([[0, { maw: 0.5, sq: 0.2, tilt: 0.1, show: 0.3 }], [1, { maw: 0.8, sq: 0.7, tilt: -0.06, show: 1 }]], even(5), gulp) },
  death: { fps: 7, loop: false, frames: keyed([[0, { maw: 1, sq: 0, tilt: 0.2, show: 0.6, glut: 1 }], [0.4, { maw: 0.9, sq: 0.5, tilt: 0, show: 1, glut: 0.4 }], [1, { maw: 0.6, sq: 1.5, tilt: -0.02, show: 1.3, glut: -0.4 }]], even(12), gulp) },
};

// ------------------------------------------------------------------ Le Cœur de l'Abîme
const coeur = {
  name: 'coeur', yaw: 0.36, pitch: 0.04,
  glsl: /* glsl */`
#define FLESH 28.
#define HATE 29.
#define PH uP[0]
#define BEATS uP[1]
#define OPEN uP[2]
#define RINGS uP[3]
#define DEAD uP[4]
#define SPIN uP[5]
#define RAGE uP[6]
vec2 map(vec3 p){vec2 r=vec2(1e3,0);p.y-=62.;float B=1.+BEATS*.09-DEAD*.2;vec3 q=p/B;
 // muscle : deux ventricules et leurs oreillettes
 float d=ell(q-vec3(4.,-8.,0),vec3(27.,36.,24.));d=smin(d,ell(q-vec3(-15.,3.,3.),vec3(20.,29.,20.)),9.);d=smin(d,ell(q-vec3(15.,20.,-3.),vec3(17.,14.,16.)),7.);d=smin(d,ell(q-vec3(-15.,25.,2.),vec3(15.,12.,14.)),7.);d+=(noise(q*.14)-.5)*4.+sin(q.y*.32+q.x*.24+sin(q.z*.3)*2.)*.8;
 // la fente : quelque chose regarde
 vec3 e=q-vec3(12.,-5.,17.);e.xy=rot(.34)*e.xy;e.xz=rot(-.6)*e.xz;d=smax(d,-ell(e,vec3(4.+OPEN*8.,17.,15.)),2.4);r=U(r,vec2(d*B*.75,FLESH));r=U(r,vec2((ell(q-vec3(5.,-5.,4.),vec3(15.,19.,14.)))*B,OPEN>.12?HATE:VOID));
 if(OPEN>.12){r=U(r,vec2(ell(q-vec3(13.,-5.,18.),vec3(2.4,8.,2.6)),VOID));}
 // artères : elles tiennent tout le plafond
 for(int i=0;i<5;i++){float k=float(i);vec3 a=vec3(-17.+k*8.4,24.+hash(k)*7.,(hash(k+3.)-.5)*14.),b=a+vec3((k-2.)*5.,19.,-4.),c=b+vec3((k-2.)*9.+sin(PH+k)*1.5,30.,-6.);float w=6.4-abs(k-1.6)*1.1+BEATS*1.2*sin(k+2.);r=S(r,vec2(cone2(p,a,b,w,w*.86),FLESH),3.);r=S(r,vec2(cone2(p,b,c,w*.86,w*.6),FLESH),2.);vec3 m=mix(a,b,.7);r=U(r,vec2(max(length((p-m).xz)-w-.7,abs(p.y-m.y)-1.1)*.7,IRON));}
 for(int i=0;i<6;i++){float k=float(i),a=k*1.05+.5;vec3 o=vec3(cos(a)*20.,-24.-hash(k)*10.,sin(a)*14.),b=o+vec3(cos(a)*10.,-13.,sin(a)*5.),c=b+vec3(cos(a)*14.+sin(PH+k)*2.,-16.,0);r=S(r,vec2(cone2(p,o,b,4.4,2.8),FLESH),3.);r=S(r,vec2(cone2(p,b,c,2.8,.6),FLESH),1.);}
 // le cadran brisé, planté dedans comme une couronne trop petite
 for(int i=0;i<2;i++){float k=float(i);vec3 g=p-vec3(0,-2.+k*4.-DEAD*30.*(1.-k*.5),0);g.xz=rot(SPIN*(1.-k*1.7)+k)*g.xz;g.xy=rot(.42-k*.9)*g.xy;float a=atan(g.z,g.x);float ring=max(abs(length(g.xz)-42.-k*6.)-1.9,abs(g.y)-1.5);ring=max(ring,(abs(a+k*2.)-2.3+k*.3)*20.);if(RINGS>k*.5+.1){r=U(r,vec2(ring*.8,GOLD));for(int j=0;j<7;j++){float b=float(j)*.62-2.-k*2.;vec3 o=vec3(cos(b),0,sin(b))*(42.+k*6.);if(abs(b+k*2.)<2.2)r=U(r,vec2(cone2(g,o,o*1.17,1.5,.25),GOLD));}}}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==FLESH){vec3 q=p;float v=abs(noise(q*.07+2.)-.5);L=L*1.02+.02+(noise(q*.22)-.5)*.26;if(v<.03+BEATS*.012){L+=.2;if(RAGE>.4&&v<.02)m=HATE;}L-=smoothstep(.05,0.,crack(q*.045+DEAD))*.16*(1.+DEAD);L*=1.-DEAD*.35;}if(m==HATE)L=.5+.5*L+RAGE*.1;}`,
};
const beat = (o) => ({ params: [o.ph ?? 0, o.beat ?? 0, o.open ?? 0, o.rings ?? 1, o.dead ?? 0, o.spin ?? 0, o.rage ?? 0] });
const throb = (t) => Math.max(0, Math.sin(t * TAU)) ** 3 + 0.6 * Math.max(0, Math.sin(t * TAU - 1.1)) ** 5;
coeur.sheet = { w: 176, h: 182, ox: 88, oy: 168, ramps: { 28: ramp('10040a 2c0a18 581428 8c2a38 c0524a e88e6c ffd0a0') } };
coeur.anims = {
  sleep: { fps: 5, loop: true, frames: range(8, (t) => beat({ beat: throb(t) * 0.6, ph: t * TAU, spin: 0 })) },
  idle: { fps: 10, loop: true, frames: range(10, (t) => beat({ beat: throb(t), ph: t * TAU, spin: t * 0.6 - 0.3, open: 0.1 })) },
  gaze: { fps: 10, loop: true, frames: range(8, (t) => beat({ beat: throb(t), ph: t * TAU, open: 0.9 + Math.sin(t * TAU) * 0.1, spin: 0.3 })) },
  rage: { fps: 14, loop: true, frames: range(8, (t) => beat({ beat: throb(t) * 1.5, ph: t * TAU, open: 0.6 + Math.sin(t * TAU) * 0.2, rings: 0.55, rage: 1, spin: t * 0.9 })) },
  wind: { fps: 12, loop: false, frames: even(6).map((t) => beat({ beat: -t * 1.4, ph: t * 4, open: 0.1 + t * 0.4, rage: t, spin: 0.3 })) },
  burst: { fps: 14, loop: false, frames: even(6).map((t) => beat({ beat: 2.4 * (1 - t), ph: t * 5, open: 0.8 - t * 0.6, rage: 1 - t, spin: 0.3 })) },
  hurt: { fps: 11, loop: false, frames: [beat({ beat: -1.4, open: 0, rage: 1, ph: 1 }), beat({ beat: 1, open: 0.3, rage: 0.6, ph: 2 })] },
  death: { fps: 7, loop: false, frames: even(14).map((t) => beat({ beat: t < 0.5 ? Math.sin(t * 40) * 1.6 : -(t - 0.5) * 2, ph: t * 9, open: t < 0.6 ? 0.9 : 0.9 - (t - 0.6) * 2, rage: 1 - t, dead: Math.max(0, t - 0.4) * 1.6, rings: 1, spin: t * 2 })) },
};

export const BOSSES = { gardien, reine, silence, devoreur, coeur };
