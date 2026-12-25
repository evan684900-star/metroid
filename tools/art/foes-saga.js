// Les ennemis de Là-haut. Ce ne sont jamais des gens : un wagonnet, une escarbille, un squale
// de schiste, un tamis, un huissier de papier, une corneille de journaux, une cloche, une
// gargouille. Des outils et des ordres, restés debout quand plus personne ne les tenait.
import { ramp } from './ramps.js';
import { TAU, deg, range, keyed, even, step, stand, K } from './poses.js';
import { blend } from './eon-model.js';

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
/** Une pose décrite par des valeurs nommées, dans l'ordre où le volume les attend. */
const posed = (...names) => (o = {}) => ({ params: names.map((n) => o[n] ?? 0) });

// ------------------------------------------------------------------ Berline : un wagonnet qui a appris à mordre
const berline = {
  name: 'berline', yaw: 0.5, pitch: 0.2,
  glsl: /* glsl */`
#define HATE 29.
#define COAL 48.
#define EMB 49.
#define ROLL uP[0]
#define LEAN uP[1]
#define JAW uP[2]
#define UPY uP[3]
#define TIP uP[4]
#define HEAP uP[5]
#define HEAT uP[6]
vec3 Q(vec3 p){p.y-=UPY;vec2 o=vec2(TIP>0.?-13.:12.,3.);p.xy=rot(TIP+LEAN)*(p.xy-o)+o;return p;}
vec2 map(vec3 p){vec2 r=vec2(1e3,0);vec3 q=Q(p);
 for(int i=0;i<4;i++){float sx=mod(float(i),2.)<.5?1.:-1.,sz=i<2?1.:-1.;vec3 w=q-vec3(sx*10.5,5.4,sz*8.6);float R=length(w.xy);float d=max(R-5.4,abs(w.z)-1.3);w.xy=rot(ROLL+sx)*w.xy;float sp=min(abs(w.x),abs(w.y))-.75;d=max(d,-max(max(R-4.,1.7-R),-sp));r=U(r,vec2(d*.8,IRON));r=U(r,vec2(max(R-6.2,abs(w.z+sz*1.)-.5),IRON));}
 r=U(r,vec2(rbox(q-vec3(0,8.4,0),vec3(18.,1.7,5.6),.5),WOOD));for(float s=-1.;s<2.;s+=2.){vec3 t=q-vec3(s*20.,8.6,0);r=U(r,vec2(max(length(t.yz)-3.2,abs(t.x)-1.1),IRON));r=U(r,vec2(caps(q,vec3(s*17.,8.6,0),vec3(s*20.,8.6,0),1.2),IRON));}
 // la caisse, évasée, et la gueule que la rouille y a découpée
 vec3 b=q-vec3(0,20.5,0);float fl=(b.y+10.)*.2,saw=abs(fract((b.x*.8+b.z)*.18)-.5)*2.;
 float o=max(max(abs(b.x)-14.-fl,abs(b.z)-8.6-fl*.6),abs(b.y)-10.);float hollow=max(max(abs(b.x)-12.2-fl,abs(b.z)-6.9-fl*.6),-(b.y+8.2));o=max(o,-hollow);
 float gape=1.+JAW*4.2*smoothstep(-6.,14.,b.x);float slit=max(abs(b.y+1.4+JAW*1.6*smoothstep(0.,14.,b.x))-gape-saw*1.5,-(b.x+3.));o=max(o,-slit);r=U(r,vec2(o*.7,IRON));
 {float lip=max(abs(max(max(abs(b.x)-14.2-fl,abs(b.z)-8.8-fl*.6),abs(b.y)-10.2)),abs(b.y-9.4)-.9);r=U(r,vec2(lip-.35,BRONZE));for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(max(max(abs(b.x-s*9.)-1.,abs(b.y)-10.),max(abs(b.z)-9.3-fl*.6,-abs(b.z)+8.)),BRONZE));}
 // les dents : des éclats de houille
 for(int i=0;i<5;i++){float k=float(i)-2.;for(float s=-1.;s<2.;s+=2.){vec3 a=vec3(13.4+fl,-1.4-JAW*1.6+s*(gape+1.4),k*3.2+s*.7);r=U(r,vec2(cone2(b,a,a+vec3(.8,-s*(2.8+JAW*1.6),0),1.35,.2),BONE));}}
 // la braise au fond, le charbon par-dessus
 r=U(r,vec2(ell(b-vec3(1.,-2.,0),vec3(11.,5.4,6.4)),EMB));
 {float d=ell(b-vec3(0,7.6+HEAP,0),vec3(14.6,6.4+HEAP,8.8));d+=(crack(q*.22)*-2.6)+1.;r=U(r,vec2(d*.6,COAL));}
 for(float s=-1.;s<2.;s+=2.){vec3 l=b-vec3(12.6,7.2,s*5.6);r=U(r,vec2(length(l)-2.9,BRONZE));r=U(r,vec2(length(l-vec3(1.7,0,s*.4))-2.,HATE));r=U(r,vec2(caps(b,vec3(10.,12.,s*6.6),vec3(15.6,10.2,s*4.4),.9),IRON));}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){vec3 q=Q(p);if(m==IRON){float k=fbm(q*.2);L=L*.95+(noise(q*.6)-.5)*.2;if(k>.54)m=WOOD;L+=clamp(1.-length(q-vec3(12.,19.,0))/13.,0.,1.)*HEAT*.4;}
 if(m==COAL){float c=crack(q*.22);L=L*1.05+.04;if(c<.09*HEAT&&q.y>25.)m=EMB,L=.75;}if(m==EMB)L=.45+HEAT*.5;if(m==HATE)L=.55+HEAT*.45;}`,
};
const cart = posed('roll', 'lean', 'jaw', 'up', 'tip', 'heap', 'heat');
berline.sheet = { w: 92, h: 68, ox: 42, oy: 60, ramps: { 4: ramp('130d10 2a1c1c 54362c 86583a b88650 e4c080') } };
berline.anims = {
  idle: { fps: 7, loop: true, frames: range(6, (t) => cart({ jaw: 0.08 + Math.sin(t * TAU) * 0.06, heat: 0.35 + Math.sin(t * TAU) * 0.1, lean: Math.sin(t * TAU) * 0.012 })) },
  walk: { fps: 11, loop: true, frames: range(6, (t) => cart({ roll: t * TAU / 4, jaw: 0.12, heat: 0.4, up: Math.abs(Math.sin(t * TAU)) * 0.7, lean: Math.sin(t * TAU) * 0.02 })) },
  wind: { fps: 12, loop: false, frames: even(5).map((t) => cart({ roll: -t * 2.4, jaw: t * 0.9, heat: 0.4 + t * 0.6, lean: t * 0.12, up: t })) },
  charge: { fps: 18, loop: true, frames: range(4, (t) => cart({ roll: t * TAU / 2, jaw: 0.85 + Math.sin(t * TAU) * 0.2, heat: 1, lean: -0.05 + Math.sin(t * TAU) * 0.03, up: Math.abs(Math.sin(t * TAU)) * 1.6 })) },
  bite: { fps: 14, loop: false, frames: [cart({ jaw: 1.2, heat: 1, lean: 0.16, up: 2 }), cart({ jaw: 1.3, heat: 1, lean: -0.1, up: 3 }), cart({ jaw: 0, heat: 1, lean: -0.12 }), cart({ jaw: 0.2, heat: 0.7, lean: -0.04 }), cart({ jaw: 0.1, heat: 0.5 })] },
  daze: { fps: 9, loop: true, frames: range(6, (t) => cart({ tip: 0.62 + Math.sin(t * TAU) * 0.05, roll: t * TAU / 4, jaw: 0.6, heat: 0.7, heap: -1 })) },
  hurt: { fps: 12, loop: false, frames: [cart({ lean: 0.24, jaw: 0.7, heat: 0.8 }), cart({ lean: 0.1, jaw: 0.3, heat: 0.6 })] },
  death: { fps: 10, loop: false, frames: even(8).map((t) => cart({ tip: -Math.min(1.5, t * 2.2), jaw: 1 - t * 0.6, heat: 1 - t, heap: -t * 3, roll: t * 5 })) },
};

