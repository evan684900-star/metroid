// Le mobilier des six régions : forêt, mines, cathédrale, lac, royaume et Abîme.
import { M } from './props-model.js';
import { ramp } from './ramps.js';

const LEAVES = { 3: ramp('08201c 0d3a30 176049 2f8f5e 74c46c d6f29a') };
const DARKWOOD = { 11: ramp('050a0c 0d1719 1a2a28 2f4438 52664c 86976a') };
const TIMBER = { 11: ramp('0c0705 21130d 3f2618 684226 9a693c cc9a5e') };
const CRYSTAL = { 14: ramp('0a2733 145566 2a93a2 74dcd6 e2fff2', { glow: true }) };
const BLACKSTONE = { 1: ramp('05050a 0d0e17 1b1d2d 30344a 4b526b 727b92 a5aebc e4e8ea') };
const LAKE = { 1: ramp('060a18 0d1630 17264c 294470 456a94 7199b4 a9cbd4 e6f6ea'), 3: ramp('1a1238 2f1c56 54307c 8a4fa4 cc82c4 ffd0e4') };
const MARBLE = { 1: ramp('100d12 241d22 3f3337 65544f 927a68 bda488 e2cda6 fff6d4') };
const SLATE = { 1: ramp('0a0c18 151a2e 232c48 36446a 526590 7d91b8 b3c2da eef2f2'), 3: ramp('2a0f26 4c1c3c 7c3054 b0506a e08a88 ffd0b8') };
const BRASS = { 1: ramp('0d0806 20140e 35221a 523628 7a5238 a87a4c d4a868 f6dca0'), 3: ramp('0a1416 16282c 26444a 3e686c 66948e a2c4b0') };
const BRICK = { 1: ramp('07070f 10101e 1c1c30 2c2c46 424262 626284 9090ae ccccda'), 3: ramp('1a0a0c 341418 561e1e 843222 c05c2c f4a24a') };
const VELVET = { 1: ramp('0c0510 1c0a1e 300f2c 4a183a 6e2648 98405a c4727a f0bca8'), 3: ramp('1a0c06 34200e 5a3a16 8c6220 c89a38 f8dc88') };
const MEAT = { 28: ramp('1c0812 330e1e 541a2a 7e2c36 ac4c46 dc8a66 ffd8a8'), 22: ramp('7a1c10 c8401c ff8a34 ffe29a', { glow: true }) };

const TREE = /* glsl */`
#define FLESH 28.
float limb(vec3 p,vec3 a,vec3 b,vec3 c,float r0,float r1){vec3 m=(a+b)*.5;return min(cone2(p,a,b,r0,mix(r0,r1,.5)),cone2(p,b,c,mix(r0,r1,.5),r1));}
`;

