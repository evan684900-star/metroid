// Plans lointains des actes III et IV, périodiques en x comme les autres.
import { ramp } from './ramps.js';

const PER = /* glsl */`
#define PER 960.
float near0(float x,float c){return mod(x-c+PER*.5,PER)-PER*.5;}
float turnN(vec3 q){return noise(q);}
// Un relief qui se referme sur lui-même au bout de PER.
float loopy(float x,float k,float s){float a=x/PER*2.*PI;return noise(vec3(cos(a)*k+s,sin(a)*k,s*3.));}
`;
const HAZY = 'float depth=clamp((30.-p.z)/240.,0.,1.);';
/** Chevalement : la tour qui descend les hommes et remonte le charbon. */
const TOWER = /* glsl */`
float tower(vec3 p,float H,float s){p/=s;float d=1e3,t=clamp(p.y/H,0.,1.);for(float k=-1.;k<2.;k+=2.){d=min(d,cone2(p,vec3(k*22.,0,8.),vec3(k*8.,H,5.),2.6,2.));d=min(d,cone2(p,vec3(k*22.,0,-8.),vec3(k*8.,H,-5.),2.6,2.));}
 d=min(d,cone2(p,vec3(62.,0,0),vec3(10.,H-6.,0),3.,2.2));float y=mod(p.y,24.)-12.,w=mix(22.,8.,t);d=min(d,max(max(max(abs(y)-1.3,abs(p.x)-w),abs(abs(p.z)-7.)-1.4),p.y-H));vec2 q=vec2(p.x,y);d=min(d,max(abs(q.x*(12./w)-y)*.6-1.1,max(abs(p.x)-w,max(abs(p.z-7.)-1.3,p.y-H))));
 d=min(d,rbox(p-vec3(0,H+3.,0),vec3(17.,2.6,10.),.6));for(float k=-1.;k<2.;k+=2.){vec3 c=p-vec3(k*7.,H+17.,k*4.);float R=length(c.xy);d=min(d,max(abs(R-13.)-1.7,abs(c.z)-1.8));float a=atan(c.y,c.x),b=mod(a+PI/6.,PI/3.)-PI/6.;d=min(d,max(abs(R*sin(b))-.8,max(R-13.,abs(c.z)-.9)));}
 d=max(d,-p.y);return d*s;}
`;
const TERRACE = /* glsl */`
// Une rangée de maisons toutes pareilles : c'est la rue qui dit où l'on est.
float row(vec3 p,float cw,float H,out float part){float c=floor(p.x/cw),x=mod(p.x,cw)-cw*.5;part=0.;float d=max(max(abs(x)-cw*.5-.2,abs(p.z)-15.),max(-p.y,p.y-H))*.9;float t=abs(x)*.86+p.y-H-cw*.5*.86;d=min(d,max(max(t,-p.y+H-2.)*.74,abs(p.z)-15.));float r=max(max(abs(t-.6)*.76-1.7,-p.y+H-4.),abs(p.z)-17.);if(r<d){d=r;part=1.;}
 float ch=rbox(vec3(x-cw*.5,p.y-H-10.,p.z+2.),vec3(3.6,13.,3.6),.4);ch=min(ch,rbox(vec3(x+cw*.5,p.y-H-10.,p.z+2.),vec3(3.6,13.,3.6),.4));if(ch<d){d=ch;part=2.;}return d;}
`;


/** Les Corons, sous la neige ou un soir d'été : la même rue, `lit` à part. */
const CORONS_FAR = (lit, snow) => PER + TERRACE + TOWER + /* glsl */`
vec2 map(vec3 p){float d=1e3,m=25.,q;
 // les terrils, au bout du monde
 for(float i=0.;i<4.;i++){float c=i*240.+90.+hash(i)*70.,H=120.+hash(i+3.)*70.;vec3 k=vec3(near0(p.x,c),p.y,p.z+190.+i*8.);float t=length(k.xz*vec2(1.,1.4))*.86+k.y-H;d=min(d,(t*.7+(noise(k*.05)-.5)*8.));}
 d=min(d,tower(vec3(near0(p.x,330.),p.y,p.z+120.),132.,1.25));d=min(d,tower(vec3(-near0(p.x,790.),p.y,p.z+150.),110.,1.));
 for(float r=0.;r<3.;r++){float k=row(vec3(p.x+r*17.,p.y-10.-r*30.,p.z+8.+r*46.),r==1.?40.:48.,30.,q);if(k<d){d=k;m=q>.5&&q<1.5?24.:25.;}}
 d=min(d,p.y-12.-loopy(p.x,4.,2.)*6.);return vec2(d*.86,m);}
void surface(vec3 p,vec3 n,inout float m,inout float L){${HAZY}bool roof=m==24.;m=25.;L=L*mix(.6,.2,depth)+mix(.02,.44,depth)+(noise(p*.12)-.5)*.06;if(roof)L+=${snow};
 float r=p.z>-26.?0.:p.z>-72.?1.:2.;float X=p.x+r*17.,hw=r==1.?20.:24.;vec2 g=vec2(mod(X,hw)-hw*.5,p.y-27.-r*30.);if(!roof&&n.z>.7&&p.z<16.&&abs(g.x)<3.4&&abs(g.y)<4.6&&p.z>-120.){float id=hash(floor(X/hw)+r*50.);if(${lit}&&id>.24){m=AMBER;L=.6+.4*id;}else L*=.6;if(abs(g.x)<.6||abs(g.y)<.6)L*=.7;}
 if(p.y<16.+r*30.&&n.y>.6)L+=${snow}*.8;}`;
