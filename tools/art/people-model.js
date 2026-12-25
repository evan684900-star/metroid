// Ceux qui restent. Trois personnes qu'on croise, qu'on perd et qu'on retrouve ailleurs.
import { ramp } from './ramps.js';
import { TAU, range } from './poses.js';

// ------------------------------------------------------------------ Le Scribe : il tient la liste, il n'a plus personne à y mettre
const scribe = {
  name: 'scribe', yaw: 0.62, pitch: 0.1,
  glsl: /* glsl */`
#define PH uP[0]
#define NOD uP[1]
#define WRITE uP[2]
#define LOOK uP[3]
#define TALK uP[4]
vec2 map(vec3 p){vec2 r=vec2(1e3,0);
 // son siège : quarante ans de registres
 for(int i=0;i<4;i++){float k=float(i);vec3 q=p-vec3(-2.+sin(k*2.1)*1.6,2.+k*4.,sin(k*3.3)*1.4);q.xz=rot(sin(k*4.7)*.3)*q.xz;r=U(r,vec2(rbox(q,vec3(10.-k*.6,1.9,8.4-k*.4),.4),mod(k,2.)<.5?RED:BOOT));r=U(r,vec2(rbox(q-vec3(.7,0,.6),vec3(9.8-k*.6,1.35,8.3-k*.4),.2),WAX));}
 {vec3 q=p-vec3(-15.,3.,-6.);q.xy=rot(1.2)*q.xy;r=U(r,vec2(rbox(q,vec3(7.,1.6,5.),.3),MOSS));r=U(r,vec2(rbox(q-vec3(.6,0,.5),vec3(6.8,1.1,4.9),.2),WAX));}
 // robe, genoux repliés
 {float d=ell(p-vec3(-2.,24.,0),vec3(7.6,10.6,8.4));d=smin(d,ell(p-vec3(4.4,18.6,4.),vec3(8.4,4.2,4.4)),2.6);d=smin(d,ell(p-vec3(4.4,18.6,-4.),vec3(8.4,4.2,4.4)),2.6);d=smin(d,cone2(p,vec3(11.,17.,4.),vec3(10.,5.,4.6),3.6,4.2),2.);d=smin(d,cone2(p,vec3(11.,17.,-4.),vec3(9.,5.,-4.6),3.6,4.2),2.);d+=sin(p.x*.9+p.y*.6+p.z)*.35;r=U(r,vec2(d*.85,CLOAK));}
 r=U(r,vec2(ell(p-vec3(12.,1.8,4.8),vec3(4.4,2.,2.6)),BOOT));r=U(r,vec2(ell(p-vec3(11.,1.8,-4.6),vec3(4.4,2.,2.6)),BOOT));
 // châle usé
 {vec3 q=p-vec3(-2.,30.,0);float a=atan(q.z,q.x),t=clamp(-q.y/12.,0.,1.);float d=abs(length(q.xz)-mix(5.4,9.4,t)-sin(a*7.)*.4)-.8;d=max(d,q.y-3.);d=max(d,-10.+noise(vec3(a*3.,2.,1.))*6.-q.y);r=U(r,vec2(d*.6,RED));}
 // tête : crâne chauve, barbe qui traîne sur la page
 {vec3 h=vec3(2.,38.5,0),q=p-h;q.xz=rot(LOOK)*q.xz;q.xy=rot(-NOD)*q.xy;r=U(r,vec2(ell(q,vec3(5.4,6.2,5.2)),SKIN));r=U(r,vec2(ell(q-vec3(5.6,-.8,0),vec3(1.9,1.3,1.1)),SKIN));for(float s=-1.;s<2.;s+=2.){r=U(r,vec2(ell(q-vec3(4.8,1.,s*2.2),vec3(.9,.6,1.)),VOID));r=U(r,vec2(caps(q,vec3(5.,2.4,s*1.),vec3(4.2,2.7,s*3.6),.7),WAX));r=U(r,vec2(ell(q-vec3(-.4,-.4,s*5.2),vec3(1.2,1.8,.9)),SKIN));r=U(r,vec2(torus((q-vec3(5.4,.9,s*2.2)).zyx,1.7,.28),GOLD));}
  float b=ell(q-vec3(3.6,-5.4-TALK*.5,0),vec3(3.4,4.8,4.));b=smin(b,cone2(q,vec3(4.,-8.,0),vec3(6.6+sin(PH)*.5,-19.,.4),3.2,.9),2.);b+=sin(q.z*3.+q.y*.5)*.25;r=U(r,vec2(b*.8,WAX));r=U(r,vec2(ell(q-vec3(-2.6,-2.6,0),vec3(3.6,3.6,5.6)),WAX));}
 // rouleau et plume
 {vec3 q=p-vec3(12.,22.8,0);q.xy=rot(.16)*q.xy;float d=max(abs(q.y+smoothstep(4.,9.,q.x)*(q.x-4.)*.9)-.45,max(abs(q.z)-4.6,abs(q.x-2.)-8.));r=U(r,vec2(d*.6,WAX));r=U(r,vec2(max(length(q.xy-vec2(-6.,.8))-1.5,abs(q.z)-5.4),BONE));}
 {vec3 h=vec3(12.+sin(PH*3.)*1.4*WRITE,26.+(1.-WRITE)*5.,3.6),e=vec3(3.,25.,10.);r=U(r,vec2(cone2(p,vec3(-2.,31.,7.),e,3.4,2.8),CLOAK));r=U(r,vec2(cone2(p,e,h-vec3(2.,0,0),3.,2.2),CLOAK));r=U(r,vec2(length(p-h)-1.9,SKIN));vec3 a=h+vec3(1.6,-2.4,0),b=h+vec3(-3.,9.,1.);r=U(r,vec2(caps(p,a,b,.3),WAX));r=U(r,vec2(max(cone2(p,mix(a,b,.45),b+vec3(-1.6,4.,0),1.5,.2),abs(dot(p-h,vec3(0,0,1)))-1.4),WAX));}
 {vec3 h=vec3(8.,23.4,-4.),e=vec3(2.,25.,-9.);r=U(r,vec2(cone2(p,vec3(-2.,31.,-7.),e,3.4,2.8),CLOAK));r=U(r,vec2(cone2(p,e,h,2.8,2.),CLOAK));}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==WAX){L=L*.8+.2;if(p.y<19.&&fract(p.y*1.3)<.4)L-=.16;if(n.y>.6&&p.y>18.&&p.y<27.&&fract(p.x*.7)<.35&&noise(p*2.)>.35)L-=.4;}if(m==CLOAK)L=L*.95+.06;if(m==RED)L+=(noise(p*vec3(.9,.3,.9))-.5)*.2;if(m==SKIN)L=L*.8+.2;}`,
};
const pen = (o) => ({ params: [o.ph ?? 0, o.nod ?? 0.34, o.write ?? 1, o.look ?? 0, o.talk ?? 0] });
scribe.sheet = { w: 60, h: 58, ox: 28, oy: 52, ramps: { 20: ramp('3a1f2a 7a4a44 b8806a e6b890 fbe2c0'), 8: ramp('0a0a16 1c1e34 31385a 4e5c82 7e8cac') } };
scribe.anims = {
  idle: { fps: 7, loop: true, frames: range(10, (t) => pen({ ph: t * TAU, write: t < 0.8 ? 1 : 0.4, nod: 0.34 + Math.sin(t * TAU) * 0.03 })) },
  talk: { fps: 7, loop: true, frames: range(6, (t) => pen({ ph: 0.6, write: 0, nod: 0.02 + Math.sin(t * TAU) * 0.08, look: -0.2, talk: 0.5 + Math.sin(t * TAU * 2) * 0.5 })) },
};