// ------------------------------------------------------------------ Escarbille : une braise qui n'a jamais voulu s'éteindre
const escarbille = {
  name: 'escarbille', yaw: 0.4, pitch: 0.2,
  glsl: /* glsl */`
#define HATE 29.
#define COAL 48.
#define EMB 49.
#define FLAP uP[0]
#define PH uP[1]
#define HEAT uP[2]
#define TILT uP[3]
#define BURST uP[4]
vec3 Q(vec3 p){p.y-=14.;p.xy=rot(TILT)*p.xy;return p;}
vec2 map(vec3 p){vec2 r=vec2(1e3,0);vec3 q=Q(p);
 {vec3 e=q*(1.-BURST*.3);float d=ell(e,vec3(7.4,6.2,6.));d-=(crack(e*.3+2.)-.3)*2.2;d+=BURST*3.*noise(e*.7);r=U(r,vec2(d*.6,COAL));}
 r=U(r,vec2(length(q)-4.7,EMB));
 // un œil, au milieu
 r=U(r,vec2(ell(q-vec3(6.4,.6,1.),vec3(1.4,1.9,2.4)),HATE));
 // ailes de flamme, nervurées de cendre
 for(float s=-1.;s<2.;s+=2.)for(int i=0;i<3;i++){float k=float(i);float a=FLAP*(1.-k*.18)+.35+k*.42;vec3 o=vec3(-1.-k*1.4,2.,s*3.4),d=vec3(-.5-k*.35,sin(a),s*cos(a));float len=13.5-k*2.6+sin(PH*2.+k)*1.4;vec3 e=o+d*len;r=U(r,vec2(cone2(q,o,mix(o,e,.72),.9,.6),COAL));vec3 z=q-o;float t=clamp(dot(z,d)/len,0.,1.);float w=sin(min(t*1.25,1.)*3.14)*3.4+.3;float dd=length(z-d*len*t)-w*.62;r=U(r,vec2(max(dd,abs(dot(z-d*len*t,cross(d,vec3(1,0,0))))-.55)*.6,EMB));}
 // traîne
 for(int i=0;i<4;i++){float k=float(i);r=U(r,vec2(length(q-vec3(-7.-k*3.2,-1.+sin(PH+k*1.1)*1.8,cos(PH+k)*1.6))-(2.1-k*.45)*(1.+BURST*.5),EMB));}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){vec3 q=Q(p);if(m==COAL){L=L*1.05+.05;if(crack(q*.3+2.)<.11+HEAT*.1)m=EMB,L=.8;}if(m==EMB){float d=length(q)/16.;L=clamp(1.-d*.75+HEAT*.2,.1,1.);}if(m==HATE)L=.95;}`,
};
const cinder = posed('flap', 'ph', 'heat', 'tilt', 'burst');
escarbille.sheet = { w: 52, h: 46, ox: 28, oy: 34 };
escarbille.anims = {
  idle: { fps: 14, loop: true, frames: range(6, (t) => cinder({ flap: Math.sin(t * TAU) * 0.8, ph: t * TAU, heat: 0.3 })) },
  wind: { fps: 14, loop: false, frames: even(4).map((t) => cinder({ flap: 0.8 + t * 0.4, ph: t * 5, heat: 0.4 + t * 0.6, tilt: t * 0.4 })) },
  dive: { fps: 16, loop: true, frames: range(3, (t) => cinder({ flap: -0.9 + Math.sin(t * TAU) * 0.15, ph: t * TAU, heat: 1, tilt: -0.5 })) },
  hurt: { fps: 12, loop: false, frames: [cinder({ flap: 1, tilt: 0.7, heat: 0.1, burst: 0.4 }), cinder({ flap: 0.2, tilt: 0.3, heat: 0.2, burst: 0.2 })] },
  death: { fps: 14, loop: false, frames: even(6).map((t) => cinder({ flap: -t, ph: t * 7, heat: 1 - t * 0.9, tilt: t * 2.4, burst: t * 1.3 })) },
};

// ------------------------------------------------------------------ Squale : il nage dans ce qu'on a jeté
const squale = {
  name: 'squale', yaw: 0.3, pitch: 0.16,
  glsl: /* glsl */`
#define HATE 29.
#define COAL 48.
#define EMB 49.
#define SWIM uP[0]
#define JAW uP[1]
#define TILT uP[2]
#define SUNK uP[3]
#define UPY uP[4]
#define ROLLX uP[5]
vec3 Q(vec3 p){p.y-=UPY+15.-SUNK;p.xy=rot(TILT)*p.xy;p.yz=rot(ROLLX)*p.yz;p.z+=sin(SWIM+p.x*.09)*(3.-p.x*.1)*.6;return p;}
vec2 map(vec3 p){vec2 r=vec2(1e3,0);vec3 q=Q(p);
 // un corps de plaques empilées
 {float t=clamp((q.x+30.)/56.,0.,1.),w=mix(1.6,10.4,sin(pow(t,.8)*2.5));float lay=(fract(q.y*.34+noise(q*.12)*.8)-.5);float d=length(vec3(max(abs(q.x+2.)-28.,0.),q.y/.92,q.z/.78))-w;d+=abs(lay)*1.3-.5;d=max(d,-max(max(abs(q.y+3.4+(q.x-12.)*.05)-JAW*(q.x-9.)*.42,9.-q.x),-1e3));r=U(r,vec2(d*.55,COAL));}
 r=U(r,vec2(ell(q-vec3(8.,-1.8,0),vec3(13.,5.6,5.2)),EMB));
 for(int i=0;i<6;i++){float k=float(i);for(float s=-1.;s<2.;s+=2.){float x=22.-k*2.5;for(float v=-1.;v<2.;v+=2.){vec3 a=vec3(x,-3.4+v*(JAW*(x-9.)*.42+.6),s*(5.6-max(0.,x-15.)*.42));r=U(r,vec2(cone2(q,a,a+vec3(-.6,-v*(1.6+JAW*1.8),0),1.1,.1),BONE));}}}
 // nageoires : des ardoises
 {vec3 f=q-vec3(-2.,9.,0);float d=max(max(abs(f.z)-1.+f.y*.03,-f.y-2.),max(f.y*.62+f.x-7.,-f.x*.55+f.y*.2-6.6));d=max(d,f.y-16.);r=U(r,vec2(d*.6,COAL));}
 for(float s=-1.;s<2.;s+=2.){vec3 f=q-vec3(4.,-4.,s*7.);f.yz=rot(-s*.6)*f.yz;f.z*=s;r=U(r,vec2(max(abs(f.y)-1.,max(f.z*.8+f.x-6.,max(-f.x-6.,max(f.z-14.,-f.z-3.))))*.6,COAL));}
 {vec3 f=q-vec3(-29.,0,sin(SWIM)*1.);float d=max(abs(f.z)-1.,max(abs(f.y)*.8+f.x-3.,-f.x*.9+3.-abs(f.y)*1.1-4.));d=max(d,max(abs(f.y)-13.,-f.x-12.));r=U(r,vec2(d*.6,COAL));}
 for(float s=-1.;s<2.;s+=2.){r=U(r,vec2(length(q-vec3(14.6,3.6,s*6.4))-1.7,HATE));for(int i=0;i<3;i++)r=U(r,vec2(box(q-vec3(5.-float(i)*2.4,.4,s*8.),vec3(.5,3.2,1.2)),EMB));}
 if(SUNK>.1)r.x=max(r.x,-p.y);
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){vec3 q=Q(p);if(m==COAL){float k=fract(q.y*.34+noise(q*.12)*.8);L=L*1.05+.06+(k-.5)*.22;if(crack(q*.16+4.)<.05)m=EMB,L=.6;}if(m==HATE)L=.95;if(m==EMB)L=.7;}`,
};
const shark = posed('swim', 'jaw', 'tilt', 'sunk', 'up', 'roll');
squale.sheet = { w: 96, h: 64, ox: 50, oy: 52 };
squale.anims = {
  idle: { fps: 10, loop: true, frames: range(8, (t) => shark({ swim: t * TAU, sunk: 26 + Math.sin(t * TAU) * 1.2, jaw: 0.1 })) },
  walk: { fps: 14, loop: true, frames: range(8, (t) => shark({ swim: t * TAU, sunk: 24 + Math.sin(t * TAU) * 1.4, jaw: 0.1, tilt: 0.03 })) },
  wind: { fps: 12, loop: false, frames: even(4).map((t) => shark({ swim: t * 9, sunk: 24 + t * 14, jaw: t })) },
  leap: { fps: 12, loop: false, frames: even(4).map((t) => shark({ swim: t * 8, jaw: 0.7 + t * 0.4, tilt: 0.7 - t * 0.4 })) },
  bite: { fps: 14, loop: false, frames: [shark({ swim: 1, jaw: 1.2, tilt: 0.1 }), shark({ swim: 2, jaw: 1.3, tilt: -0.1 }), shark({ swim: 3, jaw: 0, tilt: -0.25 }), shark({ swim: 4, jaw: 0.1, tilt: -0.5 })] },
  beached: { fps: 11, loop: true, frames: range(6, (t) => shark({ swim: t * TAU, jaw: 0.6 + Math.sin(t * TAU) * 0.4, tilt: Math.sin(t * TAU) * 0.14, up: -3 + Math.abs(Math.sin(t * TAU)) * 3, roll: 0.9 })) },
  hurt: { fps: 12, loop: false, frames: [shark({ swim: 2, jaw: 0.9, tilt: 0.5, roll: 0.5 }), shark({ swim: 4, jaw: 0.4, tilt: 0.2, roll: 0.2 })] },
  death: { fps: 10, loop: false, frames: even(8).map((t) => shark({ swim: t * 6, jaw: 1 - t, tilt: 0.3 - t * 0.3, roll: t * 2.4, up: -t * 6 })) },
};

