// Les premiers ennemis : le Rampant, l'Errant et le Chevalier creux.
// Même principe qu'Eon : un volume, des poses, une planche d'images.
import { bend, blend } from './eon-model.js';

const TAU = Math.PI * 2, deg = Math.PI / 180;
const range = (n, fn) => Array.from({ length: n }, (_, i) => fn(i / n, i, i / Math.max(1, n - 1)));
const keyed = (keys, times, make) => times.map((t) => {
  let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
  const [t0, a] = keys[i], [t1, b] = keys[i + 1] ?? keys[i];
  return make(blend(a, b, t1 === t0 ? 0 : Math.max(0, Math.min(1, (t - t0) / (t1 - t0)))), t);
});
const even = (n) => range(n, (a, b, c) => c);

// ------------------------------------------------------------------ Rampant
const rampant = {
  name: 'rampant', yaw: 0.34, pitch: 0.16,
  glsl: /* glsl */`
#define FLESH 28.
#define HATE 29.
#define PH uP[0]
#define UPY uP[1]
#define JAW uP[2]
#define STR uP[3]
#define TILT uP[4]
#define CURL uP[5]
#define SWELL uP[6]
vec2 map(vec3 p){
 p.y-=UPY;p.xy-=vec2(0,8.5);p.xy=rot(TILT)*p.xy;p.xy+=vec2(0,8.5);
 vec2 r=vec2(1e3,0);float L=1.+STR*.22;
 // carapace : trois plaques hérissées qui se chevauchent
 for(int i=0;i<3;i++){float k=float(i);vec3 c=vec3((-9.5+k*5.6)*L,12.+sin(k*1.7+.7)*2.2+sin(PH+k)*.35,0);vec3 q=p-c;q.xy=rot(-.5+k*.3)*q.xy;
  float d=ell(q,vec3(6.2+k*.2,5.4+k*.4,6.6+k*.6));d=max(d,-(q.y+1.2));d+=(noise(q*.55+k*7.)-.5)*1.1;r=U(r,vec2(d*.8,IRON));
  r=U(r,vec2(cone2(q,vec3(-1,4,0),vec3(-5.4,10.4+k*.6,0),1.7,.2),IRON));for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(cone2(q,vec3(-1,3,s*4.),vec3(-4.,7.4,s*7.),1.2,.2),IRON));}
 // ventre et tête
 r=S(r,vec2(ell(p-vec3(-3,9.6,0),vec3(10.5*L,4.2,5.4)),FLESH),.8);
 vec3 h=p-vec3(9.6*L,9.8,0);
 vec3 up=h;up.xy=rot(JAW*.42)*up.xy;float sk=ell(up-vec3(2.4,1.6,0),vec3(7.6,4.4,5.));sk=max(sk,-(up.y+.4));r=S(r,vec2(sk,FLESH),1.);
 vec3 lo=h;lo.xy=rot(-JAW*.9)*lo.xy;float jw=ell(lo-vec3(2.4,-1.4,0),vec3(7.2,3.,4.4));jw=max(jw,lo.y+.8);r=S(r,vec2(jw,FLESH),.6);
 r=U(r,vec2(cone2(up,vec3(3,4.4,0),vec3(-1.,9.,0),1.7,.2),IRON));
 for(int i=0;i<4;i++){float k=float(i),x=1.8+k*2.1,z=3.4-k*.75;for(float s=-1.;s<2.;s+=2.){r=U(r,vec2(cone2(up,vec3(x,.4,z*s),vec3(x+.8,-3.4,z*s*.95),1.,.15),BONE));r=U(r,vec2(cone2(lo,vec3(x-.9,-.8,z*s),vec3(x-.4,2.6,z*s*.95),.95,.15),BONE));}}
 for(float s=-1.;s<2.;s+=2.){r=U(r,vec2(length(up-vec3(5.6,3.7,s*3.))-1.5,HATE));r=U(r,vec2(length(up-vec3(2.4,4.7,s*3.4))-1.05,HATE));}
 // poches luisantes sous les plaques
 for(int i=0;i<3;i++){float k=float(i);r=U(r,vec2(length(p-vec3((-11.+k*5.6)*L,10.4-k*.3,4.8))-1.5-SWELL*1.3,FUNGUS));}
 // pattes : genou haut, tibia de couteau
 for(int i=0;i<3;i++)for(float s=-1.;s<2.;s+=2.){float k=float(i),a=PH+k*2.1+(s>0.?0.:PI);float lift=max(0.,sin(a))*4.4*(1.-CURL),sw=cos(a)*3.6*(1.-CURL),fan=(k-1.)*7.;
  vec3 o=vec3((-8.+k*5.4)*L,9.6,s*4.),kn=mix(vec3(o.x+fan*.8+sw*.5,17.+lift*.5-abs(k-1.)*1.4,s*9.),vec3(o.x+1.,4.,s*7.),CURL),ft=mix(vec3(o.x+fan*1.75+sw,-UPY*.6+lift,s*11.),vec3(o.x+4.,8.,s*3.),CURL);
  r=U(r,vec2(cone2(p,o,kn,1.7,1.3),FLESH));r=U(r,vec2(length(p-kn)-1.6,IRON));vec3 md=mix(kn,ft,.52);r=U(r,vec2(cone2(p,kn,md,1.35,1.),FLESH));r=U(r,vec2(cone2(p,md,ft,1.05,.2),BONE));}
 // queue : aiguillon
 vec3 t0=vec3(-13.*L,11,0),t1=t0+vec3(-5.5,4.+STR*2.,0),t2=t1+vec3(0.+STR*4.,7.,0);r=U(r,vec2(cone2(p,t0,t1,2.4,1.5),FLESH));r=U(r,vec2(cone2(p,t1,t2,1.6,.2),BONE));
 return vec2(r.x*.85,r.y);}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==IRON){L=L*1.1+.13+(noise(p*.6)-.5)*.2;if(fbm(p*.2+3.)>.6)m=FLESH;}if(m==FUNGUS)L=.45+.35*n.y+SWELL*.3;if(m==HATE)L=.8;}`,
};
const crawl = (o) => ({ params: [o.ph ?? 0, o.up ?? 0, o.jaw ?? 0.1, o.str ?? 0, o.tilt ?? 0, o.curl ?? 0, o.swell ?? 0] });
rampant.sheet = { w: 72, h: 52, ox: 36, oy: 47 };
rampant.anims = {
  idle: { fps: 7, loop: true, frames: range(6, (t) => crawl({ ph: 0.6 + Math.sin(t * TAU) * 0.12, up: Math.sin(t * TAU) * 0.5, jaw: 0.12 + Math.sin(t * TAU) * 0.08, swell: 0.5 + 0.5 * Math.sin(t * TAU) })) },
  walk: { fps: 14, loop: true, frames: range(8, (t) => crawl({ ph: t * TAU, up: Math.abs(Math.sin(t * TAU)) * 0.8, jaw: 0.15 })) },
  wind: { fps: 12, loop: false, frames: even(4).map((t) => crawl({ ph: 0.6, up: -t * 1.6, jaw: 0.2 + t * 0.7, str: -t * 0.9, tilt: -t * 0.2, swell: t })) },
  leap: { fps: 12, loop: true, frames: range(3, (t) => crawl({ ph: 2 + t * TAU, up: 1, jaw: 1.1, str: 1, tilt: -0.12, swell: 1 })) },
  hurt: { fps: 12, loop: false, frames: [crawl({ ph: 1, up: 1.4, jaw: 0.8, str: -0.7, tilt: -0.34 }), crawl({ ph: 1.4, up: 0.4, jaw: 0.4, str: -0.3, tilt: -0.14 })] },
  death: { fps: 13, loop: false, frames: even(8).map((t) => crawl({ ph: 1, up: Math.sin(Math.min(1, t * 1.5) * Math.PI) * 6 - t * 1.4, jaw: 0.8 - t * 0.5, str: -t * 0.5, tilt: -Math.min(1, t * 1.5) * Math.PI, curl: Math.max(0, t * 1.6 - 0.6), swell: 0 })) },
};