// ------------------------------------------------------------------ L'Enfant : une capuche trop grande, et pas d'ombre
const enfant = {
  name: 'enfant', yaw: 0.7, pitch: 0.1,
  glsl: /* glsl */`
#define PH uP[0]
#define TILT uP[1]
#define HAND uP[2]
#define SWAY uP[3]
vec2 map(vec3 p){vec2 r=vec2(1e3,0);p.x+=SWAY*p.y*.04;
 for(float s=-1.;s<2.;s+=2.){r=U(r,vec2(cone2(p,vec3(0,9.,s*2.4),vec3(.4,2.,s*2.6),1.5,1.3),SKIN));r=U(r,vec2(ell(p-vec3(1.4,.9,s*2.7),vec3(2.6,1.1,1.5)),SKIN));}
 // manteau du roi, taillé pour un adulte
 {float t=clamp((25.-p.y)/19.,0.,1.),a=atan(p.z,p.x);float w=mix(3.8,8.6,pow(t,.8))+sin(a*7.+PH*.4)*.5*t;float d=max(length(p.xz)-w,max(p.y-25.,5.+sin(a*5.)*1.2-p.y));r=U(r,vec2(d*.65,CLOAK));r=U(r,vec2(max(abs(length(p.xz)-w)-.5,abs(p.y-6.8-sin(a*5.)*1.2)-.8)*.6,GOLD));}
 // capuche
 {vec3 q=p-vec3(.4,30.,0);q.xy=rot(TILT)*q.xy;float d=ell(q,vec3(7.6,8.2,7.6));d=smin(d,cone2(q,vec3(-2.,5.,0),vec3(-9.,9.+sin(PH)*.6,0),4.6,.8),3.);d=max(d,-ell(q-vec3(6.4,-1.2,0),vec3(6.2,5.8,5.4)));r=U(r,vec2(d*.85,CLOAK));r=U(r,vec2(max(abs(ell(q-vec3(6.4,-1.2,0),vec3(6.4,6.,5.6)))-.6,abs(ell(q,vec3(7.6,8.2,7.6)))-.9)*.8,GOLD));
  r=U(r,vec2(ell(q-vec3(1.2,-1.,0),vec3(4.8,5.2,4.8)),VOID));for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(ell(q-vec3(5.2,-.8,s*2.),vec3(1.,1.5,1.)),EYE));}
 for(float s=-1.;s<2.;s+=2.){vec3 h=s>0.?mix(vec3(4.4,12.,7.4),vec3(9.4,22.,6.),HAND):vec3(3.4,12.,-7.);r=U(r,vec2(cone2(p,vec3(0,22.,s*3.6),h,2.2,2.9),CLOAK));r=U(r,vec2(length(p-h-vec3(.8,-1.6+HAND*2.,0))-1.4,SKIN));}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==CLOAK)L=L*1.05+.06;if(m==SKIN)L=L*.6+.4;if(m==EYE)L=.95;}`,
};
const child = (o) => ({ params: [o.ph ?? 0, o.tilt ?? 0, o.hand ?? 0, o.sway ?? 0] });
enfant.sheet = { w: 40, h: 58, ox: 19, oy: 52, ramps: { 8: ramp('10081a 260f30 48193e 74284a a84850 e08a68'), 20: ramp('54506a 9a98aa d6d4d4 fffdf4') } };
enfant.anims = {
  idle: { fps: 6, loop: true, frames: range(8, (t) => child({ ph: t * TAU, tilt: Math.sin(t * TAU) * 0.05, sway: Math.sin(t * TAU) })) },
  talk: { fps: 6, loop: true, frames: range(6, (t) => child({ ph: t * TAU, tilt: 0.2 + Math.sin(t * TAU) * 0.06, hand: 0.7 + Math.sin(t * TAU) * 0.3 })) },
};