const CORONS_MID = (snow) => PER + TERRACE + /* glsl */`
vec2 map(vec3 p){float d=1e3,m=26.;
 // des clôtures, des poteaux, du linge oublié
 float x=mod(p.x,12.)-6.;d=min(d,max(max(abs(x)-3.2,abs(p.z-14.)-1.),p.y-24.-hash(mod(floor(p.x/12.),80.))*7.));d=min(d,max(abs(p.y-19.)-1.4,abs(p.z-16.)-1.));
 for(float i=0.;i<5.;i++){float c=i*192.+60.+hash(i)*40.;vec3 q=vec3(near0(p.x,c),p.y,p.z+4.);float h=126.+hash(i+2.)*30.;d=min(d,cone2(q,vec3(0,0,0),vec3(0,h,0),2.8,1.9));d=min(d,rbox(q-vec3(0,h-10.,0),vec3(13.,1.4,1.6),.3));d=min(d,rbox(q-vec3(0,h-20.,0),vec3(10.,1.2,1.6),.3));for(float s=-1.;s<2.;s+=2.)d=min(d,length(vec3(abs(q.x)-10.,q.y-h+7.,q.z))-1.8);
  float j=mod(i+1.,5.),c2=j*192.+60.+hash(j)*40.,h2=126.+hash(j+2.)*30.,span=mod(c2-c+PER,PER),f=clamp(q.x/span,0.,1.);float y=mix(h,h2,f)-8.-sin(f*PI)*14.;d=min(d,max(max(abs(p.y-y)-.7,abs(p.z+4.)-.7),max(-q.x,q.x-span)));d=min(d,max(max(abs(p.y-y+11.)-.6,abs(p.z+4.)-.7),max(-q.x,q.x-span)));}
 float g=p.y-9.-loopy(p.x,6.,5.)*9.;if(g<d){d=g;m=24.;}return vec2(d*.8,m);}
void surface(vec3 p,vec3 n,inout float m,inout float L){bool ground=m==24.;m=26.;L=L*.66+.03+(noise(vec3(p.x*.3,p.y*.06,p.z*.3))-.5)*.14;if(ground||(n.y>.7&&${snow}))L+=${snow}?.44:.06;}`;