// ------------------------------------------------------------------ Cribleur : deux bras, un tamis, et tout ce qui ne passe pas
const cribleur = {
  name: 'cribleur', yaw: 0.55, pitch: 0.12,
  glsl: `${RIG}/* glsl */
vec2 map(vec3 p){vec3 pel=J(0),che=J(1),hea=J(2);vec2 r=vec2(1e3,0);
 for(int s=0;s<2;s++){float z=s==0?3.6:-3.6;vec3 hip=pel+vec3(0,0,z*1.3),k=J(3+s*2),f=J(4+s*2);r=U(r,vec2(cone2(p,hip,k,4.4,3.2),COAL));r=U(r,vec2(cone2(p,k,f+vec3(0,3,0),3.4,3.),WAX));vec3 q=p-f;r=U(r,vec2(max(rbox(q-vec3(1.8,1.8,0),vec3(5.8,2.4,3.6),1.),-q.y),COAL));}
 // un ventre de pierres dans un sac cousu
 {vec3 q=p-mix(pel,che,.55);float d=ell(q,vec3(10.6,13.4,11.4));d+=(crack(q*.17)-.4)*-2.4;d+=sin(q.y*1.1+q.x*.4)*.18;r=U(r,vec2(d*.6,WAX));r=U(r,vec2(ell(q-vec3(1.,5.,0),vec3(9.4,9.,10.2))-(crack(q*.2+3.)-.3)*2.,COAL));r=U(r,vec2(max(abs(ell(q,vec3(11.2,14.,12.)))-.5,abs(q.y+4.)-1.1),BOOT));
  for(int i=0;i<4;i++){float k=float(i)-1.5;vec3 a=vec3(9.2,-1.+k*4.,-3.);r=U(r,vec2(caps(q,a+vec3(-.4,0,-1.8),a+vec3(1.,1.4,1.8),.5),BOOT));}}
 // tête : un seau renversé, deux trous
 {vec3 q=p-hea+vec3(0,1.,0);q.xy=rot(-NOD)*q.xy;float d=max(length(q.xz)-5.6-q.y*-.16,abs(q.y)-6.);r=U(r,vec2(d*.85,IRON));r=U(r,vec2(torus((q+vec3(0,5.4,0)).xzy,6.5,.8),BRONZE));r=U(r,vec2(max(abs(length(q.xy-vec2(0,2.))-8.)-.5,max(abs(q.z)-.6,-q.y)),IRON));for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(length(q-vec3(5.4,-.6,s*2.4))-1.5,HATE));}
 for(int s=0;s<2;s++){float z=s==0?1.:-1.;vec3 sh=che+vec3(0,3.,z*9.),e=J(7+s*2),h=J(8+s*2);r=U(r,vec2(ell(p-sh,vec3(5.6,5.2,5.2))-(crack(p*.24)-.3)*1.6,COAL));r=U(r,vec2(cone2(p,sh,e,3.6,3.),COAL));r=U(r,vec2(cone2(p,e,h,3.4,3.),WAX));r=U(r,vec2(length(p-h)-3.6-(noise(p*.6)-.5),COAL));}
 // le tamis : un cercle de fer, un grillage, et les pierres qui dansent dessus
 {vec3 q=p-(J(8)+J(10))*.5;q.xy=rot(ANG)*q.xy;q-=vec3(12.,0,0);float R=length(q.xz);r=U(r,vec2(max(abs(R-13.)-.9,abs(q.y)-2.6),WOOD));r=U(r,vec2(max(abs(R-13.9)-.4,abs(abs(q.y)-1.8)-.6),IRON));vec2 g=abs(fract(q.xz*.24)-.5);r=U(r,vec2(max(max(R-12.6,abs(q.y+1.)-.4),(min(g.x,g.y)-.09)*3.),IRON));
  if(X1>.05)for(int i=0;i<6;i++){float k=float(i),a=k*2.4;vec3 c=vec3(cos(a)*(3.+k*1.2),1.4+abs(sin(PH*2.+k*1.7))*3.*X1,sin(a)*(3.+k*1.2));r=U(r,vec2(length(q-c)-1.9-hash(k)*1.1,COAL));}}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==COAL){L=L*1.05+.05;if(crack(p*.2+1.)<.05)m=EMB,L=.55;}if(m==WAX)L=L*.8+.02+(noise(p*vec3(.9,.3,.9))-.5)*.2;if(m==IRON&&fbm(p*.2)>.56)m=WOOD;if(m==HATE)L=.92;}`,
};
const RC = K({ y: -3, lean: 2, nod: 0.1, feet: [[6, 0], [-5, 0]], hands: [[9, -12, 4], [7, -13, -4]], grip: null, ang: 8 }), RUP = K({ y: -1, lean: -2, nod: -0.2, feet: [[7, 0], [-5, 0]], hands: [[4, 9, 4], [2, 8, -4]], grip: null, ang: 70 });
const RSLAM = K({ y: -6, lean: 7, nod: 0.3, feet: [[10, 0], [-6, 0]], hands: [[12, -16, 4], [10, -17, -4]], grip: null, ang: -20 }), RTOSS = K({ y: 1, lean: -3, nod: -0.4, feet: [[7, 0], [-5, 0]], hands: [[9, 5, 4], [7, 4, -4]], grip: null, ang: 40 });
const sieve = (o, t) => { const f = stand(o, t); f.params[40] = o.load ?? 1; return f; };
cribleur.sheet = { w: 90, h: 82, ox: 36, oy: 74, ramps: { 17: ramp('17121c 2e2630 544656 806e74 ac9a92 d6c8b4') } };
cribleur.anims = {
  idle: { fps: 8, loop: true, frames: range(8, (t) => sieve({ ...RC, y: -3 + Math.sin(t * TAU) * 0.7, ang: RC.ang + Math.sin(t * TAU) * 0.06, ph: t * TAU, load: 0.5 })) },
  walk: { fps: 10, loop: true, frames: range(8, (t) => sieve({ ...RC, y: -3 + Math.abs(Math.sin(t * TAU)) * 1.4, feet: [step(t, 6, 4), step(t + 0.5, 6, 4)], ph: t * TAU, load: 0.7 })) },
  sift: { fps: 16, loop: true, frames: range(4, (t) => sieve({ ...RC, hands: [[9 + Math.sin(t * TAU) * 3, -10, 4], [7 + Math.sin(t * TAU) * 3, -11, -4]], ph: t * TAU, load: 1.6 })) },
  toss: { fps: 14, loop: false, frames: keyed([[0, { ...RC, load: 1.4 }], [0.35, { ...RTOSS, load: 1.4 }], [0.5, { ...RTOSS, load: 0 }], [1, { ...RC, load: 0 }]], [0, 0.18, 0.35, 0.5, 0.75, 1], sieve) },
  wind: { fps: 12, loop: false, frames: keyed([[0, { ...RC, load: 0.4 }], [1, { ...RUP, load: 0.4 }]], even(5), sieve) },
  slam: { fps: 17, loop: false, frames: keyed([[0, { ...RUP, load: 0.4 }], [0.3, { ...RSLAM, load: 0 }], [0.7, { ...RSLAM, load: 0 }], [1, { ...RC, load: 0 }]], [0, 0.16, 0.3, 0.45, 0.7, 0.85, 1], sieve) },
  hurt: { fps: 12, loop: false, frames: [sieve({ ...RUP, lean: -7, nod: -0.5, load: 0 }, 1), sieve({ ...RC, lean: -4, nod: -0.3, load: 0 }, 2)] },
  death: { fps: 10, loop: false, frames: keyed([[0, { ...RUP, lean: -5, load: 0 }], [0.5, { ...RSLAM, y: -11, feet: [[12, 0], [-8, 0]], nod: 0.7, load: 0 }], [1, { ...RSLAM, y: -17, lean: 12, nod: 1.2, feet: [[14, 0], [-12, 0]], hands: [[14, -18, 6], [6, -19, -6]], load: 0 }]], even(8), sieve) },
};