export const WORLD_PROPS = [
  // ---------------------------------------------------------------- L'étal de Dame Mitaine : tout y est à vendre, sauf la malle
  M('etal', /* glsl */`
#define SACK 30.
#define TEAL 28.
vec2 coat(vec2 r,vec3 p,vec3 at,float s,float m,float len){vec3 q=(p-at)/s;float t=clamp(-q.y/len,0.,1.);float a=atan(q.z,q.x);float w=mix(3.,6.6,t)+sin(a*5.)*.4*t;float d=max(length(q.xz*vec2(1.,1.7))-w,max(q.y,-len-q.y-sin(a*3.)*.8));for(float k=-1.;k<2.;k+=2.)d=min(d,cone2(q,vec3(k*2.,-1.6,0),vec3(k*7.4,-10.,0),1.8,2.));return U(r,vec2(d*.6*s,m));}
vec2 map(vec3 p){vec2 r=vec2(1e3,0);
 // montants et traverse
 for(float s=-1.;s<2.;s+=2.){r=U(r,vec2(caps(p,vec3(s*50.,0,-10.),vec3(s*48.,84.,-10.),1.8)+(noise(p*vec3(.6,.1,.6))-.5)*.6,WOOD));r=U(r,vec2(caps(p,vec3(s*50.,0,14.),vec3(s*48.,66.,14.),1.6),WOOD));r=U(r,vec2(ell(p-vec3(s*50.,1.4,2.),vec3(3.6,2.,15.)),WOOD));}
 r=U(r,vec2(caps(p,vec3(-49.,62.,2.),vec3(49.,62.,2.),1.),BRONZE));
 // l'auvent, rapiécé, festonné
 {vec3 q=p-vec3(0,78.,2.);float sag=cos(q.x*.063)*2.2;float y=q.y+sag+q.z*.62;float d=max(max(abs(y)-.8,abs(q.x)-54.),abs(q.z)-17.);r=U(r,vec2(d*.55,RED));
  float e=abs(fract(q.x/9.)-.5)*9.;vec3 v=vec3(e,q.y+sag+10.6,q.z-17.);float f=max(max(abs(v.z)-.7,abs(q.x)-54.),max(v.y,-v.y-5.6-sqrt(max(0.,20.-e*e))*.7));r=U(r,vec2(f*.6,RED));
  r=U(r,vec2(caps(p,vec3(-54.,88.6,-15.),vec3(54.,88.6,-15.),1.),WOOD));}
 // vêtements pendus
 r=coat(r,p,vec3(-36.,58.,2.),1.,CLOAK,24.);r=coat(r,p,vec3(-19.,58.,2.),.92,TEAL,27.);r=coat(r,p,vec3(-3.,58.,2.),.86,AMBER,20.);
 for(float i=0.;i<3.;i++){vec3 a=vec3(i<1.?-36.:i<2.?-19.:-3.,59.,2.);r=U(r,vec2(torus(p-a-vec3(0,3.,0),1.7,.45),IRON));}
 // écharpes
 for(float i=0.;i<3.;i++){vec3 q=p-vec3(13.+i*7.4,61.,2.);float l=26.-i*5.;float d=max(max(abs(abs(q.z)-1.8)-.7,abs(q.x-sin(q.y*.2+i)*.6)-2.6),max(q.y-1.,-q.y-l));r=U(r,vec2(d*.7,i<1.?ROSE:i<2.?MOSS:SACK));r=U(r,vec2(max(max(abs(abs(q.z)-1.8)-.8,abs(fract(q.x*.7)-.5)-.2),max(abs(q.y+l+1.4)-1.6,abs(q.x)-2.8))*.7,WAX));}
 // le comptoir, et ce qui déborde dessus
 {vec3 q=p-vec3(24.,9.,8.);r=U(r,vec2(rbox(q,vec3(23.,9.,8.),.6)+(noise(p*vec3(.1,.8,.1))-.5)*.4,WOOD));r=U(r,vec2(rbox(q-vec3(0,9.6,0),vec3(25.,1.,9.6),.4),WOOD));float w=abs(fract(q.x/7.)-.5)*7.;vec3 c=q-vec3(2.,5.4,9.6);r=U(r,vec2(max(max(abs(c.z)-.6,abs(c.x)-13.),max(c.y-4.8,-c.y-1.+w*.9))*.7,FUNGUS));r=U(r,vec2(max(max(abs(q.y-10.8)-.5,abs(q.x-2.)-13.),abs(q.z)-10.)*.8,FUNGUS));}
 // pile de chapeaux
 {vec3 q=p-vec3(12.,20.6,8.);r=U(r,vec2(max(length(q.xz)-7.4,abs(q.y)-.6)*.8,WAX));r=U(r,vec2(max(ell(q,vec3(4.6,5.,4.6)),-q.y),WAX));q.y-=4.6;r=U(r,vec2(max(length(q.xz-vec2(.8,0))-6.,abs(q.y)-.5)*.8,RED));r=U(r,vec2(cyl(q-vec3(.8,3.4,0),3.7,3.4),RED));q.y-=8.;r=U(r,vec2(max(ell(q-vec3(0,-.6,0),vec3(4.8,4.4,4.8)),-q.y-.6),MOSS));r=U(r,vec2(length(q-vec3(0,4.4,0))-1.5,WAX));}
 // bobines, bocal de boutons, petite caisse
 for(float i=0.;i<3.;i++){vec3 q=p-vec3(25.+i*5.,22.4,11.-i*1.4);r=U(r,vec2(cyl(q,1.6,2.2),i<1.?RED:i<2.?VERDI:AMBER));r=U(r,vec2(max(length(q.xz)-2.1,abs(abs(q.y)-2.)-.4),WOOD));}
 {vec3 q=p-vec3(40.6,23.6,7.);r=U(r,vec2(max(cyl(q,3.8,4.2),-cyl(q-vec3(0,2.,0),3.,5.)),GLASS));for(float i=0.;i<7.;i++)r=U(r,vec2(length(q-vec3(sin(i*2.4)*2.6,-2.6+i*.7,cos(i*2.4)*2.6))-1.2,mod(i,3.)<1.?RED:mod(i,3.)<2.?GOLD:WAX));r=U(r,vec2(cyl(q-vec3(0,4.8,0),3.4,.7),BRONZE));}
 // la malle, bien fermée
 {vec3 q=p-vec3(-34.,7.,10.);r=U(r,vec2(rbox(q,vec3(13.,7.,7.),.6),BOOT));r=U(r,vec2(max(length((q-vec3(0,6.6,0)).yz)-7.,abs(q.x)-13.),BOOT));for(float s=-1.;s<2.;s++)r=U(r,vec2(max(max(rbox(q,vec3(14.,7.4,7.4),.4),-9.),abs(q.x-s*9.6)-1.1),BRONZE));r=U(r,vec2(max(max(length((q-vec3(0,6.6,0)).yz)-7.4,-q.y+6.),abs(abs(q.x)-9.6)-1.1),BRONZE));r=U(r,vec2(rbox(q-vec3(0,5.4,7.4),vec3(2.,2.4,.8),.4),GOLD));}
 // la lampe
 {vec3 q=p-vec3(45.,52.,10.);r=U(r,vec2(caps(p,vec3(45.,64.,6.),vec3(45.,58.,10.),.4),IRON));r=U(r,vec2(ell(q,vec3(2.2,3.2,2.2)),FLAMEM));r=U(r,vec2(cyl(q-vec3(0,4.6,0),3.6,.7),BRONZE));r=U(r,vec2(cyl(q+vec3(0,4.4,0),3.4,.7),BRONZE));for(float i=0.;i<4.;i++){float a=i*1.571+.6;r=U(r,vec2(caps(q,vec3(cos(a)*3.,-4.,sin(a)*3.),vec3(cos(a)*3.,4.6,sin(a)*3.),.4),BRONZE));}}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){
 if(m==RED&&p.y>58.){float k=fract(p.x/18.+.25);if(k<.5)m=WAX;L=L*.75+.18;if(noise(vec3(floor(p.x/7.),floor(p.z/7.),3.))>.86&&p.y>70.){m=VERDI;L-=.05;}}
 if(m==WOOD)L+=(noise(p*vec3(.2,1.1,.6))-.5)*.3;if(m==CLOAK||m==TEAL||m==AMBER||m==ROSE||m==SACK||(m==MOSS&&p.y>34.))L=L*.85+.32+(noise(p*vec3(.9,.14,.9))-.5)*.24;
 if(m==CLOAK&&abs(p.x+36.)<.9)m=GOLD;if(m==TEAL&&p.y<36.&&p.y>33.)m=WAX;if(m==AMBER&&fract(p.y*.22)<.3)L-=.25;if(m==FUNGUS)L=L*.8+.12;}`,
    { etal: { w: 124, h: 104, ox: 62, oy: 97, yaw: 0.12, pitch: 0.2, ramps: { 11: ramp('140c14 2e1b22 553224 86552e b98548 e6bd78'), 28: ramp('0b2428 164a48 2a7a6a 5cb08a b4e0a8'), 30: ramp('1c1a40 3c3a7c 7a74bc b8b0e4'), 21: ramp('24103a 4a2060 8a3c84 cc74a0 ffc0b8'), 22: ramp('4a1c14 9c4a18 e09430 ffd868'), 23: ramp('5a1838 a83a5c ee7c84 ffc0b0') } } }),
  // ---------------------------------------------------------------- Forêt
  M('arbre', TREE + /* glsl */`
vec2 map(vec3 p){float id=uP[0];p.x+=sin(p.y*.022+id*2.)*14.*smoothstep(0.,120.,p.y);float a=atan(p.z,p.x),foot=smoothstep(52.,0.,p.y),w=14.+id*2.;
 float d=length(p.xz)-w*(1.-p.y*.0022)-foot*w*(.7+.6*sin(a*4.+id*3.))-sin(a*8.+p.y*.06+sin(p.y*.04)*2.)*1.3-(noise(vec3(p.x*.16,p.y*.05,id))-.5)*5.;
 for(float i=0.;i<4.;i++){float y=96.+i*25.+id*4.,s=mod(i+id,2.)<.5?1.:-1.;vec3 e=vec3(s*(24.+hash(id+i)*16.),y+20.,8.),f=e+vec3(s*(12.+hash(i+3.)*20.),6.+hash(id*3.+i)*20.,2.);d=smin(d,limb(p,vec3(0,y-6.,0),e,f,6.4-i*.7,1.),4.);}
 // un creux, comme une bouche qui aurait trop parlé
 {vec3 q=p-vec3(-1.+id*2.,58.,w);d=max(d,-ell(q,vec3(5.,10.+id,12.)));}
 vec2 r=vec2(d*.62,WOOD);r=U(r,vec2(ell(p-vec3(-1.+id*2.,57.,w-9.),vec3(4.4,8.6,5.)),VOID));
 for(float i=0.;i<8.;i++){float j=mod(i,4.),y=96.+j*25.+id*4.,s=mod(j+id,2.)<.5?1.:-1.;vec3 e=vec3(s*(24.+hash(id+j)*16.),y+20.,8.),f=e+vec3(s*(12.+hash(j+3.)*20.),6.+hash(id*3.+j)*20.,2.);vec3 o=mix(vec3(0,y-6.,0),i<4.?e:f,.8+.15*hash(i));if(i>=4.)o=mix(e,f,.3+.6*hash(i+1.));r=U(r,vec2(cone2(p,o,o-vec3(sin(i)*3.,20.+hash(i+2.)*34.,0),.9,.25),MOSS));}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==WOOD){L+=(noise(vec3(p.x*.7,p.y*.09,p.z*.7))-.5)*.34;if(fbm(p*.09+uP[0])+n.y*.22+(p.x<0.?.05:0.)>.62)m=MOSS;}}`,
  Object.fromEntries([0, 1, 2].map((i) => [`arbre-${i}`, { w: 150, h: 196, ox: 75, oy: 192, params: [i], seed: 3 + i * 4, pitch: 0.05, ramps: { ...LEAVES, ...DARKWOOD } }]))),

  M('souche', TREE + /* glsl */`
vec2 map(vec3 p){float a=atan(p.z,p.x);float foot=smoothstep(20.,0.,p.y);float d=length(p.xz)-13.-foot*11.*(.7+.5*sin(a*5.))-sin(a*9.)*.8;d=max(d,p.y-21.-noise(vec3(p.x*.4,1.,p.z*.4))*9.+p.x*.2);d=max(d,-(length(p-vec3(0,24,0))-10.));return U(vec2(d*.65,WOOD),vec2(ell(p-vec3(-15,8,9),vec3(6.,3.,5.)),FUNGUS));}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==WOOD){L+=(noise(vec3(p.x*.7,p.y*.12,p.z*.7))-.5)*.3;if(fbm(p*.13)+n.y*.25>.58)m=MOSS;}}`,
  { souche: { w: 64, h: 40, oy: 36, seed: 4, ramps: { ...LEAVES, ...DARKWOOD } } }),

  M('fougere', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(1e3,0);for(float i=0.;i<9.;i++){float s=(i-4.)/4.+(hash(i)-.5)*.2,l=uP[0]*(1.-abs(s)*.25)*(.8+.4*hash(i+3.));vec3 A=vec3(s*3.,0,(hash(i+6.)-.5)*6.);for(float k=0.;k<5.;k++){float t=(k+1.)/5.;vec3 B=vec3(s*l*t*.95+s*3.,l*(sin(t*2.1)*.82),A.z);r=U(r,vec2(cone2(p,A,B,1.1-t*.7,.8-t*.6),MOSS));vec3 d=normalize(B-A),n=vec3(-d.y,d.x,0);float lf=4.6*(1.-t*.7);r=U(r,vec2(cone2(p,A,A+n*lf+d*2.,1.05,.2),MOSS));r=U(r,vec2(cone2(p,A,A-n*lf+d*2.,1.05,.2),MOSS));A=B;}}return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){L=L*.75+.08+p.y*.013;}`,
  { 'fougere-0': { w: 52, h: 30, oy: 27, params: [24], seed: 2, ramps: LEAVES }, 'fougere-1': { w: 38, h: 22, oy: 19, params: [16], seed: 7, ramps: LEAVES } }),

  M('champi', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(1e3,0);for(float i=0.;i<4.;i++){float h=uP[0]*(i<1.?1.:.3+.45*hash(i+uSeed)),x=i<1.?0.:(hash(i+4.)-.5)*uP[0]*1.4;vec3 a=vec3(x*.7,-1,i*2.),b=vec3(x,h,i*2.);r=U(r,vec2(cone2(p,a,b,h*.09+1.,h*.05+.8),BONE));vec3 c=p-b;float R=h*.34+2.;float d=max(ell(c,vec3(R,R*.72,R)),-(c.y+R*.1));d=max(d,-ell(c+vec3(0,R*.4,0),vec3(R*.86,R*.5,R*.86)));r=U(r,vec2(d*.8,FUNGUS));r=U(r,vec2(torus((p-b+vec3(0,h*.3,0)).xzy,h*.09+1.4,.7),BONE));}return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==FUNGUS){L=L*.62+.24;if(noise(p*.62+uSeed)>.69)L=.98;}}`,
  { 'champi-0': { w: 44, h: 42, oy: 39, params: [32], seed: 3 }, 'champi-1': { w: 34, h: 28, oy: 25, params: [20], seed: 9 } }),

  M('tremplin', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(cone2(p,vec3(0,-1,0),vec3(0,8,0),5.4,4.),BONE);vec3 c=p-vec3(0,8.,0);float d=max(ell(c,vec3(19.,9.6-uP[0]*3.,14.)),-(c.y+1.4));d=max(d,-ell(c+vec3(0,4.4,0),vec3(16.,6.,11.)));r=U(r,vec2(d*.8,ROSE));r=U(r,vec2(torus((c+vec3(0,1.,0)).xzy*vec3(1.,1.33,1.),17.6,1.2),AMBER));for(float i=0.;i<4.;i++){float x=(hash(i+3.)-.5)*30.;r=U(r,vec2(cone2(p,vec3(x*.6,-1,5.),vec3(x,4.+hash(i)*4.,7.),1.4,.9),BONE));r=U(r,vec2(ell(p-vec3(x,5.+hash(i)*4.,7.),vec3(3.,2.2,3.)),ROSE));}return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==ROSE){L=L*.7+.22;vec2 g=p.xz*.16;if(length(fract(g+.5*floor(g.yx))-.5)<.26&&p.y>11.)m=AMBER,L=.95;}if(m==AMBER)L=.9;}`,
  { tremplin: { w: 48, h: 24, oy: 20, params: [0], pitch: 0.24, seed: 2 }, 'tremplin-bas': { w: 48, h: 24, oy: 20, params: [1], pitch: 0.24, seed: 2 } }),

  M('trone-ronces', TREE + /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(rbox(p-vec3(0,14,0),vec3(16.,3.,12.),1.5)+wear(p,2.),WOOD);for(float s=-1.;s<2.;s+=2.){for(float i=0.;i<6.;i++){vec3 a=vec3(s*(16.-i*2.5),0,-4.+hash(i)*8.),b=vec3(s*(20.-i*3.),44.+i*9.,-6.),c=vec3(s*(30.-i*5.6+sin(i)*4.),82.+i*9.,-8.);r=U(r,vec2(limb(p,a,b,c,3.4,.6),WOOD));vec3 m=mix(b,c,.4);r=U(r,vec2(cone2(p,m,m+vec3(s*7.,5.,2.),1.4,.2),BONE));}r=U(r,vec2(limb(p,vec3(s*17.,0,10.),vec3(s*19.,20.,11.),vec3(s*16.,31.,2.),3.6,2.),WOOD));}
 for(float i=0.;i<9.;i++){float a=i*.7;vec3 c=vec3(sin(a*2.3)*22.,30.+i*9.,-1.);r=U(r,vec2(ell(p-c,vec3(3.4,3.4,2.4)),ROSE));}
 r=U(r,vec2(rbox(p-vec3(0,40.,-6.),vec3(12.,30.,2.),1.)+noise(p*.2)*2.,WOOD));return vec2(r.x*.8,r.y);}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==WOOD){L+=(noise(p*vec3(.6,.15,.6))-.5)*.3;if(fbm(p*.11)+n.y*.2>.64)m=MOSS;}if(m==ROSE)L=L*.8+.16;}`,
  { 'trone-ronces': { w: 92, h: 140, oy: 136, seed: 5, pitch: 0.1, ramps: { ...LEAVES, ...DARKWOOD } } }),

  // ---------------------------------------------------------------- Mines
  M('charpente', /* glsl */`
float plank(vec3 p,vec3 b){return rbox(p,b,.7)+(noise(p*vec3(.3,.3,.3))-.5)*.8;}
vec2 map(vec3 p){float k=uP[0];vec2 r=vec2(1e3,0);
 if(k<.5){ // étai : deux poteaux, un linteau, des jambes de force
  for(float s=-1.;s<2.;s+=2.){vec3 q=p-vec3(s*32.,47,0);q.xy=rot(s*.05)*q.xy;r=U(r,vec2(plank(q,vec3(4.4,48.,4.4)),WOOD));vec3 b=p-vec3(s*23.,80,0);b.xy=rot(-s*.78)*b.xy;r=U(r,vec2(plank(b,vec3(2.6,14.,2.6)),WOOD));r=U(r,vec2(rbox(p-vec3(s*32.,88.,0),vec3(5.6,2.,5.6),.3),IRON));}
  r=U(r,vec2(plank(p-vec3(0,97,0),vec3(44.,5.,5.)),WOOD));r=U(r,vec2(plank(p-vec3(6,104,-2),vec3(30.,2.,8.)),WOOD));}
 else if(k<1.5){ // la roue du treuil
  vec3 q=p-vec3(0,48,0);float R=length(q.xy),a=atan(q.y,q.x);float d=max(abs(R-36.)-2.6,abs(abs(q.z)-5.)-1.6);float n=PI/4.,b=mod(a+n*.5,n)-n*.5;vec2 t=R*vec2(cos(b),sin(b));d=min(d,max(max(abs(t.y)-1.8,abs(q.z)-5.6),R-36.));r=vec2(d,WOOD);r=U(r,vec2(max(R-7.,abs(q.z)-10.),IRON));r=U(r,vec2(max(abs(R-12.)-1.,abs(q.z)-7.),IRON));for(float s=-1.;s<2.;s+=2.){r=U(r,vec2(caps(p,vec3(s*26.,0,-9.),vec3(0,50,-9.),3.4),WOOD));r=U(r,vec2(caps(p,vec3(s*26.,0,9.),vec3(0,50,9.),3.4),WOOD));}
  r=U(r,vec2(max(max(abs(R-32.)-1.7,abs(q.z)-3.4),0.),BOOT));r=U(r,vec2(caps(p,vec3(32.,48.,0),vec3(33.,3.,0),1.),BOOT));}
 else{ // wagonnet
  vec3 q=p-vec3(0,17,0);float w=mix(14.,20.,clamp((q.y+9.)/18.,0.,1.));float d=max(max(abs(q.x)-w,abs(q.z)-11.),abs(q.y)-9.);d=max(d,-max(max(abs(q.x)-w+2.,abs(q.z)-9.),-q.y-6.));r=vec2(d*.8,IRON);r=U(r,vec2(rbox(q-vec3(0,8.6,0),vec3(21.,1.2,12.),.4),BRONZE));for(float s=-1.;s<2.;s+=2.){vec3 c=p-vec3(s*10.,5.,10.);r=U(r,vec2(max(abs(length(c.xy)-4.6)-1.3,abs(c.z)-1.4),IRON));r=U(r,vec2(max(length(c.xy)-1.6,abs(c.z)-2.),IRON));}r=U(r,vec2(rbox(p-vec3(0,1.,10),vec3(29.,1.,1.6),.3),BRONZE));
  for(float i=0.;i<9.;i++){vec3 c=q-vec3((hash(i)-.5)*28.,8.+hash(i+3.)*5.,(hash(i+6.)-.5)*12.);c.xy=rot(hash(i+1.)*3.)*c.xy;r=U(r,vec2(box(c,vec3(3.,2.6,3.))-.6,i<4.?GLASS:STONE));}}
 return vec2(r.x*.88,r.y);}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==WOOD){L+=(noise(vec3(p.x*.5,p.y*.5,p.z)*(uP[0]<.5&&abs(p.y-97.)>8.?vec3(1.6,.14,1.):vec3(.16,1.6,1.)))-.5)*.4;}if(m==IRON){L+=(noise(p*.5)-.5)*.2;if(fbm(p*.14+2.)>.58)m=BRONZE,L*=.7;}if(m==GLASS)L=L*.7+.3;}`,
  { etai: { w: 100, h: 114, oy: 110, params: [0], yaw: 0.18, seed: 3, ramps: TIMBER }, roue: { w: 92, h: 94, oy: 90, params: [1], yaw: 0.42, seed: 4, ramps: TIMBER }, wagonnet: { w: 66, h: 38, oy: 35, params: [2], yaw: 0.3, pitch: 0.16, seed: 5, ramps: { ...TIMBER, ...CRYSTAL } } }),

  M('cristaux', /* glsl */`
float gem(vec3 p,vec3 b,float r){float h=clamp(dot(p,b)/dot(b,b),-.1,1.);vec3 q=p-b*h;vec3 u=normalize(cross(b,vec3(.3,.1,1.))),v=normalize(cross(b,u));float an=atan(dot(q,v),dot(q,u)),s=PI/3.;an=mod(an+s*.5,s)-s*.5;float d=length(q)*cos(an);float w=r*(h>.74?1.-(h-.74)/.26:1.);return (d-w)*.7;}
vec2 map(vec3 p){vec2 r=vec2(ell(p-vec3(0,-2.,0),vec3(uP[0]*.62,5.,9.))+wear(p,3.),STONE);for(float i=0.;i<uP[1];i++){float a=(hash(i+uSeed)-.5)*2.2,l=uP[0]*(i<1.?1.:.35+.5*hash(i+3.));r=U(r,vec2(gem(p-vec3((hash(i+7.)-.5)*uP[0]*.7,0,(hash(i+5.)-.5)*8.),vec3(sin(a)*l,cos(a)*l,(hash(i+9.)-.3)*8.),l*.13+1.2),GLASS));}return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==GLASS)L=L*.66+.16+p.y*.006+smoothstep(.7,.9,noise(p*vec3(.4,.2,.4)))*.24;}`,
  { 'cristaux-0': { w: 56, h: 46, oy: 42, params: [38, 7], seed: 2, yaw: 0.3, ramps: { ...CRYSTAL, 1: ramp('0b0708 1a1110 2c1d18 463025 684a34 91704a c09c66 efd49a') } }, 'cristaux-1': { w: 44, h: 34, oy: 30, params: [26, 6], seed: 5, yaw: 0.3, ramps: { ...CRYSTAL, 1: ramp('0b0708 1a1110 2c1d18 463025 684a34 91704a c09c66 efd49a') } }, 'cristaux-2': { w: 124, h: 80, oy: 76, ox: 68, params: [66, 9], seed: 11, yaw: 0.3, ramps: { ...CRYSTAL, 1: ramp('0b0708 1a1110 2c1d18 463025 684a34 91704a c09c66 efd49a') } }, 'cristaux-3': { w: 26, h: 20, oy: 16, params: [13, 4], seed: 8, yaw: 0.3, ramps: { ...CRYSTAL, 1: ramp('0b0708 1a1110 2c1d18 463025 684a34 91704a c09c66 efd49a') } } }),

  M('minerai', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(1e3,0);for(float i=0.;i<9.;i++){vec3 c=p-vec3((hash(i+uSeed)-.5)*28.,1.5+hash(i+3.)*5.*step(abs(hash(i+uSeed)-.5),.28),(hash(i+6.)-.5)*9.);c.xy=rot(hash(i+1.)*3.)*c.xy;c.xz=rot(hash(i+8.)*3.)*c.xz;r=U(r,vec2(box(c,vec3(2.6+hash(i)*1.6,2.4,2.8))-.6,hash(i+12.)>.7?GOLD:STONE));}return r;}`,
  { minerai: { w: 38, h: 16, oy: 13, seed: 3, ramps: { 1: ramp('0b0708 1a1110 2c1d18 463025 684a34 91704a c09c66 efd49a') } } }),

  M('lampe', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(caps(p,vec3(0,4,0),vec3(0,-14,0),.7),IRON);vec3 q=p-vec3(0,-24,0);r=U(r,vec2(max(length(q.xz)-6.+max(0.,q.y-5.)*1.2,abs(q.y-7.)-2.6),IRON));r=U(r,vec2(max(length(q.xz)-5.6,abs(q.y+8.)-1.5),IRON));for(float i=0.;i<4.;i++){float a=i*PI*.5+.6;r=U(r,vec2(caps(q,vec3(cos(a)*5.,-8,sin(a)*5.),vec3(cos(a)*5.,6,sin(a)*5.),.7),IRON));}r=U(r,vec2(ell(q-vec3(0,-1,0),vec3(3.6,5.4,3.6)),FLAMEM));return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==FLAMEM)L=.7+.3*noise(p*.6);}`,
  { lampe: { w: 20, h: 42, oy: 4, yaw: 0.3, pitch: 0.06 } }),

  M('nacelle', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(rbox(p-vec3(0,-4,0),vec3(31.,3.6,10.),.6),WOOD);r=U(r,vec2(rbox(vec3(abs(p.x)-27.,p.y+4.,p.z),vec3(3.,4.6,11.),.5),IRON));r=U(r,vec2(rbox(p-vec3(0,-10.5,0),vec3(20.,1.6,3.),.4),WOOD));r=U(r,vec2(caps(vec3(abs(p.x),p.y,p.z),vec3(27.,-9.,0),vec3(8.,-17.,0),1.3),IRON));r=U(r,vec2(torus(p-vec3(0,-18.,0),4.4,1.3),IRON));return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==WOOD){L+=(noise(vec3(p.x*.12,p.y*.8,p.z*.9))-.5)*.3;if(abs(mod(p.x,12.)-6.)<.5)L-=.3;if(p.y>-2.)L+=.1;}if(m==IRON&&fbm(p*.2)>.55)m=BRONZE;}`,
  { nacelle: { w: 68, h: 28, oy: 3, pitch: 0.1, seed: 2, ramps: TIMBER } }),

  // ---------------------------------------------------------------- Cathédrale
  M('mobilier-noir', /* glsl */`
