// Les guetteurs : une urne, un lustre, un chat, une chouette, un étai, un sablier. Ce qu'on
// dépasse sans le regarder. Chacun a une pose où il ressemble au décor de sa région.
import { ramp } from './ramps.js';
import { TAU, range, keyed, even } from './poses.js';

/** Une pose décrite par des valeurs nommées, dans l'ordre où le volume les attend. */
const posed = (...names) => (o = {}) => ({ params: names.map((n) => o[n] ?? 0) });
const HEAD = (...names) => `#define HATE 29.\n#define SOOT 48.\n#define LAMP 49.\n${names.map((n, i) => `#define ${n} uP[${i}]`).join('\n')}\n`;

// ------------------------------------------------------------------ Urne : quelqu'un s'est mis dedans, et n'en sort plus
const URNE = ['LID', 'LEGS', 'UPY', 'TILT', 'PH', 'WALK', 'BREAK', 'SQ'];
const urne = {
  name: 'urne', yaw: 0.45, pitch: 0.2,
  glsl: /* glsl */`${HEAD(...URNE)}
vec3 Q(vec3 p){p.y-=UPY+LEGS*7.;p.xy=rot(TILT)*p.xy;p.y/=1.-SQ*.22;p.xz*=1.-SQ*.16;return p;}
float wall(float y){float t=clamp(y/27.,0.,1.);return mix(4.6,11.4,smoothstep(0.,.5,t))*(1.-smoothstep(.52,.86,t)*.56)+smoothstep(.86,1.,t)*2.6;}
vec2 map(vec3 p){vec2 r=vec2(1e3,0);vec3 q=Q(p);float a=atan(q.z,q.x),R=length(q.xz);
 vec3 c=floor(q/7.5)+.5;vec3 b=q+normalize(c*7.5-vec3(0,14.,0))*-BREAK*7.;
 float Rb=length(b.xz),shell=abs(Rb-wall(b.y))-1.1;shell=max(shell,max(-b.y,b.y-27.));shell=max(shell,BREAK*5.4-crack(q*.16+3.)*7.);
 // une pièce manque à la panse : on voit par là
 shell=max(shell,-(length(vec2(a-.35,(b.y-17.)*.12))-.24-.1*noise(vec3(a*7.,b.y*.6,1.)))*6.);
 r=U(r,vec2(shell*.55,SOOT));
 r=U(r,vec2((max(R-wall(q.y)+1.8,max(1.-q.y,q.y-25.)))*.7+BREAK*9.,VOID));
 for(float s=-1.;s<2.;s+=2.){vec3 h=q-vec3(s*8.6,19.6,-1.);r=U(r,vec2(max(length(vec2(length(h.xy)-3.6,h.z))-1.15,-s*h.x-1.)+BREAK*8.,SOOT));}
 // les yeux, au fond du trou
 for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(ell(q-vec3(7.6,17.2,3.+s*1.9),vec3(2.2,1.3,1.1))+BREAK*9.,HATE));
 // le couvercle, et ce qui le soulève
 {vec3 l=q-vec3(-LID*3.,27.4+LID*5.+BREAK*9.,0);l.xy=rot(LID*.7+BREAK)*l.xy;float d=max(length(l.xz)-7.4+max(l.y,0.)*1.1,-l.y-.4);d=min(d,length(l-vec3(0,6.4,0))-1.9);r=U(r,vec2(d*.75,SOOT));
  if(LID>.05)for(float s=-1.;s<2.;s++){vec3 o=vec3(4.6,26.,s*2.6);r=U(r,vec2(cone2(q,o,o+vec3(2.6,3.4*LID,0),1.,.8),BONE));r=U(r,vec2(cone2(q,o+vec3(2.6,3.4*LID,0),o+vec3(5.,.6*LID,0),.8,.4),BONE));}}
 // quatre pattes d'os, repliées dessous
 if(LEGS>.02)for(int i=0;i<4;i++){float sx=i<2?1.:-1.,sz=mod(float(i),2.)<.5?1.:-1.,w=PH+float(i)*2.4;vec3 o=vec3(sx*3.4,-UPY*0.+1.4,sz*3.),f=vec3(sx*(11.+sin(w)*4.*WALK),-7.*LEGS+max(0.,cos(w))*3.4*WALK,sz*7.),k=mix(o,f,.5)+vec3(sx*3.,5.6*LEGS,sz*2.);r=U(r,vec2(cone2(q,o,k,1.5,1.2),BONE));r=U(r,vec2(cone2(q,k,f,1.3,.35),BONE));}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){vec3 q=Q(p);if(m==SOOT){float a=atan(q.z,q.x);L=L*.98+.06+(noise(q*.6)-.5)*.16;
  // la frise : des marcheurs, puis un trait
  if(abs(q.y-21.6)<.8||abs(q.y-9.4)<.7)m=GOLD;float u=fract(a*2.4)-.5;if(abs(q.y-13.4)<2.6&&abs(u+sin(q.y*1.3)*.09)<.15)m=VOID;if(abs(q.y-16.6)<.8&&abs(u)<.17)m=VOID;if(crack(q*.15)<.05)L-=.3;}if(m==BONE)L=L*.8+.14;if(m==HATE)L=.92;}`,
};
{
  const at = posed(...URNE), scuttle = (t) => at({ LEGS: 1, WALK: 1, PH: t * TAU, UPY: Math.abs(Math.sin(t * TAU)) * 1.2, TILT: Math.sin(t * TAU) * 0.08, LID: 0.12 + 0.1 * Math.sin(t * TAU * 2) });
  const out = { LEGS: 1, LID: 0.15 }, low = { LEGS: 0.35, LID: 0, SQ: 0.7, TILT: -0.12 };
  urne.sheet = { w: 72, h: 72, ox: 34, oy: 60, ramps: { 48: ramp('160a14 35181f 642e28 9c5636 cf8f58 f2cf98') } };
  urne.anims = {
    idle: { fps: 6, loop: true, frames: range(8, (t) => at({ ...out, LID: 0.14 + 0.12 * Math.max(0, Math.sin(t * TAU)), UPY: Math.sin(t * TAU) * 0.5 })) },
    still: { fps: 3, loop: true, frames: [at({}), at({}), at({}), at({}), at({}), at({ LID: 0.12 }), at({})] },
    wake: { fps: 14, loop: false, frames: keyed([[0, {}], [0.3, { SQ: 0.8, LID: 0 }], [0.6, { LEGS: 0.8, UPY: 5, LID: 0.9, SQ: -0.3 }], [1, out]].map(([t, o]) => [t, { SQ: 0, LEGS: 0, UPY: 0, LID: 0, ...o }]), even(6), at) },
    walk: { fps: 15, loop: true, frames: range(8, scuttle) },
    wind: { fps: 12, loop: false, frames: keyed([[0, { SQ: 0, TILT: 0, ...out }], [1, low]], even(5), at) },
    leap: { fps: 12, loop: false, frames: [at({ LEGS: 1, SQ: -0.5, TILT: 0.3, LID: 0.7 }), at({ LEGS: 1, SQ: -0.3, TILT: 0.1, LID: 1 }), at({ LEGS: 1, TILT: -0.2, LID: 0.8 })] },
    spit: { fps: 14, loop: false, frames: keyed([[0, { ...out, SQ: 0.6 }], [0.35, { LEGS: 1, LID: 1.1, SQ: -0.4 }], [1, { ...out, SQ: 0 }]], even(6), at) },
    hide: { fps: 14, loop: false, frames: keyed([[0, { ...out, SQ: 0 }], [0.5, { LEGS: 0, LID: 0, SQ: 0.6 }], [1, { LEGS: 0, LID: 0, SQ: 0 }]], even(4), at) },
    hurt: { fps: 12, loop: false, frames: [at({ ...out, LID: 1, TILT: -0.4, UPY: 1 }), at({ ...out, LID: 0.7, TILT: -0.3 }), at({ ...out, LID: 0.4, TILT: -0.1 })] },
    death: { fps: 13, loop: false, frames: even(7).map((t) => at({ LEGS: 1 - t, LID: 1 + t, TILT: -t * 0.5, BREAK: t * 1.2, PH: t * 5, WALK: 1 - t })) },
  };
}