// ------------------------------------------------------------------ Huissier : un manteau, un chapeau, un avis. Personne dedans
const huissier = {
  name: 'huissier', yaw: 0.5, pitch: 0.06,
  glsl: /* glsl */`
#define HATE 29.
#define PH uP[0]
#define LEAN uP[1]
#define HX uP[2]
#define HY uP[3]
#define ANG uP[4]
#define TIPH uP[5]
#define UPY uP[6]
#define FLUT uP[7]
#define OPEN uP[8]
#define FALL uP[9]
vec3 B(vec3 p){p.y-=UPY;p.x+=LEAN*max(p.y,0.)*.012*max(p.y,0.)*.03;return p;}
vec2 map(vec3 p){vec2 r=vec2(1e3,0);vec3 q=B(p);
 // la redingote : une cloche de drap noir qui ne touche pas le sol
 {float t=clamp((46.-q.y)/42.,0.,1.),a=atan(q.z,q.x);vec3 w=q;w.x+=sin(PH-t*3.4)*2.*t*t+t*t*LEAN*2.;float R=mix(5.4,8.8+FLUT*3.,pow(t,1.6))+sin(a*7.+PH)*.6*t;R*=1.-FALL*.4;float d=max(length(w.xz*vec2(1.,.9))-R,max(q.y-47.,4.+sin(a*5.+PH)*1.8+noise(vec3(a*3.,1.,2.))*5.*t-q.y));d=max(d,-max(max(abs(a)-.1-OPEN*.7*t,q.y-40.),3.-length(w.xz)));r=U(r,vec2(d*.6,CLOAK));r=U(r,vec2(max(length(w.xz)-R+1.6,max(q.y-44.,8.-q.y+sin(a*4.)*2.))*.7,VOID));
  // les avis cousus dans la doublure
  for(int i=0;i<4;i++){float k=float(i);vec3 e=w-vec3(R-1.4,38.-k*7.6,sin(k*2.4+PH*.4)*2.6*(.3+OPEN));e.xy=rot(.2-OPEN*.5)*e.xy;r=U(r,vec2(rbox(e,vec3(.4,2.9,2.2),.2),BONE));}}
 // épaules, col dur, ruban
 r=U(r,vec2(ell(q-vec3(0,46.,0),vec3(6.6,4.2,9.4)),CLOAK));r=U(r,vec2(max(abs(length(q.xz-vec2(1.,0))-3.4)-.5,abs(q.y-50.6)-1.8),BONE));r=U(r,vec2(cone2(q,vec3(4.6,49.4,0),vec3(6.4,42.+sin(PH)*.6,0),1.3,.5),RED));
 // à la place du visage : un papier plié, scellé
 {vec3 h=q-vec3(2.4,57.+FALL*-6.,0);h.xy=rot(TIPH*.4)*h.xy;h.x+=abs(h.z)*.32;r=U(r,vec2(rbox(h,vec3(1.1,5.8,4.6),.4),BONE));r=U(r,vec2(max(length(h.yz-vec2(-1.2,0))-2.2,abs(h.x-1.)-.8),RED));for(int i=0;i<3;i++)r=U(r,vec2(box(h-vec3(1.1,4.2-float(i)*1.7,0),vec3(.35,.35,3.4-float(i)*.7)),VOID));for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(ell(h-vec3(1.2,1.9,s*2.),vec3(.7,.7,1.1)),HATE));}
 // haut-de-forme
 {vec3 h=q-vec3(1.4,63.4+FALL*4.,0);h.xy=rot(TIPH)*h.xy;r=U(r,vec2(max(length(h.xz)-8.4,abs(h.y+abs(h.z)*-.08)-.8),CLOAK));r=U(r,vec2(max(length(h.xz)-5.-h.y*.07,abs(h.y-6.2)-6.2)*.9,CLOAK));r=U(r,vec2(max(abs(length(h.xz)-5.4)-.4,abs(h.y-2.2)-1.2),RED));}
 // bras, canne ferrée d'un tampon
 {vec3 s1=vec3(1.,46.,7.6),h=vec3(HX,HY,6.),e=mix(s1,h,.5)+vec3(-2.6,-4.,3.);r=U(r,vec2(cone2(q,s1,e,3.,2.4),CLOAK));r=U(r,vec2(cone2(q,e,h,2.7,2.6),CLOAK));r=U(r,vec2(length(q-h)-2.1,BONE));vec3 c=q-h;c.xy=rot(ANG)*c.xy;r=U(r,vec2(caps(c,vec3(-10.,0,0),vec3(33.,0,0),.95),WOOD));r=U(r,vec2(length(c-vec3(-11.,0,0))-2.1,GOLD));r=U(r,vec2(max(length(c.yz)-4.4,abs(c.x-34.5)-2.2),IRON));r=U(r,vec2(max(length(c.yz)-4.,abs(c.x-37.)-.7),RED));
  vec3 s2=vec3(1.,46.,-7.6),k=vec3(8.,36.+sin(PH)*.6,-5.),f=mix(s2,k,.5)+vec3(-3.,-3.,-2.);r=U(r,vec2(cone2(q,s2,f,3.,2.4),CLOAK));r=U(r,vec2(cone2(q,f,k,2.7,2.5),CLOAK));r=U(r,vec2(length(q-k)-2.,BONE));vec3 l=q-k-vec3(2.,2.,0);l.xy=rot(.3)*l.xy;r=U(r,vec2(rbox(l,vec3(1.4,5.6,4.2),.3),RED));r=U(r,vec2(box(l-vec3(.3,0,.6),vec3(1.2,5.1,4.1)),BONE));}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==CLOAK)L=L*1.08+.05+(noise(p*vec3(.7,.1,.7))-.5)*.14;if(m==BONE)L=L*.82+.16;if(m==HATE)L=.9;if(m==RED)L=L*.9+.1;}`,
};
const bailiff = posed('ph', 'lean', 'hx', 'hy', 'ang', 'tip', 'up', 'flut', 'open', 'fall');
const HB = { hx: 11, hy: 34, ang: -62 * deg, tip: 0 }, hb = (o, t = 0) => bailiff({ ...HB, ph: t * TAU, ...o });
const HBK = { hx: -3, hy: 42, ang: -160 * deg, lean: -3, tip: 0.1 }, HBS = { hx: 15, hy: 36, ang: 0.04, lean: 7, tip: -0.12, flut: 0.6 }, HBU = { hx: 4, hy: 58, ang: 110 * deg, lean: -3, tip: 0.2 }, HBD = { hx: 12, hy: 26, ang: -46 * deg, lean: 8, tip: -0.2, flut: 0.5 };
huissier.sheet = { w: 112, h: 112, ox: 48, oy: 104, ramps: { 8: ramp('07070f 12121f 1f2033 34374f 555a74 8d92a4'), 9: ramp('3a3040 6c5e66 a8988e dccdb0 f6ead0 fffdf0') } };
huissier.anims = {
  idle: { fps: 7, loop: true, frames: range(8, (t) => hb({ up: 1 + Math.sin(t * TAU) * 1.2, tip: Math.sin(t * TAU) * 0.03 }, t)) },
  walk: { fps: 9, loop: true, frames: range(8, (t) => hb({ up: 1 + Math.sin(t * TAU) * 1.4, lean: 3, flut: 0.4, ang: (-62 + Math.sin(t * TAU) * 12) * deg }, t)) },
  wind: { fps: 13, loop: false, frames: even(5).map((t) => hb({ ...blend(HB, HBK, t) }, t * 0.4)) },
  thrust: { fps: 18, loop: false, frames: keyed([[0, HBK], [0.25, HBS], [0.65, HBS], [1, { ...HB, lean: 2 }]], [0, 0.12, 0.25, 0.45, 0.65, 0.84, 1], (o) => hb(o)) },
  raise: { fps: 12, loop: false, frames: even(5).map((t) => hb({ ...blend(HB, HBU, t) }, t * 0.4)) },
  stamp: { fps: 16, loop: false, frames: keyed([[0, HBU], [0.28, HBD], [0.7, HBD], [1, HB]], [0, 0.14, 0.28, 0.45, 0.7, 0.85, 1], (o) => hb(o)) },
  serve: { fps: 12, loop: true, frames: range(6, (t) => hb({ open: 1, flut: 0.7 + Math.sin(t * TAU) * 0.2, lean: -4, tip: 0.24, up: 2 }, t)) },
  hurt: { fps: 12, loop: false, frames: [hb({ lean: -10, tip: 0.6, flut: 1, open: 0.7, ang: 0.4 }, 0.2), hb({ lean: -5, tip: 0.3, flut: 0.5, open: 0.3 }, 0.5)] },
  death: { fps: 10, loop: false, frames: even(9).map((t) => hb({ lean: -4 - t * 4, tip: t * 1.6, open: 1, flut: 1 - t * 1.6, fall: t, up: -t * 34, ang: (-62 - t * 100) * deg, hy: 34 + t * 6 }, t)) },
};

// ------------------------------------------------------------------ Corneille : pliée dans les journaux du matin
const corneille = {
  name: 'corneille', yaw: 0.5, pitch: 0.2,
  glsl: /* glsl */`
#define HATE 29.
#define FLAP uP[0]
#define TILT uP[1]
#define BEAK uP[2]
#define FOLD uP[3]
#define PH uP[4]
#define LEGS uP[5]
#define LOOT uP[6]
vec3 Q(vec3 p){p.y-=12.;p.xy=rot(TILT)*p.xy;return p;}
vec2 map(vec3 p){vec2 r=vec2(1e3,0);vec3 q=Q(p);
 {float d=ell(q,vec3(8.6,5.2,4.8));d=max(d,-(abs(q.y+q.x*.2)-9.));r=U(r,vec2(d,BONE));r=U(r,vec2(max(max(abs(q.z)-3.4+(-q.x-8.)*-.12,abs(q.y+.4)-.6),max(q.x+5.,-q.x-17.))*.8,CLOAK));}
 {vec3 h=q-vec3(8.6,4.,0);r=U(r,vec2(ell(h,vec3(4.2,3.8,3.4)),CLOAK));r=U(r,vec2(cone2(h,vec3(2.8,.2,0),vec3(10.6,-1.+BEAK*1.8,0),1.9,.2),GOLD));r=U(r,vec2(cone2(h,vec3(2.6,-1.,0),vec3(9.,-2.2-BEAK*3.,0),1.3,.2),GOLD));for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(length(h-vec3(1.8,1.2,s*2.7))-1.15,HATE));if(LOOT>.5){vec3 g=h-vec3(9.8,-3.6,0);r=U(r,vec2(length(g)-2.6,AMBER));}}
 // ailes : des pages en éventail
 for(float s=-1.;s<2.;s+=2.)for(int i=0;i<5;i++){float k=float(i);float a=FLAP*(1.-FOLD)-FOLD*1.2;float yawk=(.1+k*.3)*(1.-FOLD*.6)+FOLD*1.3;vec3 d=normalize(vec3(-sin(yawk),sin(a)*cos(yawk*.6),s*cos(a)*cos(yawk)));vec3 o=vec3(4.-k*2.2,1.8,s*3.4),z=q-o;float len=20.-abs(k-1.)*2.2-FOLD*5.,t=clamp(dot(z,d)/len,0.,1.);vec3 up=normalize(cross(d,vec3(1,.1,0)));vec3 c=z-d*len*t;float w=2.6*(1.-smoothstep(.8,1.,t)*.8)+t*.7;r=U(r,vec2(max(abs(dot(c,up))-.45,length(c)-w)*.7,mod(k,2.)<.5?BONE:CLOAK));}
 for(float s=-1.;s<2.;s+=2.){vec3 f=vec3(mix(-6.,2.,LEGS),mix(-5.,-11.6,LEGS),s*2.2);r=U(r,vec2(caps(q,vec3(0,-4.,s*1.8),f,.65),GOLD));for(float j=-1.;j<2.;j++)r=U(r,vec2(caps(q,f,f+vec3(2.6,-.3,j*1.3),.45),GOLD));}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){vec3 q=Q(p);if(m==BONE){L=L*.8+.16;if(fract(q.x*.55)<.3&&noise(vec3(floor(q.x*.55),q.y*1.3,q.z*.5))>.42)L-=.34;}if(m==HATE)L=.95;if(m==CLOAK)L=L*1.1+.04;}`,
};
const crow = posed('flap', 'tilt', 'beak', 'fold', 'ph', 'legs', 'loot');
corneille.sheet = { w: 58, h: 54, ox: 28, oy: 42, ramps: { 8: ramp('07070f 12121f 1f2033 34374f 555a74 8d92a4'), 9: ramp('3a3040 6c5e66 a8988e dccdb0 f6ead0 fffdf0'), 10: ramp('241c20 4c3a36 80644c b08e5c dcc088') } };
corneille.anims = {
  idle: { fps: 7, loop: true, frames: range(8, (t) => crow({ fold: 1, legs: 1, tilt: 0.24 + Math.sin(t * TAU) * 0.04, beak: t > 0.7 ? 0.8 : 0 })) },
  fly: { fps: 15, loop: true, frames: range(6, (t) => crow({ flap: Math.sin(t * TAU) * 0.85, tilt: 0.08, legs: 0 })) },
  wind: { fps: 14, loop: false, frames: even(4).map((t) => crow({ flap: 0.4 + t * 0.7, tilt: 0.1 + t * 0.4, beak: t, legs: 0.5 })) },
  dive: { fps: 14, loop: true, frames: range(2, (t) => crow({ flap: 0.3, fold: 0.55, tilt: -0.55 + t * 0.06, beak: 0.6 })) },
  loot: { fps: 17, loop: true, frames: range(6, (t) => crow({ flap: Math.sin(t * TAU) * 0.95, tilt: 0.24, legs: 0, beak: 0.3, loot: 1 })) },
  hurt: { fps: 12, loop: false, frames: [crow({ flap: 1, tilt: 0.8, beak: 1 }), crow({ flap: -0.2, tilt: 0.4, beak: 0.5 })] },
  death: { fps: 11, loop: false, frames: even(7).map((t) => crow({ flap: 0.8 - t * 1.4, tilt: 0.6 - t * 2.6, beak: 1 - t, fold: t * 0.4, legs: t })) },
};