// ------------------------------------------------------------------ Errant
const errant = {
  name: 'errant', yaw: 0.6, pitch: 0.06,
  glsl: /* glsl */`
#define HATE 29.
#define SPIRIT 30.
#define PH uP[0]
#define ARMS uP[1]
#define ORB uP[2]
#define FRAY uP[3]
#define TILT uP[4]
#define OPEN uP[5]
vec2 map(vec3 p){
 p.xy-=vec2(0,30);p.xy=rot(TILT)*p.xy;p.xy+=vec2(0,30);vec2 r=vec2(1e3,0);
 // suaire : cloche qui se déchire et ondule
 {float t=clamp((43.-p.y)/37.,0.,1.);vec3 q=p;q.x-=sin(PH-t*4.5)*3.2*t*t-t*t*5.;q.z-=cos(PH-t*3.5)*1.6*t;float a=atan(q.z,q.x);
  float w=mix(4.6,10.5,pow(t,.75))*(1.-smoothstep(.72,1.,t)*.35)+sin(a*6.+PH+t*3.)*1.1*t;float d=abs(length(q.xz*vec2(1.,1.15))-w)-.7;
  float tear=noise(vec3(a*2.2,2.,3.))*13.+noise(vec3(a*6.,4.,1.))*5.;d=max(d,6.+tear*(.8+FRAY*1.6)-q.y);d=max(d,q.y-43.);float hole=noise(vec3(a*3.,q.y*.18,5.));d=max(d,(hole-.80+FRAY*.62)*7.);r=vec2(d*.5,SPIRIT);}
 r=U(r,vec2(cone2(p,vec3(0,34,0),vec3(-1.5,17,0),3.2,.8),VOID));
 // capuchon
 {vec3 q=p-vec3(.5,44,0);float o=ell(q,vec3(6.6,7.6,6.4));o=smin(o,cone2(q,vec3(-1.5,4,0),vec3(-8.5,13.4+sin(PH)*.8,0),4.,.4),2.4);o=smin(o,cone2(q,vec3(-1,-3,0),vec3(-1,-10,0),5.6,5.),2.);o=smax(o,-ell(q-vec3(4.4,-1,0),vec3(5.,5.8,4.6)),.5);r=S(r,vec2(o*.9,SPIRIT),.6);}
 // masque d'os fendu
 {vec3 q=p-vec3(6.4,43.,0);q.xy=rot(-.06)*q.xy;float d=ell(q,vec3(2.8,6.6,4.7));d=max(d,-ell(q-vec3(-1.8,0,0),vec3(2.8,5.8,4.)));for(float s=-1.;s<2.;s+=2.)d=max(d,-ell(q-vec3(2.,1.1,s*2.),vec3(2.4,1.9+OPEN*.5,1.4)));d=max(d,-ell(q-vec3(2.2,-3.1,0),vec3(2.4,.5+OPEN*1.7,1.1)));d=max(d,-(abs(q.z-.3-sin(q.y*1.4)*.35)-.18)*2.-step(q.y,1.6)*9.);r=U(r,vec2(d*.8,BONE));
  for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(length(q-vec3(1.,1.1,s*2.))-1.15,HATE));}
 // bras trop longs
 for(float s=-1.;s<2.;s+=2.){vec3 sh=vec3(1,36,s*4.6),el=mix(vec3(3.,27.+sin(PH+s)*.8,s*9.),vec3(6.,38.,s*10.),ARMS),ha=mix(vec3(9.5,21.+sin(PH+s*1.4)*1.4,s*6.5),vec3(15.,41.,s*5.),ARMS);
  r=U(r,vec2(cone2(p,sh,el,2.6,1.5),SPIRIT));r=U(r,vec2(cone2(p,el,ha,1.,.75),BONE));for(float f=-1.;f<2.;f++)r=U(r,vec2(cone2(p,ha,ha+vec3(3.6,-1.6+ARMS*2.4+f*.4,f*1.5),.65,.15),BONE));}
 if(ORB>.02)r=U(r,vec2(length(p-vec3(17.,42.,0))-ORB*4.6,FUNGUS));
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==SPIRIT){L=L*.75+.12+smoothstep(6.,44.,p.y)*.16+(noise(p*vec3(.5,.12,.5))-.5)*.2;}if(m==FUNGUS)L=.5+.5*noise(p*.4+PH);if(m==HATE)L=.85;if(m==BONE)L=L*.7+(p.y>36.?.42:.2);}`,
};
const haunt = (o) => ({ params: [o.ph ?? 0, o.arms ?? 0, o.orb ?? 0, o.fray ?? 0, o.tilt ?? 0, o.open ?? 0] });
errant.sheet = { w: 64, h: 70, ox: 28, oy: 65 };
errant.anims = {
  idle: { fps: 9, loop: true, frames: range(8, (t) => haunt({ ph: t * TAU })) },
  wind: { fps: 11, loop: false, frames: even(7).map((t) => haunt({ ph: t * 3, arms: Math.min(1, t * 1.5), orb: Math.max(0, t * 1.3 - 0.3), tilt: 0.12 * t, open: t })) },
  cast: { fps: 14, loop: false, frames: even(4).map((t) => haunt({ ph: 3 + t * 2, arms: 1 - t * 0.7, tilt: -0.2 + t * 0.2, open: 1 - t })) },
  hurt: { fps: 12, loop: false, frames: [haunt({ ph: 1, arms: 0.5, tilt: 0.5, fray: 0.3, open: 1 }), haunt({ ph: 2, arms: 0.2, tilt: 0.24, fray: 0.12, open: 0.6 })] },
  death: { fps: 12, loop: false, frames: even(9).map((t) => haunt({ ph: t * 5, arms: 0.8 - t * 0.6, tilt: 0.3 + t * 0.5, fray: t * 1.2, open: 1 })) },
};

