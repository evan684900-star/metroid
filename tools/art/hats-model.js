// Les coiffes de Dame Mitaine. Chacune est sculptée sur la tête d'Eon, dans les mêmes
// poses que lui, puis posée par-dessus en jeu : une seule planche par coiffe suffit
// donc pour toutes les armes. `q` : repère de la tête, x vers l'avant, y vers le haut.
import { ramp } from './ramps.js';
import { eonModel, project, EON_OX, EON_OY } from './eon-model.js';

export const HAT = { size: 56, ox: 28, oy: 36 };          // image d'une coiffe et place de la tête dedans

// La capuche ne se dessine pas : elle cache ce qui passe derrière elle.
const HOLE = 63;
const wrap = (glsl, light = '') => /* glsl */`
#define HOLE ${HOLE}.
#define A 48.
#define B 49.
#define C 50.
#define D 51.
#define T uP[60]
// Toute la coiffe bascule d'un rien autour du front : le balancement se voit même sur un seau.
vec3 tip(vec3 q){vec3 o=vec3(-.6,3.4,0);q-=o;q.xy*=rot(uP[61]);return q+o;}
vec2 hat(vec3 q){vec2 r=vec2(1e3,0);
${glsl}
 return r;}
vec3 headSpace(vec3 p){if(uP[49]!=0.){p.xy-=vec2(0,13);p.xy=rot(uP[49])*p.xy;p.xy+=vec2(0,13);}vec3 q=p-vec3(uP[6],uP[7],uP[8]);q.xy*=rot(uP[45]);return q;}
vec2 map(vec3 p){vec3 q=headSpace(p);vec2 r=hat(tip(q));
 float o=ell(q-vec3(-.5,.3,0),vec3(4.7,5.3,4.5));o=smin(o,cone2(q,vec3(-1.6,3.6,0),vec3(-6.6,3.4,0),3.2,1.3),2.);o=smin(o,cone2(q,vec3(-1.4,-2.,0),vec3(-1.8,-7.,0),4.1,4.4),2.);o=smin(o,cone2(q,vec3(-.5,4.6,0),vec3(3.9,2.9,0),1.6,.9),1.6);
 return U(r,vec2(o,HOLE));}
void surface(vec3 p,vec3 n,inout float m,inout float L){vec3 q=tip(headSpace(p));${light}}`;
const hat = (name, glsl, colors, light) => ({ name, model: { name: `coiffe-${name}`, pitch: eonModel.pitch, glsl: wrap(glsl, light) }, ramps: { [HOLE]: { colors: [0] }, ...Object.fromEntries(colors.map((c, i) => [48 + i, typeof c === 'string' ? ramp(c) : ramp(...c)])) } });

const RED = '2a0716 5f1029 a02638 d84a44 ff8d62', SNOW = '4a4a78 8f94bc cdd3e6 fbfaf2', STRAW = '3a2016 7a4c22 bb8636 e6c063 fff0b4', GOLD = ['3a1a1c 7a3f24 c78430 f7c952 fff3b8', { weight: 1.4 }];
const IRON = '0c0d18 23273a 454f66 7686a0 bccbd2 f2f6ee', WOOD = '160d14 38222a 654030 9a6a42 cf9f66', BONE = '2c2338 645a68 a59a92 dccfb6 fff8e0', FLAME = ['ff8a2a ffd060 fff8d8', { weight: 2, glow: true }], INK = '05050f 11122a 262a4e 4b5480 8291b8';