// ------------------------------------------------------------------ Martelet : une petite cloche qui veut donner l'heure
const martelet = {
  name: 'martelet', yaw: 0.45, pitch: 0.12,
  glsl: /* glsl */`
#define HATE 29.
#define UPY uP[0]
#define SQ uP[1]
#define LEAN uP[2]
#define HAM uP[3]
#define TONG uP[4]
#define LEGS uP[5]
#define CRK uP[6]
vec3 Q(vec3 p){p.y-=UPY;p.y/=(1.-SQ*.24);p.xz*=(1.-SQ*.12);p.xy=rot(LEAN)*p.xy;return p;}
vec2 map(vec3 p){vec2 r=vec2(1e3,0);vec3 q=Q(p);
 for(float s=-1.;s<2.;s+=2.){vec3 f=vec3(2.+LEGS*3.,-LEGS*4.,s*4.6);r=U(r,vec2(cone2(q,vec3(0,8.,s*4.),f+vec3(0,2.4,0),1.8,1.6),IRON));r=U(r,vec2(max(ell(q-f-vec3(1.6,1.2,0),vec3(4.8,2.6,2.8)),-(q.y-f.y)),BRONZE));}
 // la cloche
 {vec3 b=q-vec3(0,8.,0);float t=clamp(b.y/22.,0.,1.);float R=mix(12.6,6.2,pow(t,.55))+smoothstep(.16,0.,t)*2.2;float d=max(length(b.xz)-R,max(-b.y,b.y-22.));d=smax(d,length(b-vec3(0,8.,0))-15.4,2.);d=max(d,-(max(length(b.xz)-R+2.,max(-b.y-3.,b.y-17.))));
  float grin=max(abs(b.y-6.4-b.z*b.z*.05)-1.3-TONG*1.4,max(-b.x,abs(b.z)-7.4));d=max(d,-grin);r=U(r,vec2(d*.7,BRONZE));for(float i=0.;i<3.;i++)r=U(r,vec2(max(abs(length(b.xz)-R-.2)-.5,abs(b.y-3.+i*-1.-i*7.)-.6),GOLD));
  r=U(r,vec2(max(length(b.xz)-R+2.4,abs(b.y-8.)-8.),VOID));for(float s=-1.;s<2.;s+=2.){r=U(r,vec2(ell(b-vec3(9.6,12.6,s*3.6),vec3(1.5,2.1,1.7)),HATE));r=U(r,vec2(caps(b,vec3(10.4,15.8,s*5.6),vec3(10.8,14.6-CRK,s*2.),.9),GOLD));}
  // battant : une langue
  r=U(r,vec2(cone2(b,vec3(0,8.,0),vec3(8.+TONG*9.,3.2-TONG*2.,0),1.2,1.8),IRON));r=U(r,vec2(length(b-vec3(8.6+TONG*9.,3.-TONG*2.,0))-2.7,IRON));
  r=U(r,vec2(torus(b-vec3(0,24.4,0),2.9,1.),IRON));}
 // le marteau, monté sur l'anse
 {vec3 h=q-vec3(-1.,31.,0);h.xy=rot(HAM)*h.xy;r=U(r,vec2(caps(h,vec3(0),vec3(-1.,14.,0),1.1),WOOD));r=U(r,vec2(rbox(h-vec3(-.6,15.4,0),vec3(6.4,3.2,3.2),.7),IRON));r=U(r,vec2(max(length((h-vec3(6.6,15.4,0)).yz)-3.7,abs(h.x-6.4)-1.),GOLD));}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){vec3 q=Q(p);if(m==BRONZE){float k=fbm(q*.18+4.);L=L*.98+.03;if(k>.55)m=VERDI;if(CRK>.5&&crack(q*.12+3.)<.05)L=.04;}if(m==HATE)L=.92;}`,
};
const bell = posed('up', 'sq', 'lean', 'ham', 'tong', 'legs', 'crk');
martelet.sheet = { w: 66, h: 66, ox: 31, oy: 60 };
martelet.anims = {
  idle: { fps: 10, loop: true, frames: range(8, (t) => bell({ sq: Math.max(0, Math.sin(t * TAU)) * 0.3, ham: 0.2 + Math.sin(t * TAU) * 0.14, lean: Math.sin(t * TAU) * 0.03 })) },
  hop: { fps: 12, loop: false, frames: [bell({ sq: 0.9, ham: 0.4 }), bell({ up: 2, legs: 0.4, ham: 0.1 }), bell({ up: 3, legs: 1, ham: -0.1, sq: -0.3 }), bell({ up: 2, legs: 0.8, ham: 0.2 }), bell({ sq: 0.7, ham: 0.5 }), bell({ sq: 0.1, ham: 0.2 })] },
  wind: { fps: 13, loop: false, frames: even(5).map((t) => bell({ ham: 0.2 + t * 0.9, lean: t * 0.22, sq: t * 0.5 })) },
  hit: { fps: 17, loop: false, frames: [bell({ ham: 0.9, lean: 0.1 }), bell({ ham: -1.1, lean: -0.2, tong: 0.3 }), bell({ ham: -1.9, lean: -0.34, tong: 0.8 }), bell({ ham: -1.9, lean: -0.3, tong: 1 }), bell({ ham: -1.2, lean: -0.15, tong: 0.4 }), bell({ ham: 0.1 })] },
  toll: { fps: 13, loop: false, frames: [bell({ sq: 0.8, tong: 0 }), bell({ sq: -0.4, tong: 1, ham: -0.3, up: 2 }), bell({ sq: 0.2, tong: 0.4, lean: 0.1 }), bell({ sq: -0.1, tong: 0.9, lean: -0.1 }), bell({ tong: 0.2 })] },
  hurt: { fps: 12, loop: false, frames: [bell({ lean: 0.5, ham: 1, tong: 1, crk: 1 }), bell({ lean: 0.2, ham: 0.6, tong: 0.4, crk: 1 })] },
  death: { fps: 11, loop: false, frames: even(8).map((t) => bell({ lean: 0.4 + t * 1.3, ham: 1 + t * 1.2, tong: 1 - t * 0.4, crk: 1, up: Math.sin(t * Math.PI) * 5 - t * 3, legs: 1 - t })) },
};

