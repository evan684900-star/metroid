// Quelqu'un. On ne voit d'abord qu'une lampe bleue, une corde à nœuds et un grand bâton ; à la
// toute fin, le jour se lève et le bâton est une aiguille. Sculpté plus grand que les autres :
// il n'apparaît que de près, dans l'ouverture et l'épilogue (src/cinema/watcher.js).
import { ramp } from './ramps.js';
import { TAU, range } from './poses.js';

const BIG = 2.6;
const inconnu = {
  name: 'inconnu', yaw: 0.62, pitch: 0.06,
  glsl: /* glsl */`
#define PH uP[0]
#define NOD uP[1]
#define HOOD uP[2]
#define TALK uP[3]
#define CLOSE uP[4]
vec2 map(vec3 p){vec2 r=vec2(1e3,0);p/=${BIG};
 for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(max(ell(p-vec3(1.8,1.3,s*2.6),vec3(4.4,2.3,2.2)),-p.y),BOOT));
 // le long manteau : des plis, un ourlet déchiré par cent ans d'escaliers
 {float t=clamp((34.-p.y)/31.,0.,1.),a=atan(p.z,p.x),w=sin(PH+a)*.35*t;vec3 q=p-vec3(-1.6*t*t+w,0,0);float R=mix(4.3,8.6,pow(t,1.2))+(sin(a*7.+p.y*.05)*.55+sin(a*13.)*.22)*t;
  r=U(r,vec2(max(length(q.xz*vec2(1.,.94))-R,max(p.y-34.,2.4+sin(a*9.)*1.1+sin(a*4.)*.8-p.y))*.62,CLOAK));
  r=U(r,vec2(max(abs(length(q.xz*vec2(1.,.94))-R-.1)-.35,max(abs(a-.12)*R-.55,max(p.y-31.,4.-p.y)))*.6,CLOAK2));}
 // la pèlerine, et le capuchon tombé ou relevé
 {float t=clamp((36.-p.y)/11.,0.,1.),a=atan(p.z,p.x);float R=mix(3.8,8.2,sqrt(t))+sin(a*5.+PH*.5)*.3*t;r=U(r,vec2(max(length(p.xz*vec2(1.05,.88))-R,max(p.y-37.,25.6+sin(a*6.)*.9-p.y))*.62,CLOAK2));}
 r=U(r,vec2(ell(p-vec3(-1.4,36.4,0),vec3(5.2,2.2,5.4)),CLOAK2));
 r=U(r,vec2(length(p-vec3(5.4,33.4,.6))-1.1,GOLD));
 {vec3 q=p-vec3(1.3,41.6,0);q.xy=rot(-NOD)*q.xy;
  r=U(r,vec2(ell(q,vec3(4.4,5.,4.2)),SKIN));r=U(r,vec2(ell(q-vec3(1.4,-3.2,0),vec3(2.9,2.2,2.7)),SKIN));r=U(r,vec2(ell(q-vec3(4.4,-.5,0),vec3(1.1,1.4,.8)),SKIN));
  for(float s=-1.;s<2.;s+=2.){r=U(r,vec2(ell(q-vec3(3.7,.7,s*1.8),vec3(.8,mix(.95,.22,CLOSE),.95)),VOID));if(CLOSE<.5)r=U(r,vec2(length(q-vec3(4.25,.8,s*1.72))-.46,RUNE));}
  r=U(r,vec2(ell(q-vec3(4.1,-2.9-TALK*.2,0),vec3(.7,.25+TALK*.7,1.1)),VOID));
  // cheveux courts, blancs d'un seul côté
  float h=max(ell(q-vec3(-.7,1.2,0),vec3(5.1,5.3,5.)),q.x-2.4-q.y*.35);r=U(r,vec2(h,WAX));
  for(int i=0;i<7;i++){float k=float(i),z=(k-3.)*1.3;vec3 o=vec3(1.2,5.4-abs(z)*.35,z),e=o+vec3(2.6+hash(k)*1.4,-1.8-hash(k+4.)*1.2,z*.12);r=U(r,vec2(cone2(q,o,e,1.2,.3),z>.6&&z<3.4?BONE:WAX));}
  // le capuchon : une ogive profonde, qui bascule en arrière
  {vec3 c=q-mix(vec3(-6.2,-5.4,0),vec3(-.6,.8,0),HOOD);c.xy=rot(mix(-1.5,.08,HOOD))*c.xy;float o=ell(c,mix(vec3(4.2,4.6,5.),vec3(7.,7.6,6.4),HOOD)),i=ell(c-vec3(3.4,-.9,0),mix(vec3(4.,3.6,4.),vec3(6.8,6.5,5.2),HOOD));o=min(o,cone2(c,vec3(-3.,4.,0),vec3(-8.4,3.4+sin(PH)*.4,0),3.6*mix(.7,1.,HOOD),.7));r=U(r,vec2(max(o,-i)*.8,CLOAK2));}}
 // la main qui tient l'aiguille du cadran
 {vec3 h=vec3(16.4,27.6+sin(PH)*.25,5.4),o=vec3(.4,33.,5.4),e=mix(o,h,.5)+vec3(-1.4,-3.4,2.4);r=U(r,vec2(cone2(p,o,e,3.,2.5),CLOAK));r=U(r,vec2(cone2(p,e,h-vec3(1.2,.2,0),2.6,2.9),CLOAK));r=U(r,vec2(length(p-h)-1.7,SKIN));
  vec3 k=p-vec3(17.4,0,5.4);float y=k.y;
  r=U(r,vec2(max(box(k-vec3(0,24.,0),vec3(mix(.5,1.05,clamp(y/50.,0.,1.)),24.,.55)),-y)*.9,GOLD));                    // la hampe s'affine vers la terre
  r=U(r,vec2(max(abs(length(k.xy-vec2(0,50.6))-3.4)-.85,abs(k.z)-.6)*.9,GOLD));                                        // l'œil de l'aiguille
  r=U(r,vec2(max(length(k.xy-vec2(0,45.8))-1.7,abs(k.z)-.8),GOLD));
  {vec2 f=k.xy-vec2(0,54.);float w=f.y<4.?mix(.7,2.9,clamp(f.y/4.,0.,1.)):mix(2.9,0.,clamp((f.y-4.)/9.,0.,1.));r=U(r,vec2(max(abs(f.x)-w,max(abs(k.z)-.55,max(-f.y,f.y-13.)))*.7,GOLD));}   // le fer de lance
  // un bout d'écharpe rouge, noué sous l'œil : l'autre moitié est au cou de quelqu'un
  r=U(r,vec2(ell(k-vec3(0,43.2,0),vec3(1.7,1.5,1.5)),RED));
  {vec3 a=vec3(-.6,42.6,1.),b=vec3(-3.4+sin(PH)*.5,37.4,1.8),c=vec3(-2.2+sin(PH+1.2)*1.1,31.6,2.);r=U(r,vec2(cone2(k,a,b,.9,1.35),RED));r=U(r,vec2(cone2(k,b,c,1.35,1.05),RED));vec3 e=vec3(-4.8+sin(PH+.8)*.8,36.2,.6);r=U(r,vec2(cone2(k,a,e,.8,1.1),RED));}
  // la lampe, pendue à l'œil
  float sw=sin(PH)*.7;vec3 l=k-vec3(4.6+sw,39.6,1.);r=U(r,vec2(caps(k,vec3(2.6,48.6,.4),vec3(4.6+sw,44.,1.),.32),IRON));r=U(r,vec2(ell(l,vec3(1.7,2.5,1.7)),RUNE));for(int i=0;i<4;i++){float a=float(i)*1.571+.6;r=U(r,vec2(caps(l,vec3(cos(a)*2.4,-3.,sin(a)*2.4),vec3(cos(a)*2.4,3.,sin(a)*2.4),.3),IRON));}r=U(r,vec2(max(length(l.xz)-2.9,abs(l.y+3.4)-.6),IRON));r=U(r,vec2(cone2(l,vec3(0,3.2,0),vec3(0,4.8,0),2.9,.7),IRON));}
 // l'autre main, et la corde aux cent nœuds
 {vec3 h=vec3(7.4,24.6+sin(PH+1.)*.3,-4.6),o=vec3(.4,33.,-5.4),e=mix(o,h,.5)+vec3(-1.8,-3.,-2.2);r=U(r,vec2(cone2(p,o,e,3.,2.5),CLOAK));r=U(r,vec2(cone2(p,e,h-vec3(1.,.2,0),2.6,2.8),CLOAK));r=U(r,vec2(length(p-h)-1.6,SKIN));
  for(int i=0;i<11;i++){float k=float(i),y=-1.4-k*1.9;vec3 a=h+vec3(.8+sin(k*.9+PH)*.22*k*.25,y,sin(k*1.7)*.3);r=U(r,vec2(length(p-a)-(i==10?.7:.95),WOOD));r=U(r,vec2(caps(p,a,a+vec3(0,1.9,0),.38),WOOD));}
  for(int i=0;i<5;i++){float k=float(i);vec3 a=h+vec3(-.8,-2.-k*2.,1.+k*.1);r=U(r,vec2(length(p-a)-.9,WOOD));r=U(r,vec2(caps(p,a,a+vec3(0,2.,0),.36),WOOD));}}
 r.x*=${BIG};return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){p/=${BIG};vec3 l=vec3(16.,39.6,6.4);
 if(m==SKIN)L=L*.8+.2;if(m==BONE)L=L*.6+.42;if(m==CLOAK||m==CLOAK2){L=L*.95+.03+(noise(p*vec3(.7,.25,.7))-.5)*.14;if(m==CLOAK2&&p.y<27.4&&p.y>26.&&n.y>-.5)L+=.12;}
 if(m==RUNE&&p.y>30.&&p.x>12.)L=.9;else if(m!=RUNE)L+=clamp(1.-length(p-l)/22.,0.,1.)*.22;}`,
};
const pose = (ph, o = {}) => ({ params: [ph * TAU, o.nod ?? 0.05, o.hood ?? 1, o.talk ?? 0, o.close ?? 0] });
inconnu.sheet = { w: 116, h: 188, ox: 44, oy: 180, ramps: { 8: ramp('070a16 0f1730 1a2850 2b4274 48699a 7fa3c0'), 17: ramp('120e18 2a2028 463640 6a545c 927a7c'), 19: ramp('0a0a1c 171a38 2a3058 46527e 7484a4 b4c4d0'), 20: ramp('2a1a26 5c3a42 98665c cc9a80 f0ccac') } };
inconnu.anims = {
  idle: { fps: 6, loop: true, frames: range(10, (t) => pose(t, { nod: 0.05 + Math.sin(t * TAU) * 0.02 })) },
  baisse: { fps: 9, loop: false, frames: range(8, (t) => pose(0, { hood: 1 - t ** 0.8, nod: 0.05 - t * 0.09 })) },
  visage: { fps: 6, loop: true, frames: range(12, (t) => pose(t, { hood: 0, nod: -0.04 + Math.sin(t * TAU) * 0.02, close: t > 0.88 ? 1 : 0 })) },
  parle: { fps: 7, loop: true, frames: range(8, (t) => pose(t, { hood: 0, nod: -0.03 + Math.sin(t * TAU) * 0.03, talk: 0.5 + Math.sin(t * TAU * 2) * 0.5 })) },
};

export const WATCHER_FOLK = { inconnu };
