// Les gens de Là-haut. Ceux-là ne sont pas des monstres : ils attendent, ils trient, ils mettent
// la table. Et ceux qui ont marché les premiers, qu'on ne voit que de dos.
import { ramp } from './ramps.js';
import { TAU, range, even } from './poses.js';

const posed = (...names) => (o = {}) => ({ params: names.map((n) => o[n] ?? 0) });

// ------------------------------------------------------------------ Le Galibot : quatorze ans, une barrette trop grande
const galibot = {
  name: 'galibot', yaw: 0.62, pitch: 0.1,
  glsl: /* glsl */`
#define PH uP[0]
#define NOD uP[1]
#define TALK uP[2]
#define KNOCK uP[3]
#define UPL uP[4]
#define WAVE uP[5]
vec2 map(vec3 p){vec2 r=vec2(1e3,0);
 for(float s=-1.;s<2.;s+=2.){vec3 f=vec3(.6+s*1.2,0,s*3.);r=U(r,vec2(cone2(p,vec3(-.4,13.,s*2.2),f+vec3(-.4,3.,0),2.8,2.3),CLOAK));vec3 q=p-f;r=U(r,vec2(max(ell(q-vec3(1.4,1.2,0),vec3(4.6,2.5,2.4)),-q.y),WOOD));}
 // la veste d'un grand frère, serrée à la ficelle
 {float t=clamp((26.-p.y)/16.,0.,1.),a=atan(p.z,p.x);float R=mix(4.4,6.6,t)+sin(a*5.)*.3*t;float d=max(length(p.xz*vec2(1.,.92))-R,max(p.y-26.,10.4+sin(a*6.)*.6-p.y));r=U(r,vec2(d*.75,WAX));r=U(r,vec2(max(abs(length(p.xz*vec2(1.,.92))-R-.1)-.5,abs(p.y-14.6)-.7),BONE));for(int i=0;i<3;i++)r=U(r,vec2(length(p-vec3(5.6-float(i)*.3,17.+float(i)*2.8,.4))-.7,BRONZE));r=U(r,vec2(ell(p-vec3(.2,26.,0),vec3(4.,1.9,4.2)),RED));r=U(r,vec2(box(p-vec3(5.6,14.4,-3.6),vec3(.8,2.,1.8)),WAX));}
 // tête charbonnée, oreilles décollées, barrette sur les sourcils
 {vec3 q=p-vec3(1.2,32.6,0);q.xy=rot(-NOD+UPL*.5)*q.xy;r=U(r,vec2(ell(q,vec3(5.2,5.4,5.)),SKIN));r=U(r,vec2(ell(q-vec3(5.4,-.6,0),vec3(1.3,1.1,1.1)),SKIN));for(float s=-1.;s<2.;s+=2.){r=U(r,vec2(ell(q-vec3(.2,-.4,s*5.4),vec3(1.4,1.9,.9)),SKIN));r=U(r,vec2(ell(q-vec3(4.4,.6,s*2.),vec3(1.,1.3,1.1)),BONE));r=U(r,vec2(length(q-vec3(5.1,.5,s*2.))-.7,VOID));}r=U(r,vec2(ell(q-vec3(4.7,-2.8-TALK*.3,0),vec3(.9,.4+TALK*.9,1.3)),VOID));
  vec3 h=q-vec3(-.3,3.2,0);h.xy=rot(-.1)*h.xy;r=U(r,vec2(max(ell(h,vec3(6.8,5.6,6.6)),-h.y-.2),BOOT));r=U(r,vec2(max(length(h.xz*vec2(.86,1.))-7.4,abs(h.y+.1)-.7),BOOT));r=U(r,vec2(max(ell(h,vec3(7.3,6.1,1.1)),-h.y),IRON));}
 // la lampe au bout d'un bras, l'autre main qui frappe trois fois
 {vec3 o=vec3(0,23.6,4.4),h=mix(vec3(7.,15.+sin(PH)*.5,6.6),vec3(5.,37.,8.),WAVE),e=mix(o,h,.5)+vec3(-1.6,-1.4,2.);r=U(r,vec2(cone2(p,o,e,2.5,2.1),WAX));r=U(r,vec2(cone2(p,e,h,2.2,2.),WAX));r=U(r,vec2(length(p-h)-1.6,SKIN));vec3 l=p-h-vec3(.3,-5.6,0);r=U(r,vec2(max(length(l.xz)-1.9,abs(l.y)-2.4),AMBER));r=U(r,vec2(max(length(l.xz)-2.4,abs(abs(l.y)-2.9)-.7),BRONZE));r=U(r,vec2(torus(l-vec3(0,4.4,0),1.3,.4),IRON));}
 {vec3 o=vec3(0,23.6,-4.4),h=mix(vec3(5.,14.,-5.),vec3(9.+KNOCK*2.6,24.+KNOCK,-3.),min(1.,KNOCK*3.)),e=mix(o,h,.5)+vec3(-1.6,-1.8,-2.);r=U(r,vec2(cone2(p,o,e,2.5,2.1),WAX));r=U(r,vec2(cone2(p,e,h,2.2,2.),WAX));r=U(r,vec2(length(p-h)-1.7,SKIN));}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==WAX)L=L*.9+.02+(noise(p*vec3(.8,.4,.8))-.5)*.16;if(m==SKIN){L=L*.8+.16;if(noise(p*.45+3.)>.6)L-=.2;}if(m==AMBER)L=.86;if(m!=AMBER)L+=clamp(1.-length(p-vec3(9.,10.,7.))/15.,0.,1.)*.3;}`,
};
const lad = posed('ph', 'nod', 'talk', 'knock', 'upl', 'wave');
galibot.sheet = { w: 48, h: 50, ox: 22, oy: 45, ramps: { 17: ramp('0e1018 20242c 383c42 565a58 7e8076 b0ae9c'), 8: ramp('0a0c14 1a1e28 2e343e 4a5058 6e7474'), 20: ramp('2a1a1e 5a3a34 946652 cc9c78 f0cca4'), 11: ramp('1c1210 3e2a20 6a4a34 9a7450 c8a478') } };
galibot.anims = {
  idle: { fps: 6, loop: true, frames: range(10, (t) => lad({ ph: t * TAU, nod: Math.sin(t * TAU) * 0.06, upl: t > 0.6 && t < 0.9 ? 0.5 : 0 })) },
  talk: { fps: 8, loop: true, frames: range(6, (t) => lad({ ph: t * TAU, nod: Math.sin(t * TAU) * 0.08, talk: 0.5 + Math.sin(t * TAU * 2) * 0.5 })) },
  knock: { fps: 9, loop: false, frames: [0.35, 1, 0.35, 1, 0.35, 1, 0.4, 0].map((k) => lad({ knock: k, nod: k * 0.1 })) },
  wave: { fps: 8, loop: true, frames: range(6, (t) => lad({ ph: t * TAU, wave: 0.9 + Math.sin(t * TAU) * 0.1, upl: 0.4, talk: 0.6 })) },
};