// ------------------------------------------------------------------ Gargouille : elle ne bouge que quand on lui passe dessous
const gargouille = {
  name: 'gargouille', yaw: 0.45, pitch: 0.1,
  glsl: /* glsl */`
#define HATE 29.
#define WING uP[0]
#define FOLD uP[1]
#define CROUCH uP[2]
#define JAW uP[3]
#define TILT uP[4]
#define HEADY uP[5]
#define LIVE uP[6]
#define UPY uP[7]
vec3 Q(vec3 p){p.y-=UPY+15.;p.xy=rot(TILT)*p.xy;p.y+=15.;return p;}
vec2 map(vec3 p){vec2 r=vec2(1e3,0);vec3 q=Q(p);float c=CROUCH;
 // échine, poitrail
 vec3 hip=vec3(-6.,mix(15.,9.,c),0),che=vec3(6.,mix(17.,18.,c),0);
 {float d=cone2(q,hip,che,6.2,7.4);d=smin(d,ell(q-che-vec3(1.,-1.,0),vec3(6.8,7.4,7.)),3.);d+=(noise(q*.45)-.5)*.9;r=U(r,vec2(d*.8,STONE));for(int i=0;i<5;i++){vec3 a=mix(hip,che,float(i)/4.)+vec3(0,6.6,0);r=U(r,vec2(cone2(q,a,a+vec3(-2.2,3.6,0),1.5,.2),STONE));}}
 for(float s=-1.;s<2.;s+=2.){
  // pattes
  vec3 k=vec3(mix(-10.,1.,c),mix(9.,12.,c),s*6.),f=vec3(mix(-17.,-4.,c),mix(6.,0.,c),s*6.4);r=U(r,vec2(cone2(q,hip+vec3(0,0,s*4.),k,4.6,3.2),STONE));r=U(r,vec2(cone2(q,k,f+vec3(0,1.4,0),3.,1.8),STONE));for(float j=-1.;j<2.;j++)r=U(r,vec2(cone2(q,f+vec3(0,1.,0),f+vec3(4.4,mix(-1.4,.7,c),j*2.),1.4,.3),BONE));
  vec3 e=vec3(mix(14.,8.,c),mix(9.,10.,c),s*7.2),h=vec3(mix(20.,11.5,c),mix(6.,0.,c),s*6.);r=U(r,vec2(cone2(q,che+vec3(1.,-1.,s*5.),e,3.8,2.6),STONE));r=U(r,vec2(cone2(q,e,h+vec3(0,1.4,0),2.6,1.8),STONE));for(float j=-1.;j<2.;j++)r=U(r,vec2(cone2(q,h+vec3(0,1.2,0),h+vec3(4.2,mix(-2.4,.6,c),j*2.),1.4,.25),BONE));
  // ailes de pierre
  vec3 o=che+vec3(-3.,5.,s*4.);float a=WING;vec3 w1=o+vec3(-6.*FOLD-1.,mix(8.*sin(a)+4.,10.,FOLD),s*mix(11.*cos(a)+3.,3.,FOLD)),w2=w1+vec3(mix(-3.,-12.,FOLD),mix(15.*sin(a-.3),-7.,FOLD),s*mix(17.*cos(a-.3),2.,FOLD));r=U(r,vec2(cone2(q,o,w1,2.2,1.5),STONE));r=U(r,vec2(cone2(q,w1,w2,1.6,.5),STONE));
  for(int i=0;i<3;i++){float t=float(i)/2.;vec3 tip=mix(o+vec3(-12.,-7.,s*3.),w2+vec3(-5.,-4.,0),t*.8+.1);r=U(r,vec2(cone2(q,mix(w1,w2,t*.8),tip,1.,.4),STONE));vec3 A=w1,B=w2,C=mix(o+vec3(-12.,-7.,s*3.),w2+vec3(-5.,-4.,0),t*.7+.1);vec3 ba=B-A,pa=q-A,cb=C-B,pb=q-B,ac=A-C,pc=q-C,nor=cross(ba,ac);float tri=(sign(dot(cross(ba,nor),pa))+sign(dot(cross(cb,nor),pb))+sign(dot(cross(ac,nor),pc))<2.)?sqrt(min(min(dot(ba*clamp(dot(ba,pa)/dot(ba,ba),0.,1.)-pa,ba*clamp(dot(ba,pa)/dot(ba,ba),0.,1.)-pa),dot(cb*clamp(dot(cb,pb)/dot(cb,cb),0.,1.)-pb,cb*clamp(dot(cb,pb)/dot(cb,cb),0.,1.)-pb)),dot(ac*clamp(dot(ac,pc)/dot(ac,ac),0.,1.)-pc,ac*clamp(dot(ac,pc)/dot(ac,ac),0.,1.)-pc))):sqrt(dot(nor,pa)*dot(nor,pa)/dot(nor,nor));r=U(r,vec2(tri-.55,RUIN));}}
 // la tête : un museau long, fait pour cracher la pluie
 {vec3 h=q-che-vec3(6.,4.+HEADY,0);h.xy=rot(-.1+HEADY*.05)*h.xy;r=U(r,vec2(cone2(q,che+vec3(2.,2.,0),che+vec3(6.,4.+HEADY,0),5.4,4.4),STONE));float d=ell(h,vec3(5.8,5.,4.8));d=smin(d,cone2(h,vec3(3.,.4,0),vec3(12.,-.6,0),3.4,2.1),2.);r=U(r,vec2(d,STONE));r=U(r,vec2(cone2(h,vec3(2.,-3.,0),vec3(10.6,-3.4-JAW*4.6,0),2.4,1.3),STONE));r=U(r,vec2(cone2(h,vec3(3.,-2.,0),vec3(10.,-2.-JAW*2.,0),1.8,1.),VOID));for(float s=-1.;s<2.;s+=2.){r=U(r,vec2(ell(h-vec3(3.2,2.,s*3.6),vec3(1.5,1.2,1.2)),LIVE>.5?HATE:VOID));r=U(r,vec2(cone2(h,vec3(-1.,3.6,s*3.),vec3(-8.,9.,s*6.4),1.9,.3),BONE));for(int i=0;i<3;i++)r=U(r,vec2(cone2(h,vec3(10.-float(i)*2.4,-1.8,s*1.5),vec3(10.-float(i)*2.4,-3.8,s*1.5),.8,.1),BONE));}}
 {vec3 a=hip+vec3(-4.,-1.,0);for(int i=0;i<4;i++){float k=float(i);vec3 b=a+vec3(-4.2,mix(1.6,-1.6+k*1.4,c),sin(k*1.3)*1.4);r=U(r,vec2(cone2(q,a,b,2.2-k*.4,1.8-k*.4),STONE));a=b;}r=U(r,vec2(cone2(q,a,a+vec3(-4.,2.,0),2.4,.2),BONE));}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){vec3 q=Q(p);if(m==STONE){L=L*1.02+.05+(noise(q*.5)-.5)*.22;if(fbm(q*.14+8.)>.6)m=MOSS;L-=smoothstep(.05,.0,crack(q*.13))*.2;}if(m==RUIN)L=L*1.05+.08;if(m==BONE){m=STONE;L=L*.7+.35;}if(m==HATE)L=.92;}`,
};
const garg = posed('wing', 'fold', 'crouch', 'jaw', 'tilt', 'heady', 'live', 'up');
gargouille.sheet = { w: 84, h: 72, ox: 42, oy: 60, ramps: { 1: ramp('120c18 241a2c 443448 6e5a68 9c8886 ccbaa4 f0e4c8'), 2: ramp('150e1c 2c2034 4e3c52 786270 a8948c'), 3: ramp('182018 34402c 60683e 949054 ccc07a') } };
gargouille.anims = {
  stone: { fps: 4, loop: true, frames: [garg({ fold: 1, crouch: 1, jaw: 0.3 })] },
  idle: { fps: 8, loop: true, frames: range(6, (t) => garg({ fold: 1, crouch: 1, jaw: 0.3, live: 1, heady: Math.sin(t * TAU) * 0.7 })) },
  wake: { fps: 12, loop: false, frames: even(5).map((t) => garg({ fold: 1 - t, crouch: 1 - t * 0.3, jaw: t, live: 1, wing: t * 1.1, heady: t * 2 })) },
  fly: { fps: 13, loop: true, frames: range(6, (t) => garg({ wing: Math.sin(t * TAU) * 0.95 + 0.2, jaw: 0.3, live: 1, tilt: 0.08 })) },
  dive: { fps: 14, loop: true, frames: range(2, (t) => garg({ wing: 1.2 + t * 0.1, fold: 0.5, jaw: 0.9, live: 1, tilt: -0.75 })) },
  spit: { fps: 12, loop: false, frames: [garg({ wing: 0.6, live: 1, heady: 2.4 }), garg({ wing: 0.2, live: 1, heady: 2, jaw: 0.4 }), garg({ wing: -0.3, live: 1, heady: -1, jaw: 1.2 }), garg({ wing: -0.6, live: 1, heady: -1, jaw: 1.2 }), garg({ wing: 0.1, live: 1, jaw: 0.6 })] },
  hurt: { fps: 12, loop: false, frames: [garg({ wing: 1, jaw: 1.2, live: 1, tilt: 0.5, heady: 2 }), garg({ wing: 0.2, jaw: 0.6, live: 1, tilt: 0.2 })] },
  death: { fps: 10, loop: false, frames: even(8).map((t) => garg({ wing: 1 - t * 1.6, jaw: 1 - t * 0.5, tilt: 0.4 - t * 1.7, fold: t * 0.4, live: 1 - t, up: -t * 9 })) },
};