vec2 map(vec3 p){float k=uP[0];vec2 r=vec2(1e3,0);
 if(k<.5){ // candélabre à sept branches
  r=U(r,vec2(cone2(p,vec3(0,4,0),vec3(0,62,0),2.1,1.4),IRON));for(float i=0.;i<3.;i++){float a=i*2.1+.4;r=U(r,vec2(cone2(p,vec3(0,8,0),vec3(cos(a)*11.,0,sin(a)*9.),1.8,1.4),IRON));}for(float i=0.;i<3.;i++)r=U(r,vec2(ell(p-vec3(0,14.+i*16.,0),vec3(3.4,2.4,3.4)),BRONZE));
  for(float s=-3.;s<4.;s++){float h=70.-abs(s)*3.4;vec3 a=vec3(0,46.-abs(s)*2.,0),b=vec3(s*6.4,50.-abs(s)*1.,0),c=vec3(s*7.4,h-6.,0);r=U(r,vec2(min(cone2(p,a,b,1.1,1.),cone2(p,b,c,1.,1.)),IRON));r=U(r,vec2(max(length(p.xz-c.xz)-2.8,abs(p.y-c.y)-.8),BRONZE));r=U(r,vec2(cone2(p,c,c+vec3(0,7.,0),1.6,1.3),WAX));r=U(r,vec2(ell(p-c-vec3(0,10.,0),vec3(1.2,2.8,1.2)),FLAMEM));}}
 else if(k<1.5){ // orgue éventré
  r=U(r,vec2(rbox(p-vec3(0,16,-4),vec3(48.,16.,12.),1.5),WOOD));r=U(r,vec2(rbox(p-vec3(0,30.,6.),vec3(20.,2.,9.),.6),WOOD));r=U(r,vec2(rbox(p-vec3(0,33,8),vec3(17.,.9,5.),.2),BONE));for(float i=-6.;i<7.;i++){float h=126.-abs(i)*7.+mod(abs(i),2.)*6.;if(i==3.||i==-5.)h=62.;float w=3.3;vec3 q=p-vec3(i*7.4,0,-4.+abs(i)*.4);q.xy=rot(i==4.?-.06:0.)*q.xy;float d=max(length(q.xz)-w,abs(q.y-(h+32.)*.5)-(h-32.)*.5);d=max(d,-box(q-vec3(0,42.,3.),vec3(1.7,2.6,2.)));r=U(r,vec2(d,IRON));}
  r=U(r,vec2(rbox(p-vec3(0,74.,1.),vec3(49.,2.4,4.),.6),WOOD));for(float s=-1.;s<2.;s+=2.){r=U(r,vec2(rbox(p-vec3(s*50.,56.,-3.),vec3(4.4,56.,8.),1.),WOOD));r=U(r,vec2(cone2(p,vec3(s*50.,112.,-3.),vec3(s*50.,140.,-3.),4.6,.4),WOOD));}}
 else if(k<2.5){ // banc
  r=U(r,vec2(rbox(p-vec3(0,10,2),vec3(20.,1.2,6.),.4),WOOD));r=U(r,vec2(rbox(p-vec3(0,19,-4),vec3(20.,7.4,1.1),.4),WOOD));for(float s=-1.;s<2.;s+=2.){r=U(r,vec2(rbox(p-vec3(s*20.,12.,0),vec3(1.7,12.,7.),.6),WOOD));r=U(r,vec2(length(p-vec3(s*20.,25.6,-3.))-2.4,WOOD));}}
 else{ // lutrin à l'aigle
  r=U(r,vec2(cone2(p,vec3(0,2,0),vec3(0,28,0),2.6,1.6),BRONZE));r=U(r,vec2(ell(p-vec3(0,1.6,0),vec3(9.,2.6,7.)),BRONZE));vec3 q=p-vec3(0,34,0);r=U(r,vec2(ell(q,vec3(3.6,6.,4.)),GOLD));r=U(r,vec2(cone2(q,vec3(0,6,1),vec3(2.4,9.4,4.),2.4,.5),GOLD));for(float s=-1.;s<2.;s+=2.)for(float i=0.;i<4.;i++)r=U(r,vec2(cone2(q,vec3(s*2.,3.,-1.),vec3(s*(13.-i*1.6),7.-i*3.6,-3.),1.6,.4),GOLD));vec3 b=q-vec3(0,8.,2.);b.yz=rot(.7)*b.yz;r=U(r,vec2(rbox(vec3(abs(b.x)-6.,b.y+abs(b.x)*.1,b.z),vec3(6.,.9,7.),.3),BONE));}
 return vec2(r.x*.86,r.y);}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==WOOD)L+=(noise(p*vec3(.14,.7,.7))-.5)*.28;if(m==IRON)L=L*.95+.04+(noise(p*.3)-.5)*.14;if(m==FLAMEM)L=.7;if(m==BRONZE&&fbm(p*.2)>.6)m=VERDI;}`,
  { candelabre: { w: 56, h: 84, oy: 80, params: [0], yaw: 0.2, seed: 3 }, orgue: { w: 118, h: 148, oy: 144, params: [1], yaw: 0.12, pitch: 0.06, seed: 4 }, banc: { w: 50, h: 32, oy: 28, params: [2], yaw: 0.35, pitch: 0.18, seed: 5 }, lutrin: { w: 36, h: 52, oy: 48, params: [3], yaw: 0.3, seed: 6 } }),

  M('pendule', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(caps(p,vec3(0,6,0),vec3(0,-14,0),2.),IRON);r=U(r,vec2(ell(p-vec3(0,-14,0),vec3(6.,5.,5.)),BRONZE));vec3 q=p-vec3(0,-12,0);float R=length(q.xy);float d=max(max(R-34.,-(length(q.xy-vec2(0,16.))-32.)),abs(q.z)-1.6*(1.-smoothstep(24.,34.,R)*.8));d=max(d,q.y+6.);d+=max(0.,noise(vec3(q.x*.3,q.y*.3,1.))-.62)*6.*step(28.,R);r=U(r,vec2(d*.8,IRON));r=U(r,vec2(rbox(q-vec3(0,-10,0),vec3(3.,9.,2.6),.7),BRONZE));return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==IRON){float R=length(p.xy+vec2(0,12.));L=L*.8+.06+smoothstep(27.,34.,R)*.5+(noise(p*.4)-.5)*.16;}}`,
  { pendule: { w: 76, h: 60, oy: 8, yaw: 0.15, pitch: 0.03, seed: 2 } }),

  // ---------------------------------------------------------------- Lac
  M('roseaux', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(1e3,0);for(float i=0.;i<11.;i++){float x=(hash(i+uSeed)-.5)*uP[0],h=uP[1]*(.5+.6*hash(i+3.)),b=(hash(i+5.)-.5)*14.;vec3 a=vec3(x,-1,(hash(i+8.)-.5)*9.),m=a+vec3(b*.3,h*.6,0),c=a+vec3(b,h,0);r=U(r,vec2(min(cone2(p,a,m,1.,.8),cone2(p,m,c,.8,.4)),MOSS));if(hash(i+11.)>.45)r=U(r,vec2(caps(p,mix(m,c,.65),mix(m,c,.98),1.7),FUNGUS));}return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){L=L*.8+.05+p.y*.007;if(m==FUNGUS)L=L*.8+.25;}`,
  { 'roseaux-0': { w: 48, h: 48, oy: 45, params: [30, 42], seed: 2, ramps: { 3: ramp('0d1630 17264c 294470 4a6f92 86aebb d2e8dc') } }, 'roseaux-1': { w: 38, h: 34, oy: 31, params: [22, 28], seed: 6, ramps: { 3: ramp('0d1630 17264c 294470 4a6f92 86aebb d2e8dc') } } }),

  M('stele-noyee', /* glsl */`