const HATS = [
  hat('paille', `vec3 h=q-vec3(-.6,4.2,0);h.xy*=rot(-.1);float l=length(h.xz);r=U(r,vec2(max(l-11.6-sin(atan(h.z,h.x)*9.)*.35,abs(h.y+l*l*.012-.8)-.55)*.7,A));r=U(r,vec2(max(ell(h-vec3(0,.6,0),vec3(5.7,5.,5.5)),-h.y),A));r=U(r,vec2(max(abs(length(h.xz)-5.7)-.55,abs(h.y-1.6)-.8)*.8,B));r=U(r,vec2(cone2(h,vec3(-5.6,1.6,1.),vec3(-10.,-3.,2.6),.9,.5),B));`,
    [STRAW, RED], 'if(m==A){float a=atan(q.z,q.x);L=L*.8+.16+(fract(length(q.xz)*.62)<.4?-.12:0.)+(noise(vec3(a*9.,q.y,1.))-.5)*.14;}'),
  hat('haut', `vec3 h=q-vec3(-.8,4.6,0);h.xy*=rot(-.14);float l=length(h.xz);r=U(r,vec2(max(l-8.2,abs(h.y-l*l*.012+.3)-.55)*.7,A));float w=5.1+pow(abs(h.y-6.)/6.,2.)*.9;r=U(r,vec2(max(l-w,abs(h.y-6.)-6.)*.85,A));r=U(r,vec2(max(abs(l-w-.1)-.35,abs(h.y-1.6)-1.1)*.8,B));vec3 k=h-vec3(3.6,2.6,3.8);r=U(r,vec2(max(max(abs(k.x),abs(k.y))-1.6,abs(k.z)-.4),C));`,
    [INK, RED, BONE], 'if(m==A)L=L*1.05+.04;'),
  hat('papier', `vec3 h=q-vec3(-.7,4.2,0);h.xy*=rot(-.06);float a=atan(h.z,h.x),l=length(h.xz*vec2(1.,1.04));float z=abs(fract(a*1.114)-.5)*2.;float d=max(abs(l-5.3)-.45,max(-h.y-.8,h.y-2.6-z*4.6));r=U(r,vec2(d*.55,A));r=U(r,vec2(max(abs(l-5.75)-.3,abs(length(vec2(fract(a*1.114)-.5,(h.y-1.2)*.22))-.0)-.2)*.6,B));`,
    ['6a2c1c b8641e f0ae32 ffe27a fffbd0', RED]),
  hat('mineur', `vec3 h=q-vec3(-.7,3.2,0);h.xy*=rot(-.04);r=U(r,vec2(max(ell(h,vec3(6.4,6.6,6.2)),-h.y-.4),A));r=U(r,vec2(max(ell(h-vec3(1.2,0,0),vec3(8.6,30.,7.2)),abs(h.y+.2)-.6)*.8,A));r=U(r,vec2(max(ell(h,vec3(6.9,7.1,1.)),-h.y),B));vec3 k=h-vec3(6.6,3.,0);k.xy*=rot(.2);r=U(r,vec2(cyl(k.yxz,2.5,1.2),B));r=U(r,vec2(ell(k-vec3(1.2,0,0),vec3(.9,1.9,1.9)),C));r=U(r,vec2(cone2(h,vec3(5.4,1.4,0),vec3(-5.,1.,5.),.4,.4),B));`,
    ['3a1c14 82411c c97c24 f4b640 ffe690', IRON, FLAME]),
  hat('nuit', `vec3 h=q-vec3(-.6,3.6,0);float d=ell(h,vec3(5.6,5.,5.5));d=max(d,-h.y-.4);d=smin(d,cone2(h,vec3(-1.,3.4,0),vec3(-6.6,6.4+T*.4,0),4.2,2.6),2.);d=smin(d,cone2(h,vec3(-6.6,6.4+T*.4,0),vec3(-12.,-1.+T*1.6,.6),2.6,1.1),1.4);r=U(r,vec2(d*.8,A));r=U(r,vec2(length(h-vec3(-12.6,-3.2+T*1.8,.8))-2.4+noise(h*1.6)*.5,B));r=U(r,vec2(torus((h-vec3(0,-.2,0)).xzy*vec3(.98,1.,.7),5.6,1.15),B));`,
    ['141c44 2a4488 4e80c4 98c4ec e4f6ff', SNOW], 'if(m==A){float u=q.x<-7.?q.y*1.1:q.x*.8-q.y*.4;if(fract(u*.42)<.45){m=B;L=L*.8+.15;}}'),
  hat('hiver', `vec3 h=q-vec3(-.6,3.4,0);float d=ell(h,vec3(5.8,5.6,5.7));d=max(d,-h.y-.4);d=smin(d,cone2(h,vec3(-.6,4.,0),vec3(-5.4,9.6+T*.4,0),4.,2.4),2.);d=smin(d,cone2(h,vec3(-5.4,9.6+T*.4,0),vec3(-10.6,6.4+T*1.4,0),2.4,1.3),1.2);r=U(r,vec2(d*.8,A));r=U(r,vec2(length(h-vec3(-11.6,5.+T*1.6,0))-2.6+noise(h*1.5)*.6,B));r=U(r,vec2((torus((h-vec3(.2,.1,0)).xzy*vec3(.97,1.,.72),5.9,1.6)+noise(h*1.3)*.5-.2)*.8,B));`,
    [RED, SNOW]),
  hat('champignon', `vec3 h=q-vec3(-.8,3.6,0);h.xy*=rot(-.1);float a=atan(h.z,h.x);float d=ell(h,vec3(10.8,8.2,10.4));d=max(d,-h.y-.3+cos(a*9.)*.25);r=U(r,vec2(d*.8,A));r=U(r,vec2(max(ell(h,vec3(9.6,3.,9.2)),h.y-.1),B));for(int i=0;i<7;i++){float k=float(i);vec3 v=normalize(vec3(cos(k*2.4)*(.35+.1*k),1.05-k*.13,sin(k*2.4)*(.35+.1*k)));r=U(r,vec2(ell(h-v*vec3(10.6,8.,10.2),vec3(1.9-k*.12)),B));}`,
    ['2c0b2c 6a1c48 b8385c f0706a ffc09a', BONE]),
  hat('cornes', `for(float s=-1.;s<2.;s+=2.){vec3 a=vec3(-.6,4.4,s*2.6),b=vec3(-1.8,8.8,s*6.8),c=vec3(.6,13.8,s*8.6),e=vec3(3.6,17.6,s*7.4);float d=cone2(q,a,b,1.5,1.2);d=smin(d,cone2(q,b,c,1.2,1.),.6);d=smin(d,cone2(q,c,e,1.,.3),.6);d=smin(d,cone2(q,b,vec3(3.4,10.2,s*8.6),1.,.25),.6);d=smin(d,cone2(q,c,vec3(-3.,17.2,s*10.4),.9,.25),.6);r=U(r,vec2(d,A));r=U(r,vec2(ell(b-q-vec3(.4,-.6,0),vec3(1.4,.9,1.4)),B));}r=U(r,vec2(max(torus((q-vec3(-.5,4.2,0)).xzy,4.4,.75),-20.),C));`,
    [BONE, '0c1a20 1c4334 3d7a48 8bb458 d8e07a', WOOD]),
  hat('fleurs', `r=U(r,vec2(torus((q-vec3(-.5,4.1,0)).xzy,5.1,.7),D));for(int i=0;i<9;i++){float k=float(i),a=k*.698+.2;vec3 c=vec3(-.5+cos(a)*5.6,4.9+sin(k*2.)*.6,sin(a)*5.6),h=q-c;float rr=2.5+sin(k*3.)*.5;float d=ell(h,vec3(rr,rr*.8,rr))+sin(atan(h.z,h.x)*5.)*.18;r=U(r,vec2(d*.8,mod(k,3.)<.5?A:mod(k,3.)<1.5?B:C));r=U(r,vec2(length(h-normalize(vec3(cos(a),.5,sin(a)))*rr*.8)-.62,mod(k,3.)<1.5?C:A));}for(int i=0;i<5;i++){float a=float(i)*1.26+.6;r=U(r,vec2(ell(q-vec3(-.5+cos(a)*6.2,3.6,sin(a)*6.2),vec3(1.5,.5,1.)),D));}`,
    ['4a1540 a63a6e ee7c94 ffc8c0', '6a5a86 b8b0d0 f0ecf0 ffffff', '7a3a1c d88a2c ffd45c fff6b8', '0c1f20 1f4c3a 4a8a4c a8cc66']),
  hat('citrouille', `vec3 h=q-vec3(.2,.4,0);float a=atan(h.z,h.x);float l=length(h.xz);float d=ell(h,vec3(8.4,7.2,8.2))+abs(cos(a*4.))*.8-.5;float f=1e3;for(float s=-1.;s<2.;s+=2.){vec3 e=h-vec3(6.4,1.4,s*2.9);f=min(f,max(max(abs(e.z)*.9+e.y*.7-1.3,-e.y-1.),-e.x-3.));}vec3 k=h-vec3(6.,-2.6,0);f=min(f,max(max(abs(k.y+abs(k.z)*-.22+.2)-.95+step(.5,fract(k.z*.42))*.5,abs(k.z)-4.4),-k.x-3.));d=max(d,-f);r=U(r,vec2(d*.75,A));r=U(r,vec2(ell(h,vec3(6.4,5.6,6.4)),B));float s=cone2(h,vec3(0,6.4,0),vec3(-1.6,9.8,.6),1.5,.9);r=U(r,vec2(s,C));r=U(r,vec2(ell(h-vec3(1.8,7.2,1.8),vec3(2.4,.6,1.8)),C));`,
    ['3a1016 86300f d4641c ff9e38 ffd888', FLAME, '101f1a 25523a 568c48 a8c468']),
  hat('seau', `vec3 h=q-vec3(-.4,2.6,0);h.xy*=rot(-.13);float l=length(h.xz);float w=6.7-h.y*.13;float d=max(abs(l-w)-.5,abs(h.y)-6.4);r=U(r,vec2(min(d,max(l-w,abs(h.y-6.)-.5))*.85,A));for(float k=-1.;k<2.;k+=1.)r=U(r,vec2(max(abs(l-w-.4)-.35,abs(h.y-k*5.4)-.6)*.8,B));vec3 a=h;a.y+=1.;r=U(r,vec2(max(torus(a-vec3(0,-4.,0),8.4,.55),a.y+3.),B));r=U(r,vec2(max(max(length(vec2(h.y+1.4,h.z-1.6))-1.1,-h.x),h.x-w-.7),C));`,
    [IRON, '1a0f14 4a2f28 80583a b88a58', ['04030a']], 'if(m==A){L=L*.9+.08-max(0.,noise(q*.7)-.6)*1.1;}'),
  hat('sorcier', `vec3 h=q-vec3(-.8,4.2,0);h.xy*=rot(-.12);float l=length(h.xz);r=U(r,vec2(max(l-11.4,abs(h.y-sin(h.x*.32)*1.1+l*.05)-.6)*.7,A));float d=cone2(h,vec3(0,0,0),vec3(-1.8,9.4,0),6.,3.);d=smin(d,cone2(h,vec3(-1.8,9.4,0),vec3(-6.6,15.+T*.4,0),3.,1.6),1.2);d=smin(d,cone2(h,vec3(-6.6,15.+T*.4,0),vec3(-11.4,14.+T,0),1.6,.4),.8);d=max(d,-h.y);r=U(r,vec2(d*.8,A));r=U(r,vec2(max(abs(length(h.xz+vec2(.3,0))-5.8)-.7,abs(h.y-1.4)-1.)*.8,B));vec3 k=h-vec3(5.4,1.4,1.4);r=U(r,vec2(max(max(abs(k.y),abs(k.z))-1.5,abs(k.x)-1.),C));`,
    ['120a26 2c1a54 503488 8a62c0 d0a8ec', '1b0f12 4e3222 8a6034', GOLD], 'if(m==A&&hash3(floor(q*.55))>.93)L=1.;'),
  hat('lapin', `for(float s=-1.;s<2.;s+=2.){float w=s>0.?T:-T*.5;vec3 a=vec3(-1.2,4.4,s*2.2),b=vec3(-2.4+w*.3,10.6,s*3.4),c=s>0.?vec3(-3.4+w,17.,s*3.8):vec3(1.6+w,13.4,s*5.2);float d=smin(cone2(q,a,b,1.7,2.3),cone2(q,b,c,2.3,.9),1.4);r=U(r,vec2(d,A));vec3 o=vec3(1.2,0,s*.5);r=U(r,vec2(smin(cone2(q,a+o+vec3(0,2.,0),b+o,.9,1.4),cone2(q,b+o,mix(b,c,.8)+o,1.4,.5),1.),B));}`,
    ['4a4058 928aa0 d6cfd4 fffaf0', '6a2c4a c0607a ffaaa4']),
  hat('chat', `for(float s=-1.;s<2.;s+=2.){vec3 h=q-vec3(-.6,4.6,s*3.2);h.yz*=rot(s*.24);h.xy*=rot(-.08+T*.06*s);float t=clamp(h.y/6.4,0.,1.);float d=max(max(abs(h.z)-3.*(1.-t)-.2,abs(h.x)-1.4*(1.-t)-.3),max(-h.y-1.6,h.y-6.6));r=U(r,vec2(d*.7,A));vec3 k=h-vec3(1.,-.4,0);r=U(r,vec2(max(max(abs(k.z)-2.*(1.-t),abs(k.x)-1.1*(1.-t)),max(-k.y,k.y-4.6))*.7,B));}`,
    ['3a1412 86380f d0701f f6a94a ffe0a0', '4a1c40 9c4468 f08a90']),
  hat('bougie', `float a=atan(q.z,q.x);float d=max(length(q.xz+vec2(.8,0))-2.4-max(0.,2.-q.y+5.)*.3*(.5+.5*cos(a*3.)),abs(q.y-8.8)-4.6);r=U(r,vec2(d*.7,A));r=U(r,vec2(ell(q-vec3(-.7,4.7,0),vec3(5.,1.7,4.8))+cos(a*5.)*.4,A));for(int i=0;i<4;i++){float k=float(i)*1.6+.5;r=U(r,vec2(caps(q,vec3(-.7+cos(k)*4.4,4.6,sin(k)*4.4),vec3(-.7+cos(k)*5.1,1.6-sin(k*3.),sin(k)*5.),.8),A));}r=U(r,vec2(caps(q,vec3(-.8,13.,0),vec3(-.6,14.6,0),.35),C));r=U(r,vec2(smin(ell(q-vec3(-.8+T*.3,16.4,0),vec3(1.5,2.2,1.5)),cone2(q,vec3(-.8+T*.3,17.,0),vec3(-1.+T*1.2,20.6,0),1.1,.1),.8),B));`,
    ['4a2c38 9a6c58 dcb888 f8ecc4 fffdf0', FLAME, ['0a0814 2a2030']]),
  hat('cloche', `vec3 h=q-vec3(-.5,1.6,0);h.xy*=rot(-.05+T*.05);float t=clamp((9.-h.y)/14.,0.,1.);float w=2.6+4.*sqrt(t)+2.2*smoothstep(.7,1.,t);float l=length(h.xz);float d=max(abs(l-w)-.7,abs(h.y-2.)-6.8);d=min(d,max(l-w,abs(h.y-8.6)-.6));float ck=abs(h.z-1.6+sin(h.y*1.5)*.8)-.35;d=max(d,-max(ck,max(-h.x,h.y-3.)));r=U(r,vec2(d*.75,A));r=U(r,vec2(max(abs(l-w-.4)-.4,abs(h.y+3.6)-.7)*.8,B));r=U(r,vec2(max(abs(l-w-.3)-.3,abs(h.y-4.6)-.5)*.8,B));r=U(r,vec2(torus(h-vec3(0,11.4,0),1.9,.7),B));`,
    ['0e1a24 1c4a48 3a7a6a 7ab894 c8e6b4', GOLD]),
  hat('antennes', `r=U(r,vec2(torus((q-vec3(-.5,4.,0)).xzy,4.7,.55),C));for(float s=-1.;s<2.;s+=2.){vec3 a=vec3(1.4,5.2,s*1.8);for(int i=0;i<5;i++){float k=float(i)/5.,k2=k+.2;vec3 u=a+vec3(k*k*5.+T*k*.6,k*10.,s*k*5.4),v=a+vec3(k2*k2*5.+T*k2*.6,k2*10.,s*k2*5.4);r=U(r,vec2(caps(q,u,v,.5),A));if(i>0)for(float g=-1.;g<2.;g+=2.)r=U(r,vec2(cone2(q,v,v+vec3(g*2.6*(1.2-k),1.3,s*.6),.5,.25),B));}}`,
    [WOOD, STRAW, RED]),
  hat('nid', `vec3 h=q-vec3(-.6,5.,0);float l=length(h.xz),a=atan(h.z,h.x);float d=max(ell(h,vec3(7.4,3.6,7.2)),-ell(h-vec3(0,2.6,0),vec3(5.,3.,4.8)));d+=(noise(vec3(a*8.,h.y*3.,l))-.5)*1.3;r=U(r,vec2(d*.6,A));for(int i=0;i<9;i++){float k=float(i)*.72;vec3 u=vec3(cos(k)*6.6,sin(k*5.)*1.4,sin(k)*6.4);r=U(r,vec2(caps(h,u,u+vec3(-sin(k)*3.6+cos(k),1.+cos(k*3.),cos(k)*3.6),.35),A));}for(int i=0;i<2;i++)r=U(r,vec2(ell(h-vec3(-1.6-float(i)*.4,2.2,-2.+float(i)*3.8),vec3(1.8,2.3,1.8)),B));vec3 b=h-vec3(2.,3.4+T*.3,.4);r=U(r,vec2(ell(b,vec3(2.6,2.4,2.2)),C));r=U(r,vec2(ell(b-vec3(1.6,2.2,0),vec3(1.8,1.7,1.7)),C));r=U(r,vec2(cone2(b,vec3(3.,2.1,0),vec3(5.,1.8,0),.8,.1),D));for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(length(b-vec3(2.6,2.7,s*1.2))-.55,HOLE));`,
    [WOOD, '5a7a94 a0c4cc dff2e8 ffffff', '1c1a4a 34509a 5e94d4 b4dcf4', ['c06a1c ffb43c']]),
  hat('theiere', `vec3 h=q-vec3(-.6,8.,0);float d=ell(h,vec3(5.8,4.6,5.6));r=U(r,vec2(d,A));r=U(r,vec2(cone2(h,vec3(4.4,-.6,0),vec3(9.6,3.4,0),1.8,.9),A));r=U(r,vec2(max(torus(h-vec3(-6.,.4,0),2.7,.7),h.x+4.),A));r=U(r,vec2(ell(h-vec3(0,4.2,0),vec3(3.2,1.1,3.2)),B));r=U(r,vec2(length(h-vec3(0,5.8,0))-1.1,B));r=U(r,vec2(max(abs(d)-.35,abs(h.y+.4)-.7)*.8,B));r=U(r,vec2(cyl(h+vec3(0,4.6,0),3.6,.6),B));`,
    ['1c2450 3e62a4 86b4dc dcf0f4 ffffff', GOLD], 'if(m==A){vec3 h=q-vec3(-.6,8.,0);float a=atan(h.z,h.x);if(length(vec2(fract(a*1.6)-.5,(h.y-1.8)*.28))<.24)L*=.35;}'),
  hat('passeur', `vec3 h=q-vec3(-.8,4.4,0);h.xy*=rot(-.1);float l=length(h.xz);r=U(r,vec2(max(l-14.,abs(h.y+l*l*.02-1.)-.7)*.65,A));r=U(r,vec2(cone2(h,vec3(0,0,0),vec3(-3.,12.,0),5.8,2.8),A));r=U(r,vec2(cone2(h,vec3(-3.,12.,0),vec3(-8.,14.+T*.6,1.),2.8,.9),A));r=U(r,vec2(max(abs(length(h.xz+vec2(.4,0))-5.9)-.7,abs(h.y-2.4)-1.1)*.8,B));r=U(r,vec2(cone2(h,vec3(-4.,2.4,4.6),vec3(-9.,7.,7.),1.1,.3),C));`,
    ['0a0812 201a2c 3e3448 6a5a66 a08e8c', RED, SNOW]),
  hat('masque', `vec3 h=q-vec3(3.4,1.2,1.2);float d=max(abs(h.x+h.z*h.z*.09)-1.1,max(abs(h.z)-5.6,abs(h.y-abs(h.z)*.32)-2.5+abs(h.z)*.14));for(float s=-1.;s<2.;s+=2.)d=max(d,-(length((h.yz-vec2(.4,s*2.3))*vec2(1.3,1.))-1.15));r=U(r,vec2(d*.7,A));for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(max(abs(length((h.yz-vec2(.4,s*2.3))*vec2(1.3,1.))-1.6)-.4,abs(h.x+h.z*h.z*.09)-1.4)*.8,C));for(int i=0;i<4;i++){float k=float(i);r=U(r,vec2(cone2(h,vec3(-.8,2.,4.6),vec3(-2.6-k*2.6,9.6-k*1.7,5.6),1.,1.5-k*.15)-.2,mod(k,2.)<.5?B:A));}r=U(r,vec2(length(h-vec3(-.2,2.2,4.8))-1.5,C));`,
    ['2c0b34 7a1c58 d8407a ff9a94', BONE, GOLD]),
  hat('hibou', `vec3 h=q-vec3(-.8,8.6,0);r=U(r,vec2(smin(ell(h,vec3(3.7,4.4,3.7)),ell(h-vec3(.6,3.8,0),vec3(3.5,3.,3.6)),1.2),A));r=U(r,vec2(ell(h-vec3(1.6,-.4,0),vec3(2.6,3.4,2.6)),B));for(float s=-1.;s<2.;s+=2.){r=U(r,vec2(ell(h-vec3(3.2,4.2,s*1.6),vec3(.9,1.5,1.5)),B));r=U(r,vec2(length(h-vec3(3.9,4.2,s*1.6))-.85,T>.8?A:C));r=U(r,vec2(cone2(h,vec3(.6,5.8,s*2.),vec3(.4,8.6,s*3.),1.1,.2),A));r=U(r,vec2(ell(h-vec3(-.8,-.4,s*3.4),vec3(2.4,3.8,1.)),A));r=U(r,vec2(ell(h-vec3(1.,-4.4,s*1.4),vec3(1.4,.6,.8)),D));}r=U(r,vec2(cone2(h,vec3(3.8,3.2,0),vec3(4.8,2.,0),.7,.15),D));`,
    ['1c1220 46303a 80604e c09a70 f0dca8', BONE, ['ffc030 ffe88a', { weight: 2, glow: true }], '6a3a1c c8822c']),
  hat('etoile', `vec3 h=q-vec3(-.6,12.4+T*.8,0);h.xz*=rot(T*.5+.72);float a=atan(h.y,h.x)-1.5708,l=length(h.xy);float k=mod(a+PI/5.,2.*PI/5.)-PI/5.;float d=l*cos(k)-3.*(1.+.95*(1.-abs(k)/(PI/5.)));r=U(r,vec2(max(d,abs(h.z)-1.5+l*.12)*.6,A));`,
    [['c8641c ffb030 ffe874 fffde0', { weight: 1.6, glow: true }]]),
  // --- Ce que laissent les gardiens
  hat('sansvisage', `vec3 h=q-vec3(-.2,1.4,0);float d=ell(h,vec3(6.6,7.8,6.2));d=max(d,-h.y-6.4);r=U(r,vec2(d,A));r=U(r,vec2(max(abs(h.z)-.7,ell(h,vec3(7.3,8.6,8.)))*.8,B));for(float s=-1.;s<2.;s+=2.){r=U(r,vec2(cone2(h,vec3(-1.,4.,s*4.8),vec3(-3.4,9.4,s*8.6),1.8,.3),B));r=U(r,vec2(ell(h-vec3(0,-.4,s*6.),vec3(2.,2.,.9)),C));}r=U(r,vec2(max(abs(ell(h,vec3(6.8,8.,6.4)))-.5,abs(h.y+4.6)-.9)*.8,B));`,
    [IRON, GOLD, RED], 'if(m==A)L=L*.95+.06;'),
  hat('diademe', `float a=atan(q.z,q.x+.5),l=length(q.xz+vec2(.5,0));r=U(r,vec2(torus((q-vec3(-.5,3.8,0)).xzy,5.,.6),A));for(int i=0;i<7;i++){float k=(float(i)-3.)*.42;vec3 u=vec3(-.5+cos(k)*5.2,4.,sin(k)*5.2),v=u+vec3(cos(k)*1.6,7.4-abs(float(i)-3.)*1.3,sin(k)*2.6);r=U(r,vec2(cone2(q,u,v,.8,.25),A));r=U(r,vec2(length(q-v)-.95,mod(float(i),2.)<.5?C:B));}for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(cone2(q,vec3(-3.,3.4,s*4.4),vec3(-5.6,-6.+T,s*5.4),.7,.3),A));`,
    ['0d2018 1f4a30 4a8046 98bc5c e0eca0', ['4a8a3a b8f09a f8ffe4', { weight: 1.7, glow: true }], '4a1540 b84878 ffb0b8']),
  hat('heaume', `vec3 h=q-vec3(-.2,1.6,0);float d=ell(h,vec3(6.2,7.2,5.8));d=smin(d,cone2(h,vec3(1.,0,0),vec3(6.8,-1.6,0),4.6,1.4),1.6);d=max(d,-h.y-6.6);d=max(d,-max(max(abs(h.y-.6)-.6,abs(h.z)-4.6),-h.x));r=U(r,vec2(d*.85,A));r=U(r,vec2(ell(h-vec3(.6,.4,0),vec3(5.,5.,4.6)),C));r=U(r,vec2(max(abs(h.z)-.5,ell(h-vec3(-.6,.4,0),vec3(6.8,8.2,8.)))*.8,B));float p=cone2(h,vec3(-1.,7.,0),vec3(-6.,11.+T*.5,0),1.6,2.2);p=smin(p,cone2(h,vec3(-6.,11.+T*.5,0),vec3(-13.,5.+T*1.4,0),2.2,.5),1.2);r=U(r,vec2(p+sin(h.x*2.2)*.25,D));`,
    ['0e1022 2a3050 56628a 98a6c8 e4ecf6', GOLD, ['fff0c8', { flat: 1, glow: true, weight: 1.4 }], '1c1a38 4a4c80 8f98cc e8ecff']),
  hat('gueule', `vec3 h=q-vec3(-.4,3.2,0);h.xy*=rot(-.1-T*.05);float d=ell(h,vec3(7.6,6.8,7.));d=smin(d,ell(h-vec3(5.,1.,0),vec3(6.,3.6,5.4)),2.);d=max(d,-ell(h-vec3(4.4,-2.6,0),vec3(6.4,4.2,5.)));d=max(d,-h.y-2.4);r=U(r,vec2(d*.8,A));for(float s=-1.;s<2.;s+=2.){r=U(r,vec2(length(h-vec3(3.4,4.8,s*3.6))-1.7,B));for(int i=0;i<4;i++){float k=float(i);vec3 u=vec3(10.4-k*2.2,-.6,s*(1.6+k*1.3));r=U(r,vec2(cone2(h,u+vec3(0,1.,0),u-vec3(-.4,2.6,0),1.,.15),C));}r=U(r,vec2(cone2(h,vec3(-3.,4.4,s*3.),vec3(-8.,8.4,s*6.),1.8,.3),D));}`,
    ['0c0a22 222450 3f4a86 6f86b8 b8d4e0', ['ffb060 fff4c8', { weight: 1.8, glow: true }], BONE, '1a1238 4a2f86 9a6ad8 e6c8ff']),
  hat('couronne', `vec3 h=q-vec3(-.6,4.2,0);h.xy*=rot(-.08);float a=atan(h.z,h.x),l=length(h.xz);float z=pow(abs(cos(a*2.5)),2.);float d=max(abs(l-5.6-h.y*.12)-.6,max(-h.y-1.,h.y-2.2-z*5.));r=U(r,vec2(d*.6,A));r=U(r,vec2(max(abs(l-6.1)-.5,abs(h.y)-1.)*.8,A));for(int i=0;i<5;i++){float k=float(i)*1.2566;vec3 t=vec3(cos(k)*6.6,8.4,sin(k)*6.6);r=U(r,vec2(length(h-t)-1.15,mod(float(i),2.)<.5?B:C));}for(int i=0;i<8;i++){float k=float(i)*.785;r=U(r,vec2(ell(h-vec3(cos(k)*6.4,.2,sin(k)*6.4),vec3(1.)),mod(float(i),2.)<.5?B:C));}r=U(r,vec2(ell(h-vec3(0,2.,0),vec3(4.8,4.4,4.8)),D));`,
    [['3a1a10 8a4a1c d8942c ffd75c fffbd0', { weight: 1.5 }], '4a0a24 b01c3c ff5a5a ffc0a0', '0c2a4a 2a7ab0 8fe0f0', '1c0818 4a1030 861d40']),
  // --- La treizième heure
  hat('cornette', `vec3 h=q-vec3(-.7,2.6,0);float d=ell(h,vec3(5.9,6.3,5.6));d=max(d,-h.y-3.4);d=max(d,h.x-3.);r=U(r,vec2(d*.85,A));r=U(r,vec2(max(abs(ell(h,vec3(6.2,6.6,5.9)))-.6,abs(h.x-2.2)-1.)*.8,B));for(float s=-1.;s<2.;s+=2.){vec3 w=h-vec3(-.6,5.4,s*3.);w.yz=rot(-s*(.62+T*.1))*w.yz;float t=clamp(s*w.z/12.,0.,1.);float e=max(max(abs(w.y-t*t*2.6-sin(w.x*.5)*.4)-.5,abs(w.x+t*1.2)-(5.2-4.*t*t)),max(-s*w.z-.6,s*w.z-12.));r=U(r,vec2(e*.6,A));}r=U(r,vec2(caps(h,vec3(1.4,-3.,4.8),vec3(2.4,-6.4,2.),.7),B));`,
    ['3c4470 8a94bc d0d8e8 ffffff', '1c2c5a 3a5a9a 7aa4d8 cfe6ff'], 'if(m==A)L=L*.9+.12-(fract(length(q.yz)*.5)<.25?.1:0.);'),
  hat('horloge', `vec3 h=q-vec3(-.8,9.2,0);r=U(r,vec2(rbox(h,vec3(4.,4.,3.8),.4),A));for(float s=-1.;s<2.;s+=2.){vec3 w=h-vec3(0,4.6,s*2.6);w.yz=rot(-s*.72)*w.yz;r=U(r,vec2(rbox(w,vec3(5.2,.7,4.4),.3),B));}vec3 k=h-vec3(4.2,-.6,0);r=U(r,vec2(max(length(k.yz)-2.7,abs(k.x)-.5),C));r=U(r,vec2(caps(k,vec3(.6,0,0),vec3(.6,1.7,.5),.35),B));r=U(r,vec2(caps(k,vec3(.6,0,0),vec3(.6,-.4,-1.3),.35),B));vec3 b=h-vec3(3.6+max(0.,T)*4.6,3.6,0);r=U(r,vec2(ell(b,vec3(1.7,1.4,1.3)),D));r=U(r,vec2(cone2(b,vec3(1.4,.1,0),vec3(3.2,-.2,0),.7,.1),C));for(float s=-1.;s<2.;s+=2.){r=U(r,vec2(caps(h,vec3(1.,-4.,s*2.2),vec3(1.+T*.5,-7.6+s*1.4,s*2.6),.3),C));r=U(r,vec2(cone2(h,vec3(1.+T*.5,-7.+s*1.4,s*2.6),vec3(1.+T*.5,-9.6+s*1.4,s*2.6),.6,1.),B));}`,
    [WOOD, '1c0b10 4a1c1c 8a3a28 c86a3c', 'c8a060 f0dca0 fffbe4', '1c2a5a 3a6ab0 8ac0f0 e4f8ff']),
  hat('reverbere', `r=U(r,vec2(ell(q-vec3(-.8,5.,0),vec3(4.,1.3,3.8)),A));vec3 h=q-vec3(-.8,5.,0);h.xy*=rot(T*.05);r=U(r,vec2(cyl(h-vec3(0,4.4,0),.65,4.4),A));r=U(r,vec2(cyl(h-vec3(0,2.4,0),1.2,.5),B));vec3 l=h-vec3(0,12.,0);float w=2.+(l.y+3.)*.28;float g=max(max(abs(l.x),abs(l.z))-w,abs(l.y)-3.);r=U(r,vec2(max(g,-max(min(abs(l.x),abs(l.z))-w+.7,abs(l.y)-2.4))*.7,A));r=U(r,vec2(max(max(abs(l.x),abs(l.z))-w+.12,abs(l.y)-2.1)*.8,C));r=U(r,vec2(cone2(l,vec3(0,3.,0),vec3(0,5.8,0),4.4,.4),A));r=U(r,vec2(length(l-vec3(0,6.6,0))-.8,B));`,
    ['0a0e18 1c2838 3a5068 6a8ca0 b0ccd4', GOLD, FLAME], 'if(m==C)L=.98-length(q.xy-vec2(-.8,17.))*.06;'),
  hat('marotte', `vec3 h=q-vec3(-.6,3.4,0);float d=ell(h,vec3(5.8,5.,5.7));d=max(d,-h.y-.6);r=U(r,vec2(d*.8,h.z>0.?A:B));for(int i=0;i<3;i++){float k=float(i);vec3 a=vec3(-.6-k*1.,3.,k<.5?3.:k<1.5?-3.:0.),b=k<1.5?vec3(1.4,9.6+T*.4,a.z*2.6):vec3(-6.4,9.8+T*.4,0),e=k<1.5?vec3(5.4+T*.6,6.2-T*(k-.5)*2.,a.z*3.7):vec3(-11.6,5.4+T*1.4,0);float c=smin(cone2(h,a,b,3.6,2.1),cone2(h,b,e,2.1,.8),1.2);r=U(r,vec2(c*.8,k<.5?B:k<1.5?A:C));r=U(r,vec2(length(h-e-vec3(0,-1.4,0))-1.5,D));}float an=atan(h.z,h.x);r=U(r,vec2(max(abs(length(h.xz)-6.1-abs(sin(an*4.))*.9)-.5,abs(h.y+.2)-1.)*.7,D));`,
    ['240a1a 6a1430 b02a3c f06a50 ffb88a', '140c2e 32206a 5e46a8 9a88dc', '0c2420 1f5a48 4aa07a a8e0b0', GOLD]),
  hat('carton', `vec3 h=q-vec3(-.6,4.4,0);h.xy*=rot(-.14);h.yz*=rot(.07);float a=atan(h.z,h.x),l=length(h.xz*vec2(1.,1.05));float k=a*1.114+.3,z=1.-abs(fract(k)-.5)*2.,n=hash(floor(k)+9.);float d=max(abs(l-5.7)-.6,max(-h.y-1.4,h.y-1.6-z*(4.2+n*3.)));r=U(r,vec2(d*.5,A));r=U(r,vec2(max(max(abs(l-6.2)-.4,abs(h.y-.4)-1.8),abs(a-1.)-.24)*.6,C));r=U(r,vec2(max(abs(l-6.2)-.3,length(vec2((fract(k)-.5)*5.6,h.y-1.4))-1.)*.6,B));`,
    ['4a2a18 8a5a2c c89a3c f0d050 fff2a0', '7a2440 d85a5a ffb09a', '9a8a80 d8ccb8 fff8e8'], 'if(m==A){float u=fract(q.y*1.1+q.x*.1);if(u<.3)L-=.14;if(noise(q*.8+3.)>.66)L-=.22;}'),
  // --- Là-haut, et la chanson entière
  hat('barrette', `vec3 h=q-vec3(-.6,3.2,0);h.xy*=rot(-.06);float d=ell(h,vec3(6.1,4.9,5.9));d=max(d,-h.y-.4);r=U(r,vec2(d*.85,A));r=U(r,vec2(max(ell(h-vec3(1.6,0,0),vec3(8.4,30.,6.9)),abs(h.y+.1)-.55)*.8,A));r=U(r,vec2(max(abs(ell(h,vec3(6.1,4.9,5.9)))-.45,abs(h.z)-.8)*.8,A));r=U(r,vec2(max(abs(ell(h,vec3(6.2,5.,6.)))-.4,abs(h.y-.9)-.7)*.8,B));vec3 k=h-vec3(6.,2.7,0);r=U(r,vec2(rbox(k,vec3(1.1,1.8,1.7),.4),B));r=U(r,vec2(max(length(k-vec3(1.2,0,0))-1.5,-k.x),C));r=U(r,vec2(cone2(k,vec3(.4,1.8,0),vec3(.4,3.2,0),1.1,.5),B));`,
    ['100a0c 2c1c1a 543628 86583a c08c58', IRON, FLAME], 'if(m==A)L=L*.9+(noise(q*.9)-.5)*.2;'),
  hat('montagne', `vec3 h=q-vec3(-.8,3.4,0);float l=length(h.xz),a=atan(h.z,h.x);float d=max(l-6.6+max(h.y,0.)*.66+(noise(h*.8)-.5)*2.,-h.y-.6);r=U(r,vec2(d*.55,A));r=U(r,vec2(ell(h-vec3(.2,7.4,0),vec3(1.7,1.3,1.7)),B));for(int i=0;i<3;i++){float k=float(i)*2.1;r=U(r,vec2(caps(h,vec3(cos(k)*2.2,5.6,sin(k)*2.2),vec3(cos(k+.3)*4.6,1.8,sin(k+.3)*4.6),.5),B));}for(int i=0;i<3;i++){float k=(float(i)+T)/3.;r=U(r,vec2(length(h-vec3(-k*3.4+sin(k*6.)*.7,8.8+k*7.4,sin(k*4.)*1.2))-1.7*sin(k*PI)-.15,C));}`,
    ['08070d 1c1826 38344a 645f74 a09aa8', ['b8341a ff8a2c ffe28a', { weight: 1.8, glow: true }], '3a3448 6c6478 a29aa8 d8d2d4'], 'if(m==A)L=L*.95+(hash3(floor(q*.8))-.5)*.2;'),
  hat('tampon', `vec3 h=q-vec3(-.6,5.2,0);h.xy*=rot(-.12);r=U(r,vec2(rbox(h,vec3(6.4,.9,4.8),.4),A));r=U(r,vec2(rbox(h-vec3(0,-1.3,0),vec3(5.8,.6,4.3),.2),B));r=U(r,vec2(cone2(h,vec3(0,.8,0),vec3(0,5.4,0),2.6,1.4),A));r=U(r,vec2(torus((h-vec3(0,4.8,0)).xzy.xzy,1.7,.5),C));r=U(r,vec2(ell(h-vec3(0,7.6,0),vec3(3.1,2.9,3.1)),A));r=U(r,vec2(max(length(h.xz)-3.,abs(h.y-1.3)-.4),C));`,
    [WOOD, RED, GOLD], 'if(m==A)L+=(noise(q*vec3(1.4,.3,1.4))-.5)*.2;'),
  hat('ruban', `r=U(r,vec2(max(abs(ell(q-vec3(-.5,.3,0),vec3(5.2,5.8,5.)))-.5,abs(q.y-3.6-q.x*.12)-.9)*.8,A));vec3 h=q-vec3(-.4,7.4,0);for(float s=-1.;s<2.;s+=2.){vec3 w=h-vec3(-.3,.6,s*3.5);w.yz*=rot(s*(.32+T*.06));float d=ell(w,vec3(1.8,2.7,3.5));d=max(d,-ell(w,vec3(3.,1.6,2.3)));r=U(r,vec2(d*.8,A));r=U(r,vec2(caps(h,vec3(-.8,-.4,s*.8),vec3(-4.6-T*1.2,-3.2,s*2.4),1.),A));r=U(r,vec2(cone2(h,vec3(-4.6-T*1.2,-3.2,s*2.4),vec3(-7.8-T*2.2,-6.2+T,s*3.4),1.,.4),A));}float t=clamp((1.8-h.y)/3.6,0.,1.);r=U(r,vec2(max(length(h.xz-vec2(1.8,0))-.8-1.5*sqrt(t),abs(h.y-.2)-1.7)*.75,B));r=U(r,vec2(length(h-vec3(1.8+T*.4,-1.9,0))-.6,B));`,
    ['7a4a10 c88c1c f8c83a fff08c ffffe0', GOLD]),
  hat('flamme', `vec3 h=q-vec3(-.7,4.6,0);float w=sin(h.y*.6-T*3.)*h.y*.12;vec3 k=h-vec3(-h.y*.16+w,0,w*.4);float t=clamp(h.y/13.,0.,1.);float d=max(length(k.xz)-5.2*sqrt(max(0.,1.-t))*(1.-t*.4)-.1,-h.y-.6);r=U(r,vec2(d*.55,A));float u=clamp(h.y/8.,0.,1.);r=U(r,vec2(max(length(k.xz-vec2(1.6,0))-3.4*(1.-u),-h.y-1.)*.55,B));for(int i=0;i<3;i++){float a=float(i)*2.1+.7,j=fract((float(i)+T)/3.);r=U(r,vec2(length(h-vec3(cos(a)*3.4-j*2.,8.+j*8.,sin(a)*3.4))-.9*(1.-j),A));}`,
    [['142a8a 2c62e0 6aa8ff c8e8ff', { weight: 1.7, glow: true }], ['a8d8ff f0fbff ffffff', { weight: 1.8, glow: true }]]),
  hat('cinq-doigts', `vec3 h=q-vec3(-1.,6.4,0);r=U(r,vec2(ell(h-vec3(-.6,.4,0),vec3(4.8,2.,4.6)),A));for(int i=0;i<4;i++){float s=(float(i)-1.5)*2.3,b=T*.25*(mod(float(i),2.)*2.-1.);vec3 a=vec3(2.4,1.,s*.9),m=vec3(6.6,.4+b,s*1.12),e=vec3(8.4,-3.4+b,s*1.2);float d=smin(cone2(h,a,m,1.6,1.3),cone2(h,m,e,1.3,.9),.8);r=S(r,vec2(d,A),1.);r=U(r,vec2(ell(h-e-vec3(.5,-.1,0),vec3(.6,.9,.7)),B));}r=S(r,vec2(cone2(h,vec3(-1.,.6,3.4),vec3(3.,-2.4,6.4),1.7,1.1),A),1.);r=S(r,vec2(cone2(h,vec3(-3.4,.6,0),vec3(-8.4,3.6+T*.4,0),2.9,2.2),A),1.4);r=U(r,vec2(max(torus((h-vec3(-7.4,3.,0)).yxz.xzy,2.7,.6),-1e3),B));`,
    ['2a2640 4c4470 7c74a8 b4aedc ece8ff', ['c8c0ff ffffff', { weight: 1.3 }]]),
  hat('porte', `vec3 h=q-vec3(-.8,10.4,0);float f=max(rbox(h,vec3(1.2,6.4,4.4),.3),-rbox(h-vec3(0,-.6,0),vec3(3.,5.4,3.3),.1));r=U(r,vec2(f,A));r=U(r,vec2(rbox(h-vec3(-.7,-.6,0),vec3(.3,5.2,3.2),.1),C));vec3 k=h-vec3(.6,-.6,-3.2);k.xz*=rot(.74+T*.12);r=U(r,vec2(rbox(k-vec3(0,0,3.1),vec3(.45,5.1,3.),.15),B));for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(rbox(k-vec3(.4,s*2.4,3.1),vec3(.3,1.7,2.),.15),B));r=U(r,vec2(length(k-vec3(.9,0,5.4))-.6,D));r=U(r,vec2(rbox(h-vec3(0,-6.6,0),vec3(3.,.7,5.),.3),A));`,
    [BONE, INK, ['ffd070 fff0b8 ffffff', { flat: 1, glow: true, weight: 1.6 }], GOLD]),
];