// ------------------------------------------------------------------ La Trieuse : un foulard, un panier, et des yeux qui savent
const trieuse = {
  name: 'trieuse', yaw: 0.6, pitch: 0.1,
  glsl: /* glsl */`
#define PH uP[0]
#define NOD uP[1]
#define TALK uP[2]
#define SORT uP[3]
vec2 map(vec3 p){vec2 r=vec2(1e3,0);
 for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(max(ell(p-vec3(2.4,1.2,s*2.8),vec3(4.4,2.3,2.3)),-p.y),WOOD));
 {float t=clamp((24.-p.y)/21.,0.,1.),a=atan(p.z,p.x);float R=mix(4.2,9.6,pow(t,.8))+sin(a*8.+sin(p.y*.2))*.6*t;r=U(r,vec2(max(length(p.xz)-R,max(p.y-24.,2.4+sin(a*8.)*.5-p.y))*.7,CLOAK));float ap=max(abs(length(p.xz)-R-.3)-.5,max(max(p.y-23.,5.-p.y),abs(a)*R-5.4));r=U(r,vec2(ap*.7,WAX));}
 {vec3 c=p-vec3(.4,29.,0);r=U(r,vec2(ell(c,vec3(5.2,7.,6.)),RED));r=U(r,vec2(max(abs(ell(c-vec3(.4,2.6,0),vec3(6.4,5.,7.6)))-.6,-c.y+.6),VERDI));r=U(r,vec2(cone2(c,vec3(5.,1.,0),vec3(6.4,-5.,1.),1.7,.5),VERDI));}
 {vec3 q=p-vec3(1.6,40.6,0);q.xy=rot(-NOD)*q.xy;r=U(r,vec2(ell(q,vec3(4.7,5.3,4.6)),SKIN));r=U(r,vec2(ell(q-vec3(4.8,-.4,0),vec3(1.4,1.2,1.)),SKIN));for(float s=-1.;s<2.;s+=2.){r=U(r,vec2(ell(q-vec3(4.1,.7,s*1.9),vec3(.7,1.,.9)),VOID));}r=U(r,vec2(ell(q-vec3(4.3,-2.8-TALK*.2,0),vec3(.8,.35+TALK*.7,1.2)),RED));
  float f=max(ell(q-vec3(-.9,1.2,0),vec3(5.7,5.7,5.6)),q.x-2.2+q.y*-.3);r=U(r,vec2(f,CLOAK2));r=U(r,vec2(cone2(q,vec3(-4.6,-2.6,0),vec3(-9.4,-6.+sin(PH)*.8,1.),1.8,.5),CLOAK2));r=U(r,vec2(cone2(q,vec3(-4.6,-2.6,0),vec3(-8.,-8.+cos(PH)*.8,-1.6),1.6,.4),CLOAK2));r=U(r,vec2(cone2(q,vec3(3.,4.,-2.),vec3(4.,1.6,-3.6),1.4,.5),AMBER));}
 // le panier sur la hanche, plein de noir et d'une seule fleur
 {vec3 b=p-vec3(9.,17.5,2.);r=U(r,vec2(max(max(length(b.xz*vec2(1.,.8))-6.4-b.y*.3,abs(b.y)-4.),-max(length(b.xz*vec2(1.,.8))-5.4-b.y*.3,-b.y-2.6))+sin(atan(b.z,b.x)*12.)*sin(b.y*2.)*.2,WOOD));r=U(r,vec2(ell(b-vec3(0,3.,0),vec3(5.8,3.4,7.))-(crack(b*.4)-.3)*1.8,48.));r=U(r,vec2(caps(b,vec3(-2.,4.,2.),vec3(-3.,10.+sin(PH)*.4,2.4),.45),MOSS));r=U(r,vec2(ell(b-vec3(-3.,11.+sin(PH)*.4,2.4),vec3(1.7,1.4,1.7)),FLAMEM));}
 for(float s=-1.;s<2.;s+=2.){vec3 o=vec3(0,33.,s*5.4),h=s>0.?vec3(8.,20.5,7.4):mix(vec3(8.,20.,-3.4),vec3(11.+sin(PH*2.)*2.,23.+cos(PH*2.)*2.,0.),SORT),e=mix(o,h,.5)+vec3(-2.6,-2.,s*2.4);r=U(r,vec2(cone2(p,o,e,2.4,2.),RED));r=U(r,vec2(cone2(p,e,h,1.8,1.4),SKIN));r=U(r,vec2(length(p-h)-1.6,SKIN));}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==SKIN){L=L*.8+.18;if(noise(p*.5+9.)>.66)L-=.16;}if(m==WAX)L=L*.8+.02+(noise(p*.6)-.5)*.3;if(m==FLAMEM)L=.8;if(m==CLOAK)L=L*1.05+.04;}`,
};
const sorter = posed('ph', 'nod', 'talk', 'sort');
trieuse.sheet = { w: 52, h: 56, ox: 24, oy: 51, ramps: { 19: ramp('0e1830 1c3460 34589a 5c88c0 9cc0dc'), 7: ramp('1c1420 3a2838 5c4050 806070 a88c90'), 5: ramp('1c1a24 38343e 5c5660 88808a'), 18: ramp('c83c30 f06a4c ffb088', { weight: 2 }), 8: ramp('0c0a14 1c1a28 322f42 4e4a5e 726e80'), 20: ramp('3a1f2a 7a4a44 b8806a e6b890 fbe2c0') } };
trieuse.anims = {
  idle: { fps: 8, loop: true, frames: range(10, (t) => sorter({ ph: t * TAU, nod: 0.16 + Math.sin(t * TAU) * 0.04, sort: 1 })) },
  talk: { fps: 8, loop: true, frames: range(6, (t) => sorter({ ph: t * TAU, nod: Math.sin(t * TAU) * 0.06, talk: 0.5 + Math.sin(t * TAU * 2) * 0.5 })) },
};