vec2 map(vec3 p){p.xy=rot(-.13)*p.xy;float d=max(max(abs(p.x)-9.+max(0.,p.y-28.)*.5,abs(p.z)-3.4),max(p.y-38.,-p.y-4.));d=max(d,length(p.xy-vec2(0,26.))-15.+min(0.,p.y-26.)*2.);vec2 r=vec2(d+wear(p,1.6)*.5,STONE);r=U(r,vec2(max(abs(length(p.xy-vec2(0,25.))-5.)-1.,abs(p.z-3.2)-1.),STONE));r=U(r,vec2(rbox(p-vec3(0,15,3.2),vec3(1.,6.,1.),.2),STONE));for(float i=0.;i<5.;i++){vec3 c=vec3((hash(i)-.5)*18.,hash(i+2.)*12.,3.);r=U(r,vec2(ell(p-c,vec3(3.,2.4,2.4)),MOSS));}return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==STONE){L+=(noise(p*.4)-.5)*.16-smoothstep(.05,0.,crack(p*.09))*.25;if(p.y<9.+noise(p*.3)*9.)m=MOSS;}}`,
  { 'stele-noyee': { w: 34, h: 44, oy: 40, seed: 4, yaw: 0.25, ramps: LAKE } }),

  M('ponton', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(1e3,0);for(float i=0.;i<9.;i++){vec3 q=p-vec3(-32.+i*8.,1.4+hash(i)*.8,0);q.xy=rot((hash(i+3.)-.5)*.12)*q.xy;if(i==6.)q.y+=3.;r=U(r,vec2(rbox(q,vec3(3.5,1.2,11.),.3),WOOD));}for(float s=-1.;s<2.;s+=1.)r=U(r,vec2(cone2(p,vec3(s*30.,-4,9.),vec3(s*30.+s,17.-abs(s)*2.,9.),2.4,2.),WOOD));r=U(r,vec2(torus((p-vec3(31.,11.,9.)).xzy,2.9,.8),WAX));return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==WOOD)L+=(noise(p*vec3(.5,.5,.12))-.5)*.3;}`,
  { ponton: { w: 78, h: 26, oy: 20, pitch: 0.2, seed: 3, ramps: { 11: ramp('080a16 141a2c 283048 465069 74798a aea79c') } } }),

  M('nef-basse', /* glsl */`
vec2 map(vec3 p){float t=clamp(abs(p.x)/33.,0.,1.);float w=11.*(1.-t*t*t*.9);float hull=max(length(vec2(p.z,(p.y+1.)*.85))-w,p.y-t*t*7.-1.);hull=max(hull,abs(p.x)-33.);hull=max(hull,-max(length(vec2(p.z,(p.y+1.)*.85))-w+1.8,-p.y-3.));vec2 r=vec2(hull*.7,WOOD);r=U(r,vec2(rbox(p-vec3(0,-1.6,0),vec3(29.,1.,9.),.4),WOOD));for(float i=-1.;i<2.;i++)r=U(r,vec2(rbox(p-vec3(i*16.,-.2,0),vec3(2.,.8,10.),.3),WOOD));for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(cone2(p,vec3(s*31.,5.,0),vec3(s*35.,15.,0),2.,.8),WOOD));vec3 l=p-vec3(35.,12.,0);r=U(r,vec2(max(abs(length(l*vec3(1,.8,1))-2.9)-.4,abs(l.z)-1.4),IRON));r=U(r,vec2(length(l)-1.9,RUNE));return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==WOOD){L+=(noise(p*vec3(.08,.7,.5))-.5)*.3;if(abs(fract(p.y*.3)-.5)>.42&&p.y<0.)L-=.16;}if(m==RUNE)L=.9;}`,
  { 'nacelle-lac': { w: 80, h: 32, oy: 18, pitch: 0.2, seed: 3, ramps: { 11: ramp('080a16 141a2c 283048 465069 74798a aea79c') } } }),

  // ---------------------------------------------------------------- Royaume
  M('garde-or', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(plinth(p,13.,16.),STONE);vec3 q=p-vec3(0,16,0);for(float s=-1.;s<2.;s+=2.){r=U(r,vec2(cone2(q,vec3(s*4.,0,0),vec3(s*3.4,27,0),4.,4.6),GOLD));r=U(r,vec2(ell(q-vec3(s*4.6,1.6,2.),vec3(3.6,2.4,5.)),GOLD));r=U(r,vec2(ell(q-vec3(s*9.4,49,0),vec3(4.8,4.4,5.)),GOLD));r=U(r,vec2(cone2(q,vec3(s*10.,47,0),vec3(s*8.,34,6.),2.8,2.2),GOLD));}
 r=S(r,vec2(ell(q-vec3(0,42,0),vec3(8.6,11.,6.6)),GOLD),1.);r=U(r,vec2(max(ell(q-vec3(0,26.,0),vec3(8.4,11.,7.)),q.y-28.),RED));vec3 h=q-vec3(0,60,0);r=U(r,vec2(ell(h,vec3(5.,6.6,5.4)),GOLD));r=U(r,vec2(max(abs(h.y-.6)-.8,length(h-vec3(0,0,3.))-4.4),VOID));for(float i=-2.;i<3.;i++)r=U(r,vec2(cone2(h,vec3(i*1.8,5.,0),vec3(i*3.8,14.-abs(i)*1.6,-1.),1.1,.3),GOLD));
 r=U(r,vec2(caps(q,vec3(9,0,8),vec3(8,74,7),1.2),BRONZE));r=U(r,vec2(ell(q-vec3(8,82,7),vec3(3.2,9.,1.4)),IRON));r=U(r,vec2(max(length(q.xy-vec2(-8,30.))-11.,abs(q.z-9.)-1.4),BRONZE));r=U(r,vec2(max(abs(length(q.xy-vec2(-8,30.))-7.)-1.2,abs(q.z-10.4)-1.),GOLD));return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){weather(p,n,m,L);if(m==GOLD){L=L*.86;L-=smoothstep(.06,0.,crack(p*.1+2.))*.3;if(fbm(p*.12+4.)>.63)m=BRONZE;}}`,
  { 'garde-or': { w: 54, h: 112, oy: 108, yaw: 0.3, seed: 5, ramps: MARBLE } }),

  M('faste', /* glsl */`