// ------------------------------------------------------------------ Lustre : il pend là depuis toujours. Compte ses chandelles.
const GIRANDOLE = ['OPEN', 'FIRE', 'PH', 'SWAY', 'FALL', 'EYE1', 'BREAK'];
const girandole = {
  name: 'girandole', yaw: 0.3, pitch: 0.24,
  glsl: /* glsl */`${HEAD(...GIRANDOLE)}
vec3 Q(vec3 p){p.y-=38.;p.xy=rot(SWAY)*p.xy;p.y+=38.;return p;}
vec2 map(vec3 p){vec2 r=vec2(1e3,0);vec3 q=Q(p);q.y+=BREAK*4.;
 // la tige, l'anneau, le globe
 r=U(r,vec2(caps(q,vec3(0,14.,0),vec3(0,38.,0),1.1),IRON));r=U(r,vec2(torus(q-vec3(0,39.,0),2.6,.8),IRON));
 for(float i=0.;i<3.;i++)r=U(r,vec2(ell(q-vec3(0,33.-i*5.,0),vec3(2.6+i*.6,1.5,2.6+i*.6)),BRONZE));
 {vec3 g=q-vec3(0,14.,0);float d=length(g)-6.2;d=max(d,-(length(g-vec3(4.4,-.6,2.))-3.4*EYE1));r=U(r,vec2(d,BRONZE));r=U(r,vec2(length(g-vec3(1.4,-.2,.8))-4.2,VOID));r=U(r,vec2(length(g-vec3(3.8,-.6,2.))-2.*EYE1-.2,HATE));r=U(r,vec2(cone2(q,vec3(0,8.4,0),vec3(0,3.6,0),1.8,.3),BRONZE));}
 // six bras : des branches, puis des doigts
 for(int i=0;i<6;i++){float a=float(i)*PI/3.+.3,w=sin(PH+float(i)*1.7)*.8;vec3 u=vec3(cos(a),0,sin(a));vec3 o=u*5.+vec3(0,16.,0),k=u*mix(12.,15.,OPEN)+vec3(0,mix(11.,23.,OPEN)+w,0),e=u*mix(19.,21.,OPEN)+vec3(0,mix(18.,11.+w,OPEN),0);
  r=U(r,vec2(cone2(q,o,k,1.5,1.2),BRONZE));r=U(r,vec2(cone2(q,k,e,1.3,.9),BRONZE));
  // la griffe se déplie sous la bobèche
  vec3 t=e+vec3(0,-9.*OPEN,0)-u*OPEN*6.;r=U(r,vec2(cone2(q,e,t,1.1,.15),IRON));
  r=U(r,vec2(max(length((q-e).xz)-3.1,abs(q.y-e.y-1.)-.7),BRONZE));
  float h=5.+hash(float(i)+2.)*4.;r=U(r,vec2(max(length((q-e).xz)-1.7-noise(q*.8)*.6,abs(q.y-e.y-1.5-h*.5)-h*.5),WAX));
  if(FIRE>.05){vec3 f=q-e-vec3(sin(PH*2.+float(i))*.5,3.+h+FALL*2.,0);r=U(r,vec2(ell(f,vec3(1.5,3.2+FALL*2.4,1.5)*FIRE),FLAMEM));}}
 // des larmes de verre, des toiles
 for(int i=0;i<6;i++){float a=float(i)*PI/3.+.82;vec3 o=vec3(cos(a)*9.5,8.6+sin(PH+float(i))*.4,sin(a)*9.5);r=U(r,vec2(ell(q-o,vec3(.9,2.1,.9)),GLASS));r=U(r,vec2(caps(q,o+vec3(0,2.,0),vec3(cos(a)*9.,14.,sin(a)*9.),.3),IRON));}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){vec3 q=Q(p);if(m==BRONZE){L=L*.95+.06+(noise(q*.7)-.5)*.2;if(fbm(q*.2+4.)>.6)m=VERDI;}if(m==WAX)L=L*.8+.2;if(m==HATE)L=.92;if(m==FLAMEM)L=.6+n.y*.3;if(m==GLASS)L+=.3;}`,
};
{
  const at = posed(...GIRANDOLE), calm = (t) => ({ FIRE: 0.9 + 0.1 * Math.sin(t * TAU * 2), PH: t * TAU, SWAY: Math.sin(t * TAU) * 0.05 });
  girandole.sheet = { w: 80, h: 80, ox: 40, oy: 60 };
  girandole.anims = {
    idle: { fps: 7, loop: true, frames: range(8, (t) => at(calm(t))) },
    wind: { fps: 13, loop: false, frames: keyed([[0, { OPEN: 0, FIRE: 1, EYE1: 0, FALL: 0, SWAY: 0 }], [0.5, { OPEN: 0.5, FIRE: 1.2, EYE1: 1, FALL: 0.4, SWAY: 0.08 }], [1, { OPEN: 1, FIRE: 1.4, EYE1: 1.1, FALL: 0.7, SWAY: -0.04 }]], even(6), (o, t) => at({ ...o, PH: t * 6 })) },
    fall: { fps: 14, loop: true, frames: range(4, (t) => at({ OPEN: 1, FIRE: 1, EYE1: 1.1, FALL: 1, PH: t * TAU, SWAY: Math.sin(t * TAU) * 0.04 })) },
    crash: { fps: 14, loop: false, frames: keyed([[0, { OPEN: 0.7, FIRE: 1.3, EYE1: 1, SWAY: 0.1 }], [0.4, { OPEN: 0.2, FIRE: 0.5, EYE1: 1, SWAY: -0.12 }], [1, { OPEN: 0.35, FIRE: 0.8, EYE1: 0.8, SWAY: 0 }]], even(5), (o, t) => at({ ...o, PH: t * 5 })) },
    climb: { fps: 9, loop: true, frames: range(6, (t) => at({ OPEN: 0.3 + 0.2 * Math.sin(t * TAU), FIRE: 0.9, EYE1: 0.7, PH: t * TAU, SWAY: Math.sin(t * TAU) * 0.12 })) },
    hurt: { fps: 12, loop: false, frames: [at({ OPEN: 0.8, FIRE: 0.4, EYE1: 0.5, SWAY: 0.3 }), at({ OPEN: 0.6, FIRE: 0.5, EYE1: 0.6, SWAY: 0.2 }), at({ OPEN: 0.4, FIRE: 0.7, EYE1: 0.8, SWAY: -0.1 })] },
    death: { fps: 11, loop: false, frames: even(7).map((t) => at({ OPEN: 0.9 - t * 0.9, FIRE: Math.max(0, 0.8 - t * 1.6), EYE1: Math.max(0.05, 1 - t * 1.4), SWAY: Math.sin(t * 7) * 0.16 * (1 - t), BREAK: t, PH: t * 9 })) },
  };
}