// ------------------------------------------------------------------ La Mère : elle met la table pour deux. Depuis combien de temps, elle ne compte plus
const mere = {
  name: 'mere', yaw: 0.6, pitch: 0.1,
  glsl: /* glsl */`
#define PH uP[0]
#define NOD uP[1]
#define TALK uP[2]
#define OLD uP[3]
#define HOLD uP[4]
vec2 map(vec3 p){vec2 r=vec2(1e3,0);p.x-=OLD*max(p.y-14.,0.)*.12;p.y*=1.+OLD*.07;
 for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(max(ell(p-vec3(2.,1.,s*2.6),vec3(4.,2.,2.2)),-p.y),BOOT));
 {float t=clamp((25.-p.y)/22.,0.,1.),a=atan(p.z,p.x);float R=mix(5.,10.4,pow(t,.7))+sin(a*9.)*.5*t;r=U(r,vec2(max(length(p.xz)-R,max(p.y-25.,2.+sin(a*9.)*.4-p.y))*.7,CLOAK));r=U(r,vec2(max(abs(length(p.xz)-R-.4)-.5,max(max(p.y-24.,4.6-p.y),abs(a)*R-6.4))*.7,BONE));}
 {vec3 c=p-vec3(.2,30.,0);r=U(r,vec2(ell(c,vec3(6.2,7.4,6.8)),RED));if(OLD>.5){r=U(r,vec2(max(abs(ell(c-vec3(0,1.6,0),vec3(7.,6.6,8.2)))-.7,-c.y-3.4),WAX));for(int i=0;i<6;i++){float a=float(i)*1.05;r=U(r,vec2(caps(c,vec3(cos(a)*6.6,-2.6,sin(a)*7.6),vec3(cos(a)*7.,-6.,sin(a)*8.),.5),WAX));}}else r=U(r,vec2(max(ell(c-vec3(0,5.,0),vec3(4.8,2.2,5.)),-1e3),BONE));}
 {vec3 q=p-vec3(1.8,41.6,0);q.xy=rot(-NOD)*q.xy;r=U(r,vec2(ell(q,vec3(4.9,5.5,4.8)),SKIN));r=U(r,vec2(ell(q-vec3(5.,-.4,0),vec3(1.4,1.2,1.1)),SKIN));for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(ell(q-vec3(4.4,.7,s*2.),vec3(.7,OLD>.5?.45:.95,1.)),VOID));r=U(r,vec2(ell(q-vec3(4.6,-2.9-TALK*.2,0),vec3(.8,.35+TALK*.7,1.3)),ROSE));
  float h=ell(q-vec3(-1.,1.8,0),vec3(5.6,5.4,5.5))+sin(q.z*2.6+q.y)*.2;h=max(h,q.x-2.4-q.y*.34);r=U(r,vec2(h,OLD>.5?CLOAK2:WOOD));r=U(r,vec2(length(q-vec3(-5.,4.6,0))-2.9+sin(q.y*3.)*.2,OLD>.5?CLOAK2:WOOD));}
 // la soupière, ou une seconde assiette
 {float b=sin(PH)*.4;vec3 z=p-vec3(11.,23.+b,0);if(HOLD>.5){r=U(r,vec2(max(ell(z,vec3(5.2,4.,5.2)),z.y-1.),BONE));r=U(r,vec2(max(abs(length(z.xz)-5.)-.6,abs(z.y-1.)-.5),CLOAK2));r=U(r,vec2(ell(z-vec3(0,1.2,0),vec3(4.6,.7,4.6)),BRONZE));}
  for(float s=-1.;s<2.;s+=2.){vec3 o=vec3(0,34.,s*6.),h=mix(vec3(5.,20.,s*2.6),vec3(10.,22.+b,s*5.),HOLD),e=mix(o,h,.5)+vec3(-2.4,-2.6,s*2.6);r=U(r,vec2(cone2(p,o,e,2.7,2.2),RED));r=U(r,vec2(cone2(p,e,h,2.,1.6),SKIN));r=U(r,vec2(length(p-h)-1.8,SKIN));}}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==SKIN)L=L*.8+.18-OLD*.04;if(m==BONE)L=L*.85+.12;if(m==CLOAK2&&OLD>.5)L=L*.7+.36;if(m==CLOAK)L=L*1.05+.05+(sin(p.y*.9)*sin(atan(p.z,p.x)*12.))*.05;}`,
};
const mum = posed('ph', 'nod', 'talk', 'old', 'hold');
mere.sheet = { w: 54, h: 58, ox: 24, oy: 53, ramps: { 8: ramp('0f1428 1f2c50 36507c 5c7ca4 96b4c8'), 7: ramp('241824 4a2c3c 78485a a87482 d4a8a8'), 19: ramp('2a3040 5a6478 94a0ac ccd4d4 f8faf4'), 17: ramp('1c1826 3a3444 5e5668 8a8290 b8b0b4'), 11: ramp('140a0e 30181a 54302a 7e4e3a a87450'), 20: ramp('3a1f2a 7a4a44 b8806a e6b890 fbe2c0') } };
const mums = (old, tag) => ({
  [`idle${tag}`]: { fps: 6, loop: true, frames: range(8, (t) => mum({ old, hold: 1, ph: t * TAU, nod: 0.08 + old * 0.1 + Math.sin(t * TAU) * 0.04 })) },
  [`talk${tag}`]: { fps: 7, loop: true, frames: range(6, (t) => mum({ old, hold: 1, ph: t * TAU, nod: old * 0.06 + Math.sin(t * TAU) * 0.06, talk: 0.5 + Math.sin(t * TAU * 2) * 0.5 })) },
});
mere.anims = { ...mums(1, ''), ...mums(0, '-jadis') };