vec2 map(vec3 p){float k=uP[0];vec2 r=vec2(1e3,0);
 if(k<.5){ // table du dernier banquet
  r=U(r,vec2(rbox(p-vec3(0,20,0),vec3(33.,1.4,11.),.5),WOOD));float a=p.x*.4;float cl=max(rbox(p-vec3(0,14.,0),vec3(29.,7.,11.6+sin(a)*.5),.4),-(p.y-9.-noise(vec3(p.x*.25,1.,p.z*.3))*8.));r=U(r,vec2(cl*.7,RED));for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(cone2(p,vec3(s*28.,0,4.),vec3(s*27.,19,4.),2.4,1.8),WOOD));
  for(float i=0.;i<5.;i++){float x=-24.+i*12.;r=U(r,vec2(ell(p-vec3(x,22.,3.),vec3(4.4,1.,3.6)),GOLD));if(i==1.||i==3.){r=U(r,vec2(cone2(p,vec3(x+4.,22,-2),vec3(x+4.,26,-2),.7,.7),GOLD));r=U(r,vec2(ell(p-vec3(x+4.,28.4,-2.),vec3(2.4,3.,2.4)),GOLD));}}r=U(r,vec2(length(p-vec3(0,26.,0))-3.6,BONE));r=U(r,vec2(cone2(p,vec3(13,22,-3),vec3(13,32,-3),1.4,1.2),WAX));}
 else if(k<1.5){ // lustre
  r=U(r,vec2(caps(p,vec3(0,4,0),vec3(0,-34,0),1.),BRONZE));r=U(r,vec2(ell(p-vec3(0,-36,0),vec3(4.,7.,4.)),GOLD));for(float i=0.;i<8.;i++){float a=i*PI*.25+.2;vec3 d=vec3(cos(a),0,sin(a));vec3 b=vec3(0,-40,0)+d*12.+vec3(0,-3,0),c=vec3(0,-36,0)+d*21.;r=U(r,vec2(min(cone2(p,vec3(0,-38,0),b,1.3,1.1),cone2(p,b,c,1.1,1.)),GOLD));r=U(r,vec2(cone2(p,c,c+vec3(0,6,0),1.5,1.3),WAX));r=U(r,vec2(ell(p-c-vec3(0,8.6,0),vec3(1.2,2.6,1.2)),FLAMEM));r=U(r,vec2(ell(p-c+vec3(0,4.4,0),vec3(1.,2.4,1.)),GLASS));}r=U(r,vec2(torus((p-vec3(0,-37,0)).xzy,20.,.9),GOLD));r=U(r,vec2(ell(p-vec3(0,-47,0),vec3(2.,4.,2.)),GLASS));}
 else{ // portrait
  float w=20.,h=26.;vec3 q=p-vec3(0,34,0);if(k>3.5)q.xy=rot(.0)*q.xy;float f=max(rbox(q,vec3(w,h,2.4),.8),-rbox(q-vec3(0,0,2.),vec3(w-4.,h-4.,2.),.2));r=U(r,vec2(f,GOLD));for(float i=0.;i<4.;i++){vec3 c=q-vec3((i<2.?-1.:1.)*w,(mod(i,2.)<.5?-1.:1.)*h,2.);r=U(r,vec2(length(c)-3.4,GOLD));}r=U(r,vec2(rbox(q,vec3(w-3.,h-3.,1.2),.2),k>3.5?WOOD:VOID));
  if(k<3.5){r=U(r,vec2(max(ell(q-vec3(0,-19,1.),vec3(13.,14.,1.6)),-q.y-h+4.),k<2.5?CLOAK:RED));r=U(r,vec2(ell(q-vec3(0,2.,1.4),vec3(5.,7.,1.6)),k<2.5?SKIN:BONE));r=U(r,vec2(max(abs(length(q.xy-vec2(0,4.))-10.)-1.,abs(q.z-1.4)-.8),GOLD));for(float i=0.;i<7.;i++){float a=i*.52;vec2 d=vec2(cos(a),sin(a));r=U(r,vec2(caps(q,vec3(d*11.+vec2(0,4.),1.4),vec3(d*14.+vec2(0,4.),1.4),.7),GOLD));}}
  else{r=U(r,vec2(rbox(q-vec3(0,0,1.8),vec3(1.4,h-3.,1.),.2),WOOD));r=U(r,vec2(rbox(q-vec3(0,0,1.8),vec3(w-3.,1.4,1.),.2),WOOD));}}
 return vec2(r.x*.86,r.y);}