// ------------------------------------------------------------------ Matou : de la suie qui a gardé l'habitude d'être un chat
const MATOU = ['PH', 'GAIT', 'CROUCH', 'ARCH', 'STR', 'HX', 'HY', 'TAIL', 'LIDS', 'JAW', 'SIT', 'THIN', 'UPY'];
const matou = {
  name: 'matou', yaw: 0.42, pitch: 0.08,
  glsl: /* glsl */`${HEAD(...MATOU)}
vec2 map(vec3 p){vec2 r=vec2(1e3,0);vec3 q=p;q.y-=UPY;float c=CROUCH*5.;
 vec3 hip=vec3(-9.-STR*5.,mix(17.-c+ARCH*2.,9.,SIT),0),che=vec3(8.+STR*5.,mix(17.-c*1.1+ARCH*2.,19.,SIT),0),mid=mix(hip,che,.5)+vec3(0,ARCH*7.+.6-STR*1.,0);
 float fuzz=(noise(q*.9+vec3(PH*.4,0,0))-.5)*(1.6+ARCH*2.4+THIN*9.);
 {float d=cone2(q,hip,mid,5.6,5.);d=smin(d,cone2(q,mid,che,5.,5.8),3.);d=smin(d,ell(q-hip-vec3(-.6,-.6,0),vec3(6.4,6.2+SIT*2.,6.)),2.);r=U(r,vec2((d+fuzz)*.7+THIN*3.,SOOT));}
 // pattes : l'allure va de la marche au galop
 for(int i=0;i<4;i++){float fr=i<2?1.:0.,s=mod(float(i),2.)<.5?1.:-1.,w=PH+(fr>.5?0.:PI*.9)+s*mix(1.5,.35,step(1.5,GAIT));float g=min(GAIT,1.),am=GAIT>1.5?13.:6.4;
  vec3 o=(fr>.5?che+vec3(0,-2.,0):hip+vec3(0,-1.,0))+vec3(0,0,s*3.2),f=vec3(o.x+(fr>.5?1.:-1.)+sin(w)*am*g+STR*(fr>.5?11.:-12.),max(0.,cos(w))*5.*g+STR*(fr>.5?9.:6.),s*3.4);if(SIT>.5&&fr<.5)f=vec3(hip.x+6.,0.,s*5.4);if(SIT>.5&&fr>.5)f=vec3(che.x+.6,0,s*2.4);
  vec3 k=mix(o,f,.5)+vec3(fr>.5?-1.6:(SIT>.5?5.:3.4),1.4,0);if(fr<.5)k.x-=5.4*(1.-SIT)*.6;
  r=U(r,vec2(cone2(q,o,k,fr>.5?2.7:3.8,1.9)+fuzz*.4+THIN*3.,SOOT));r=U(r,vec2(cone2(q,k,f+vec3(0,1.4,0),1.9,1.4)+fuzz*.3+THIN*3.,SOOT));r=U(r,vec2(ell(q-f-vec3(1.1,1.2,0),vec3(2.5,1.4,1.7))+THIN*4.,SOOT));}
 // tête : trop ronde, deux lanternes dedans
 {vec3 n0=che+vec3(3.,3.,0),h0=che+vec3(8.5+HX,7.+HY,0);r=U(r,vec2(cone2(q,n0,h0,4.6,4.)+fuzz*.5+THIN*3.,SOOT));vec3 h=q-h0;h.xz=rot(-.25)*h.xz;float d=ell(h,vec3(6.,5.5,6.4));d=smin(d,ell(h-vec3(4.6,-1.8,0),vec3(3.,2.2,2.8)),1.5);r=U(r,vec2(d+fuzz*.35+THIN*2.,SOOT));
  for(float s=-1.;s<2.;s+=2.){r=U(r,vec2(cone2(h,vec3(-.6,3.6,s*3.6),vec3(-1.6-ARCH*3.,10.6-ARCH*3.4,s*(4.8+ARCH*1.6)),2.5,.2)+THIN*3.,SOOT));r=U(r,vec2(ell(h-vec3(4.7,.9,s*2.9),vec3(1.7,2.1*LIDS+.18,1.9)),LAMP));if(LIDS>.4)r=U(r,vec2(ell(h-vec3(6.1,.9,s*3.),vec3(.7,1.7*LIDS,.5)),VOID));
   if(THIN<.1)for(int j=0;j<2;j++)r=U(r,vec2(caps(h,vec3(6.4,-2.+float(j)*.9,s*1.6),vec3(8.4,-2.8+float(j)*2.2,s*8.4),.25),BONE));}
  if(JAW>.05){r=U(r,vec2(ell(h-vec3(6.3,-3.4,0),vec3(2.2,2.2*JAW,2.)),RED));for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(cone2(h,vec3(7.2,-2.2,s*1.2),vec3(7.6,-4.4,s*1.2),.7,.1),BONE));}}
 // la queue : elle finit en fumée
 {vec3 a=hip+vec3(-5.,1.,0);float th=TAIL;for(int i=0;i<7;i++){float k=float(i);th+=.26*(1.+ARCH)*cos(PH*.5+k*.5)+.1;vec3 b=a+vec3(-cos(th)*3.6,sin(th)*3.6,sin(PH*.5+k*.8)*.9);float w=2.1-k*.12+ARCH*1.2;r=U(r,vec2(cone2(q,a,b,w,w-.1)+fuzz*(.4+k*.16)+THIN*4.,SOOT));a=b;}}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==SOOT){L=L*.9+.02+pow(max(0.,1.-abs(n.z)),2.)*.26+(noise(p*.8)-.5)*.16;}if(m==LAMP)L=.42+n.y*.3;if(m==BONE)L=L*.6+.3;}`,
};
{
  const at = posed(...MATOU), base = { LIDS: 1, TAIL: 0.4 }, sit = { SIT: 1, HX: -5, HY: 3, LIDS: 0.7, TAIL: -0.2 };
  const down = { ...base, CROUCH: 1, HX: 2, HY: -5, TAIL: 0.9, STR: 0, ARCH: 0, JAW: 0, GAIT: 0 };
  matou.sheet = { w: 100, h: 72, ox: 50, oy: 62, ramps: { 48: ramp('04040a 0b0c18 15182a 262c44 46506c 8492ac'), 49: ramp('c06a10 ffb83c fff0a8 ffffff', { glow: true, weight: 2 }) } };
  matou.anims = {
    idle: { fps: 7, loop: true, frames: range(10, (t, i) => at({ ...sit, PH: t * TAU * 2, LIDS: i === 7 ? 0.05 : 0.75 })) },
    lick: { fps: 8, loop: true, frames: range(8, (t) => at({ ...sit, PH: t * TAU * 2, HX: -2 + Math.sin(t * TAU * 2), HY: -3 + Math.sin(t * TAU * 2) * 1.6, LIDS: 0.05 })) },
    walk: { fps: 11, loop: true, frames: range(8, (t) => at({ ...base, GAIT: 1, CROUCH: 0.75, PH: t * TAU, HX: 2, HY: -5 + Math.sin(t * TAU * 2) * 0.6, TAIL: 0.1 })) },
    run: { fps: 17, loop: true, frames: range(8, (t) => at({ ...base, GAIT: 2, PH: t * TAU, STR: 0.12 + 0.2 * Math.sin(t * TAU), ARCH: 0.25 - 0.25 * Math.sin(t * TAU), UPY: 1 + Math.sin(t * TAU) * 1.6, HX: 2, HY: -3, TAIL: 0.2 })) },
    wind: { fps: 13, loop: false, frames: range(7, (t, i) => at({ ...down, HX: 1 + (i % 2), TAIL: 0.7 + (i % 2) * 0.4, PH: i * 2 })) },
    leap: { fps: 12, loop: false, frames: [at({ ...base, STR: 0.7, HY: 1, JAW: 1, UPY: 2, TAIL: 0 }), at({ ...base, STR: 1, HY: -1, JAW: 1, UPY: 3, TAIL: -0.2 }), at({ ...base, STR: 0.5, HY: -4, JAW: 0.6, UPY: 1, TAIL: 0.5 })] },
    hiss: { fps: 10, loop: false, frames: keyed([[0, { ...base, ARCH: 0, JAW: 0, HX: 0, HY: 0 }], [0.4, { ...base, ARCH: 1.1, JAW: 1.2, HX: -2, HY: -2, TAIL: 1.3 }], [1, { ...base, ARCH: 1, JAW: 1, HX: -2, HY: -2, TAIL: 1.3 }]], even(6), (o, t) => at({ ...o, PH: t * 9 })) },
    hurt: { fps: 12, loop: false, frames: [at({ ...base, ARCH: 0.7, HX: -4, HY: 2, JAW: 1, LIDS: 0.2, STR: 0.1, UPY: 2 }), at({ ...base, ARCH: 0.5, HX: -3, JAW: 0.6, LIDS: 0.4, UPY: 1 }), at({ ...base, ARCH: 0.2, HX: -1, LIDS: 0.7 })] },
    death: { fps: 11, loop: false, frames: even(8).map((t) => at({ ...base, CROUCH: t * 1.4, ARCH: 0.5 - t * 0.5, HY: -t * 6, LIDS: Math.max(0.15, 1 - t), THIN: t * 0.85, PH: t * 9, UPY: -t * 2 })) },
  };
}

