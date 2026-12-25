// Les gens de la treizième heure : ceux qui ont continué leur métier quand il n'y avait plus personne.
import { ramp } from './ramps.js';
import { TAU, range } from './poses.js';

// ------------------------------------------------------------------ Le Facteur : cent ans de retard, un sac plus lourd que lui
const facteur = {
  name: 'facteur', yaw: 0.62, pitch: 0.08,
  glsl: /* glsl */`
#define PH uP[0]
#define NOD uP[1]
#define GIVE uP[2]
#define LEAN uP[3]
#define TALK uP[4]
vec2 map(vec3 p){vec2 r=vec2(1e3,0);
 // guêtres, longues jambes de marcheur
 for(float s=-1.;s<2.;s+=2.){vec3 k=vec3(s>0.?3.4:-1.6,10.4,s*2.8),f=vec3(s>0.?3.2:-3.4,1.6,s*3.);r=U(r,vec2(cone2(p,vec3(-1.,20.,s*2.2),k,2.6,2.),CLOAK));r=U(r,vec2(cone2(p,k,f,2.2,1.8),WAX));r=U(r,vec2(ell(p-f-vec3(1.8,-.2,0),vec3(3.7,1.7,1.9)),BOOT));}
 p.x+=LEAN*max(p.y-16.,0.)*.02;vec3 b=p;b.xy=rot(-.16)*(b.xy-vec2(-1.,19.))+vec2(-1.,19.);
 // redingote à deux pans, boutons
 {vec3 q=b;float t=clamp((34.-q.y)/16.,0.,1.),a=atan(q.z,q.x);float w=mix(4.4,6.4,t)+sin(a*5.+PH*.3)*.3*t;float d=max(length(q.xz*vec2(1.,.86))-w,max(q.y-34.,17.-q.y+sin(a*4.)*1.1));r=U(r,vec2(d*.7,CLOAK));
  r=U(r,vec2(max(abs(length(q.xz*vec2(1.,.86))-w-.1)-.4,abs(q.y-18.6-sin(a*4.)*1.1)-.6)*.6,GOLD));for(float i=0.;i<4.;i++)r=U(r,vec2(ell(q-vec3(5.2+i*.2,31.-i*3.4,1.4),vec3(.8)),GOLD));r=U(r,vec2(ell(q-vec3(0,34.,0),vec3(4.8,2.2,5.)),RED));r=U(r,vec2(cone2(q,vec3(3.,34.,2.),vec3(-8.-sin(PH)*1.4,33.+cos(PH)*1.2,6.),1.5,.6),RED));}
 // le sac, plein à craquer, et tout ce qui en dépasse
 {vec3 q=b-vec3(-10.,24.,0);float d=ell(q,vec3(8.6,10.6,8.8));d=smax(d,-(q.y+9.4),1.5);d+=sin(q.y*.9+q.z*.5)*.24;r=U(r,vec2(d*.85,WOOD));r=U(r,vec2(max(abs(ell(q-vec3(0,6.6,0),vec3(7.4,2.2,7.6)))-.6,-1.),BOOT));r=U(r,vec2(max(abs(q.z)-1.2,abs(ell(q,vec3(9.,11.,9.)))-.5)*.8,BOOT));
  for(int i=0;i<7;i++){float k=float(i);vec3 e=q-vec3(-3.4+mod(k*2.6,7.),10.4+hash(k)*2.4,-5.+k*1.7);e.xy=rot(hash(k+4.)*1.6-.8)*e.xy;e.xz=rot(k)*e.xz;r=U(r,vec2(rbox(e,vec3(3.2,2.3,.35),.2),mod(k,3.)<.5?BONE:WAX));if(mod(k,2.)<.5)r=U(r,vec2(length(e-vec3(0,0,.4))-.8,RED));}}
 r=U(r,vec2(caps(b,vec3(4.6,33.,-3.),vec3(-3.,20.,6.6),.9),BOOT));
 // tête : képi, plaque, moustaches cirées de frais
 {vec3 q=b-vec3(3.2,40.,0);q.xy=rot(-NOD)*q.xy;r=U(r,vec2(ell(q,vec3(4.8,5.4,4.7)),SKIN));r=U(r,vec2(ell(q-vec3(5.,-.2,0),vec3(2.1,1.3,1.2)),SKIN));for(float s=-1.;s<2.;s+=2.){r=U(r,vec2(ell(q-vec3(4.3,1.2,s*2.),vec3(.8,.9,.8)),VOID));r=U(r,vec2(cone2(q,vec3(4.6,-2.+TALK*.3,s*.5),vec3(4.4,-1.8-TALK*.6,s*4.2),1.3,.8),BOOT));r=U(r,vec2(cone2(q,vec3(4.4,-1.8-TALK*.6,s*4.2),vec3(4.,.6-TALK*.5,s*6.2),.8,.3),BOOT));r=U(r,vec2(ell(q-vec3(-.4,-.2,s*4.6),vec3(1.1,1.6,.8)),SKIN));}
  vec3 h=q-vec3(-.6,4.6,0);h.xy=rot(.08)*h.xy;r=U(r,vec2(max(length(h.xz)-mix(5.4,4.5,clamp(h.y/5.,0.,1.)),abs(h.y-2.6)-2.8)*.8,CLOAK));r=U(r,vec2(max(length(h.xz)-5.7,abs(h.y-.6)-.6),RED));r=U(r,vec2(max(ell(h-vec3(5.,-.2,0),vec3(4.8,.7,4.4)),-h.x+3.),BOOT));r=U(r,vec2(ell(h-vec3(5.,2.8,0),vec3(.7,1.7,1.5)),GOLD));}
 // un moineau a fait son nid sur le képi ; il ne l'a pas délogé
 {vec3 q=b-vec3(.4,50.4,0);q.xy=rot(-NOD)*q.xy;r=U(r,vec2(abs(ell(q,vec3(3.6,1.7,3.6)))*.8-.5+noise(q*2.)*.4,WOOD));r=U(r,vec2(ell(q-vec3(.6,2.+sin(PH*2.)*.3,0),vec3(1.9,1.6,1.5)),STONE));r=U(r,vec2(length(q-vec3(2.2,3.4+sin(PH*2.)*.3,0))-1.1,STONE));r=U(r,vec2(cone2(q,vec3(3.,3.4,0),vec3(4.2,3.2,0),.5,.1),GOLD));}
 // la main qui tend la lettre, l'autre sur la sangle
 {vec3 h=mix(vec3(8.,23.,5.4),vec3(15.,30.+sin(PH)*.6,3.4),GIVE),e=mix(vec3(1.4,24.6,8.),vec3(7.6,26.,7.),GIVE);r=U(r,vec2(cone2(b,vec3(-.6,32.,5.),e,2.5,2.1),CLOAK));r=U(r,vec2(cone2(b,e,h,2.1,1.7),CLOAK));r=U(r,vec2(length(b-h)-1.7,WAX));vec3 l=b-h-vec3(2.6,1.4,0);l.xy=rot(-.35)*l.xy;l.xz=rot(.5)*l.xz;r=U(r,vec2(rbox(l,vec3(3.4,2.4,.35),.2),BONE));r=U(r,vec2(length(l-vec3(0,0,.4))-.9,RED));}
 {vec3 h=vec3(2.2,28.,-5.);r=U(r,vec2(cone2(b,vec3(-.6,32.,-5.),vec3(-1.,25.,-7.8),2.5,2.1),CLOAK));r=U(r,vec2(cone2(b,vec3(-1.,25.,-7.8),h,2.1,1.7),CLOAK));r=U(r,vec2(length(b-h)-1.7,WAX));}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==WAX||m==BONE)L=L*.8+.2;if(m==SKIN)L=L*.8+.2;if(m==WOOD){L=L*.95+(noise(p*.6)-.5)*.22;}if(m==CLOAK)L=L*1.05+.05;}`,
};
const post = (o) => ({ params: [o.ph ?? 0, o.nod ?? 0, o.give ?? 0, o.lean ?? 0, o.talk ?? 0] });
facteur.sheet = { w: 60, h: 62, ox: 30, oy: 57, ramps: { 8: ramp('0a1420 14293c 244a62 3c7288 6ca6ac b4dcd0'), 20: ramp('3a1f2a 7a4a44 b8806a e6b890 fbe2c0'), 11: ramp('1c0e0c 3c2018 663a24 925c34 c08a50 e4be82') } };
facteur.anims = {
  idle: { fps: 7, loop: true, frames: range(10, (t) => post({ ph: t * TAU, nod: Math.sin(t * TAU) * 0.05, lean: Math.sin(t * TAU) * 1.2 })) },
  talk: { fps: 7, loop: true, frames: range(6, (t) => post({ ph: t * TAU, nod: 0.06 + Math.sin(t * TAU) * 0.08, give: 1, talk: 0.5 + Math.sin(t * TAU * 2) * 0.5 })) },
};