// ------------------------------------------------------------------ Mèche : une allumette qui court vers le gaz
const meche = {
  name: 'meche', yaw: 0.5, pitch: 0.12,
  glsl: /* glsl */`
#define HATE 29.
#define FIRE 49.
#define PH uP[0]
#define RUN uP[1]
#define LEAN uP[2]
#define UPY uP[3]
#define LIT uP[4]
#define MELT uP[5]
#define ARMS uP[6]
vec3 Q(vec3 p){p.y-=UPY;p.xy=rot(LEAN)*p.xy;return p;}
vec2 map(vec3 p){vec2 r=vec2(1e3,0);vec3 q=Q(p);float h=26.-MELT*15.;
 for(int i=0;i<2;i++){float s=i==0?1.:-1.,a=PH+(s>0.?0.:PI);vec3 f=vec3(cos(a)*6.*RUN+s*1.4*(1.-RUN),max(0.,sin(a))*4.*RUN,s*2.8);r=U(r,vec2(cone2(q,vec3(0,8.,s*2.4),f+vec3(0,1.6,0),1.5,1.2),WAX));r=U(r,vec2(max(ell(q-f-vec3(1.2,.8,0),vec3(3.4,1.7,1.9)),-(q.y-f.y)),BOOT));}
 {float R=5.2+MELT*2.+sin(atan(q.z,q.x)*4.+q.y*.3)*.35;float d=max(length(q.xz)-R,abs(q.y-6.-h*.5)-h*.5);for(int i=0;i<5;i++){float a=float(i)*1.26;d=smin(d,cone2(q,vec3(cos(a)*R,5.+h,sin(a)*R),vec3(cos(a)*(R+.4),h-3.-hash(float(i))*9.,sin(a)*(R+.4)),1.4,.9),1.);}r=U(r,vec2(d*.8,WAX));}
 for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(ell(q-vec3(4.8,h-.5,s*2.2),vec3(1.2,2.,1.5)),HATE));r=U(r,vec2(ell(q-vec3(5.2,h-5.4,0),vec3(1.2,1.2+LIT*.8,2.)),VOID));
 for(float s=-1.;s<2.;s+=2.){vec3 o=vec3(0,h-4.,s*4.6),e=o+vec3(3.+ARMS*3.,-6.+ARMS*13.,s*5.);r=U(r,vec2(cone2(q,o,e,1.3,1.1),WAX));}
 r=U(r,vec2(cone2(q,vec3(0,h+5.,0),vec3(-1.-RUN*2.,h+11.,0),.8,.6),CLOAK));
 if(LIT>.05){vec3 f=q-vec3(-1.-RUN*3.,h+13.,0);f.x+=f.y*(.1+RUN*.35)+sin(PH*2.+f.y*.5)*.9;float d=length(vec3(f.x,f.y>0.?f.y*.42:f.y,f.z))-3.6*LIT;r=U(r,vec2(d*.6,FIRE));}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){vec3 q=Q(p);if(m==WAX){L=L*.85+.14;L+=clamp(1.-length(q-vec3(0,34.,0))/20.,0.,1.)*.34*LIT;}if(m==FIRE)L=clamp(1.-(q.y-34.)/14.,.2,1.);if(m==HATE)L=.92;}`,
};
const wick = posed('ph', 'run', 'lean', 'up', 'lit', 'melt', 'arms');
meche.sheet = { w: 50, h: 62, ox: 24, oy: 56, ramps: { 49: ramp('d85a24 ffa03c ffe49a fffdf0', { glow: true }) } };
meche.anims = {
  idle: { fps: 9, loop: true, frames: range(6, (t) => wick({ ph: t * TAU, lit: 0.55 + Math.sin(t * TAU) * 0.08, lean: Math.sin(t * TAU) * 0.05 })) },
  walk: { fps: 11, loop: true, frames: range(6, (t) => wick({ ph: t * TAU, run: 0.5, lit: 0.6, up: Math.abs(Math.sin(t * TAU)) })) },
  wind: { fps: 13, loop: false, frames: even(4).map((t) => wick({ ph: t * 6, lit: 0.6 + t * 0.9, arms: t, lean: 0.2 * t })) },
  run: { fps: 17, loop: true, frames: range(6, (t) => wick({ ph: t * TAU, run: 1.3, lit: 1.4, arms: 1, lean: -0.22, up: Math.abs(Math.sin(t * TAU)) * 2 })) },
  hurt: { fps: 12, loop: false, frames: [wick({ lean: 0.5, lit: 0.3, arms: 1 }), wick({ lean: 0.2, lit: 0.4, arms: 0.4 })] },
  death: { fps: 10, loop: false, frames: even(7).map((t) => wick({ ph: t * 4, lit: Math.max(0, 0.5 - t), melt: t, lean: t * 0.3 })) },
};

// ------------------------------------------------------------------ Estoupée : les chiffons qu'on avait bourrés sous la porte
const estoupee = {
  name: 'estoupee', yaw: 0.5, pitch: 0.14,
  glsl: /* glsl */`
#define HATE 29.
#define PH uP[0]
#define SQ uP[1]
#define JAW uP[2]
#define ARMX uP[3]
#define ARMY uP[4]
#define LEAN uP[5]
#define FLATN uP[6]
vec2 map(vec3 p){vec2 r=vec2(1e3,0);vec3 q=p;q.y/=(1.+SQ*.2-FLATN*.72);q.xz*=1.+SQ*.1-FLATN*.25;q.x+=LEAN*q.y*.3;
 // un gros nœud de linge mouillé, roulé couche sur couche
 {vec3 c=q-vec3(0,19.,0);float d=ell(c,vec3(17.,19.,15.));float a=atan(c.y,c.x),b=atan(c.z,c.x);d+=sin(a*3.+c.z*.45+sin(c.y*.3)*1.4+PH*.4)*1.1+sin(c.y*.9+c.x*.5+c.z*.3)*.5;d=max(d,-q.y);d=smax(d,-ell(c-vec3(14.,-1.-JAW*2.,0),vec3(10.,1.6+JAW*8.,9.+JAW*2.)),2.);r=U(r,vec2(d*.6,mod(floor(q.y*.16+a*.7+sin(c.z*.3)),3.)<1.?RED:WAX));r=U(r,vec2(ell(c-vec3(1.,-2.,0),vec3(13.,13.,12.)),VOID));
  for(float s=-1.;s<2.;s+=2.){r=U(r,vec2(length(c-vec3(13.6,8.,s*5.))-1.8,HATE));}
  // des mains de laine, des manches vides
  for(float s=-1.;s<2.;s+=2.){vec3 o=vec3(4.,24.,s*13.),e=vec3(ARMX,ARMY,s*15.),k=mix(o,e,.5)+vec3(0,-6.+sin(PH+s)*2.,s*4.);r=U(r,vec2((cone2(q,o,k,5.,4.)+sin(length(q-o)*1.1)*.4)*.8,CLOAK));r=U(r,vec2((cone2(q,k,e,4.,4.6)+sin(length(q-k)*1.1)*.4)*.8,CLOAK));for(int i=0;i<3;i++){float f=float(i)-1.;r=U(r,vec2(cone2(q,e,e+vec3(5.,-3.,f*3.),1.7,.6),WAX));}}
  for(int i=0;i<5;i++){float f=float(i),g=f*1.3;vec3 o=vec3(cos(g)*13.,5.,sin(g)*12.);r=U(r,vec2(cone2(q,o,o+vec3(cos(g)*7.-4.,-4.+sin(PH+f),sin(g)*6.),2.6,1.2),mod(f,2.)<1.?WAX:RED));}}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==WAX||m==RED||m==CLOAK){L=L*.95+.03+(noise(p*vec3(.5,1.3,.5))-.5)*.24;}if(m==HATE)L=.92;}`,
};
const rag = posed('ph', 'sq', 'jaw', 'ax', 'ay', 'lean', 'flat');
const RG = { ax: 16, ay: 10 }, rg = (o, t = 0) => rag({ ...RG, ph: t * TAU, ...o });
estoupee.sheet = { w: 80, h: 64, ox: 36, oy: 56, ramps: { 17: ramp('1c1a24 3c3a44 66665e 949484 c0c0a4 e4e2c4'), 7: ramp('1c0e18 401a26 6a2a30 94443c b87054'), 8: ramp('0a0f18 18242e 2c3c44 485a5c 6c7e78') } };
estoupee.anims = {
  idle: { fps: 7, loop: true, frames: range(8, (t) => rg({ sq: Math.sin(t * TAU) * 0.3 }, t)) },
  walk: { fps: 9, loop: true, frames: range(8, (t) => rg({ sq: Math.sin(t * TAU * 2) * 0.5, lean: -0.1 - Math.sin(t * TAU) * 0.1 }, t)) },
  wind: { fps: 11, loop: false, frames: even(5).map((t) => rg({ sq: -t * 0.8, jaw: t * 0.8, ax: 16 - t * 24, ay: 10 + t * 26, lean: t * 0.3 }, t)) },
  engulf: { fps: 14, loop: false, frames: [rg({ jaw: 1.2, ax: 4, ay: 38, sq: 0.8 }, 0.1), rg({ jaw: 1.4, ax: 30, ay: 24, sq: 0.6, lean: -0.5 }, 0.2), rg({ jaw: 0.3, ax: 28, ay: 12, sq: -0.4, lean: -0.6 }, 0.3), rg({ jaw: 0, ax: 24, ay: 9, sq: -0.6, lean: -0.4 }, 0.4), rg({ sq: 0.2, lean: -0.1 }, 0.5)] },
  hold: { fps: 9, loop: true, frames: range(6, (t) => rg({ jaw: 0.1, sq: Math.sin(t * TAU) * 0.8, ax: 14, ay: 14 }, t)) },
  hurt: { fps: 12, loop: false, frames: [rg({ sq: -1, jaw: 0.6, lean: 0.4 }, 0.1), rg({ sq: 0.5, jaw: 0.2, lean: 0.2 }, 0.3)] },
  death: { fps: 10, loop: false, frames: even(8).map((t) => rg({ sq: -t, jaw: 0.6 - t * 0.6, flat: t * 1.05, ay: 10 - t * 8 }, t)) },
};