void surface(vec3 p,vec3 n,inout float m,inout float L){float k=uP[0];if(m==WOOD)L+=(noise(p*vec3(.1,.6,.6))-.5)*.3;if(m==FLAMEM)L=.7;if(k>1.5&&m!=GOLD){L=L*.55+.22;vec3 q=p-vec3(0,34,0);if(m==SKIN&&abs(abs(q.x)-2.)<.9&&abs(q.y-2.6)<.7)L=0.;if(k<2.5&&noise(vec3(q.xy*.2,3.))>.72)L*=.4;if(k>2.5&&k<3.5&&m==BONE)L=.05+.2*noise(q*.4);}if(m==GOLD)L=L*.85;}`,
  { table: { w: 76, h: 42, oy: 38, params: [0], yaw: 0.16, pitch: 0.2, seed: 3 }, lustre: { w: 56, h: 60, oy: 4, params: [1], yaw: 0.2, pitch: -0.1 }, ...Object.fromEntries([0, 1, 2].map((i) => [`portrait-${i}`, { w: 50, h: 66, oy: 63, params: [2 + i], pitch: 0, seed: i + 2 }])) }),

  // ---------------------------------------------------------------- Abîme
  M('cote', /* glsl */`
#define FLESH 28.
vec2 map(vec3 p){vec2 r=vec2(1e3,0);float H=uP[0];for(float i=0.;i<uP[1];i++){float x=(i-(uP[1]-1.)*.5)*H*.24,h=H*(1.-.24*hash(i+uSeed)),b=H*.36;vec3 A=vec3(x,-3,0);for(float k=0.;k<6.;k++){float t=(k+1.)/6.;vec3 B=vec3(x+b*sin(t*2.)*.72-b*.1*t*t*4.,h*sin(t*1.5),i*3.-4.);r=U(r,vec2(cone2(p,A,B,H*.055*(1.-t*.62)+.5,H*.055*(1.-t*.8)+.3),BONE));A=B;}}
 r=S(r,vec2(ell(p-vec3(0,-2,0),vec3(H*.34,H*.1+2.,9.))+wear(p,3.),FLESH),2.5);return vec2(r.x*.85,r.y);}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==BONE){L=L*.86+(noise(p*vec3(.5,.1,.5))-.5)*.2-smoothstep(14.,0.,p.y)*.2;if(fbm(p*.1+3.)>.6)m=FLESH;}}`,
  { 'cote-0': { w: 86, h: 104, oy: 100, ox: 36, params: [96, 3], seed: 3, ramps: MEAT }, 'cote-1': { w: 66, h: 72, oy: 68, ox: 28, params: [64, 3], seed: 6, ramps: MEAT }, 'cote-2': { w: 30, h: 30, oy: 26, ox: 13, params: [24, 2], seed: 9, ramps: MEAT } }),

  M('oeuf', /* glsl */`
#define FLESH 28.
vec2 map(vec3 p){vec2 r=vec2(ell(p-vec3(0,-1,0),vec3(uP[0]*1.2,4.,9.))+wear(p,2.),FLESH);for(float i=0.;i<uP[1];i++){float s=uP[0]*(i<1.?.62:.3+.24*hash(i));vec3 c=vec3(i<1.?0.:(hash(i+2.)-.5)*uP[0]*2.,s*.95,i*1.5);r=S(r,vec2(ell(p-c,vec3(s*.8,s,s*.8)),AMBER),1.6);}for(float i=0.;i<6.;i++){float a=i*1.05;r=U(r,vec2(cone2(p,vec3(cos(a)*uP[0]*.7,-1,sin(a)*6.),vec3(cos(a+.4)*uP[0]*.3,uP[0]*.9,sin(a)*uP[0]*.5),1.5,.4),FLESH));}return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==AMBER){float v=abs(noise(p*.22)-.5);L=.18+.62*pow(max(n.z,0.),1.6)*(.6+.5*noise(p*.2+4.))-smoothstep(.04,0.,v)*.3;}}`,
  { 'oeuf-0': { w: 50, h: 40, oy: 36, params: [22, 4], seed: 2, ramps: MEAT }, 'oeuf-1': { w: 34, h: 24, oy: 20, params: [13, 3], seed: 7, ramps: MEAT } }),

  // ---------------------------------------------------------------- Plateformes de chaque région
  M('plateforme', TREE + /* glsl */`