// ------------------------------------------------------------------ Le Lampiste : une lampe sous sa couverture, et toutes les autres à bercer
const lampiste = {
  name: 'lampiste', yaw: 0.66, pitch: 0.1,
  glsl: /* glsl */`
#define PH uP[0]
#define ROCK uP[1]
#define LOOK uP[2]
#define GLOW uP[3]
#define TALK uP[4]
vec3 lamp(vec3 q,float on){vec2 r=vec2(1e3,0);r=U(r,vec2(ell(q,vec3(2.1,2.6,2.1)),on>.5?AMBER:GLASS));r=U(r,vec2(cyl(q-vec3(0,2.7,0),1.5,.6),BRONZE));r=U(r,vec2(cyl(q+vec3(0,2.6,0),1.5,.5),BRONZE));return vec3(r,0);}
vec2 map(vec3 p){vec2 r=vec2(1e3,0);p.xy=rot(ROCK)*p.xy;
 for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(ell(p-vec3(4.4,1.7,s*4.),vec3(4.6,2.,2.6)),BOOT));
 // gros paletot matelassé, du col aux chevilles
 {float t=clamp((30.-p.y)/27.,0.,1.),a=atan(p.z,p.x);float w=mix(6.,11.2,pow(t,.7))+sin(a*9.)*.35;w-=abs(fract(p.y*.17)-.5)*1.1;float d=max(length(p.xz)-w,max(p.y-31.,3.4+sin(a*6.)*.7-p.y));r=U(r,vec2(d*.6,CLOAK));r=U(r,vec2(ell(p-vec3(0,30.6,0),vec3(7.4,3.2,7.4))+noise(p*1.4)*.7,WAX));}
 // des lampes à la ceinture, quelques-unes veillent
 for(int i=0;i<6;i++){float k=float(i),a=-1.9+k*.76;vec3 c=vec3(cos(a)*11.4,12.6+sin(k*2.6)*2.4,sin(a)*11.4);vec3 q=p-c;q.xy=rot(sin(PH+k)*.12)*q.xy;vec3 l=lamp(q,mod(k,2.));r=U(r,l.xy);r=U(r,vec2(caps(p,c+vec3(0,3.,0),c+vec3(-1.2*cos(a),6.4,-1.2*sin(a)),.4),IRON));}
 // tête ronde, bonnet, grosses lunettes de souffleur de verre
 {vec3 q=p-vec3(3.,37.,0);q.xz=rot(LOOK)*q.xz;q.xy=rot(-.16)*q.xy;r=U(r,vec2(ell(q,vec3(5.8,5.6,5.8)),SKIN));r=U(r,vec2(ell(q-vec3(6.,-1.2,0),vec3(1.8,1.5,1.6)),ROSE));for(float s=-1.;s<2.;s+=2.){vec3 g=q-vec3(4.7,1.2,s*2.7);r=U(r,vec2(max(length(g.yz)-2.7,abs(g.x)-1.3),BRONZE));r=U(r,vec2(ell(g-vec3(1.2,0,0),vec3(.8,2.,2.)),AMBER));}r=U(r,vec2(max(abs(length(q.xz)-5.9)-.5,abs(q.y-1.2)-.7),BOOT));
  float b=ell(q-vec3(1.,-4.6-TALK*.5,0),vec3(5.4,3.,5.4))+noise(q*1.2)*.9;r=U(r,vec2(b*.8,WAX));
  vec3 h=q-vec3(-.8,4.2,0);float c=ell(h,vec3(6.2,5.,6.2));c=max(c,-h.y-.4);c=smin(c,cone2(h,vec3(-1.,4.,0),vec3(-7.,5.4+sin(PH)*.7,1.),3.,1.),2.);r=U(r,vec2(c*.85,VERDI));r=U(r,vec2(torus(h.xzy-vec3(0,0,-.2),6.1,1.2),WAX));r=U(r,vec2(length(h-vec3(-7.8,5.+sin(PH)*.7,1.))-1.6,WAX));}
 // celle qu'il berce, emmitouflée
 {vec3 q=p-vec3(12.,20.+sin(PH)*.7,0);q.xy=rot(-.42)*q.xy;float d=ell(q,vec3(4.6,7.2,4.8));d=max(d,-ell(q-vec3(1.6,5.6,0),vec3(4.,3.6,3.7)));r=U(r,vec2(d*.8,RED));r=U(r,vec2(ell(q-vec3(1.,4.4,0),vec3(3.,3.6,3.)),FLAMEM));r=U(r,vec2(abs(ell(q-vec3(1.6,5.6,0),vec3(4.,3.6,3.7)))*.8-.5+max(0.,ell(q,vec3(5.,7.6,5.2))),WAX));}
 for(float s=-1.;s<2.;s+=2.){vec3 h=vec3(13.,17.+s*1.6+sin(PH)*.7,s*4.4),e=vec3(6.,18.,s*10.);r=U(r,vec2(cone2(p,vec3(0,27.,s*6.4),e,3.6,3.2),CLOAK));r=U(r,vec2(cone2(p,e,h,3.1,2.4),CLOAK));r=U(r,vec2(ell(p-h,vec3(2.4,2.1,2.2)),SKIN));}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==FLAMEM)L=.72+GLOW*.26;if(m==AMBER)L=.62+GLOW*.3;if(m==WAX||m==SKIN)L=L*.85+.16;if(m==CLOAK){L=L*1.02+.06;L+=clamp(1.-length(p-vec3(13.,24.,0))/15.,0.,1.)*.34;}if(m==SKIN||m==WAX)L+=clamp(1.-length(p-vec3(13.,25.,0))/16.,0.,1.)*.2;}`,
};
const cradle = (o) => ({ params: [o.ph ?? 0, o.rock ?? 0, o.look ?? 0, o.glow ?? 0.5, o.talk ?? 0] });
lampiste.sheet = { w: 60, h: 58, ox: 27, oy: 52, ramps: { 8: ramp('0e0c16 231d2c 40324a 64506a 94808e c8b4aa'), 20: ramp('3a1f2a 7a4a44 b8806a e6b890 fbe2c0'), 22: ramp('3a1808 7a3c10 c07820 f0b840 fff0a0') } };
lampiste.anims = {
  idle: { fps: 7, loop: true, frames: range(12, (t) => cradle({ ph: t * TAU, rock: Math.sin(t * TAU) * 0.05, look: 0.14, glow: 0.5 + Math.sin(t * TAU * 3) * 0.2 })) },
  talk: { fps: 7, loop: true, frames: range(6, (t) => cradle({ ph: t * TAU, rock: Math.sin(t * TAU) * 0.02, look: -0.3, glow: 0.6 + Math.sin(t * TAU * 2) * 0.3, talk: 0.5 + Math.sin(t * TAU * 2) * 0.5 })) },
};