// ------------------------------------------------------------------ Index : une main perdue, qui cherche quelqu'un à montrer du doigt
const index = {
  name: 'index', yaw: 0.5, pitch: 0.3,
  glsl: /* glsl */`
#define NIGHT 48.
#define STAR 49.
#define HATE 29.
#define PH uP[0]
#define WALK uP[1]
#define POINT uP[2]
#define TILT uP[3]
#define UPY uP[4]
#define EYE_ uP[5]
#define CURL uP[6]
vec2 map(vec3 p){vec2 r=vec2(1e3,0);vec3 q=p;q.y-=UPY+11.;q.xy=rot(TILT)*q.xy;
 {float d=ell(q,vec3(8.6,4.6,7.4));d=smin(d,cone2(q,vec3(-4.,0,0),vec3(-13.,1.5,0),5.,4.4),3.);r=U(r,vec2(d,NIGHT));r=U(r,vec2(max(abs(length(q.yz-vec2(1.4,0))-5.)-.9,abs(q.x+12.4)-1.4),IRON));r=U(r,vec2(length(q-vec3(-14.4,1.6,0))-3.6,BONE));r=U(r,vec2(ell(q-vec3(0,4.4,0),vec3(3.,1.,3.6)),BONE));r=U(r,vec2(ell(q-vec3(.8,5.2,0),vec3(1.6,.9,1.9)*(.2+EYE_)),HATE));}
 for(int i=0;i<4;i++){float k=float(i)-1.5,a=PH+float(i)*1.7;bool idx=i==1;float P=idx?POINT:0.;vec3 o=vec3(6.6,.4,k*3.7);vec3 kn=mix(o+vec3(5.+cos(a)*2.*WALK,5.+sin(a)*1.6*WALK-CURL*3.,k*1.6),o+vec3(8.,3.,0),P),f=mix(vec3(14.+cos(a)*4.*WALK-CURL*7.,-10.8+max(0.,sin(a))*4.*WALK,k*5.6),o+vec3(20.,4.5,0),P);r=S(r,vec2(cone2(q,o,kn,2.8,2.4),NIGHT),.6);r=U(r,vec2(cone2(q,kn,f,2.4,1.5),NIGHT));r=U(r,vec2(cone2(q,mix(kn,f,.86),f+normalize(f-kn)*2.6,1.6,.2),BONE));}
 {float a=PH+4.;vec3 o=vec3(1.,-1.,6.6),k=vec3(4.,1.6,12.),f=vec3(8.+cos(a)*3.*WALK,-10.8+max(0.,sin(a))*3.*WALK,12.6);r=S(r,vec2(cone2(q,o,k,3.,2.5),NIGHT),.6);r=U(r,vec2(cone2(q,k,f,2.5,1.4),NIGHT));}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==NIGHT){L=L*1.08+.06;if(hash3(floor(p*.5))>.95){m=STAR;L=.7;}else if(crack(p*.14+2.)<.04){m=STAR;L=.1;}}if(m==HATE)L=.95;}`,
};
const crawl = posed('ph', 'walk', 'point', 'tilt', 'up', 'eye', 'curl');
index.sheet = { w: 74, h: 46, ox: 32, oy: 38, ramps: { 48: ramp('0a0820 161338 27225a 443a86 6f63b4 a89cdc'), 49: ramp('8a7cf0 d8d0ff ffffff', { glow: true, weight: 1.6 }), 9: ramp('3a3460 7670a0 b8b2d0 ece8f4 ffffff') } };
index.anims = {
  idle: { fps: 9, loop: true, frames: range(8, (t) => crawl({ ph: t * TAU, walk: 0.25, eye: 0.8 })) },
  walk: { fps: 15, loop: true, frames: range(8, (t) => crawl({ ph: t * TAU, walk: 1, eye: 0.8, up: Math.abs(Math.sin(t * TAU)) })) },
  wind: { fps: 13, loop: false, frames: even(4).map((t) => crawl({ ph: t * 2, tilt: t * 0.4, up: t * 3, eye: 1, curl: t })) },
  poke: { fps: 17, loop: false, frames: [crawl({ tilt: 0.3, up: 4, eye: 1.2, point: 0.5 }), crawl({ tilt: -0.05, up: 2, eye: 1.2, point: 1 }), crawl({ tilt: -0.1, up: 2, eye: 1.2, point: 1 }), crawl({ up: 1, eye: 1, point: 0.9 }), crawl({ eye: 0.8, point: 0.2 })] },
  leap: { fps: 12, loop: true, frames: range(3, (t) => crawl({ ph: t * TAU, walk: 0.6, up: 6, eye: 1.2, curl: -0.6 })) },
  hurt: { fps: 12, loop: false, frames: [crawl({ tilt: 0.8, up: 5, eye: 1.4, curl: 1 }), crawl({ tilt: 0.3, up: 2, eye: 1, curl: 0.5 })] },
  death: { fps: 11, loop: false, frames: even(7).map((t) => crawl({ tilt: 0.4 + t * 2.7, up: 5 * Math.sin(t * Math.PI) + t * 3, eye: 1 - t, curl: t * 1.4, ph: t * 9, walk: 1 - t })) },
};

// ------------------------------------------------------------------ Chute : quelqu'un qui tombe depuis si longtemps qu'il s'y est fait
const chute = {
  name: 'chute', yaw: 0.6, pitch: 0.2,
  glsl: /* glsl */`
#define HATE 29.
#define VEIL 48.
#define PH uP[0]
#define ROLL uP[1]
#define ARMS uP[2]
#define TRAIL uP[3]
#define GRAB uP[4]
#define THIN uP[5]
vec3 Q(vec3 p){p.y-=22.;p.xy=rot(ROLL)*p.xy;return p;}
vec2 map(vec3 p){vec2 r=vec2(1e3,0);vec3 q=Q(p);
 // tombe la tête la première : la robe remonte derrière lui
 r=U(r,vec2(ell(q-vec3(0,-11.,0),vec3(5.,5.8,5.)),BONE));for(float s=-1.;s<2.;s+=2.){r=U(r,vec2(ell(q-vec3(3.9,-11.6,s*2.),vec3(1.6,2.,1.3)),VOID));r=U(r,vec2(length(q-vec3(4.6,-11.6,s*2.))-.9,HATE));}r=U(r,vec2(ell(q-vec3(4.6,-15.,0),vec3(1.,1.6,1.3)),VOID));
 {float t=clamp((q.y+7.)/(30.+TRAIL*10.),0.,1.),a=atan(q.z,q.x);vec3 w=q;w.x+=sin(PH+t*5.)*3.*t;w.z+=cos(PH+t*4.)*2.*t;float R=mix(4.,9.,sin(t*2.2))*(1.-THIN*.4)+sin(a*5.+PH)*1.2*t;float d=max(length(w.xz)-R,max(-q.y-7.,q.y-22.-TRAIL*10.-sin(a*3.+PH)*4.-noise(vec3(a*3.,PH*.2,0))*9.));r=U(r,vec2(d*.55,VEIL));}
 for(float s=-1.;s<2.;s+=2.){vec3 o=vec3(0,-4.,s*4.),e=mix(vec3(-1.,12.+sin(PH+s)*3.,s*15.),vec3(11.,-15.,s*6.),GRAB),k=mix(o,e,.5)+vec3(-3.,0,s*3.)*(1.+ARMS);r=U(r,vec2(cone2(q,o,k,2.4,1.8),VEIL));r=U(r,vec2(cone2(q,k,e,1.8,1.4),BONE));for(float j=-1.;j<2.;j++)r=U(r,vec2(cone2(q,e,e+normalize(e-k)*5.+vec3(0,0,j*2.),1.,.2),BONE));}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){vec3 q=Q(p);if(m==VEIL){L=L*.8+.16+(noise(q*vec3(.7,.14,.7)+vec3(0,PH*.3,0))-.5)*.4;}if(m==HATE)L=.95;if(m==BONE)L=L*.85+.12;}`,
};
const fallr = posed('ph', 'roll', 'arms', 'trail', 'grab', 'thin');
chute.sheet = { w: 64, h: 98, ox: 32, oy: 74, ramps: { 48: ramp('1a1838 332f5e 5a5488 8c86b0 c4c0d8 f2f0f8', { weight: 0.95 }), 9: ramp('3a3460 7670a0 b8b2d0 ece8f4 ffffff') } };
chute.anims = {
  idle: { fps: 9, loop: true, frames: range(8, (t) => fallr({ ph: t * TAU, roll: Math.sin(t * TAU) * 0.12 })) },
  wind: { fps: 13, loop: false, frames: even(4).map((t) => fallr({ ph: t * 6, arms: t, trail: -t * 0.6, roll: t * 0.3 })) },
  fall: { fps: 15, loop: true, frames: range(4, (t) => fallr({ ph: t * TAU, trail: 1, grab: 0.8, roll: Math.sin(t * TAU) * 0.05 })) },
  hurt: { fps: 12, loop: false, frames: [fallr({ roll: 0.9, ph: 1, arms: 1 }), fallr({ roll: 0.4, ph: 3, arms: 0.4 })] },
  death: { fps: 11, loop: false, frames: even(7).map((t) => fallr({ ph: t * 8, roll: t * 3.4, trail: t, thin: t * 1.8, arms: 1 })) },
};

export const SAGA_FOES = { berline, escarbille, squale, cribleur, huissier, corneille, martelet, gargouille, meche, estoupee, index, chute };