// ------------------------------------------------------------------ Aube : plus de cent ans, et toujours l'air de désobéir
const aube = {
  name: 'aube', yaw: 0.6, pitch: 0.1,
  glsl: /* glsl */`
#define PH uP[0]
#define NOD uP[1]
#define TALK uP[2]
#define ARMU uP[3]
#define CLOSE uP[4]
vec2 map(vec3 p){vec2 r=vec2(1e3,0);p.x-=max(p.y-10.,0.)*.2;
 for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(max(ell(p-vec3(2.,1.2,s*2.4),vec3(3.8,2.,2.)),-p.y),BOOT));
 // un manteau d'homme, trop grand : le sien, à lui
 {float t=clamp((22.-p.y)/20.,0.,1.),a=atan(p.z,p.x);float R=mix(4.6,8.4,pow(t,.8))+sin(a*5.+PH*.4)*.4*t;r=U(r,vec2(max(length(p.xz)-R,max(p.y-23.,1.8+sin(a*7.)*.4-p.y))*.7,CLOAK));r=U(r,vec2(max(abs(a),0.)<1e3?max(abs(length(p.xz)-R-.1)-.4,max(abs(a)*R-1.,p.y-22.))*.7:1e3,GOLD));}
 r=U(r,vec2(ell(p-vec3(0,23.,0),vec3(5.8,4.2,6.4)),CLOAK));{vec3 c=p-vec3(.6,25.4,0);r=U(r,vec2(ell(c,vec3(5.2,2.4,5.6))+sin(atan(c.z,c.x)*7.)*.3,RED));r=U(r,vec2(cone2(c,vec3(4.,0,2.),vec3(6.,-9.+sin(PH)*.6,3.),1.6,.6),RED));}
 {vec3 q=p-vec3(2.2,31.6,0);q.xy=rot(-NOD)*q.xy;r=U(r,vec2(ell(q,vec3(4.7,5.,4.6)),SKIN));r=U(r,vec2(ell(q-vec3(4.8,-.6,0),vec3(1.4,1.2,1.1)),SKIN));for(float s=-1.;s<2.;s+=2.){r=U(r,vec2(ell(q-vec3(4.3,.6,s*1.9),vec3(.7,mix(1.1,.3,CLOSE),1.)),VOID));if(CLOSE<.5)r=U(r,vec2(length(q-vec3(4.8,.9,s*1.7))-.4,BONE));}r=U(r,vec2(ell(q-vec3(4.4,-2.8-TALK*.3,0),vec3(.8,.4+TALK*1.1,1.2)),VOID));
  // des cheveux blancs qui n'en font qu'à leur tête
  float h=max(ell(q-vec3(-.9,1.4,0),vec3(5.4,5.2,5.4)),q.x-2.2-q.y*.4);r=U(r,vec2(h,CLOAK2));for(int i=0;i<9;i++){float k=float(i),a=.8+k*.36;vec3 o=vec3(-1.+cos(a)*4.4,1.4+sin(a)*4.4,(hash(k)-.5)*6.),e=o+vec3(cos(a)*3.6-1.6,sin(a)*3.4+1.+sin(PH+k)*.6,(hash(k+2.)-.5)*5.);r=U(r,vec2(cone2(q,o,e,1.7,.25),CLOAK2));}
  vec3 c=q-vec3(-.6,5.2,0);c.xy=rot(.2)*c.xy;float a=atan(c.z,c.x);float top=1.6+abs(fract(a*.955+.5)-.5)*4.4;r=U(r,vec2(max(abs(length(c.xz)-4.2)-.45,max(-c.y-.6,c.y-top))*.7,GOLD));}
 // une canne, et l'autre main, qu'elle pose ou qu'elle tend
 {vec3 h=vec3(8.4,16.4+sin(PH)*.3,4.6),o=vec3(.4,22.6,5.),e=mix(o,h,.5)+vec3(-2.,-2.,2.);r=U(r,vec2(cone2(p,o,e,2.5,2.1),CLOAK));r=U(r,vec2(cone2(p,e,h,2.1,1.8),CLOAK));r=U(r,vec2(length(p-h)-1.6,SKIN));r=U(r,vec2(caps(p,h+vec3(0,1.6,0),vec3(7.,.4,4.8),.8),WOOD));r=U(r,vec2(torus((p-h-vec3(-1.2,2.,0)),1.8,.7),WOOD));}
 {vec3 h=mix(vec3(5.,15.,-4.),vec3(10.,27.+sin(PH)*.5,-3.),ARMU),o=vec3(.4,22.6,-5.),e=mix(o,h,.5)+vec3(-1.6,-2.4,-2.);r=U(r,vec2(cone2(p,o,e,2.5,2.1),CLOAK));r=U(r,vec2(cone2(p,e,h,2.1,1.8),CLOAK));r=U(r,vec2(length(p-h)-1.6,SKIN));}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==SKIN)L=L*.8+.2;if(m==CLOAK2)L=L*.7+.36;if(m==CLOAK)L=L*1.05+.05;if(m==BONE)L=1.;}`,
};
const queen = posed('ph', 'nod', 'talk', 'armu', 'close');
aube.sheet = { w: 48, h: 50, ox: 21, oy: 45, ramps: { 19: ramp('2a3040 5a6478 94a0ac ccd4d4 f8faf4'), 20: ramp('3a1f2a 7a4a44 b8806a e6b890 fbe2c0'), 8: ramp('0a0920 1a1a44 2e3670 4e5e98 86a0c4') } };
aube.anims = {
  idle: { fps: 6, loop: true, frames: range(10, (t) => queen({ ph: t * TAU, nod: 0.06 + Math.sin(t * TAU) * 0.04, close: t > 0.82 ? 1 : 0 })) },
  talk: { fps: 7, loop: true, frames: range(6, (t) => queen({ ph: t * TAU, nod: Math.sin(t * TAU) * 0.07, talk: 0.5 + Math.sin(t * TAU * 2) * 0.5 })) },
  sing: { fps: 6, loop: true, frames: range(8, (t) => queen({ ph: t * TAU, nod: -0.2 + Math.sin(t * TAU) * 0.05, talk: 0.4 + Math.sin(t * TAU) * 0.4, close: 1 })) },
  reach: { fps: 6, loop: true, frames: range(8, (t) => queen({ ph: t * TAU, nod: -0.16, armu: 1, talk: 0 })) },
};