// ------------------------------------------------------------------ Effraie : elle a le visage du cadran, et elle ne fait aucun bruit
const EFFRAIE = ['FLAP', 'FOLD', 'TILT', 'PH', 'TURN', 'TALON', 'LIDS', 'JAW', 'UPY'];
const effraie = {
  name: 'effraie', yaw: 0.6, pitch: 0.06,
  glsl: /* glsl */`${HEAD(...EFFRAIE)}
vec3 Q(vec3 p){p.y-=UPY+15.;p.xy=rot(TILT)*p.xy;p.y+=15.;return p;}
vec2 map(vec3 p){vec2 r=vec2(1e3,0);vec3 q=Q(p);
 // corps en goutte, plumes en écailles
 {vec3 b=q-vec3(-.6,14.,0);b.xy=rot(.18)*b.xy;float d=ell(b,vec3(7.2,11.6,7.));d+=abs(sin(b.y*1.5+sin(atan(b.z,b.x)*7.)*.8))*.35;r=U(r,vec2(d*.8,SOOT));float back=ell(b-vec3(-2.4,.6,0),vec3(6.6,11.4,7.4));r=U(r,vec2(back,LAMP));}
 // queue
 for(float i=-1.;i<2.;i++)r=U(r,vec2(ell(q-vec3(-7.4,4.4,i*2.4),vec3(5.4,1.2,1.8)),LAMP));
 // serres
 for(float s=-1.;s<2.;s+=2.){vec3 o=vec3(0,5.4,s*3.2),f=mix(vec3(1.,1.,s*3.4),vec3(10.,-2.,s*3.8),TALON);r=U(r,vec2(cone2(q,o,f,2.6,1.1),SOOT));for(float j=-1.;j<2.;j++){vec3 k=f+vec3(2.8,-.2-TALON*.6,j*1.5);r=U(r,vec2(cone2(q,f,k,.9,.7),BONE));r=U(r,vec2(cone2(q,k,k+vec3(1.2+TALON,-1.4-TALON,0),.7,.1),VOID));}}
 // ailes : repliées contre le corps, ou grandes ouvertes
 for(float s=-1.;s<2.;s+=2.){float a=FLAP;vec3 o=vec3(-.6,20.,s*5.6);vec3 w1=o+mix(vec3(-1.,sin(a)*12.,s*cos(a)*13.),vec3(-1.4,-7.,s*2.2),FOLD),w2=w1+mix(vec3(-4.,sin(a*1.3-.2)*17.,s*cos(a*1.3-.2)*17.),vec3(-6.,-9.,-s*1.),FOLD);
  r=U(r,vec2(cone2(q,o,w1,3.,2.2),LAMP));r=U(r,vec2(cone2(q,w1,w2,2.2,.9),LAMP));
  for(int i=0;i<7;i++){float t=float(i)/6.;vec3 b0=t<.5?mix(o,w1,t*2.):mix(w1,w2,t*2.-1.);vec3 dir=mix(normalize(vec3(-1.,-.25-sin(a)*.2,s*(t-.3)*.7)),vec3(-.35,-.9,0),FOLD);float len=mix(15.-abs(t-.5)*8.,8.,FOLD);vec3 z=q-b0;float u=clamp(dot(z,dir)/len,0.,1.);vec3 off=z-dir*len*u;float w=mix(3.9,2.7,FOLD)*(1.-u*u*u*.7);float d=length(off*vec3(1.,1.4,1.))-w;r=U(r,vec2(d*.6,u>.72?SOOT:LAMP));}}
 // tête : elle tourne plus loin qu'il ne faudrait
 {vec3 h=(q-vec3(2.2,28.4,0))/1.16;h.xz=rot(TURN-.25)*h.xz;float d=ell(h,vec3(6.8,6.6,7.8));r=U(r,vec2(d,LAMP));
  // le cœur du visage
  vec2 f=h.zy-vec2(0,-.4);float heart=length(vec2(abs(f.x)-2.9,f.y-.9))-3.9;heart=smin(heart,length(vec2(f.x,f.y+2.8))-2.6,2.);float face=max(heart,abs(h.x-4.6)-2.);r=U(r,vec2(max(face-.8,abs(h.x-4.)-1.9),GOLD));r=U(r,vec2(face,BONE));
  for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(ell(h-vec3(6.6,.9,s*2.7),vec3(1.1,1.9*LIDS+.2,1.5)),VOID));for(float s=-1.;s<2.;s+=2.)if(LIDS>.3)r=U(r,vec2(length(h-vec3(7.5,1.1,s*2.6))-.62,HATE));
  r=U(r,vec2(cone2(h,vec3(6.6,-.4,0),vec3(8.4,-3.2,0),1.1,.3),ROSE));if(JAW>.05)r=U(r,vec2(ell(h-vec3(6.8,-4.,0),vec3(1.2,1.8*JAW,1.6)),VOID));}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){vec3 q=Q(p);if(m==SOOT){L=L*.84+.2;if(hash3(floor(q*.55))>.86)L-=.34;}if(m==LAMP){L=L*.95+.08+(noise(q*vec3(.5,1.2,.5))-.5)*.2;if(hash3(floor(q*.6)+3.)>.84)L+=.3;}if(m==BONE)L=L*.55+.46;if(m==HATE)L=.95;}`,
};
{
  const at = posed(...EFFRAIE), perch = { FOLD: 1, LIDS: 0.1 }, fly = (t, more) => at({ FLAP: 0.35 + Math.sin(t * TAU) * 0.75, TILT: -0.5, UPY: -Math.sin(t * TAU) * 2, LIDS: 1, PH: t * TAU, ...more });
  effraie.sheet = { w: 120, h: 96, ox: 58, oy: 72, ramps: { 48: ramp('3a3448 6e6474 a89c9c d8ccb8 f4ead0 fffdf0'), 49: ramp('1e1420 442a2c 7a4c34 ac7c48 d8b070 f4dca4') } };
  effraie.anims = {
    idle: { fps: 11, loop: true, frames: range(8, (t) => fly(t)) },
    perch: { fps: 4, loop: true, frames: [0, 0, 0, 0.05, 0, 0, 0.5, 0.5, 0].map((o) => at({ ...perch, LIDS: 0.08 + o, UPY: o ? 0 : 0.3 })) },
    wake: { fps: 12, loop: false, frames: keyed([[0, { ...perch, TURN: 0 }], [0.35, { FOLD: 1, LIDS: 1.1, TURN: -1.2 }], [0.65, { FOLD: 1, LIDS: 1.1, TURN: 0.5 }], [1, { FOLD: 0.6, LIDS: 1.1, TURN: 0, FLAP: 0.8 }]].map(([t, o]) => [t, { FLAP: 0, ...o }]), even(8), at) },
    wind: { fps: 12, loop: false, frames: range(6, (t) => at({ FLAP: 0.7 + Math.sin(t * TAU * 1.5) * 0.35, TILT: -0.1, LIDS: 1.2, TALON: t, TURN: 0.3 - t * 0.3 })) },
    dive: { fps: 14, loop: true, frames: range(4, (t) => at({ FLAP: 0.62 + Math.sin(t * TAU) * 0.08, TILT: -0.15, TALON: 1, LIDS: 1.2, PH: t })) },
    glide: { fps: 10, loop: true, frames: range(4, (t) => at({ FLAP: 0.12 + Math.sin(t * TAU) * 0.07, TILT: -0.62, LIDS: 1 })) },
    screech: { fps: 12, loop: false, frames: keyed([[0, { FLAP: 0.3, JAW: 0, TILT: -0.3 }], [0.4, { FLAP: 1, JAW: 1.3, TILT: 0.15 }], [1, { FLAP: 0.8, JAW: 1.1, TILT: 0.05 }]], even(6), (o) => at({ LIDS: 1.3, ...o })) },
    hurt: { fps: 12, loop: false, frames: [at({ FLAP: 1.1, TILT: 0.5, LIDS: 0.2, JAW: 1, TALON: 0.6 }), at({ FLAP: 0.6, TILT: 0.3, LIDS: 0.4, JAW: 0.6, TALON: 0.4 }), at({ FLAP: 0.2, TILT: 0, LIDS: 0.8 })] },
    death: { fps: 11, loop: false, frames: even(7).map((t) => at({ FLAP: 1 - t * 1.5, FOLD: t * 0.6, TILT: 0.4 + t * 0.9, LIDS: Math.max(0.05, 0.6 - t), UPY: -t * 7, TURN: t * 1.4 })) },
  };
}