vec2 map(vec3 p){float W=uP[0]*.5,k=uP[1];vec2 r=vec2(1e3,0);
 if(k<.5){ // racine moussue
  vec3 q=p;q.y+=sin(q.x*.13+uSeed)*1.2*smoothstep(W,W*.4,abs(q.x));float t=clamp((q.x+W)/(2.*W),0.,1.);float w=4.6+sin(t*PI)*2.2+sin(q.x*.32+uSeed*2.)*.8;float d=max(length(vec2((q.y+w-.4),q.z*.62))-w,abs(q.x)-W+.4*max(0.,-q.y));d=max(d,p.y);r=vec2(d*.7,WOOD);for(float i=0.;i<4.;i++){float x=(hash(i+uSeed)-.5)*W*1.7;vec3 a=vec3(x,-6.,2.);r=U(r,vec2(limb(p,a,a+vec3(sin(i*4.)*7.,-6.,1.),a+vec3(sin(i*4.)*5.,-10.-hash(i)*8.,1.),1.8,.3),WOOD));}
  r=U(r,vec2(max(rbox(p-vec3(0,-1.4,0),vec3(W-.6,1.5,8.),.7),0.)+noise(vec3(p.x*.5,p.y,p.z*.5))*.9-.3,MOSS));for(float i=0.;i<5.;i++){vec3 a=vec3((hash(i+20.+uSeed)-.5)*W*1.8,-3.,7.);r=U(r,vec2(cone2(p,a,a-vec3(0,4.+hash(i+30.)*9.,0),.9,.3),MOSS));}}
 else if(k<1.5){ // madriers
  float n=floor(uP[0]/16.+.5),s=uP[0]/n,i=clamp(floor((p.x+W)/s),0.,n-1.);vec3 c=p-vec3(-W+s*(i+.5),-2.6-hash(i+uSeed)*.4,0);r=vec2(rbox(c,vec3(s*.5-.4,2.5,9.),.5),WOOD);for(float z=-1.;z<2.;z+=2.)r=U(r,vec2(rbox(p-vec3(0,-7.4,z*5.),vec3(W-3.,2.2,1.8),.4),WOOD));for(float z=-1.;z<2.;z+=2.){r=U(r,vec2(caps(p,vec3(z*(W-6.),-8.,0),vec3(z*(W-14.),-17.,-3.),1.8),WOOD));r=U(r,vec2(rbox(p-vec3(z*(W-6.),-5.,5.4),vec3(2.,4.6,2.4),.3),IRON));}}
 else if(k<2.5){ // balcon gothique
  r=vec2(rbox(p-vec3(0,-1.8,0),vec3(W,1.8,10.),.4),STONE);r=U(r,vec2(rbox(p-vec3(0,-5.2,0),vec3(W-3.,1.8,8.),.5),STONE));float n=floor(uP[0]/16.+.5),s=uP[0]/n,x=mod(p.x+W,s)-s*.5;float a=max(rbox(vec3(x,p.y+10.,p.z),vec3(s*.5-.2,4.,5.),.3),-(length(vec2(x,p.y+14.))-s*.40));a=max(a,abs(p.x)-W+4.);r=U(r,vec2(a,STONE));for(float z=-1.;z<2.;z+=2.)r=U(r,vec2(cone2(p,vec3(z*(W-6.),-8,0),vec3(z*(W-6.),-24,-2),4.2,.5),STONE));}
 else if(k<3.5){ // dalle de marbre et d'or
  r=vec2(rbox(p-vec3(0,-2.,0),vec3(W,2.,10.),.6),STONE);r=U(r,vec2(rbox(p-vec3(0,-4.8,0),vec3(W-1.,.9,9.6),.3),GOLD));r=U(r,vec2(rbox(p-vec3(0,-8.,0),vec3(W-4.,2.6,7.6),.6),STONE));for(float z=-1.;z<2.;z+=2.){vec3 q=p-vec3(z*(W-8.),-11.,2.);r=U(r,vec2(torus(q,3.,1.2),GOLD));r=U(r,vec2(length(q-vec3(0,-4.6,0))-1.5,GOLD));}}
 else if(k<4.5){ // tendon
  float t=clamp(abs(p.x)/W,0.,1.);float w=5.2-t*1.2+sin(p.x*.38+uSeed)*.9;float d=max(length(vec2(p.y+w-.3,p.z*.6))-w,abs(p.x)-W);r=vec2(max(d,p.y)*.7,FLESH);for(float i=0.;i<5.;i++){float x=(hash(i+uSeed)-.5)*W*1.7;vec3 a=vec3(x,-6.,3.);r=S(r,vec2(cone2(p,a,a-vec3(sin(i*3.)*3.,6.+hash(i)*11.,0),2.2,.3),FLESH),1.5);}for(float z=-1.;z<2.;z+=2.)r=U(r,vec2(cone2(p,vec3(z*W*.6,-2.,7.),vec3(z*(W-1.),-1.5,5.),1.9,.8),BONE));r=U(r,vec2(ell(p-vec3(W*.1,-6.,6.),vec3(2.8,2.2,2.)),AMBER));}
 else if(k<5.5){ // avant-toit : une planche, deux rangs d'ardoises, une touffe de lierre rouge
  r=vec2(rbox(p-vec3(0,-1.5,0),vec3(W,1.5,10.),.4),WOOD);
  for(float j=0.;j<2.;j++){float s=8.,o=j*4.,i=floor((p.x+W+o)/s),x=mod(p.x+W+o,s)-s*.5,h=hash(i+j*31.+uSeed);if(h<.1&&j>0.)continue;vec3 c=vec3(x,p.y+6.2+j*4.6+h*1.5,p.z-9.+j*1.6);c.yz=rot(.22)*c.yz;c.x+=(h-.5)*.6;float d=max(rbox(c,vec3(3.15,4.,.7),.3),length(vec2(c.x,max(0.,-c.y-1.2)))-3.3);d=max(d,abs(p.x)-W+1.);r=U(r,vec2(d*.8,STONE));}
  for(float z=-1.;z<2.;z+=2.)r=U(r,vec2(caps(p,vec3(z*(W-3.),-3.,2.),vec3(z*(W-11.),-19.,-2.),1.7),WOOD));
  for(float i=0.;i<4.;i++){vec3 a=vec3((hash(uSeed)-.5)*W*1.2+i*3.-4.,-1.,9.);r=U(r,vec2(length(p-a-vec3(0,-i*.6-hash(i+uSeed)*3.,1.))-1.6+noise(p*.9)*.8,MOSS));}}
 else if(k<6.5){ // passerelle de laiton : tôle rivetée, treillis, volant
  r=vec2(rbox(p-vec3(0,-1.8,0),vec3(W,1.8,10.),.3),STONE);r=U(r,vec2(rbox(p-vec3(0,-4.7,0),vec3(W-2.,1.,8.),.2),MOSS));
  float n=floor(uP[0]/8.+.5),s=uP[0]/n,x=mod(p.x+W,s)-s*.5;r=U(r,vec2(length(vec3(x,p.y+1.8,p.z-10.))-.9,GOLD));
  r=U(r,vec2(rbox(p-vec3(0,-12.6,2.),vec3(W-7.,.9,2.),.2),STONE));
  float q=mod(p.x+W,16.)-8.;float d=min(caps(vec3(q,p.y,p.z),vec3(-8,-5.4,2.),vec3(0,-12.4,2.),1.),caps(vec3(q,p.y,p.z),vec3(8,-5.4,2.),vec3(0,-12.4,2.),1.));r=U(r,vec2(max(d,abs(p.x)-W+5.),STONE));
  vec3 c=p-vec3((hash(uSeed)-.5)*W,-13.,5.);r=U(r,vec2(torus(c,4.2,1.),GOLD));r=U(r,vec2(min(caps(c,vec3(-4,0,0),vec3(4,0,0),.7),caps(c,vec3(0,-4,0),vec3(0,4,0),.7)),GOLD));}
 else if(k<7.5){ // rebord de rue : gros pavés sur un rang de briques, deux corbeaux
  float s=9.3,i=floor((p.x+W)/s),x=mod(p.x+W,s)-s*.5,h=hash(i+uSeed);float d=max(rbox(vec3(x,p.y+3.-h*.5,p.z),vec3(s*.5-.35,3.,10.),1.2),abs(p.x)-W);r=vec2(d,STONE);r=U(r,vec2(rbox(p-vec3(0,-4.,0),vec3(W-1.,2.6,8.6),.2),STONE));
  float b=6.2,j=floor((p.x+W)/b),y=mod(p.x+W,b)-b*.5;r=U(r,vec2(max(rbox(vec3(y,p.y+9.+hash(j+9.)*.4,p.z),vec3(b*.5-.35,2.2,7.),.5),abs(p.x)-W+4.),MOSS));
  for(float z=-1.;z<2.;z+=2.)r=U(r,vec2(max(length(vec2((p.x-z*(W-7.))*1.1,p.y+10.))-8.,rbox(p-vec3(z*(W-7.),-14.,0),vec3(3.4,6.,7.),.6)),STONE));}
 else if(k>8.5){ // plancher de fosse : madriers disjoints posés sur un rail, deux crochets, un bout de chaîne
  float s=7.6,i=floor((p.x+W)/s),x=mod(p.x+W,s)-s*.5,h=hash(i+uSeed);if(!(h>.93&&abs(p.x)<W-10.)){vec3 c=vec3(x,p.y+2.-h*.5,p.z-(h-.5)*2.);c.xz=rot((h-.5)*.08)*c.xz;r=vec2(max(rbox(c,vec3(s*.5-.4,2.,9.4),.4),abs(p.x)-W),WOOD);}
  for(float z=-1.;z<2.;z+=2.){vec3 q=p-vec3(0,-6.6,z*5.);float g=min(rbox(q-vec3(0,1.9,0),vec3(W-1.,.7,2.6),.2),rbox(q,vec3(W-1.,2.,.7),.1));g=min(g,rbox(q+vec3(0,2.1,0),vec3(W-1.,.6,1.9),.2));r=U(r,vec2(g,IRON));}
  for(float z=-1.;z<2.;z+=2.){r=U(r,vec2(caps(p,vec3(z*(W-3.),-8.,3.),vec3(z*(W-3.),-13.,3.),1.1),IRON));r=U(r,vec2(max(torus((p-vec3(z*(W-3.)-2.2,-14.,3.)),2.2,.8),-p.y-15.4),IRON));}
  float cx=(hash(uSeed+4.)-.5)*W;for(float j=0.;j<4.;j++){vec3 q=p-vec3(cx,-10.6-j*3.6,5.);if(mod(j,2.)>.5)q.xz=q.zx;r=U(r,vec2(torus(q*vec3(1.2,.8,1.),1.5,.55)*.8,IRON));}}
 else{ // praticable : planches, galon doré, lambrequin de velours à franges
  float n=floor(uP[0]/16.+.5),s=uP[0]/n,i=floor((p.x+W)/s),x=mod(p.x+W,s)-s*.5;r=vec2(max(rbox(vec3(x,p.y+1.4,p.z),vec3(s*.5-.25,1.4,10.),.3),abs(p.x)-W),WOOD);r=U(r,vec2(rbox(p-vec3(0,-3.9,0),vec3(W-.6,.9,10.),.3),MOSS));
  float a=abs(x)/(s*.5),low=-15.+7.*a*a,f=sin(p.x*1.7+uSeed)*.7*(1.-.4*a);float d=max(abs(p.z-8.4-f)-.9,max(p.y+4.,low-p.y));d=max(d,abs(p.x)-W+1.);r=U(r,vec2(d*.6,RED));
  float e=max(abs(p.z-8.6-f)-1.2,abs(p.y-low+.9)-1.1+.5*sin(p.x*3.1));r=U(r,vec2(max(e,abs(p.x)-W+1.)*.6,MOSS));for(float z=-1.;z<2.;z+=2.)r=U(r,vec2(cone2(p,vec3(z*(W-2.),-5.,9.),vec3(z*(W-2.),-15.,9.),1.1,2.),MOSS));}
 return vec2(r.x*.86,r.y);}