export const SAGA_BACKDROPS = [
  // ------------------------------------------------------------------------ La Fosse 13
  { name: 'fosse-far', yaw: 0, pitch: 0.03, glsl: PER + TOWER + /* glsl */`
vec2 map(vec3 p){float d=1e3;for(float i=0.;i<4.;i++){float c=i*240.+100.+hash(i)*80.,s=1.1+hash(i+3.)*.6;d=min(d,tower(vec3((hash(i)>.5?1.:-1.)*near0(p.x,c),p.y,p.z+50.+i*34.),104.+hash(i+5.)*30.,s));}
 // les passerelles d'une tour à l'autre
 for(float i=0.;i<3.;i++){float y=54.+i*62.;d=min(d,max(rbox(vec3(0,p.y-y,p.z+70.+i*26.),vec3(1e3,2.4,8.),.3),-1e3));d=min(d,max(max(abs(mod(p.x+i*13.,16.)-8.)-.9,abs(p.y-y-6.)-6.),abs(p.z+63.+i*26.)-.9));d=min(d,max(abs(p.y-y-12.)-.9,abs(p.z+63.+i*26.)-.9));}
 d=min(d,(p.y-18.-loopy(p.x,5.,3.)*46.*smoothstep(-20.,-150.,p.z))*.6);return vec2(d*.8,25.);}
void surface(vec3 p,vec3 n,inout float m,inout float L){${HAZY}L=L*mix(.7,.2,depth)+mix(0.,.4,depth)+smoothstep(100.,0.,p.y)*.18+(noise(p*.1)-.5)*.08;
 // treize lampes, très loin, dont une seule brille
 float c=floor(p.x/74.);vec2 g=vec2(mod(p.x,74.)-37.,p.y-60.);if(length(g)<1.6&&c<12.5&&n.z>.1){m=AMBER;L=c==7.?1.:.25;}}`,
    bakes: { 'fosse-far': { w: 960, h: 300, ox: 0, oy: 292, outline: false, rough: 0.75, ss: 3, seed: 6, ramps: { 25: ramp('0a0c14 131824 1f2736 2f3b4c 455566 62747f 88979a b4bab0 e0dcc4'), 22: ramp('4a2c18 a86428 ffc860 fff6d0') } } } },

  { name: 'fosse-mid', yaw: 0, pitch: 0.04, glsl: PER + /* glsl */`
vec2 map(vec3 p){float d=1e3;for(float i=0.;i<4.;i++){float c=i*240.+60.+hash(i)*50.,W=60.+hash(i+2.)*26.,H=130.+hash(i+4.)*60.;vec3 q=vec3(near0(p.x,c),p.y,p.z+i*4.);float n=(noise(vec3(q.x*.1+i*5.,p.y*.05,q.z*.1))-.5)*4.;
  for(float s=-1.;s<2.;s+=2.){d=min(d,cone2(q,vec3(s*(W+8.),0,0),vec3(s*W,H,0),8.,6.6)+n);d=min(d,cone2(q,vec3(s*W,H-34.,0),vec3(s*(W-30.),H,0),4.4,4.)+n);}d=min(d,max(length(q.yz-vec2(H+4.,0))-7.4+n,abs(q.x)-W-14.));
  d=min(d,max(length(q.xz-vec2(-W*.3,8.))-1.4,-q.y+H*.56));vec3 l=q-vec3(-W*.3,H*.52,8.);d=min(d,cyl(l,5.,7.));d=min(d,torus(l-vec3(0,10.,0),4.,.9));}
 // des tuyaux courent d'un bout à l'autre : c'est par là qu'on entendait frapper
 d=min(d,length(vec2(p.y-36.,p.z+14.))-6.);d=min(d,max(length(vec2(p.y-36.,p.z+14.))-8.6,abs(mod(p.x,80.)-40.)-3.4));d=min(d,length(vec2(p.y-52.,p.z+18.))-3.4);
 d=min(d,(p.y-14.-loopy(p.x,9.,7.)*24.)*.7);return vec2(d*.82,26.);}
void surface(vec3 p,vec3 n,inout float m,inout float L){L=L*.7+.02+smoothstep(80.,0.,p.y)*.16+(noise(vec3(p.x*.5,p.y*.08,p.z*.5))-.5)*.16;if(abs(p.y-36.)<9.&&p.z<-4.&&p.z>-26.&&fbm(p*vec3(.05,.2,.2))>.55){m=BRONZE;L*=.8;}for(float i=0.;i<4.;i++){float c=i*240.+60.+hash(i)*50.,W=60.+hash(i+2.)*26.,H=130.+hash(i+4.)*60.;vec2 q=vec2(near0(p.x,c)+W*.3,p.y-H*.52);if(abs(q.x)<3.4&&abs(q.y)<4.6&&p.z>i*-4.+8.){m=AMBER;L=i==2.?.95:.2;}}}`,
    bakes: { 'fosse-mid': { w: 960, h: 300, ox: 0, oy: 292, outline: true, rough: 0.7, ss: 3, seed: 4, ramps: { 26: ramp('06070c 0d1018 181d28 272f3e 3c4858 586873 80908f'), 4: ramp('0e0809 24120f 40221a 6a3a24 98592e c08a4c'), 22: ramp('3a2416 6e4424 ffc860 fff6d0') } } } },

  { name: 'fosse-near', yaw: 0, pitch: 0, glsl: PER + /* glsl */`
vec2 map(vec3 p){float X=mod(p.x,PER),d=1e3;for(float i=0.;i<3.;i++){float c=i<1.?140.:i<2.?500.:812.,w=i<1.?11.:i<2.?15.:9.;float n=sin(p.y/192.*2.*PI*2.+i*2.)*1.4;d=min(d,length(vec2(X-c-n,p.z))-w);d=min(d,max(length(vec2(X-c-n,p.z))-w-2.,abs(mod(p.y+i*40.,96.)-48.)-3.));}
 for(float i=0.;i<2.;i++){vec3 q=vec3(X-(i<1.?300.:680.),mod(p.y+i*9.,16.)-8.,p.z);d=min(d,length(vec2(length(vec2(q.x,max(abs(q.y)-3.,0.)))-3.4,q.z))-1.3);d=min(d,length(vec2(length(vec2(q.z,max(abs(mod(p.y+i*9.+8.,16.)-8.)-3.,0.)))-3.4,q.x))-1.3);}return vec2(d*.8,27.);}
void surface(vec3 p,vec3 n,inout float m,inout float L){float Y=p.y/192.*2.*PI;L=L*.8+.02+(noise(vec3(p.x*.9,cos(Y)*2.,sin(Y)*2.))-.5)*.16;}`,
    bakes: { 'fosse-near': { w: 960, h: 192, ox: 0, oy: 192, outline: true, ss: 3, seed: 2, ramps: { 27: ramp('030408 07090f 0e121a 171d28 242c3a 364250') } } } },

  // ------------------------------------------------------------------------ La Mer Noire
  { name: 'mer-far', yaw: 0, pitch: 0.03, glsl: PER + TOWER + /* glsl */`
vec2 map(vec3 p){float d=1e3;for(float i=0.;i<5.;i++){float c=i*192.+70.+hash(i)*60.,H=150.+hash(i+3.)*120.;vec3 k=vec3(near0(p.x,c),p.y,p.z+40.+hash(i+6.)*140.);float t=length(k.xz*vec2(1.,1.3))*(1.15+hash(i+8.)*.35)+k.y-H;d=min(d,t*.62+(noise(k*.06+i)-.5)*12.+(noise(k*.2+i)-.5)*4.);}
 d=min(d,tower(vec3(near0(p.x,520.),p.y-20.,p.z+20.),118.,1.1));
 // la mer : de longues vagues qui ne retombent pas
 for(float r=0.;r<3.;r++)d=min(d,(p.y-20.-r*13.-abs(sin(p.x/PER*PI*(9.-r*2.)+r*1.7))*(13.-r*2.)+ (p.z+10.+r*50.)*.16)*.6);return vec2(d,25.);}
void surface(vec3 p,vec3 n,inout float m,inout float L){${HAZY}float raw=L;L=L*mix(.7,.24,depth)+mix(0.,.34,depth)+(noise(p*.16)-.5)*.1;float a=p.x/PER*2.*PI;float v=abs(noise(vec3(cos(a)*9.+p.z*.02,p.y*.045,sin(a)*9.))-.5),q=noise(vec3(cos(a)*3.,p.y*.012,sin(a)*3.));if(v<(q-.52)*.12&&p.y>74.){m=AMBER;L=.9-v*22.+raw*.2;}}`,
    bakes: { 'mer-far': { w: 960, h: 300, ox: 0, oy: 292, outline: false, rough: 0.8, ss: 3, seed: 9, ramps: { 25: ramp('0c0a14 17131f 261f2e 3a3042 554759 77666f 9c8883 c4ad98 ecd8b4'), 22: ramp('5a1c1c b8401c ff8a34 ffe08a') } } } },

  { name: 'mer-mid', yaw: 0, pitch: 0.05, glsl: PER + TOWER + /* glsl */`
vec2 map(vec3 p){float d=1e3;for(float r=0.;r<3.;r++){float x=p.x/PER*2.*PI;float y=16.+r*17.+sin(x*(5.-r)+r*2.)*13.+sin(x*(9.+r)+r)*6.;float n=noise(vec3(cos(x)*30.,p.y*.14+sin(x)*30.,p.z*.14))*6.;d=min(d,(p.y-y+n+(p.z-20.+r*30.)*.3)*.6);}
 for(float i=0.;i<4.;i++){float c=i*240.+130.+hash(i)*60.;vec3 q=vec3(near0(p.x,c),p.y-54.,p.z-6.);q.xy=rot((hash(i+3.)-.5)*1.1)*q.xy;d=min(d,rbox(q,vec3(3.,44.+hash(i)*30.,3.),.5));d=min(d,rbox(q-vec3(8.,24.,0),vec3(12.,2.,2.4),.4));}
 // une roue à demi avalée
 {vec3 q=vec3(near0(p.x,610.),p.y-66.,p.z-10.);q.xy=rot(.3)*q.xy;float R=length(q.xy);d=min(d,max(abs(R-52.)-4.,abs(q.z)-4.));float a=atan(q.y,q.x),b=mod(a+PI/8.,PI/4.)-PI/8.;d=min(d,max(abs(R*sin(b))-1.8,max(R-52.,abs(q.z)-2.)));}
 return vec2(d,26.);}
void surface(vec3 p,vec3 n,inout float m,inout float L){L=L*.72+.01+(noise(p*.3)-.5)*.2;float a=p.x/PER*2.*PI;float v=abs(noise(vec3(cos(a)*16.,p.y*.07,sin(a)*16.))-.5),q=noise(vec3(cos(a)*4.+3.,p.y*.02,sin(a)*4.));if(v<(q-.6)*.16&&p.y>20.){m=AMBER;L=.8-v*20.;}}`,
    bakes: { 'mer-mid': { w: 960, h: 300, ox: 0, oy: 292, outline: true, rough: 0.8, ss: 3, seed: 5, ramps: { 26: ramp('07060c 0f0c16 1b1724 2c2636 433a4a 625560 8a7a7c'), 22: ramp('4a1616 a03418 f07028 ffc868') } } } },

  // ------------------------------------------------------------------------ Les Corons
  { name: 'corons-far', yaw: 0, pitch: 0.05, glsl: CORONS_FAR('false', '.36'),
    bakes: { 'corons-far': { w: 960, h: 300, ox: 0, oy: 292, outline: false, rough: 0.72, ss: 3, seed: 7, ramps: { 25: ramp('141a30 1f2a46 31426a 4b6088 6b82a4 90a6be b6c6d4 d8e2e6 f6faf6'), 22: ramp('a05a28 e8a040 ffd880 fff8dc') } } } },
  { name: 'corons-mid', yaw: 0, pitch: 0.05, glsl: CORONS_MID('true'),
    bakes: { 'corons-mid': { w: 960, h: 300, ox: 0, oy: 292, outline: true, rough: 0.7, ss: 3, seed: 3, ramps: { 26: ramp('0b1020 141c32 22304c 38506f 5c7a96 90acc0 d4e4ea') } } } },
  { name: 'jadis-far', yaw: 0, pitch: 0.05, glsl: CORONS_FAR('true', '.06'),
    bakes: { 'jadis-far': { w: 960, h: 300, ox: 0, oy: 292, outline: false, rough: 0.72, ss: 3, seed: 7, ramps: { 25: ramp('2a1420 48202a 6e3434 984e3c c07448 dc9c60 f0c088 fbdeb0 fff6dc'), 22: ramp('d88a30 ffc050 ffe48c fffbe0') } } } },
  { name: 'jadis-mid', yaw: 0, pitch: 0.05, glsl: CORONS_MID('false'),
    bakes: { 'jadis-mid': { w: 960, h: 300, ox: 0, oy: 292, outline: true, rough: 0.7, ss: 3, seed: 3, ramps: { 26: ramp('1c0c14 32161c 522628 7c3e30 a8603c d08c54 f0c080') } } } },

  // ------------------------------------------------------------------------ Le Clocher
  { name: 'clocher-far', yaw: 0, pitch: 0.06, glsl: PER + TERRACE + TOWER + /* glsl */`
vec2 map(vec3 p){float d=1e3;
 // vu d'en haut : une mer de nuages, et ce qui en dépasse
 for(float r=0.;r<5.;r++){float a=p.x/PER*2.*PI;float y=36.+r*15.+(noise(vec3(cos(a)*6.+r*4.,r*3.,sin(a)*6.))-.5)*36.+(noise(vec3(cos(a)*16.+r,r,sin(a)*16.))-.5)*12.;d=min(d,(length(vec2(max(0.,p.y-y+10.),p.z+r*40.))-10.)*.6);}
 for(float i=0.;i<3.;i++){float c=i*320.+90.+hash(i)*90.;d=min(d,tower(vec3(near0(p.x,c),p.y-24.,p.z+60.+i*30.),92.+hash(i)*20.,.9));}
 for(float i=0.;i<3.;i++){float c=i*320.+250.+hash(i+4.)*60.;vec3 k=vec3(near0(p.x,c),p.y,p.z+180.);d=min(d,(length(k.xz)*.9+k.y-150.-hash(i)*40.)*.6);}
 return vec2(d*.9,25.);}
void surface(vec3 p,vec3 n,inout float m,inout float L){${HAZY}L=L*mix(.66,.24,depth)+mix(.2,.5,depth)+(noise(p*.05)-.5)*.1;}`,
    bakes: { 'clocher-far': { w: 960, h: 300, ox: 0, oy: 292, outline: false, rough: 0.7, ss: 3, seed: 8, ramps: { 25: ramp('1c1838 302650 50386a 7c4e7c ae6a80 d88e84 f2b790 fcdcac fffae0') } } } },
  { name: 'clocher-mid', yaw: 0, pitch: 0.03, glsl: PER + /* glsl */`
float bell(vec3 q,float R){float y=q.y/R;float w=R*mix(1.,.52,smoothstep(-.8,.5,y))+R*.14*smoothstep(-.6,-.95,y);return max(length(q.xz)-w,abs(q.y)-R*.96);}
vec2 map(vec3 p){float d=1e3,m=26.;for(float i=0.;i<5.;i++){float c=i*192.+20.;vec3 q=vec3(near0(p.x,c),p.y,p.z);d=min(d,rbox(q-vec3(0,150.,0),vec3(9.,170.,9.),1.));for(float s=-1.;s<2.;s+=2.){d=min(d,caps(q,vec3(0,150.,0),vec3(s*60.,212.,0),6.));d=min(d,caps(q,vec3(0,24.,0),vec3(s*60.,86.,0),6.));}}
 d=min(d,rbox(vec3(0,p.y-218.,p.z),vec3(1e3,8.,9.),1.));d=min(d,rbox(vec3(0,p.y-92.,p.z),vec3(1e3,7.,8.),1.));d=min(d,p.y-12.);
 for(float i=0.;i<5.;i++){if(i==3.)continue;float c=i*192.+116.,R=22.+hash(i+2.)*15.;vec3 q=vec3(near0(p.x,c),p.y-(i==1.||i==4.?58.:176.)-hash(i)*10.,p.z-6.);q.xy=rot((hash(i+7.)-.5)*.5)*q.xy;float b=bell(q,R);if(b<d){d=b;m=BRONZE;}d=min(d,max(length(q.xz)-1.8,abs(q.y-R-10.)-12.));float k=length(q+vec3(0,R+2.,0))-R*.2;if(k<d){d=k;m=26.;}}return vec2(d*.86,m);}
void surface(vec3 p,vec3 n,inout float m,inout float L){L=L*.72+.03+(noise(vec3(p.x*.2,p.y*.12,p.z*.3))-.5)*.14;if(m==BRONZE){L+=.06;if(noise(vec3(p.x*.1,p.y*.04,p.z*.1))>.62)m=VERDI;}}`,
    bakes: { 'clocher-mid': { w: 960, h: 300, ox: 0, oy: 292, outline: true, rough: 0.7, ss: 3, seed: 4, ramps: { 26: ramp('130a18 221226 3a2034 5c3644 865452 b07e66 dcb488'), 4: ramp('1a0c16 3a1c22 6a3626 a05e30 d09448 f8d484'), 5: ramp('141a28 223844 3a6060 64908a a4c8ac') } } } },

  // ------------------------------------------------------------------------ Le Quartier Muré
  { name: 'mure-far', yaw: 0, pitch: 0.02, glsl: PER + /* glsl */`
vec2 map(vec3 p){float cw=160.,c=floor(p.x/cw),x=mod(p.x,cw)-cw*.5,id=mod(c,6.);float d=-(p.z+30.);d=1e3;
 // des galeries, l'une derrière l'autre, dont on a fermé le bout
 for(float r=0.;r<4.;r++){float X=mod(p.x+r*37.,cw)-cw*.5,W=52.-r*6.,H=150.-r*12.,Y=20.+r*12.,Z=-26.-r*46.;float a=p.y>Y+H-W?length(vec2(X,p.y-(Y+H-W)))-W:abs(X)-W;float wall=max(abs(p.z-Z)-5.,-max(a,-p.y+Y));d=min(d,wall);d=min(d,max(max(abs(a-3.)-4.,abs(p.z-Z-3.)-5.),-p.y+Y));}
 d=min(d,abs(p.z+206.)-3.);d=min(d,p.y-18.);return vec2(d*.9,25.);}
void surface(vec3 p,vec3 n,inout float m,inout float L){${HAZY}L=L*mix(.6,.2,depth)+mix(.03,.34,depth)+(noise(p*.14)-.5)*.1;if(p.z<-196.){float r=floor(p.y/7.);L=.44+(noise(vec3(floor(p.x/16.+mod(r,2.)*.5),r,2.))-.5)*.14;if(fract(p.y/7.)<.2||fract(p.x/16.+mod(r,2.)*.5)<.09)L-=.1;}else{float r=floor(p.y/9.);if(fract(p.y/9.)<.14||fract(p.x/20.+mod(r,2.)*.5)<.06)L-=.06;}}`,
    bakes: { 'mure-far': { w: 960, h: 300, ox: 0, oy: 292, outline: false, rough: 0.75, ss: 3, seed: 5, ramps: { 25: ramp('0c0b0e 171518 262225 3a3434 544c46 746a5c 989078 c0b898 e8e2be') } } } },
  { name: 'mure-mid', yaw: 0, pitch: 0.03, glsl: PER + /* glsl */`
vec2 map(vec3 p){float d=1e3;for(float i=0.;i<4.;i++){float c=i*240.+80.+hash(i)*40.,W=54.+hash(i+3.)*16.,H=150.+hash(i+5.)*40.;vec3 q=vec3(near0(p.x,c),p.y,p.z);float a=q.y>H-W?length(q.xy-vec2(0,H-W))-W:abs(q.x)-W;d=min(d,max(abs(a-7.)-8.,abs(q.z)-12.));if(i!=1.)d=min(d,max(a,abs(q.z+4.)-3.));for(float s=-1.;s<2.;s+=2.)if(i==2.)d=min(d,rbox(vec3(rot(s*.7)*(q.xy-vec2(0,H*.44)),q.z-2.),vec3(W*1.1,4.,2.),.6));}
 // des lits de planches, trois par trois
 for(float i=0.;i<3.;i++){float c=i*320.+230.+hash(i+9.)*30.;vec3 q=vec3(near0(p.x,c),p.y,p.z-14.);for(float k=0.;k<3.;k++)d=min(d,rbox(q-vec3(0,24.+k*26.,0),vec3(28.,2.,9.),.5));for(float s=-1.;s<2.;s+=2.)d=min(d,rbox(q-vec3(s*28.,42.,0),vec3(2.4,42.,2.4),.5));}
 d=min(d,p.y-11.-loopy(p.x,8.,3.)*8.);return vec2(d*.86,26.);}
void surface(vec3 p,vec3 n,inout float m,inout float L){L=L*.7+.02+(noise(p*.2)-.5)*.12;if(p.z<0.&&p.z>-9.&&p.y>12.){float r=floor(p.y/6.);if(fract(p.y/6.)<.2||fract(p.x/13.+mod(r,2.)*.5)<.1)L-=.08;L+=(noise(vec3(floor(p.x/13.+mod(r,2.)*.5),r,1.))-.5)*.14;m=RED;}}`,
    bakes: { 'mure-mid': { w: 960, h: 300, ox: 0, oy: 292, outline: true, rough: 0.7, ss: 3, seed: 8, ramps: { 26: ramp('070608 100e11 1c191d 2e2a2c 48423e 6a6254 948c70'), 7: ramp('0b0608 1c0f10 341c1a 542e24 7a4a34 a47650') } } } },

  // ------------------------------------------------------------------------ L'Envers
  { name: 'envers-far', yaw: 0, pitch: 0, glsl: PER + TERRACE + /* glsl */`
vec2 map(vec3 p){float d=1e3;for(float up=0.;up<2.;up++){float Y=up<.5?p.y-4.:290.-p.y;for(float r=0.;r<3.;r++){float cw=64.-r*8.,x=p.x+r*21.+up*30.,c=floor(x/cw);for(float k=-1.;k<2.;k++){float id=mod(c+k,PER/cw)+r*17.+up*60.,w=cw*.34,h=26.+hash(id)*46.+r*18.;vec3 q=vec3(x-(c+k+.5)*cw,Y,p.z+20.+r*52.);d=min(d,rbox(q-vec3(0,h*.5,0),vec3(w,h*.5,w),1.));d=min(d,max(max(abs(q.x)*(.9+hash(id+2.))+q.y-h-w*(.9+hash(id+2.)),abs(q.z)-w-2.),-q.y+h)*.6);if(hash(id+5.)>.7)d=min(d,rbox(q-vec3(0,h+30.,0),vec3(5.,40.,5.),.6));}}d=min(d,Y-3.);}
 // des escaliers montent des deux côtés, et se manquent
 for(float i=0.;i<4.;i++){float c=i*240.+140.+hash(i)*60.;vec3 q=vec3(near0(p.x,c),p.y-148.,p.z);for(float s=-1.;s<2.;s+=2.)for(float k=0.;k<6.;k++)d=min(d,rbox(vec3(q.x*s-10.-k*9.,q.y*s-14.-k*8.,q.z),vec3(5.,1.6,8.),.4));}return vec2(d*.8,25.);}
void surface(vec3 p,vec3 n,inout float m,inout float L){${HAZY}L=L*mix(.56,.2,depth)+mix(.12,.5,depth);float Y=min(p.y,294.-p.y);vec2 g=vec2(mod(p.x,16.)-8.,mod(Y,18.)-9.);if(n.z>.8&&abs(g.x)<2.4&&abs(g.y)<3.4&&hash(floor(p.x/16.)+floor(Y/18.)*61.)>.5)L*=.55;}`,
    bakes: { 'envers-far': { w: 960, h: 300, ox: 0, oy: 292, outline: false, rough: 0.6, ss: 3, seed: 6, ramps: { 25: ramp('2c2840 443e5c 625c7a 847e96 a6a2b2 c4c2ca dcdade eeecea fdfbf4') } } } },
  { name: 'envers-mid', yaw: 0, pitch: 0, glsl: PER + /* glsl */`
float hand(vec3 p,float s){p/=s;float d=cone2(p,vec3(0,-60.,0),vec3(0,24.,0),15.,12.);d=smin(d,rbox(p-vec3(0,42.,0),vec3(18.,19.,8.),6.),7.);for(float i=0.;i<4.;i++){float x=-14.+i*9.2,l=i==0.?24.:i==3.?22.:33.;vec3 a=vec3(x,57.,0),b=vec3(x*1.2,57.+l*.55,2.),c=vec3(x*1.3,57.+l,-2.);d=smin(d,cone2(p,a,b,5.2,4.6),2.);d=smin(d,cone2(p,b,c,4.6,3.2),1.);}d=smin(d,cone2(p,vec3(16.,30.,2.),vec3(30.,46.,4.),6.,4.8),4.);d=smin(d,cone2(p,vec3(30.,46.,4.),vec3(34.,60.,6.),4.8,3.4),1.);return d*s;}
vec2 map(vec3 p){float d=1e3;for(float i=0.;i<3.;i++){float c=i*320.+100.+hash(i)*70.,s=1.+hash(i+2.)*.4;vec3 q=vec3(near0(p.x,c),p.y+20.,p.z);q.xy=rot((hash(i+4.)-.5)*.5)*q.xy;d=min(d,hand(q,s));vec3 k=vec3(-near0(p.x,c+130.),300.-p.y+30.,p.z+10.);k.xy=rot((hash(i+6.)-.5)*.5)*k.xy;d=min(d,hand(k,s*.95));}
 for(float i=0.;i<6.;i++){float c=i*160.+20.+hash(i+11.)*60.;d=min(d,length(vec2(near0(p.x,c),p.z+20.))-.9);}return vec2(d*.86,26.);}
void surface(vec3 p,vec3 n,inout float m,inout float L){L=L*.62+.08+(noise(p*.1)-.5)*.1-smoothstep(.04,0.,crack(p*.03))*.12;}`,
    bakes: { 'envers-mid': { w: 960, h: 300, ox: 0, oy: 292, outline: true, rough: 0.6, ss: 3, seed: 3, ramps: { 26: ramp('14101e 241e34 3a334e 58506c 7c7690 a6a2b4 d2d0d6') } } } },

  // ------------------------------------------------------------------------ La Remontée
  { name: 'remontee-far', yaw: 0, pitch: 0.03, glsl: PER + /* glsl */`
vec2 map(vec3 p){float d=p.z+96.;
 // une falaise de portes : toutes celles qu'on a fermées un jour
 float cw=48.,ch=74.,c=mod(floor(p.x/cw),PER/cw),r=floor((p.y+8.)/ch);vec3 q=vec3(mod(p.x,cw)-cw*.5,mod(p.y+8.,ch)-ch*.5+4.,p.z+90.);float id=hash(c+r*31.);d=min(d,rbox(q+vec3(0,33.,-8.),vec3(cw*.5+.2,2.4,14.),.4));d=min(d,max(rbox(q,vec3(16.,29.,4.),.6),-rbox(q-vec3(0,-2.,2.),vec3(12.,27.,5.),.3)));d=max(d,-rbox(q-vec3(0,-2.,0),vec3(12.,27.,9.),.3));
 vec3 k=q-vec3(-12.,-2.,2.);float o=id>.42?1.3+id*.5:.0;k.xz=rot(o)*k.xz;d=min(d,rbox(k-vec3(12.,0,0),vec3(11.6,26.4,1.2),.3));d=min(d,length(vec3(k.x-20.,k.y,abs(k.z)-2.))-1.3);d=min(d,p.z+108.);return vec2(d*.86,25.);}
void surface(vec3 p,vec3 n,inout float m,inout float L){float cw=48.,ch=74.,c=mod(floor(p.x/cw),PER/cw),r=floor((p.y+8.)/ch),id=hash(c+r*31.);L=L*.62+.08+(noise(vec3(p.x*.4,p.y*.05,p.z*.4))-.5)*.1;if(p.z<-100.){if(id>.42){m=AMBER;L=.55+.45*smoothstep(-30.,30.,mod(p.y+8.,ch)-ch*.5);}else L=.05;}}`,
    bakes: { 'remontee-far': { w: 960, h: 300, ox: 0, oy: 292, outline: false, rough: 0.7, ss: 3, seed: 4, ramps: { 25: ramp('100c18 1e1626 34263a 543c4c 7c5a5e a68270 ceae88 ecd8ac fff8dc'), 22: ramp('c07830 f4b050 ffe08c fffbe8') } } } },
  { name: 'remontee-mid', yaw: 0, pitch: 0.03, glsl: PER + /* glsl */`
vec2 map(vec3 p){float d=1e3;for(float i=0.;i<5.;i++){float c=i*192.+50.+hash(i)*60.;vec3 q=vec3(near0(p.x,c),p.y,p.z+hash(i+3.)*10.);q.x+=(p.y-150.)*(hash(i+5.)-.5)*.3;for(float s=-1.;s<2.;s+=2.)d=min(d,length(q.xz-vec2(s*15.,0))-2.6);d=min(d,max(length(vec2(mod(q.y+i*4.,18.)-9.,q.z))-2.,abs(q.x)-15.));}
 // une corde de lampes, d'une échelle à l'autre
 float t=p.x/PER*2.*PI;for(float r=0.;r<2.;r++){float y=96.+r*104.+sin(t*3.+r)*16.+abs(sin(t*2.5+r*2.))*-22.;d=min(d,max(abs(p.y-y)-1.,abs(p.z-8.)-1.)*.7);float k=floor(p.x/48.),X=(k+.5)*48.,tt=X/PER*2.*PI,yy=96.+r*104.+sin(tt*3.+r)*16.+abs(sin(tt*2.5+r*2.))*-22.;d=min(d,cyl(vec3(p.x-X,p.y-yy+13.,p.z-8.),4.6,7.));d=min(d,max(abs(p.x-X)-.8,max(abs(p.z-8.)-.8,abs(p.y-yy+4.)-4.)));}
 return vec2(d*.8,26.);}
void surface(vec3 p,vec3 n,inout float m,inout float L){L=L*.7+.03+(noise(vec3(p.x*.5,p.y*.08,p.z*.5))-.5)*.14;float t=p.x/PER*2.*PI;for(float r=0.;r<2.;r++){float k=floor(p.x/48.),X=(k+.5)*48.,tt=X/PER*2.*PI,yy=96.+r*104.+sin(tt*3.+r)*16.+abs(sin(tt*2.5+r*2.))*-22.;if(abs(p.x-X)<3.4&&abs(p.y-yy+13.)<4.6&&p.z>9.){m=AMBER;L=.95;}}}`,
    bakes: { 'remontee-mid': { w: 960, h: 300, ox: 0, oy: 292, outline: true, rough: 0.7, ss: 3, seed: 6, ramps: { 26: ramp('0a0710 150f1c 251a2a 3e2b3a 604650 8a6a64 b89a80'), 22: ramp('7a4420 d88a34 ffd070 fffbe0') } } } },
];