// ------------------------------------------------------------------ Les marcheurs : treize lampes, vues de dos
const marcheurs = {
  name: 'marcheurs', yaw: -0.5, pitch: 0.06,
  glsl: /* glsl */`
#define PH uP[0]
#define TALL uP[1]
#define FAT uP[2]
#define HAT uP[3]
#define BACK uP[4]
#define SKIRT uP[5]
vec2 map(vec3 p){vec2 r=vec2(1e3,0);p/=TALL;
 for(float s=-1.;s<2.;s+=2.){float a=PH+(s>0.?0.:PI);vec3 f=vec3(cos(a)*5.,max(0.,sin(a))*3.,s*2.6);r=U(r,vec2(cone2(p,vec3(0,17.,s*2.),f+vec3(0,2.,0),2.6,1.9),CLOAK));r=U(r,vec2(max(ell(p-f-vec3(1.2,.8,0),vec3(3.8,2.,2.)),-(p.y-f.y)),BOOT));}
 {float t=clamp((36.-p.y)/20.,0.,1.),a=atan(p.z,p.x);float low=mix(15.,3.,SKIRT),R=mix(4.6,6.4+SKIRT*2.4,t)*FAT+sin(a*6.)*.4*t;r=U(r,vec2(max(length(p.xz)-R,max(p.y-36.,low+sin(a*5.+PH)*.8-p.y))*.7,CLOAK));}
 r=U(r,vec2(ell(p-vec3(0,35.,0),vec3(5.*FAT,3.,6.2*FAT)),CLOAK));vec3 q=p-vec3(1.2,42.6,0);r=U(r,vec2(ell(q,vec3(4.6,5.2,4.5)),SKIN));
 if(HAT<.5){r=U(r,vec2(max(ell(q-vec3(-.2,2.4,0),vec3(6.,5.,5.8)),-q.y+2.),BOOT));r=U(r,vec2(max(length(q.xz)-6.8,abs(q.y-2.2)-.6),BOOT));}else if(HAT<1.5){r=U(r,vec2(max(ell(q-vec3(-.8,.8,0),vec3(5.8,6.,5.8)),q.x-2.4),RED));r=U(r,vec2(cone2(q,vec3(-3.,-4.,0),vec3(-6.,-9.+sin(PH),0),2.4,.6),RED));}else if(HAT<2.5){r=U(r,vec2(max(length(q.xz)-8.6,abs(q.y-3.4)-.6),WOOD));r=U(r,vec2(max(length(q.xz)-4.6,abs(q.y-5.8)-2.4),WOOD));}else r=U(r,vec2(max(ell(q-vec3(-1.,1.4,0),vec3(5.4,5.2,5.4)),q.x-2.),WAX));
 if(BACK>.5&&BACK<1.5){r=U(r,vec2(rbox(p-vec3(-8.*FAT,29.,0),vec3(4.,7.,6.),2.),WOOD));r=U(r,vec2(cone2(p,vec3(-8.,37.,-7.),vec3(-8.,37.,7.),2.4,2.4),WAX));}if(BACK>1.5){vec3 k=p-vec3(-6.6*FAT,35.,0);r=U(r,vec2(ell(k,vec3(3.4,6.,4.)),RED));r=U(r,vec2(length(k-vec3(.4,6.6,0))-3.,SKIN));}
 {vec3 h=vec3(9.,24.+sin(PH)*.8,6.);r=U(r,vec2(cone2(p,vec3(0,33.,5.4),vec3(3.,26.,8.),2.5,2.1),CLOAK));r=U(r,vec2(cone2(p,vec3(3.,26.,8.),h,2.1,1.7),CLOAK));vec3 l=p-h-vec3(0,-4.6,0);r=U(r,vec2(ell(l,vec3(2.3,2.9,2.3)),FLAMEM));r=U(r,vec2(max(length(l.xz)-2.5,abs(abs(l.y)-3.)-.7),BRONZE));}
 r.x*=TALL;return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){p/=TALL;if(m!=FLAMEM)L=L*.8+clamp(1.-length(p-vec3(9.,20.,6.))/20.,0.,1.)*.5;else L=.9;}`,
};
const walker = posed('ph', 'tall', 'fat', 'hat', 'back', 'skirt');
const FOUNDERS = [[1, 1, 0, 1, 0], [0.92, 0.95, 1, 0, 1], [1.02, 1.2, 0, 0, 0], [0.7, 0.9, 0, 0, 0], [0.9, 1, 1, 2, 1], [1.04, 0.9, 2, 1, 0], [0.96, 1.25, 3, 0, 0], [0.62, 0.9, 1, 0, 1], [1, 1, 0, 0, 0], [0.88, 1.1, 1, 1, 1], [0.98, 0.95, 2, 0, 0], [0.8, 1, 3, 1, 0], [0.55, 0.9, 0, 0, 0]];
marcheurs.sheet = { w: 44, h: 58, ox: 22, oy: 53, ramps: { 8: ramp('0a0c14 181c28 2c3240 485060 7a8284'), 20: ramp('2a1a1e 5a3a34 946652 cc9c78 f0cca4') } };
marcheurs.anims = Object.fromEntries(FOUNDERS.map(([tall, fat, hat, back, skirt], i) => [`m${i}`, { fps: 9, loop: true, frames: range(6, (t) => walker({ ph: t * TAU, tall, fat, hat, back, skirt })) }]));

export const SAGA_FOLK = { galibot, trieuse, mere, aube, marcheurs };