// Une rotation utile à quelques coiffes.
for (const h of HATS) h.model.glsl = h.model.glsl.replace('vec2 hat(vec3 q){', 'vec3 spin(vec3 p,float a){p.xy=rot(a)*p.xy;return p;}\nvec2 hat(vec3 q){');

export const HAT_LIST = Object.fromEntries(HATS.map((h) => [h.name, h]));

/** Où est la tête sur une image d'Eon, comptée depuis ses pieds. */
export function crown(frame) {
  const [x, y] = project(frame.head, frame.yaw ?? eonModel.yaw);
  return [Math.round(x - EON_OX), Math.round(y - EON_OY)];
}

// Une coiffe ne dépend que de l'orientation de la tête : des centaines d'images d'Eon
// se partagent quelques dizaines d'attitudes. Cinq balancements par attitude.
const STEP = 0.1, HEAD = [0, 30, 0];
export const SWINGS = 5;
export const attitudes = [];
const known = new Map();
const gapOf = (a, yaw, bend) => Math.abs(a.yaw - yaw) * 3 + Math.abs(a.bend - bend);
let sealed = false;
/** Fini de compter : ce qu'on dessinera ensuite prendra l'attitude la plus proche, et les coiffes n'ont pas à être refaites. */
export const seal = () => { sealed = true; };
export function attitude(frame) {
  const yaw = Math.round((frame.yaw ?? eonModel.yaw) * 20) / 20, bend = Math.round((frame.nod - (frame.roll ?? 0)) / STEP) * STEP, key = `${yaw.toFixed(2)} ${bend.toFixed(1)}`;
  if (sealed && !known.has(key)) known.set(key, attitudes.reduce((best, a, i) => (gapOf(a, yaw, bend) < gapOf(attitudes[best], yaw, bend) ? i : best), 0));
  if (!known.has(key)) { known.set(key, attitudes.length); attitudes.push({ yaw: Math.abs(yaw - eonModel.yaw) < 0.03 ? eonModel.yaw : yaw, bend }); }
  return known.get(key);
}
/** Toutes les images d'une coiffe : { yaw, bend, swing }. */
export const hatPoses = () => attitudes.flatMap((a) => Array.from({ length: SWINGS }, (_, k) => ({ ...a, swing: k / 2 - 1 })));
export function drawHat(sculpt, h, { yaw, bend, swing }) {
  const params = new Array(64).fill(0);
  params.splice(6, 3, ...HEAD); params[45] = bend; params[60] = swing; params[61] = swing * (h.tip ?? 0.12);
  const [x, y] = project(HEAD, yaw);
  return sculpt(h.model, { w: HAT.size, h: HAT.size, ox: HAT.ox - Math.round(x - EON_OX), oy: HAT.oy - Math.round(y - EON_OY), params, yaw, ramps: h.ramps, hole: HOLE });
}