// ------------------------------------------------------------------ Chevalier creux
const chevalier = {
  name: 'chevalier', yaw: 0.62, pitch: 0.08,
  glsl: /* glsl */`
#define HATE 29.
vec3 J(int i){return vec3(uP[i*3],uP[i*3+1],uP[i*3+2]);}
#define PH uP[36]
#define ANG uP[37]
#define TILTW uP[38]
#define NOD uP[39]
#define FALLEN uP[40]
#define GLOWS uP[41]
#define CAPE uP[42]
vec2 map(vec3 p){
 vec3 pel=J(0),che=J(1),hea=J(2);vec2 r=vec2(1e3,0);
 for(int s=0;s<2;s++){float z=s==0?3.6:-3.6;vec3 hip=pel+vec3(0,0,z),k=J(3+s*2),f=J(4+s*2);
  r=U(r,vec2(cone2(p,hip,k,3.9,3.1),IRON));r=U(r,vec2(ell(p-k-vec3(.8,0,0),vec3(3.6,3.5,3.4)),IRON));r=U(r,vec2(cone2(p,k-vec3(0,2.4,0),f+vec3(0,3,0),3.3,2.5),IRON));
  vec3 q=p-f;r=U(r,vec2(max(ell(q-vec3(1.8,1.6,0),vec3(5.4,3.,3.1)),-q.y),IRON));r=U(r,vec2(torus((q-vec3(0,5.4,0)).xzy,3.2,.55),GOLD));}
 // buste bombé, ventre creux
 {vec3 q=p-che;float d=ell(q,vec3(7.6,8.2,8.6));float in_=ell(q-vec3(3.4,-7.4,0),vec3(5.4,4.6,5.));d=smax(d,-in_,.8);r=U(r,vec2(d,IRON));r=U(r,vec2(ell(q-vec3(-.4,-5.6,0),vec3(5.,5.,5.4)),VOID));r=U(r,vec2(abs(q.z)<.6?max(ell(q,vec3(8.2,8.8,9.)),abs(q.z)-.55):1e3,GOLD));}
 r=U(r,vec2(torus((p-pel-vec3(0,2.4,0)).xzy,5.,1.4),BOOT));
 // tabard en lambeaux
 {vec3 q=p-pel-vec3(0,2,0);float t=clamp(-q.y/17.,0.,1.);q.x-=t*1.2+sin(PH-t*3.)*t*1.4;float a=atan(q.z,q.x);float w=5.8+t*2.+sin(a*7.+PH)*.5*t;float d=abs(length(q.xz)-w)-.55;d=max(d,-17.+noise(vec3(a*3.,1.,1.))*9.-q.y);d=max(d,q.y);d=max(d,(abs(abs(a)-1.57)-1.57+.62)*w*-1.);r=U(r,vec2(d*.6,RED));}
 // cape
 {vec3 q=p-che-vec3(-5.4,5,0);float t=clamp(-q.y/34.,0.,1.);q.x+=t*(4.+CAPE*7.)+sin(PH-t*4.)*1.5*t;float d=rbox(vec3(q.x+cos(q.z*.55+t)*.8,q.y+17.,q.z),vec3(.8,17.,6.8+t*2.6),.4);d=max(d,-33.+noise(vec3(q.z*.45,2.,3.))*17.-q.y);r=U(r,vec2(d*.55,RED));}
 // épaulières et bras
 for(int s=0;s<2;s++){float z=s==0?1.:-1.;vec3 sh=che+vec3(0,3.6,z*8.8),e=J(7+s*2),h=J(8+s*2);
  float d=ell(p-sh-vec3(0,1.2,z*1.2),vec3(5.6,4.8,5.2));d=max(d,-(p.y-sh.y+2.4));r=U(r,vec2(d,IRON));vec3 q=p-sh-vec3(0,.2,z*2.);d=ell(q,vec3(6.4,4.6,5.8));d=max(d,-(q.y+1.2));d=max(d,q.y-1.4);r=U(r,vec2(d,GOLD));
  r=U(r,vec2(cone2(p,sh+vec3(0,4.4,z*2.),sh+vec3(-1.6,10.,z*4.),1.3,.2),BONE));
  r=U(r,vec2(cone2(p,sh,e,2.7,2.3),BOOT));r=U(r,vec2(cone2(p,e,h,3.,2.3),IRON));r=U(r,vec2(length(p-h)-2.5,IRON));}
 // heaume fendu, une lueur à la place du visage
 {vec3 q=p-hea;q.xy=rot(-NOD)*q.xy;float d=max(length(q.xz*vec2(.94,1.05))-5.2+max(0.,q.y-2.)*.3,abs(q.y)-6.2);d=max(d,-(length(q-vec3(0,-.4,0))-4.4));float slit=max(abs(q.y-1.2)-.85,-q.x);d=max(d,-slit);d=max(d,-max(abs(q.z)-.6,max(-q.x,q.y-1.)));r=U(r,vec2(d*.8,IRON));r=U(r,vec2(max(length(q.xz)-5.7,abs(q.y-3.2)-.6),GOLD));r=U(r,vec2(ell(q,vec3(4.1,5.,4.1)),VOID));for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(length(q-vec3(3.8,1.2,s*1.7))-1.05*GLOWS,HATE));
  r=U(r,vec2(cone2(q,vec3(-1,6,0),vec3(-9.,8.5+sin(PH)*.8,0),1.7,.4),RED));}
 // espadon
 {vec3 q=p-J(8);q.xy=rot(ANG)*q.xy;q.xz=rot(TILTW)*q.xz;float t=clamp((q.x-5.)/44.,0.,1.);float w=mix(3.9,3.,t)*(1.-smoothstep(.86,1.,t)*.96);w-=max(0.,noise(vec3(q.x*.3,sign(q.y)*7.,1.))-.56)*5.;
  r=U(r,vec2(max(max(abs(q.y)-w,abs(q.z)-1.4+abs(q.y)*.22),max(4.-q.x,q.x-49.))*.75,BONE));r=U(r,vec2(caps(q,vec3(-8,0,0),vec3(4,0,0),1.2),BOOT));r=U(r,vec2(length(q-vec3(-9,0,0))-2.2,BRONZE));r=U(r,vec2(rbox(q-vec3(4.4,0,0),vec3(1.3,7.4,1.8),.5),BRONZE));}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){vec3 q=p-J(8);q.xy=rot(ANG)*q.xy;
 if(m==IRON){L=L*.92+.03+(noise(p*.4)-.5)*.2;L-=smoothstep(.06,.0,crack(p*.12+2.))*.2;if(fbm(p*.13+5.)>.66)m=VERDI;}
 if(m==BONE&&q.x>4.5&&abs(q.y)<5.){m=IRON;L=L*.45+.42;if(abs(q.y)<1.1&&q.x<36.)L-=.24;L-=max(0.,noise(p*.5)-.55)*.7;}
 if(m==RED){L=L*.85-.02+(noise(p*vec3(.8,.1,.8))-.5)*.2;}if(m==HATE)L=.9;if(m==GOLD)L*=.72;}`,
};
function stand(o, t = 0) {
  const { x = 0, y = 0, lean = 0, headX = 0, headY = 0, feet = [[4, 0], [-4.4, 0]], hands = [[6, -8, 0], [2, -8, 0]], grip = null, ph = t * 3, ang = 0, tilt = 0, nod = 0, glow = 1, cape = 0 } = o;
  const pel = [x, 22 + y, 0], che = [x + lean * 0.7, 35 + y, 0], head = [che[0] + 1.4 + lean * 0.4 + headX, 47.5 + y + headY, 0];
  const J = [pel, che, head];
  feet.forEach(([fx, fy], i) => { const z = i ? -3.6 : 3.6, f = [x + fx, fy, z * 1.1]; J.push(bend([pel[0], pel[1], z], [f[0], f[1] + 3, f[2]], 10.6, 10.4, 1), f); });
  hands.forEach(([hx, hy, hz = 0], i) => {
    const z = i ? -8.8 : 8.8, sh = [che[0], che[1] + 3.6, z];
    let h = [che[0] + hx, che[1] + hy, z * 0.6 + hz];
    if (i && grip !== null) { const a = J.at(-1); h = [a[0] + Math.cos(ang) * grip, a[1] + Math.sin(ang) * grip, a[2] - 2]; }
    J.push(bend(sh, h, 8.8, 8.6, -1), h);
  });
  const p = J.flat(); while (p.length < 36) p.push(0);
  return { params: [...p.slice(0, 36), ph, ang, tilt, nod, 0, glow, cape] };
}
const K = (o) => ({ y: 0, lean: 0, headX: 0, headY: 0, nod: 0, tilt: 0, cape: 0, glow: 1, feet: [[4, 0], [-4.4, 0]], hands: [[7, -8, 0], [4, -9, 0]], grip: -6, ...o, ang: (o.ang ?? 0) * deg });
const step = (p, len, up) => { const t = ((p % 1) + 1) % 1; return t < 0.5 ? [len * (1 - t * 4), 0] : [len * ((t - 0.5) * 4 - 1), Math.sin((t - 0.5) * TAU) * up]; };
const CARRY = K({ hands: [[5, -10, 0], [3, -10, 0]], ang: 208, cape: 0.1 });
const HIGH = K({ y: 0.4, lean: -3.4, nod: -0.1, feet: [[6, 0], [-5, 0]], hands: [[-3, 12, 0], [-1, 11, 0]], ang: 128, cape: -0.1 });
const CHOP = K({ y: -5, lean: 8, headX: 1, nod: 0.24, feet: [[11, 0], [-7, 0]], hands: [[12, -8, 0], [9, -8, 0]], ang: -24, cape: 0.9 });
const BACK = K({ y: -2, lean: -3, nod: 0.04, feet: [[6, 0], [-6, 0]], hands: [[-8, -6, 3], [-4, -7, 0]], ang: 186, cape: 0 });
const SWEEP = K({ y: -3, lean: 6, headX: 1, nod: 0.12, feet: [[10, 0], [-7, 0]], hands: [[13, -4, 0], [10, -4, 0]], ang: 2, cape: 1 });
const RISE = K({ y: -1, lean: 1, nod: -0.16, feet: [[9, 0], [-6, 0]], hands: [[8, 9, 0], [6, 8, 0]], ang: 84, cape: 0.5 });
chevalier.sheet = { w: 140, h: 112, ox: 58, oy: 100 };
chevalier.anims = {
  idle: { fps: 7, loop: true, frames: range(8, (t) => stand({ ...CARRY, y: Math.sin(t * TAU) * 0.7 - 0.6, headY: Math.sin(t * TAU - 0.6) * 0.4, ph: t * TAU })) },
  walk: { fps: 10, loop: true, frames: range(8, (t) => stand({ ...CARRY, y: Math.abs(Math.sin(t * TAU)) * 1.4 - 1.4, lean: 1.6, nod: 0.06, feet: [step(t, 7.4, 4), step(t + 0.5, 7.4, 4)], ph: t * TAU * 2, cape: 0.35 })) },
  wind: { fps: 11, loop: false, frames: keyed([[0, CARRY], [1, { ...HIGH, ang: HIGH.ang }]], even(6), stand) },
  chop: { fps: 18, loop: false, frames: keyed([[0, HIGH], [0.25, K({ y: -3, lean: 6, headX: 1, nod: 0.1, feet: [[10, 0], [-7, 0]], hands: [[13, 4, 0], [10, 3, 0]], ang: 30, cape: 1 })], [0.4, CHOP], [0.75, CHOP], [1, CARRY.ang > 3 ? { ...CARRY, ang: -40 * deg, y: -2 } : CARRY]], [0, 0.25, 0.4, 0.55, 0.75, 0.88, 1], stand) },
  draw: { fps: 11, loop: false, frames: keyed([[0, CARRY], [1, BACK]], even(5), stand) },
  sweep: { fps: 17, loop: false, frames: keyed([[0, { ...BACK, ang: -174 * deg }], [0.3, { ...SWEEP, ang: -34 * deg }], [0.42, SWEEP], [0.62, RISE], [1, { ...RISE, ang: 120 * deg, y: -0.6 }]], [0, 0.18, 0.3, 0.42, 0.62, 0.82, 1], stand) },
  hurt: { fps: 11, loop: false, frames: [stand(K({ y: -0.6, lean: -6, nod: -0.3, feet: [[7, 0], [-5, 0]], hands: [[4, -2, 2], [-2, -4, 0]], ang: 40, grip: null }), 1), stand(K({ y: -2, lean: -3, nod: -0.1, feet: [[6, 0], [-5, 0]], hands: [[5, -6, 1], [1, -6, 0]], ang: 20, grip: null }), 2)] },
  death: { fps: 10, loop: false, frames: keyed([[0, K({ y: -1, lean: -6, nod: -0.4, feet: [[7, 0], [-5, 0]], hands: [[3, 0, 3], [-3, -2, 0]], ang: 60, grip: null })], [0.4, K({ y: -9, lean: 0, nod: 0.2, feet: [[8, 0], [-8, 0]], hands: [[9, -8, 2], [4, -9, 0]], ang: -62, grip: null })],
    [0.7, K({ y: -11, lean: 5, nod: 0.5, headY: -2, feet: [[9, 0], [-9, 0]], hands: [[10, -11, 2], [7, -11, 0]], ang: -80, glow: 0.5, grip: null })], [1, K({ y: -15, lean: 9, nod: 1, headX: 3, headY: -7, feet: [[9, 0], [-10, 0]], hands: [[11, -14, 2], [9, -14, 0]], ang: -8, glow: 0, grip: null })]], even(10), stand) },
};

// Orbites peintes à la main : deux trous noirs, un point de braise au fond.
errant.paint = (canvas, { params: [, , , , tilt, open] }) => {
  const ctx = canvas.getContext('2d'), { yaw } = errant, { ox, oy } = errant.sheet;
  for (const side of [-1, 1]) {
    const x0 = 9.4, y0 = 44.2 - 30, c = Math.cos(tilt), s = Math.sin(tilt), x = x0 * c - y0 * s, y = x0 * s + y0 * c + 30;
    const px = Math.round(ox + x * Math.cos(yaw) - side * 2.1 * Math.sin(yaw)) - 1, py = Math.round(oy - y);
    ctx.fillStyle = '#140a1c'; ctx.fillRect(px - 1, py - 1, 2, open > 0.5 ? 4 : 3);
    ctx.fillStyle = '#ff6a4d'; ctx.fillRect(px - (side < 0 ? 0 : 1), py, 1, 1);
  }
};

export const FOES = { rampant, errant, chevalier };