// ------------------------------------------------------------------ Étançon : il tenait le plafond. On ne lui a jamais dit merci.
const ETANCON = ['AX', 'AY', 'BX', 'BY', 'TOP', 'TILT', 'GLOWS', 'PH', 'JAW', 'SX'];
const etancon = {
  name: 'etancon', yaw: 0.4, pitch: 0.08,
  glsl: /* glsl */`${HEAD(...ETANCON)}
float beam(vec3 q,vec3 a,vec3 b,float w){vec3 d=normalize(b-a),z=q-a;float L0=length(b-a),h=dot(z,d);vec3 o=z-d*h;vec3 u=normalize(cross(d,vec3(0,0,1))),v=cross(d,u);return max(max(abs(dot(o,u)),abs(dot(o,v)))-w-(noise(q*.35)-.5)*.9,abs(h-L0*.5)-L0*.5)*.8;}
vec2 map(vec3 p){vec2 r=vec2(1e3,0);vec3 c=vec3(SX,TOP,0),q=p-c;q.xy=rot(TILT)*q.xy;
 // le chapeau : une poutre mangée, avec un nœud qui regarde
 {float d=rbox(q,vec3(25.,7.4,7.),1.)-(noise(q*vec3(.12,.5,.5))-.5)*1.8;d=max(d,-(length((q-vec3(-20.,5.,3.))*vec3(.5,1.,1.))-3.6));d=max(d,-(length((q.xy-vec2(10.,3.))*vec2(.8,1.))-3.4+step(q.z,1.)*9.));
  d=max(d,-(max(abs(q.y+3.6-abs(fract(q.x*.2)-.5)*3.4)-.8-JAW*1.9,abs(q.x-6.)-14.)+step(q.z,.5)*9.));r=U(r,vec2(d*.8,WOOD));r=U(r,vec2(rbox(q-vec3(6.,-.6,1.2),vec3(16.,5.4,4.),.4),VOID));
  r=U(r,vec2(length(q-vec3(10.,3.,5.4))-2.7,GLOWS>.3?HATE:VOID));for(float s=-1.;s<2.;s+=2.){r=U(r,vec2(rbox(q-vec3(s*21.,0,0),vec3(1.7,8.2,7.8),.3),IRON));r=U(r,vec2(length(q-vec3(s*21.,3.6,8.))-1.2,IRON));}
  // un bout de corde, une lampe morte
  r=U(r,vec2(caps(q,vec3(-9.,-5.,5.),vec3(-10.+sin(PH)*1.4,-17.,5.),.5),BONE));{vec3 l=q-vec3(-10.+sin(PH)*1.4,-20.,5.);r=U(r,vec2(max(length(l.xz)-2.4,abs(l.y)-3.2),IRON));r=U(r,vec2(max(length(l.xz)-2.7,abs(l.y)-1.4),GLOWS>.3?AMBER:GLASS));}}
 // quatre montants en bois rond, ferrés au bout
 for(int i=0;i<4;i++){float fr=i<2?1.:-1.,s=mod(float(i),2.)<.5?1.:-1.;vec3 o=vec3(fr*15.,-3.,s*4.);o.xy=rot(-TILT)*o.xy;o+=c;vec3 f=fr*s>0.?vec3(fr*17.+AX,AY,s*6.):vec3(fr*17.+BX,BY,s*6.);vec3 k=mix(o,f,.46)+vec3(fr*(4.+(TOP<60.?(60.-TOP)*.45:0.)),1.,s*1.5);
  r=U(r,vec2(beam(p,o,k,2.5),WOOD));r=U(r,vec2(beam(p,k,f+vec3(0,1.,0),2.1),WOOD));r=U(r,vec2(length(p-k)-3.2,IRON));r=U(r,vec2(cone2(p,f+vec3(0,6.,0),f+vec3(0,.6,0),2.7,1.),IRON));}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==WOOD){L=L*.98+.05+(noise(p*vec3(.25,1.6,1.))-.5)*.3;if(noise(p*.3+5.)>.72)L-=.2;}if(m==HATE)L=.92;if(m==IRON)L=L*.95+.05;if(m==AMBER)L=.9;}`,
};
{
  const at = posed(...ETANCON), up = { TOP: 72, GLOWS: 1 }, lift = { AX: 6, AY: 22, BX: 0, BY: 0, TOP: 70, TILT: -0.16, GLOWS: 1, SX: -4, JAW: 0.6 }, slam = { AX: 13, AY: 0, BX: 0, BY: 0, TOP: 64, TILT: 0.12, GLOWS: 1, SX: 5, JAW: 1 };
  const pace = (p) => { const t = ((p % 1) + 1) % 1; return t < 0.55 ? [9 - t / 0.55 * 18, 0] : [-9 + (t - 0.55) / 0.45 * 18, Math.sin((t - 0.55) / 0.45 * Math.PI) * 9]; };
  etancon.sheet = { w: 140, h: 112, ox: 68, oy: 100 };
  etancon.anims = {
    still: { fps: 2, loop: true, frames: [at({ TOP: 74 }), at({ TOP: 74, PH: 0.6 })] },
    idle: { fps: 6, loop: true, frames: range(8, (t) => at({ ...up, TOP: 72 + Math.sin(t * TAU) * 1.2, PH: t * TAU, TILT: Math.sin(t * TAU) * 0.02 })) },
    wake: { fps: 11, loop: false, frames: keyed([[0, { TOP: 74, GLOWS: 0, TILT: 0, JAW: 0 }], [0.4, { TOP: 66, GLOWS: 0, TILT: 0.1, JAW: 0 }], [0.7, { TOP: 76, GLOWS: 1, TILT: -0.08, JAW: 1.2 }], [1, { ...up, TILT: 0, JAW: 0 }]], even(8), (o, t) => at({ ...o, PH: t * 8 })) },
    walk: { fps: 9, loop: true, frames: range(10, (t) => { const [AX, AY] = pace(t), [BX, BY] = pace(t + 0.5); return at({ ...up, AX, AY, BX, BY, TOP: 71 + Math.sin(t * TAU * 2) * 1.6, TILT: Math.sin(t * TAU) * 0.04, PH: t * TAU }); }) },
    wind: { fps: 11, loop: false, frames: keyed([[0, { AX: 0, AY: 0, BX: 0, BY: 0, TOP: 72, TILT: 0, GLOWS: 1, SX: 0, JAW: 0 }], [1, lift]], even(6), at) },
    stomp: { fps: 15, loop: false, frames: keyed([[0, lift], [0.25, slam], [0.6, { ...slam, TOP: 66 }], [1, { AX: 0, AY: 0, BX: 0, BY: 0, TOP: 72, TILT: 0, GLOWS: 1, SX: 0, JAW: 0 }]], even(9), at) },
    squat: { fps: 11, loop: false, frames: keyed([[0, { ...up }], [1, { TOP: 46, GLOWS: 1, JAW: 0.8 }]].map(([t, o]) => [t, { JAW: 0, ...o }]), even(5), at) },
    jump: { fps: 10, loop: false, frames: [at({ TOP: 82, GLOWS: 1, AY: 5, BY: 5, JAW: 1 }), at({ TOP: 78, GLOWS: 1, AY: 9, BY: 9, JAW: 1 })] },
    hurt: { fps: 11, loop: false, frames: [at({ ...up, TILT: -0.24, SX: -5, TOP: 66, JAW: 1.2 }), at({ ...up, TILT: -0.16, SX: -3, TOP: 64, JAW: 0.8 }), at({ ...up, TILT: -0.05, TOP: 68 })] },
    death: { fps: 10, loop: false, frames: keyed([[0, { TOP: 68, TILT: -0.2, GLOWS: 1, JAW: 1, AX: 0, BX: 0 }], [0.4, { TOP: 46, TILT: 0.25, GLOWS: 1, JAW: 1.2, AX: 12, BX: -8 }], [1, { TOP: 9, TILT: 0.06, GLOWS: 0, JAW: 0.2, AX: 20, BX: -14 }]], even(8), at) },
  };
}