// ------------------------------------------------------------------ Le Souffleur : dans son trou, sous sa coquille, le texte de tout le monde sur les genoux
const souffleur = {
  name: 'souffleur', yaw: 0.6, pitch: 0.12,
  glsl: /* glsl */`
#define PH uP[0]
#define NOD uP[1]
#define HUSH uP[2]
#define TURN uP[3]
#define TALK uP[4]
vec2 map(vec3 p){vec2 r=vec2(1e3,0);
 // la boîte, sa margelle dorée
 r=U(r,vec2(max(rbox(p-vec3(1.,4.,0),vec3(15.,5.,13.),.8),-box(p-vec3(1.,8.,0),vec3(12.,6.,10.))),WOOD));r=U(r,vec2(max(rbox(p-vec3(1.,9.,0),vec3(16.,1.1,14.),.6),-box(p-vec3(1.,9.,0),vec3(12.4,3.,10.4)))*.9,GOLD));for(float i=-2.;i<3.;i++)r=U(r,vec2(ell(p-vec3(16.,4.4,i*5.),vec3(.9,1.9,1.5)),GOLD));
 // la coquille
 {vec3 q=p-vec3(-3.,9.,0);float a=atan(q.z,q.y+2.),R=length(vec3(q.x*1.02,q.y,q.z*.96));float f=abs(sin(a*6.))*1.;float d=abs(R-20.+f)-1.;d=max(d,q.x-1.5-cos(a*12.)*.8);d=max(d,-q.y);r=U(r,vec2(d*.55,RED));float e=max(abs(R-20.4+f)-1.3,abs(q.x-1.5-cos(a*12.)*.8)-.8);r=U(r,vec2(max(e,-q.y)*.55,GOLD));}
 // un bougeoir sur le bord
 r=U(r,vec2(cyl(p-vec3(12.,11.,9.6),1.,2.4),WAX));r=U(r,vec2(cone2(p,vec3(12.,14.2,9.6),vec3(12.+sin(PH*3.)*.4,18.4,9.6),1.1,.2),FLAMEM));r=U(r,vec2(cyl(p-vec3(12.,9.9,9.6),2.4,.4),BRONZE));
 // l'homme : plastron, gilet noir, col cassé
 {vec3 q=p-vec3(0,8.,0);float d=ell(q-vec3(0,4.,0),vec3(6.4,10.,7.4));r=U(r,vec2(d,CLOAK));r=U(r,vec2(max(ell(q-vec3(.7,4.4,0),vec3(6.4,9.6,7.)),abs(q.z)-2.2+max(0.,4.-q.y)*.2),WAX));for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(ell(q-vec3(5.2,11.6,s*1.8),vec3(.9,1.1,1.9)),BOOT));}
 // tête fine, cheveux gominés, pince-nez
 {vec3 q=p-vec3(1.4,26.4,0);q.xz=rot(TURN)*q.xz;q.xy=rot(-NOD)*q.xy;r=U(r,vec2(cone2(q,vec3(-.6,-4.,0),vec3(-1.,-8.,0),1.9,2.1),SKIN));r=U(r,vec2(ell(q,vec3(4.5,5.8,4.3)),SKIN));r=U(r,vec2(cone2(q,vec3(4.,.4,0),vec3(6.6,-1.1,0),1.,.7),SKIN));float h=ell(q-vec3(-.9,1.6,0),vec3(4.8,5.4,4.6));h=max(h,-(q.y-1.4+q.x*.55));r=U(r,vec2(h,BOOT));for(float s=-1.;s<2.;s+=2.){r=U(r,vec2(torus((q-vec3(4.4,.6,s*1.9)).zyx,1.5,.26),GOLD));r=U(r,vec2(ell(q-vec3(3.9,.5,s*1.9),vec3(.6,.7,.7)),VOID));r=U(r,vec2(caps(q,vec3(4.,2.8,s*.9),vec3(3.6,3.4,s*2.9),.4),BOOT));}r=U(r,vec2(ell(q-vec3(4.,-2.9,0),vec3(.5,.3+TALK*.6,.9)),VOID));}
 // le livret, et un doigt ganté sur les lèvres
 {vec3 q=p-vec3(11.6,15.2,-1.);q.xy=rot(.62)*q.xy;float fold=abs(q.z)*.22;r=U(r,vec2(max(abs(q.y-fold)-.5,max(abs(q.x)-4.2,abs(q.z)-5.8))*.8,WAX));r=U(r,vec2(max(abs(q.y-fold+.8)-.4,max(abs(q.x)-4.6,abs(q.z)-6.2))*.8,RED));}
 {vec3 h=mix(vec3(10.,14.,5.),vec3(7.4,23.,1.2),HUSH),e=vec3(3.,14.6,9.4);r=U(r,vec2(cone2(p,vec3(-.6,17.6,6.),e,2.5,2.1),CLOAK));r=U(r,vec2(cone2(p,e,h,2.1,1.6),CLOAK));r=U(r,vec2(length(p-h)-1.8,WAX));r=U(r,vec2(caps(p,h,h+mix(vec3(1.6,.4,-1.),vec3(-.4,3.8,-.6),HUSH),.7),WAX));}
 {vec3 h=vec3(9.6,13.6,-6.4);r=U(r,vec2(cone2(p,vec3(-.6,17.6,-6.),vec3(3.,12.,-9.),2.5,2.1),CLOAK));r=U(r,vec2(cone2(p,vec3(3.,12.,-9.),h,2.1,1.6),CLOAK));r=U(r,vec2(length(p-h)-1.8,WAX));}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){float near=clamp(1.-length(p-vec3(12.,17.,9.))/24.,0.,1.);if(m==FLAMEM)L=.98;else L+=near*.24;if(m==WAX){L=L*.8+.2;if(p.x>8.&&p.y>12.&&p.y<21.&&fract(p.x*.9+p.y*.4)<.4&&abs(p.z+1.)<5.)L-=.2;}if(m==SKIN)L=L*.85+.14;if(m==CLOAK)L=L*.95+.04;}`,
};
const prompt = (o) => ({ params: [o.ph ?? 0, o.nod ?? 0.2, o.hush ?? 0, o.turn ?? 0, o.talk ?? 0] });
souffleur.sheet = { w: 62, h: 46, ox: 32, oy: 40, ramps: { 8: ramp('08080e 151520 262636 3c3c52 5e5e76'), 20: ramp('3a2230 7e5450 bc8e7c e8c4a6 fff0d8') } };
souffleur.anims = {
  idle: { fps: 7, loop: true, frames: range(12, (t) => prompt({ ph: t * TAU, nod: 0.26 + Math.sin(t * TAU) * 0.05, turn: t > 0.5 ? 0.16 : 0, talk: Math.max(0, Math.sin(t * TAU * 3)) * 0.6 })) },
  talk: { fps: 7, loop: true, frames: range(6, (t) => prompt({ ph: t * TAU, nod: Math.sin(t * TAU) * 0.06, hush: 1, turn: -0.12, talk: 0.5 + Math.sin(t * TAU * 2) * 0.5 })) },
};