void surface(vec3 p,vec3 n,inout float m,inout float L){float k=uP[1];if(m==WOOD)L+=(noise(p*(k<.5?vec3(.14,.8,.8):vec3(.7,.5,.2)))-.5)*.34;if(m==MOSS&&k<4.5)L=L*.9+.12;if(m==STONE)L+=.05+(noise(p*.4)-.5)*.14-smoothstep(.05,0.,crack(p*.09+uSeed))*.24;if(m==AMBER)L=.75;}`,
  Object.fromEntries([['racine', { ...LEAVES, ...DARKWOOD }, 0], ['roche', TIMBER, 1], ['taille', BLACKSTONE, 2], ['marbre', MARBLE, 3], ['chair', MEAT, 4], ['ardoise', SLATE, 5], ['laiton', BRASS, 6], ['pave', BRICK, 7], ['velours', VELVET, 8],
    ['houille', { 11: ramp('0b0a0d 1d1716 352821 543e2f 80603f b28c5c'), 6: ramp('0c0a0e 201618 3c2422 643a28 9a6236 dca868') }, 9],
    ['schiste', { 11: ramp('08090e 171922 2a2e38 454a54 6c727a a0a6a8'), 6: ramp('0a0b12 1a1f2c 303a4a 505e6e 7e90a0 c0d0d6') }, 9],
    ['mure', { 11: ramp('060509 110c10 21161a 3a2422 60382a 9a5c38'), 6: ramp('0a090e 1c161c 38262a 5c3a34 8c5a44 c89668') }, 9],
    ['beffroi', { 11: ramp('120a0c 2a1814 4c2e1e 7a4e2c b07c44 e6bc78') }, 1],
    ['coron', { 1: ramp('0c0c16 1c1e2e 343a50 566078 8490a6 b4c0ce dce6ec ffffff'), 3: ramp('160a0c 30161a 56282a 84403a b4664c e29c70') }, 7],
    ['envers', { 1: ramp('2c2840 443e5c 625c7a 847e96 a6a2b2 c4c2ca e0dee2 fdfbf4'), 4: ramp('38306a 5e52a0 8c80d0 c0b4f4 f0eaff ffffff') }, 3],
  ].flatMap(([style, ramps, k]) => [3, 4, 5, 6, 7].flatMap((t) => [0, 1].map((v) => [`platform-${style}-${t}-${v}`, { w: t * 16 + 4, h: 32, oy: 4, params: [t * 16, k], seed: t * 3 + v * 11, pitch: 0.1, ramps }]))))),

  // ---------------------------------------------------------------- Grilles des arènes
  M('barreau', /* glsl */`
#define FLESH 28.
vec2 map(vec3 p){float k=uP[0];vec2 r=vec2(1e3,0);
 if(k<.5){for(float i=0.;i<4.;i++){float a0=i*1.7;for(float j=0.;j<12.;j++){vec3 A=vec3(sin(a0+j*.9)*7.,j*12.-4.,cos(a0+j*.9)*5.),B=vec3(sin(a0+(j+1.)*.9)*7.,j*12.+8.,cos(a0+(j+1.)*.9)*5.);r=U(r,vec2(cone2(p,A,B,2.6-j*.12,2.5-j*.12),BOOT));vec3 m=(A+B)*.5;r=U(r,vec2(cone2(p,m,m+vec3(sin(j*2.+i)*8.,4.,cos(j*3.)*4.),1.4,.1),BONE));}}}
 else if(k<1.5){for(float i=-1.;i<2.;i++){r=U(r,vec2(rbox(p-vec3(i*7.,68,0),vec3(1.7,68.,1.7),.4),IRON));r=U(r,vec2(cone2(p,vec3(i*7.,134,0),vec3(i*7.,146,0),2.8,.1),IRON));}for(float i=0.;i<5.;i++)r=U(r,vec2(rbox(p-vec3(0,14.+i*28.,1.4),vec3(11.,1.9,1.2),.4),BRONZE));}
 else{for(float i=0.;i<3.;i++){vec3 A=vec3((i-1.)*8.,-6,i*2.-2.);for(float j=0.;j<8.;j++){float t=(j+1.)/8.;vec3 B=vec3((i-1.)*8.+sin(t*3.+i)*7.*t,146.*t*(1.-.12*i),i*2.-2.);r=U(r,vec2(cone2(p,A,B,5.4*(1.-t*.8)+.6,5.*(1.-t*.9)+.3),BONE));A=B;}}r=S(r,vec2(ell(p-vec3(0,-2,0),vec3(16.,10.,9.))+wear(p,3.),FLESH),3.);}
 return vec2(r.x*.85,r.y);}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==IRON&&noise(p*.2)>.66)m=BRONZE,L*=.6;if(m==BONE&&uP[0]>1.5){L-=smoothstep(40.,0.,p.y)*.2;if(fbm(p*.1)>.62)m=FLESH;}}`,
  { 'grille-foret': { w: 34, h: 150, oy: 146, params: [0], seed: 4 }, 'grille-fer': { w: 30, h: 152, oy: 148, params: [1], yaw: 0.25, seed: 2 }, 'grille-os': { w: 42, h: 152, oy: 148, params: [2], seed: 3, ramps: MEAT } }),

  // ---------------------------------------------------------------- Ce que l'on trouve
  M('objet', /* glsl */`
vec2 map(vec3 p){float k=uP[0];vec2 r=vec2(1e3,0);
 if(k<.5){r=vec2(max(abs(length(p.xy-vec2(0,-3.))-9.)-2.2,max(abs(p.z)-1.,-p.y-1.)),BONE);for(float i=0.;i<7.;i++)r=U(r,vec2(rbox(p-vec3(-7.5+i*2.5,-5.4,0),vec3(.7,5.,.8),.2),BONE));r=U(r,vec2(length(p-vec3(0,8.,1.))-2.,ROSE));}
 else if(k<1.5){for(float i=0.;i<2.;i++)r=U(r,vec2(max(length((p-vec3(0,(i-.5)*15.,0)).yz)-2.4,abs(p.x)-9.),WOOD));r=U(r,vec2(rbox(p,vec3(7.4,7.,.7),.2),BONE));}
 else if(k<2.5){vec3 q=p;float d=ell(q,vec3(8.,10.6,4.6));d=max(d,-ell(q+vec3(0,0,2.),vec3(7.,9.6,4.6)));for(float s=-1.;s<2.;s+=2.)d=max(d,-ell(q-vec3(s*3.2,1.6,4.),vec3(1.9,1.2,4.)));d=max(d,-(abs(q.x-1.-sin(q.y)*.8)-.3)-step(q.y,3.)*9.);r=vec2(d*.8,BONE);r=U(r,vec2(max(abs(length(q.xy)-9.4)-.8,abs(q.z)-1.),GOLD));}
 else if(k<3.5){r=vec2(cone2(p,vec3(-3,9,0),vec3(1,-4,0),1.6,2.2),BRONZE);r=U(r,vec2(ell(p-vec3(2,-7.4,0),vec3(4.4,5.,4.4)),BRONZE));r=U(r,vec2(torus(p-vec3(-3.6,11,0),2.2,.8),IRON));}
 else if(k<4.5){r=vec2(caps(p,vec3(0,-11,0),vec3(0,-3,0),1.1),IRON);float u=max(abs(length(vec2(p.x,min(p.y,0.)))-3.6)-1.,max(abs(p.z)-1.1,p.y-11.));r=U(r,vec2(u*.8,IRON));}
 else{float a=atan(p.z,p.x),R=length(p.xz);float h=4.+3.4*abs(sin(a*2.5));r=vec2(max(abs(R-9.)-1.,max(-p.y-5.,p.y-h+2.))*.7,GOLD);for(float i=0.;i<5.;i++){float b=i*PI*.4+.63;r=U(r,vec2(length(p-vec3(cos(b)*9.,5.6,sin(b)*9.))-1.3,ROSE));}r=max(r.x,-(p.x-6.)*-1.-8.)==r.x?r:r;}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){L=L*.8+.16;if(uP[0]>.5&&uP[0]<1.5&&m==BONE&&abs(fract(p.y*.42)-.5)<.16&&abs(p.x)<5.6-hash(floor(p.y*.42))*3.)L-=.4;}`,
  Object.fromEntries(['peigne', 'liste', 'masque', 'langue', 'diapason', 'couronne'].map((k, i) => [`objet-${k}`, { w: 28, h: 30, ox: 14, oy: 15, params: [i], yaw: 0.25, pitch: i === 5 ? 0.34 : 0.06 }]))),

  M('cadran', /* glsl */`
vec2 map(vec3 p){vec3 q=p;q.xy=rot(uP[0]*1.5708)*q.xy;q.xy+=vec2(9.,9.);float R=length(q.xy),a=atan(q.y,q.x);float d=max(max(abs(R-15.)-2.6,abs(q.z)-1.6),max(-q.x+1.,-q.y+1.)+noise(vec3(q.xy*.5,1.))*1.4);vec2 r=vec2(d,GOLD);float n=PI/12.,b=mod(a+n*.5,n)-n*.5;vec2 t=R*vec2(cos(b),sin(b));r=U(r,vec2(max(box(vec3(t-vec2(20.,0),q.z),vec3(3.,.9,1.)),max(-q.x+1.,-q.y+1.)),GOLD));r=U(r,vec2(max(max(abs(R-9.)-.8,abs(q.z)-1.),max(-q.x+1.,-q.y+1.)),RUNE));return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==GOLD)L=L*.7+.28;if(m==RUNE)L=.8;}`,
  Object.fromEntries(['reine', 'gardien', 'silence', 'devoreur'].map((k, i) => [`cadran-${k}`, { w: 34, h: 34, ox: 17, oy: 17, params: [i], yaw: 0.2 }]))),

  M('souvenir', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(max(abs(length(p.xy)-8.4)-.8,abs(p.z)-.9),GOLD);for(float i=0.;i<3.;i++){float a=i*2.09+.5;r=U(r,vec2(length(p-vec3(cos(a)*8.4,sin(a)*8.4,0))-1.5,GOLD));}vec3 q=p;float w=sin(q.y*.5)*1.2;r=U(r,vec2(ell(q-vec3(w,-1.,0),vec3(3.,4.6,3.)),RUNE));r=U(r,vec2(cone2(q,vec3(w,1,0),vec3(-1.4,7.6,0),2.,.2),RUNE));return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==GOLD)L=L*.7+.26;if(m==RUNE)L=.55+.4*max(n.y,0.)+(p.y<-1.?.2:0.);}`,
  { souvenir: { w: 24, h: 24, ox: 12, oy: 12, yaw: 0.35 }, 'relique-note': { w: 24, h: 24, ox: 12, oy: 12, yaw: 0, ramps: { 15: ramp('8a4fa4 ffb0dc fff0ff', { weight: 1.6, glow: true }) } } }),
];