// ------------------------------------------------------------------ Le Passeur : on ne voit de lui que le chapeau
const passeur = {
  name: 'passeur', yaw: 0.44, pitch: 0.08,
  glsl: /* glsl */`
#define PH uP[0]
#define ROW uP[1]
#define NOD uP[2]
#define FL uP[3]
vec2 map(vec3 p){vec2 r=vec2(1e3,0);p.y-=sin(PH)*.8;p.xy=rot(sin(PH+.8)*.02)*p.xy;
 // barque : une demi-cosse aux proues hautes
 {vec3 q=p-vec3(0,8.,0);float u=q.x/46.;float up=pow(abs(u),3.)*15.;float w=9.6*sqrt(max(0.,1.-u*u))+.4;float h=7.4;vec3 c=vec3(q.x*.12,q.y-up,q.z);float d=max(length(c.yz*vec2(w/h,1.))-w,c.y);d=max(d,-max(length(c.yz*vec2((w-1.6)/(h-1.4),1.))-w+1.6,-9.));d=max(d,abs(q.x)-46.);r=U(r,vec2(d*.55,WOOD));r=U(r,vec2(max(abs(length(vec2(c.z,0))-w)-.9,max(abs(c.y)-.8,abs(q.x)-46.))*.55,BRONZE));for(int i=0;i<3;i++){float x=float(i)*20.-20.;r=U(r,vec2(rbox(q-vec3(x,-2.6,0),vec3(1.8,.6,8.4),.2),BOOT));}
  r=U(r,vec2(torus(q-vec3(-46.,18.,0),3.,1.),BRONZE));r=U(r,vec2(cone2(q,vec3(44.,13.,0),vec3(50.,25.,0),1.6,.8),WOOD));}
 // manteau long, col relevé
 {vec3 q=p-vec3(-9.,6.,0);float t=clamp(1.-q.y/50.,0.,1.),a=atan(q.z,q.x);q.x-=(1.-t)*(1.-t)*5.;float w=mix(4.6,9.4,pow(t,.9))+sin(a*7.+PH)*.6*t;float d=max(length(q.xz)-w,max(q.y-50.,-q.y));r=U(r,vec2(d*.7,CLOAK));for(int i=0;i<4;i++)r=U(r,vec2(length(q-vec3(w*.96,42.-float(i)*7.,2.4))-.9,GOLD));
  float c=abs(length(q.xz-vec2(-.6,0))-6.8)-.8;c=max(c,abs(q.y-52.-max(0.,-q.x)*.4)-5.);c=max(c,q.x-3.6);r=U(r,vec2(c*.8,CLOAK));}
 // tête : l'ombre, une barbe de brume, un chapeau immense
 {vec3 q=p-vec3(-2.4,63.,0);q.xy=rot(-NOD)*q.xy;r=U(r,vec2(ell(q,vec3(4.6,5.6,4.6)),VOID));for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(length(q-vec3(4.2,1.,s*1.8))-.8,EYE));r=U(r,vec2(cone2(q,vec3(2.8,-3.6,0),vec3(4.6,-12.,sin(PH)*.8),2.6,.5),WAX));
  vec3 h=q-vec3(-.4,4.4,0);float l=length(h.xz);r=U(r,vec2(max(l-15.,abs(h.y+l*l*.018-1.)-.8)*.7,BOOT));r=U(r,vec2(cone2(h,vec3(0,0,0),vec3(-3.4,17.,0),6.6,3.),BOOT));r=U(r,vec2(cone2(h,vec3(-3.4,17.,0),vec3(-9.,20.,1.),3.,1.),BOOT));r=U(r,vec2(max(abs(length(h.xz+vec2(.5,0))-6.6)-.7,abs(h.y-3.)-1.3)*.8,RED));}
 // perche et lanterne
 {vec3 g=vec3(6.+ROW*3.,38.,6.),t=vec3(13.+ROW*4.,84.,7.),b=vec3(-6.-ROW*4.,-2.,14.);r=U(r,vec2(caps(p,b,t,.9),WOOD));vec3 e=mix(vec3(-4.,50.,6.),g,.55)-vec3(1.,5.,-3.);r=U(r,vec2(cone2(p,vec3(-5.,52.,5.6),e,3.2,3.),CLOAK));r=U(r,vec2(cone2(p,e,g-vec3(1.4,0,0),3.,2.6),CLOAK));r=U(r,vec2(length(p-g)-2.1,SKIN));
  vec3 k=t+vec3(9.,1.,0);r=U(r,vec2(caps(p,t-vec3(1.,3.,0),k,.7),IRON));vec3 l=p-k+vec3(sin(PH*1.)*.8,9.,0);r=U(r,vec2(caps(l,vec3(0,8.,0),vec3(0,4.,0),.3),IRON));r=U(r,vec2(ell(l,vec3(2.4,3.*FL,2.4)),FLAMEM));r=U(r,vec2(max(cyl(l-vec3(0,4.4,0),3.4,.7),-9.),BRONZE));r=U(r,vec2(cyl(l+vec3(0,4.,0),3.2,.7),BRONZE));for(int i=0;i<4;i++){float a=float(i)*1.571+.7;r=U(r,vec2(caps(l,vec3(cos(a)*3.,-4.,sin(a)*3.),vec3(cos(a)*3.,4.4,sin(a)*3.),.4),BRONZE));}}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==WOOD)L+=(noise(p*vec3(.15,1.4,1.4))-.5)*.34;if(m==CLOAK)L=L*.95+.06+(noise(p*vec3(.8,.12,.8))-.5)*.2;if(m==WAX)L=L*.7+.2;if(m==BOOT)L=L*1.05+.04;}`,
};
const oar = (o) => ({ params: [o.ph ?? 0, o.row ?? 0, o.nod ?? 0.06, o.fl ?? 1] });
passeur.sheet = { w: 116, h: 108, ox: 56, oy: 98, ramps: { 8: ramp('07091a 121a34 1e3050 33526c 5c8290 9cc0b8'), 16: ramp('0a0812 1c1626 342a3a 584a54 8a7a78') } };
passeur.anims = {
  idle: { fps: 7, loop: true, frames: range(10, (t) => oar({ ph: t * TAU, row: Math.sin(t * TAU) * 0.3, fl: 1 + Math.sin(t * TAU * 3) * 0.12 })) },
  talk: { fps: 7, loop: true, frames: range(8, (t) => oar({ ph: t * TAU, nod: 0.16 + Math.sin(t * TAU * 2) * 0.08, fl: 1 + Math.sin(t * TAU * 3) * 0.12 })) },
};