export const SAGA_SKIES = {
  fosse: { colors: '05060b 0a0e16 131a26 202a3a 324052 4a5c6c 6a7e88 94a4a0 c4c6b4 f0ead0', at: [0.5, 0.16], size: [0.24, 0.6], beam: 0.42, power: 0.5, seed: 240, roof: 0.8 },
  mer: { colors: '0a0710 161019 291a24 442630 6a3434 96482e c4682c e8983c fccf74 fff6d0', at: [0.44, 0.7], size: [0.8, 0.3], beam: 0.12, power: 0.66, seed: 260, roof: 0.2 },
  corons: { colors: '10162c 1b2542 2c3c62 445a84 6480a4 8ca6be b4c6d4 d4e0e4 ecf2ee ffffff', at: [0.6, 0.4], size: [0.6, 0.5], beam: 0.06, power: 0.62, seed: 280 },
  jadis: { colors: '241026 401a34 6c2c3e 9c4840 cc6c44 ea9850 f8c06c fede98 fff2c8 fffdf0', at: [0.36, 0.62], size: [0.7, 0.34], beam: 0.2, power: 0.8, seed: 300 },
  clocher: { colors: '120e2c 221a48 3c2a66 643e80 965890 c67a8e e8a08a fac894 ffe8b8 fffdee', at: [0.5, 0.66], size: [0.7, 0.36], beam: 0.3, power: 0.82, seed: 320 },
  mure: { colors: '060507 0d0b0d 181517 282322 3c3630 565040 787056 a09870 ccc696 f4f0cc', at: [0.5, 0.5], size: [0.4, 0.3], beam: 0.04, power: 0.34, seed: 340, roof: 0.7 },
  envers: { colors: '201c30 36304c 544c6c 78708c 9c96aa bcb8c4 d6d4da e8e6e6 f6f4ee ffffff', at: [0.5, 0.5], size: [0.9, 0.24], beam: 0, power: 0.7, seed: 360 },
  remontee: { colors: '0a0812 171020 2c1a30 4e2c40 7c4a4c ae7450 dca45c f6d080 fff0b8 fffef0', at: [0.5, 0.1], size: [0.4, 0.8], beam: 0.7, power: 0.8, seed: 380 },
};