// ------------------------------------------------------------------ Renverse : un sablier sur deux mains. Quand il a fini de couler, il se retourne.
const RENVERSE = ['PH', 'SAND', 'SPIN', 'UPY', 'WALK', 'TILT', 'EYE1', 'BREAK', 'SQ'];
const renverse = {
  name: 'renverse', yaw: 0.4, pitch: 0.12,
  glsl: /* glsl */`${HEAD(...RENVERSE)}
vec3 Q(vec3 p){p.y-=UPY+26.;p.y/=1.-SQ*.2;p.xy=rot(SPIN+TILT)*p.xy;return p;}
vec2 map(vec3 p){vec2 r=vec2(1e3,0);vec3 q=Q(p);float R=length(q.xz),y=q.y;
 // deux plateaux, trois colonnes torses
 for(float s=-1.;s<2.;s+=2.){vec3 e=q-vec3(0,s*(18.+BREAK*6.),0);r=U(r,vec2(cyl(e,12.4,1.5)-.4,WOOD));r=U(r,vec2(cyl(e-vec3(0,-s*2.2,0),9.6,.6)-.3,GOLD));}
 for(int i=0;i<3;i++){float a=float(i)*2.094+.6;vec3 o=vec3(cos(a)*10.6,0,sin(a)*10.6);vec2 z=q.xz-o.xz+vec2(cos(y*.7),sin(y*.7))*.5;r=U(r,vec2(max(length(z)-1.2,abs(y)-17.+BREAK*9.)*.8,GOLD));}
 // les deux ampoules
 {float w=1.6+pow(clamp(abs(y)/15.,0.,1.),.75)*7.8-smoothstep(12.,16.5,abs(y))*3.;float g=max(R-w,abs(y)-16.);
  float top=mix(1.,14.5,1.-SAND),bot=mix(-15.,-3.,SAND);bool sand=(y>0.&&y<top-R*.25*step(.1,SAND))||(y<bot-R*.5+1.);
  float hole=abs(R-w)-.5;r=U(r,vec2(max(sand?g:g,BREAK*4.-crack(q*.25)*6.),sand?LAMP:GLASS));r=U(r,vec2(max(R-.5,abs(y+4.)-10.),LAMP));}
 // un œil dans le goulot
 if(EYE1>.05){r=U(r,vec2(ell(q-vec3(2.4,0,1.),vec3(2.2,2.9*EYE1,3.4)),BONE));r=U(r,vec2(ell(q-vec3(4.2,0,1.6),vec3(1.1,1.7*EYE1,1.3)),HATE));}
 // des mains en guise de pieds, en haut comme en bas
 for(float v=-1.;v<2.;v+=2.)for(float s=-1.;s<2.;s+=2.){float w=PH+s*1.57;bool live=v*cos(SPIN)<0.;float g=live?WALK:0.;vec3 o=vec3(s*5.+sin(w)*4.*g,v*20.,s*4.),f=o+vec3(1.,v*(5.-max(0.,cos(w))*3.*g),0);r=U(r,vec2(cone2(q,o,f,2.2,2.),SKIN));
  for(int j=0;j<4;j++){float k=float(j)-1.5;vec3 a=f+vec3(1.6,0,k*1.1),b=a+vec3(live?3.6:1.4,v*(live?.6:3.6),k*.5);r=U(r,vec2(cone2(q,a-vec3(1.,0,0),b,1.,.6),SKIN));}r=U(r,vec2(cone2(q,f,f+vec3(live?.6:-2.,v*(live?.8:2.4),s*3.),1.,.7),SKIN));}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){vec3 q=Q(p);if(m==WOOD)L=L+.04+(noise(q*vec3(1.4,.4,1.4))-.5)*.25;if(m==GLASS){L=L*.7+.16+pow(max(0.,1.-n.z),3.)*.5;if(q.x+q.z*.3<-3.&&q.x+q.z*.3>-4.8)L+=.5;}if(m==LAMP)L=L*.7+.3+(noise(q*2.)-.5)*.2;if(m==HATE)L=.92;if(m==BONE)L=L*.5+.5;}`,
};
{
  const at = posed(...RENVERSE), base = { EYE1: 1 }, spun = (t) => ({ SPIN: t * Math.PI, SAND: 1 - t });
  renverse.sheet = { w: 80, h: 80, ox: 40, oy: 66, ramps: { 48: ramp('0a0816 1c1838 383064'), 49: ramp('3a1c5c 7844a4 b480d4 ecc4f0 ffffff', { glow: true }) } };
  renverse.anims = {
    idle: { fps: 7, loop: true, frames: range(10, (t, i) => at({ ...base, SAND: 0.35 + t * 0.3, TILT: Math.sin(t * TAU) * 0.05, EYE1: i === 6 ? 0.1 : 1 })) },
    walk: { fps: 12, loop: true, frames: range(8, (t) => at({ ...base, PH: t * TAU, WALK: 1, SAND: 0.5, TILT: Math.sin(t * TAU) * 0.14, UPY: Math.abs(Math.sin(t * TAU)) * 1.4 })) },
    wind: { fps: 12, loop: false, frames: even(6).map((t) => at({ ...base, SAND: 0.5 + t * 0.5, SQ: t * 0.9, EYE1: 1 + t * 0.3, TILT: Math.sin(t * 14) * 0.06 })) },
    turn: { fps: 15, loop: false, frames: even(6).map((t) => at({ ...base, ...spun(t), UPY: Math.sin(t * Math.PI) * 4 })) },
    land: { fps: 14, loop: false, frames: keyed([[0, { SQ: 1.2, EYE1: 0.2, SAND: 0 }], [0.5, { SQ: -0.3, EYE1: 0.8, SAND: 0 }], [1, { SQ: 0, EYE1: 1, SAND: 0.1 }]], even(5), at) },
    strike: { fps: 14, loop: false, frames: keyed([[0, { SQ: 0.6, TILT: -0.3, UPY: 0 }], [0.35, { SQ: -0.3, TILT: 0.85, UPY: 3 }], [0.6, { SQ: 0, TILT: 0.8, UPY: 1 }], [1, { SQ: 0, TILT: 0, UPY: 0 }]], even(7), (o) => at({ ...base, SAND: 0.6, ...o })) },
    hurt: { fps: 12, loop: false, frames: [at({ TILT: -0.45, EYE1: 0.3, SAND: 0.4, UPY: 2 }), at({ TILT: -0.3, EYE1: 0.2, SAND: 0.4, UPY: 1 }), at({ TILT: -0.1, EYE1: 0.6, SAND: 0.4 })] },
    death: { fps: 11, loop: false, frames: even(8).map((t) => at({ TILT: t * 1.45, SPIN: 0, EYE1: Math.max(0.05, 0.8 - t * 1.4), SAND: 0.5, BREAK: Math.max(0, t - 0.35) * 1.5, UPY: -t * 12 })) },
  };
}

export const WATCHERS = { urne, girandole, matou, effraie, etancon, renverse };