// ------------------------------------------------------------------ Le Maître de chœur : une queue-de-pie, une baguette, et des chanteurs en bocal
const chef = {
  name: 'chef', yaw: 0.62, pitch: 0.08,
  glsl: /* glsl */`
#define PH uP[0]
#define RIGHT uP[1]
#define LEFT uP[2]
#define NOD uP[3]
#define TALK uP[4]
vec2 map(vec3 p){vec2 r=vec2(1e3,0);
 for(float s=-1.;s<2.;s+=2.){r=U(r,vec2(cone2(p,vec3(-.6,20.,s*2.),vec3(-.4+s*1.2,2.6,s*2.6),2.3,1.6),CLOAK));r=U(r,vec2(ell(p-vec3(1.+s*1.2,1.3,s*2.8),vec3(3.6,1.4,1.7)),BOOT));}
 // habit : taille pincée, deux longues basques
 {vec3 q=p;float d=ell(q-vec3(0,28.,0),vec3(4.8,9.,5.4));d=smin(d,ell(q-vec3(-.4,20.,0),vec3(3.9,4.4,4.4)),2.);r=U(r,vec2(d,CLOAK));for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(max(cone2(q,vec3(-3.,20.,s*2.6),vec3(-8.-sin(PH+s)*.9,6.4,s*3.4),2.6,1.1),-1.)*.85,CLOAK));r=U(r,vec2(max(ell(q-vec3(.7,28.6,0),vec3(4.8,8.4,5.)),abs(q.z)-2.+max(0.,28.-q.y)*.22),WAX));for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(ell(q-vec3(4.4,35.2,s*1.7),vec3(.8,1.1,1.8)),WAX));for(float i=0.;i<3.;i++)r=U(r,vec2(length(q-vec3(5.6-i*.2,30.-i*3.,0))-.6,GOLD));}
 // la tête, et les cheveux qui continuent la musique
 {vec3 q=p-vec3(1.6,42.,0);q.xy=rot(-NOD)*q.xy;r=U(r,vec2(cone2(q,vec3(-.8,-4.,0),vec3(-1.,-7.,0),1.8,2.),SKIN));r=U(r,vec2(ell(q,vec3(4.5,5.6,4.3)),SKIN));r=U(r,vec2(cone2(q,vec3(4.,.6,0),vec3(6.8,-.4,0),1.1,.8),SKIN));for(float s=-1.;s<2.;s+=2.){r=U(r,vec2(caps(q,vec3(4.3,.7,s*1.2),vec3(3.8,.5,s*2.8),.45),VOID));r=U(r,vec2(cone2(q,vec3(4.2,2.6,s*.9),vec3(3.6,3.6,s*3.2),.8,.5),WAX));}r=U(r,vec2(ell(q-vec3(4.1,-2.8,0),vec3(.5,.35+TALK*.9,1.)),VOID));
  float h=1e3;for(int i=0;i<9;i++){float k=float(i),a=1.3+k*.36,z=sin(k*2.4)*3.6;vec3 a0=vec3(cos(a)*3.4,sin(a)*4.4+1.,z*.7),a1=vec3(cos(a)*(8.4+hash(k)*2.6)-1.,sin(a)*(8.+hash(k+3.)*2.)+1.4+sin(PH+k)*.7,z*1.5);h=smin(h,cone2(q,a0,a1,2.4,.5),1.2);}r=U(r,vec2(h*.8,WAX));}
 // le bras de la baguette, le bras des nuances
 {vec3 h=vec3(9.+RIGHT*3.,30.+RIGHT*12.,7.),e=vec3(3.4,28.+RIGHT*3.4,10.);r=U(r,vec2(cone2(p,vec3(-.4,34.,4.8),e,2.2,1.8),CLOAK));r=U(r,vec2(cone2(p,e,h,1.8,1.3),CLOAK));r=U(r,vec2(length(p-h)-1.5,WAX));r=U(r,vec2(caps(p,h-vec3(1.,.6,0),h+vec3(8.,3.+RIGHT*5.,0),.42),WAX));r=U(r,vec2(length(p-h+vec3(1.2,.7,0))-.9,WOOD));}
 {vec3 h=vec3(10.,29.+LEFT*9.,-6.),e=vec3(4.,26.+LEFT*3.,-9.);r=U(r,vec2(cone2(p,vec3(-.4,34.,-4.8),e,2.2,1.8),CLOAK));r=U(r,vec2(cone2(p,e,h,1.8,1.3),CLOAK));r=U(r,vec2(ell(p-h-vec3(.8,.6,0),vec3(1.9,1.2,1.5)),SKIN));}
 // au pupitre : un bocal, sa petite lueur
 {vec3 q=p-vec3(19.,0,-2.);r=U(r,vec2(cyl(q-vec3(0,9.,0),.7,9.),BRONZE));for(float i=0.;i<3.;i++){float a=i*2.09+.4;r=U(r,vec2(cone2(q,vec3(0,3.,0),vec3(cos(a)*5.,.4,sin(a)*5.),.8,.6),BRONZE));}r=U(r,vec2(cyl(q-vec3(0,18.6,0),4.6,.6),BRONZE));vec3 j=q-vec3(0,23.6,0);r=U(r,vec2(max(ell(j,vec3(3.9,4.8,3.9)),-(j.y+4.2)),GLASS));r=U(r,vec2(cyl(j-vec3(0,4.8,0),2.2,.7),WOOD));}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==GLASS){vec3 j=p-vec3(19.,23.6,-2.);float g=clamp(1.-length(j.xy-vec2(sin(PH)*1.2,cos(PH*2.)*1.))/3.4,0.,1.);L=.3+g*.7;if(g>.55)m=RUNE;}if(m==WAX||m==SKIN)L=L*.82+.18;if(m==CLOAK)L=L*1.05+.05;}`,
};
const beat = (o) => ({ params: [o.ph ?? 0, o.right ?? 0, o.left ?? 0, o.nod ?? 0, o.talk ?? 0] });
chef.sheet = { w: 62, h: 62, ox: 26, oy: 57, ramps: { 8: ramp('0a0812 1a1424 30243e 4e3c5e 7a6488'), 20: ramp('3a2230 7e5450 bc8e7c e8c4a6 fff0d8') } };
chef.anims = {
  idle: { fps: 9, loop: true, frames: range(16, (t) => beat({ ph: t * TAU, right: 0.5 + 0.5 * Math.sin(t * TAU * 2), left: 0.4 + 0.35 * Math.sin(t * TAU + 1), nod: Math.sin(t * TAU * 2) * 0.06 })) },
  talk: { fps: 7, loop: true, frames: range(6, (t) => beat({ ph: t * TAU, right: 0.1, left: 0.7 + Math.sin(t * TAU) * 0.2, nod: Math.sin(t * TAU) * 0.08, talk: 0.5 + Math.sin(t * TAU * 2) * 0.5 })) },
};

export const LATE_FOLK = { facteur, lampiste, souffleur, chef };