// ------------------------------------------------------------------ Dame Mitaine : une mite qui vend des vêtements. Personne n'ose le lui dire.
const mitaine = {
  name: 'mitaine', yaw: 0.62, pitch: 0.12,
  glsl: /* glsl */`
#define PH uP[0]
#define KNIT uP[1]
#define NOD uP[2]
#define FLAP uP[3]
#define LOOK uP[4]
#define FUR 17.
#define WING 19.
#define SILK 10.
float fluff(vec3 p,float k){return (noise(p*.9)-.5)*1.5*k+(noise(p*2.1)-.5)*.9*k;}
vec2 map(vec3 p){vec2 r=vec2(1e3,0);p.y-=sin(PH)*.3;
 // pattes, dans deux paires de chaussons dépareillés
 for(float s=-1.;s<2.;s+=2.){r=U(r,vec2(ell(p-vec3(4.6,2.,s*5.),vec3(5.,2.4,3.)),s>0.?RED:VERDI));r=U(r,vec2(length(p-vec3(8.8,3.2,s*5.))-1.2,FUR));}
 // un corps de brioche
 {float d=ell(p-vec3(-1.,16.+sin(PH)*.3,0),vec3(11.4,14.,11.));d=smin(d,ell(p-vec3(0,27.,0),vec3(8.4,8.,8.4)),4.);r=U(r,vec2((d+fluff(p,.7))*.7,FUR));}
 // les ailes, portées comme un châle
 for(float s=-1.;s<2.;s+=2.){vec3 q=p-vec3(-1.5,32.,s*6.6);q.yz=rot(-s*(.24+FLAP*.35))*q.yz;q.xy=rot(.12)*q.xy;float t=clamp(-q.y/30.,0.,1.);float w=mix(4.6,12.6,pow(t,.8))-smoothstep(.8,1.,t)*4.;w+=sin(q.x*1.1+1.)*.5*t;
  float d=max(max(abs(q.z-s*4.6*sin(t*2.4))-1.,abs(q.x+1.-t*2.)-w),max(q.y-1.,-q.y-29.5+abs(q.x)*.16));r=U(r,vec2(d*.6,WING));}
 // collerette
 {vec3 q=p-vec3(.4,33.6,0);float a=atan(q.z,q.x);r=U(r,vec2((ell(q,vec3(10.4,5.4,10.8))+fluff(p,1.2)+sin(a*11.)*.4)*.7,WAX));}
 // tête
 {vec3 q=p-vec3(1.6,42.6,0);q.xz=rot(LOOK)*q.xz;q.xy=rot(-NOD)*q.xy;r=U(r,vec2((ell(q,vec3(8.2,7.4,8.6))+fluff(q,.4))*.8,FUR));
  for(float s=-1.;s<2.;s+=2.){r=U(r,vec2(ell(q-vec3(5.2,.8,s*4.6),vec3(3.5,4.,3.5)),VOID));r=U(r,vec2(ell(q-vec3(6.6,-3.6,s*4.6),vec3(1.3,.9,1.5)),ROSE));
   for(int i=0;i<6;i++){float k=float(i)/6.,k2=k+.167;vec3 u=vec3(3.+k*k*6.,6.+k*15.-k*k*4.,s*(3.+k*13.+sin(PH+k*2.)*.6)),v=vec3(3.+k2*k2*6.,6.+k2*15.-k2*k2*4.,s*(3.+k2*13.+sin(PH+k2*2.)*.6));r=U(r,vec2(caps(q,u,v,.8),BOOT));if(i>0){float l=5.6*(1.2-k);r=U(r,vec2(cone2(q,v,v+vec3(-.6,l,-s*l*.25),.9,.5),SILK));r=U(r,vec2(cone2(q,v,v+vec3(.6,-l*.6,s*l*.7),.9,.5),SILK));}}}
  r=U(r,vec2(ell(q-vec3(8.,-2.8,0),vec3(1.1,.8,1.2)),BOOT));
  // un dé à coudre en guise de chapeau, une aiguille plantée dedans
  vec3 h=q-vec3(-3.,7.2,0.);h.xy=rot(-.24)*h.xy;h.yz=rot(-.16)*h.yz;float t=clamp(h.y/8.,0.,1.);r=U(r,vec2(max(length(h.xz)-4.9+t*1.3,abs(h.y-3.4)-4.2)*.85,IRON));r=U(r,vec2(max(length(h.xz)-5.7,abs(h.y+.2)-.8)*.8,GOLD));r=U(r,vec2(caps(h,vec3(-1.,8.,0),vec3(3.4,14.4,2.),.42),IRON));r=U(r,vec2(length(h-vec3(3.4,14.4,2.))-1.1,RED));}
 // le tricot : quatre pattes, deux aiguilles, et une écharpe qui n'en finit pas
 {float k=sin(KNIT)*1.1;vec3 a=vec3(13.,24.+k,3.6),b=vec3(13.4,24.-k,-3.2);
  r=U(r,vec2(cone2(p,vec3(3.,29.,8.),a,2.,1.4),BOOT));r=U(r,vec2(cone2(p,vec3(3.,29.,-8.),b,2.,1.4),BOOT));r=U(r,vec2(length(p-a)-1.7,FUR));r=U(r,vec2(length(p-b)-1.7,FUR));
  r=U(r,vec2(caps(p,a+vec3(-1.,-2.,1.4),a+vec3(5.4,7.4,-6.),.5),GOLD));r=U(r,vec2(caps(p,b+vec3(-1.,-2.,-1.4),b+vec3(5.4,7.4,6.),.5),GOLD));r=U(r,vec2(length(p-a-vec3(-1.,-2.,1.4))-1.,GOLD));r=U(r,vec2(length(p-b-vec3(-1.,-2.,-1.4))-1.,GOLD));
  vec3 q=p-vec3(15.4,26.,0);float down=clamp(-q.y/23.,0.,1.);q.x-=sin(down*3.+.4)*2.4-.8;float d=max(max(abs(q.x)-.9,abs(q.z+sin(q.y*.3+PH)*.4)-4.2),max(q.y-1.4,-q.y-23.6));r=U(r,vec2(d*.6,RED));
  vec3 f=p-vec3(18.6,2.,0);r=U(r,vec2(max(ell(f,vec3(7.6,1.7,5.4)),-20.)+sin(f.x*1.4)*.25,RED));
  vec3 y=p-vec3(21.,3.4,9.);r=U(r,vec2(length(y)-3.6+abs(sin(y.x*1.6+y.y*1.1+y.z))*.35,VERDI));}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){
 if(m==FUR){L=L*.85+.12+(noise(p*vec3(1.2,.6,1.2))-.5)*.2;}
 if(m==WAX&&p.y>27.)L=L*.75+.26;
 if(m==WING){float y=p.y,x=p.x;L=L*.8+.1;vec2 e=vec2(x-1.5,y-12.);float l=length(e*vec2(1.,1.1));if(l<1.7)L=.95;else if(l<3.2)L=.12;else if(l<4.6)L=.78;else if(fract(y*.17+sin(x*.35)*.35)<.32)L+=.22;if(y<5.6)L-=.2;}
 if(m==RED){float u=p.x<17.2&&p.y>4.?p.y:p.x;L=L*.7+.32+(fract(u*.5)<.45?.1:-.06);if(fract(u*.125)<.26)m=WAX;}
 if(m==IRON&&p.y>44.&&fract(p.y*.7)<.4&&noise(p*2.4)>.5)L-=.25;}`,
};
const knits = (o) => ({ params: [o.ph ?? 0, o.knit ?? 0, o.nod ?? 0.14, o.flap ?? 0, o.look ?? 0], yaw: mitaine.yaw, blink: o.blink ?? 0, lid: o.lid ?? 0 });
mitaine.sheet = { w: 84, h: 86, ox: 36, oy: 78, ramps: { 17: ramp('2a1c30 5e4550 a48478 dcc09a f8e8c4 fffbea'), 19: ramp('1c1026 42203a 7c3648 b8623e e4a050 ffdc92'), 12: ramp('0a0616 1c1230') } };
mitaine.anims = {
  idle: { fps: 9, loop: true, frames: range(16, (t) => knits({ ph: t * TAU, knit: t * TAU * 4, nod: 0.16 + Math.sin(t * TAU) * 0.03, blink: t > 0.84 && t < 0.95 ? 1 : 0 })) },
  talk: { fps: 9, loop: true, frames: range(10, (t) => knits({ ph: t * TAU, knit: 0.6, nod: -0.02 + Math.sin(t * TAU * 2) * 0.1, flap: 0.5 + Math.sin(t * TAU * 2) * 0.5, look: -0.16 })) },
};
/** Deux étoiles dans chaque œil ; elle cligne lentement. */
mitaine.paint = (canvas, { params: [ph, , nod, , look], blink }) => {
  const ctx = canvas.getContext('2d'), { ox, oy } = mitaine.sheet, { yaw, pitch } = mitaine;
  for (const side of [-1, 1]) {
    // Même chemin que la sculpture : hochement, regard, puis angle de vue.
    const x0 = 8.2, y0 = 1.6, z0 = side * 4.8, c = Math.cos(nod), s = Math.sin(nod), x1 = x0 * c - y0 * s, y1 = x0 * s + y0 * c;
    const cl = Math.cos(look), sl = Math.sin(look), x2 = x1 * cl - z0 * sl, z2 = x1 * sl + z0 * cl, X = x2 + 1.6, Y = y1 + 42.6 + Math.sin(ph) * 0.3;
    const u = X * Math.cos(yaw) - z2 * Math.sin(yaw), depth = X * Math.sin(yaw) + z2 * Math.cos(yaw), v = Y * Math.cos(pitch) - depth * Math.sin(pitch);
    const px = Math.round(ox + u), py = Math.round(oy - v);
    if (blink) { const w = side > 0 ? 7 : 3, x = side > 0 ? px - 4 : px - 1; ctx.fillStyle = side > 0 ? '#dcc09a' : '#a48478'; ctx.fillRect(x, py - 3, w, 6); ctx.fillStyle = '#5e4550'; ctx.fillRect(x, py + 2, w, 1); } else { ctx.fillStyle = '#fffbea'; ctx.fillRect(px - 2, py - 2, 2, 2); ctx.fillStyle = '#ffb060'; ctx.fillRect(px + 1, py + 1, 1, 1); }
  }
};

export const FOLK = { scribe, enfant, passeur, mitaine };
