// Plans lointains, périodiques en x (ils défilent sans couture).
import { ramp } from './ramps.js';
import { LATE_BACKDROPS, LATE_SKIES } from './backdrop-treize.js';
import { SAGA_BACKDROPS, SAGA_SKIES } from './backdrop-saga.js';

const CITY = /* glsl */`
float ga(vec2 p,float w,float s){float c=w*.8;return p.y<s?abs(p.x)-w:length(vec2(abs(p.x)+c,p.y-s))-(w+c);}
float oct(vec3 p){return max(max(abs(p.x),abs(p.z)),(abs(p.x)+abs(p.z))*.7071);}
float tower(vec3 p,float id){
 float w=8.+hash(id)*9.,h=70.+hash(id+1.)*105.,sp=36.+hash(id+2.)*62.;if(hash(id+3.)<.12)return 1e3;
 float d=max(oct(p)-w,p.y-h);d=min(d,max(oct(p)-w-2.2,abs(p.y-h)-2.));d=min(d,max(oct(p)-w-1.6,abs(p.y-h*.62)-1.6));
 float b=max(max(oct(p)-w-4.5,p.y-h*.42),-1e3);d=min(d,b);
 vec3 q=p;q.xz=abs(q.xz);d=min(d,max(max(max(q.x,q.z)-w-6.+q.y*.035,min(q.x,q.z)-1.8),q.y-h*.8));
 bool broken=hash(id+4.)<.34&&uP[0]<.5;
 if(!broken){float t=clamp((p.y-h)/sp,0.,1.);d=min(d,max((oct(p)-mix(w*.95,.4,t))*.9,abs(p.y-h-sp*.5)-sp*.5));
  for(float i=0.;i<4.;i++){vec3 c=p-vec3((i<2.?-1.:1.)*w*.92,h,(mod(i,2.)<.5?-1.:1.)*w*.92);d=min(d,cone2(c,vec3(0,0,0),vec3(0,sp*.34,0),2.4,.3));}
  d=min(d,length(p-vec3(0,h+sp,0))-1.8);}
 else d=max(d,(p.y-h+14.-(noise(vec3(p.x*.16,id,p.z*.16))-.2)*30.+p.x*(hash(id+5.)-.5)*2.)*.6);
 return d;}
`;
// Arbres droits et arbres tors, pour la Forêt.
const WOOD = /* glsl */`
#define PER 960.
float tree(vec3 p,float id,float w){p.x-=sin(p.y*.018+id*2.)*9.;float a=atan(p.z,p.x);float foot=smoothstep(56.,0.,p.y);
 float d=length(p.xz)-w*(1.-p.y*.0011)-foot*w*(.7+.5*sin(a*5.+id*3.))-smoothstep(170.,280.,p.y)*w*.9;
 for(float i=0.;i<4.;i++){float y=96.+i*34.+hash(id+i)*22.,s=mod(i,2.)<.5?1.:-1.;d=smin(d,cone2(p,vec3(0,y,0),vec3(s*(34.+hash(id+i+5.)*34.),y+30.+hash(id+i+9.)*30.,(hash(id+i+2.)-.5)*30.),w*.36,1.4),6.);}
 float v=id*3.;d=min(d,length(vec2(mod(p.x+v,37.)-18.,p.z-w*.6))-.9+step(p.y,120.+hash(floor((p.x+v)/37.)+id)*90.)*9.);return d;}
float oldtree(vec3 p,float id,float w){p.x+=sin(p.y*.021+id)*18.*smoothstep(0.,120.,p.y);float a=atan(p.z,p.x);float foot=smoothstep(80.,0.,p.y);
 float d=length(p.xz)-w*(1.-p.y*.0016)-foot*w*(.8+.55*sin(a*4.+id*2.))-sin(a*7.+p.y*.05)*w*.08-(noise(vec3(p.x*.1,p.y*.03,id))-.5)*w*.4;
 d=max(d,-ell(p-vec3(w*.2,70.+id*6.,w),vec3(w*.34,w*.7,w*.7)));
 for(float i=0.;i<5.;i++){float y=112.+i*30.,s=mod(i+id,2.)<.5?1.:-1.;vec3 e=vec3(s*(50.+hash(id+i)*50.),y+26.+hash(id*2.+i)*40.,14.);d=smin(d,cone2(p,vec3(0,y,0),e,w*.38,3.),7.);d=smin(d,cone2(p,e,e+vec3(s*30.,-26.+hash(i+id)*50.,4.),3.2,.6),3.);for(float k=0.;k<3.;k++){vec3 h=mix(vec3(0,y,0),e,.5+k*.22);d=min(d,cone2(p,h,h-vec3(sin(k+id)*3.,24.+hash(k+i+id)*42.,0),1.3,.3));}}
 return d;}
`;
// Charpentes, roue et grue des Mines.
const MINE = /* glsl */`
#define PER 960.
float beam(vec3 p,vec3 a,vec3 b,float r){return caps(p,a,b,r);}
float trestle(vec3 p,float h){float cw=60.,x=mod(p.x,cw)-cw*.5;float d=rbox(vec3(x,p.y-h,p.z),vec3(cw,3.,9.),.5);d=min(d,rbox(vec3(x,p.y-h-15.,abs(p.z)-7.),vec3(cw,1.2,1.2),.3));
 d=min(d,beam(p-vec3(p.x-x,0,0),vec3(-9,0,0),vec3(-4,h,0),2.8));d=min(d,beam(p-vec3(p.x-x,0,0),vec3(9,0,0),vec3(4,h,0),2.8));d=min(d,beam(p-vec3(p.x-x,0,0),vec3(-8,h*.2,3),vec3(8,h*.6,3),1.6));d=min(d,beam(p-vec3(p.x-x,0,0),vec3(4,h*.7,0),vec3(30,h,0),1.8));d=min(d,beam(p-vec3(p.x-x,0,0),vec3(-4,h*.7,0),vec3(-30,h,0),1.8));
 float gone=mod(p.x-20.,PER);return max(d,-(abs(gone-520.)-46.-noise(vec3(p.x*.1,p.y*.1,1.))*20.));}
float wheel(vec3 p,float R){float r=length(p.xy);float d=max(abs(r-R)-4.,abs(abs(p.z)-8.)-2.);float a=atan(p.y,p.x);float k=PI/6.;float b=mod(a+k*.5,k)-k*.5;vec2 t=r*vec2(cos(b),sin(b));d=min(d,max(max(abs(t.y)-2.2,abs(p.z)-7.),r-R));d=min(d,box(vec3(t-vec2(R+4.,0),p.z),vec3(5.,8.,9.)));d=min(d,max(r-9.,abs(p.z)-13.));
 d=min(d,beam(p,vec3(0,0,-14),vec3(-38,-108,-14),4.));d=min(d,beam(p,vec3(0,0,-14),vec3(38,-108,-14),4.));return d;}
float crane(vec3 p,float h){float d=beam(p,vec3(-10,0,0),vec3(0,h,0),4.);d=min(d,beam(p,vec3(10,0,0),vec3(0,h,0),4.));for(float i=1.;i<5.;i++)d=min(d,beam(p,vec3(-10.+i*2.,i*h/5.,0),vec3(10.-i*2.4,(i+.8)*h/5.,0),1.6));d=min(d,beam(p,vec3(-26,h-8.,0),vec3(74,h+14.,0),3.4));d=min(d,beam(p,vec3(70,h+13.,0),vec3(70,h-60.,0),.9));d=min(d,rbox(p-vec3(70,h-72.,0),vec3(11,11,9),1.5));d=min(d,beam(p,vec3(0,h+30.,0),vec3(70,h+13.,0),.9));return min(d,beam(p,vec3(0,h,0),vec3(0,h+30.,0),2.6));}
`;
// Côtes et crânes de géants.
const BONES = /* glsl */`
#define PER 960.
float rib(vec3 p,float h,float w,float r){float d=1e3;for(float s=-1.;s<2.;s+=2.){vec3 a=vec3(0,h,0);for(float i=0.;i<5.;i++){float t=(i+1.)/5.;vec3 b=vec3(s*w*sin(t*2.5)*.35,h*cos(t*1.5),s*w*sin(t*2.6));d=min(d,cone2(p,a,b,r*(1.-i*.13),r*(1.-(i+1.)*.13)));a=b;}}return d;}
float skull(vec3 p){float d=ell(p,vec3(38.,25.,22.));d=smin(d,cone2(p,vec3(20,-4,0),vec3(82,-20,0),17.,7.),9.);d=max(d,-ell(p-vec3(12.,5.,18.),vec3(10.,8.,12.)));d=min(d,cone2(p,vec3(6,-20,8),vec3(76,-38,3),6.,3.));for(float i=0.;i<6.;i++)d=min(d,cone2(p,vec3(34.+i*8.,-15.-i*1.3,7.),vec3(35.+i*8.,-26.-i*1.4,6.),2.4,.4));return d;}
`;
export const BACKDROPS = [
  { name: 'cite', yaw: 0, pitch: 0.06, glsl: CITY + /* glsl */`
#define PER 960.
vec2 map(vec3 p){
 float d=1e3;
 for(float r=0.;r<3.;r++){float cw=r<.5?96.:r<1.5?80.:60.;float z=p.z+r*95.;float x=p.x+r*31.;float c=floor(x/cw);
  if(abs(z)>95.){d=min(d,abs(z)-60.);continue;}
  for(float k=-1.;k<2.;k++){float id=mod(c+k,PER/cw)+r*37.+3.;vec3 q=vec3(x-(c+k+.5)*cw-(hash(id+9.)-.5)*cw*.4,p.y+r*4.-18.,z);d=min(d,tower(q,id));}}
 // viaduc entre les deux premiers rangs
 {vec3 q=p-vec3(0,0,-46.);float x=mod(q.x,48.)-24.;float v=max(abs(q.z)-6.,q.y-74.);v=max(v,-ga(vec2(x,q.y),16.,38.));v=min(v,max(abs(q.z)-7.5,abs(q.y-75.)-2.));float br=mod(q.x+90.,PER);v=max(v,-(abs(br-610.)-34.-noise(vec3(q.xy*.12,1.))*16.));if(uP[0]>.5){float w=max(abs(q.z)-6.,q.y-74.);w=max(w,-ga(vec2(x,q.y),16.,38.));v=min(v,w);}d=min(d,v);}
 // le Cadran : anneau colossal qui domine la cité, brisé depuis le Grand Silence (uP[0] : cité d'avant)
 {vec3 q=p-vec3(mod(p.x,PER)-p.x,0,0);q=vec3(mod(p.x,PER)-600.,p.y-168.,p.z+215.);q.xz*=rot(.42);float R=length(q.xy);float a=atan(q.y,q.x);
  float ring=max(abs(R-104.)-7.,abs(q.z)-6.);ring=min(ring,max(abs(R-88.)-1.8,abs(q.z)-3.));float k=mod(a+PI/24.,PI/12.)-PI/24.;vec2 t=R*vec2(cos(k),sin(k));ring=min(ring,box(vec3(t-vec2(118.,0),q.z),vec3(10.,2.2,3.5)));
  float gap=(abs(a-.75)-.30-noise(vec3(q.xy*.05,2.))*.10)*80.;if(uP[0]<.5)ring=max(ring,-gap);d=min(d,ring);
  d=min(d,cone2(q,vec3(0,0,0),vec3(-52,70,8),5.,1.2));for(float i=0.;i<3.;i++){float b=i*2.1+.4;d=min(d,cone2(q,vec3(cos(b)*88.,sin(b)*88.,0),vec3(0),1.6,2.6));}}
 return vec2(d*.8,25.);}
void surface(vec3 p,vec3 n,inout float m,inout float L){
 float depth=clamp((30.-p.z)/270.,0.,1.);float mist=smoothstep(120.,0.,p.y)*.30;
 float win=0.;if(p.z>-120.&&abs(n.z)>.6){vec2 c=vec2(mod(p.x,9.)-4.5,mod(p.y,19.)-9.);if(abs(c.x)<1.2&&abs(c.y)<4.&&hash(floor(p.x/9.)+floor(p.y/19.)*31.)>.74&&p.y>46.&&p.y<170.)win=1.;}
 L=L*mix(.62,.16,depth)+mix(.02,.44,depth)+mist*(1.-depth*.4)+(noise(p*.08)-.5)*.05;
 if(uP[0]>.5&&p.z<-150.&&p.y>30.){vec3 q=vec3(mod(p.x,PER)-600.,p.y-168.,p.z+215.);if(length(q)<134.&&abs(dot(q,vec3(sin(.42),0,cos(.42))))<7.6&&(length(q.xy)>80.||q.y*.8<q.x+60.)){m=GOLD;L=.34+.62*L;}}
 if(win>0.){m=AMBER;L=.30+.35*hash(floor(p.x/9.));}}`,
    bakes: { 'bg-far': { w: 960, h: 300, ox: 0, oy: 292, outline: false, rough: 0.8, ss: 3, seed: 4 }, 'bg-city': { w: 960, h: 300, ox: 0, oy: 292, outline: false, rough: 0.8, ss: 3, seed: 4, params: [1] } } },

  { name: 'nef-lointaine', yaw: 0, pitch: 0.05, glsl: CITY + /* glsl */`
#define PER 960.
float colosse(vec3 p){ // pleureuse géante, à demi effondrée
 float a=atan(p.z,p.x);float t=clamp(1.-p.y/150.,0.,1.);float w=mix(20.,46.,pow(t,1.2))+(abs(sin(a*6.+t*2.))-.5)*7.*t;float d=max((length(p.xz*vec2(1.,1.2))-w)*.6,p.y-150.);
 for(float s=-1.;s<2.;s+=2.){d=smin(d,cone2(p,vec3(s*24.,140.,0),vec3(s*30.,104.,26.),13.,11.),5.);d=smin(d,cone2(p,vec3(s*30.,104.,26.),vec3(s*7.,158.,32.),11.,5.),4.);}
 vec3 h=p-vec3(0,172.,8.);h.yz*=rot(-.28);float o=ell(h,vec3(21.,27.,22.));o=smin(o,cone2(h,vec3(0,-14,-2),vec3(0,-34,-4),17.,25.),9.);o=smax(o,-ell(h-vec3(0,-3.,15.),vec3(14.,19.,16.)),2.);return smin(d,o,4.);}
vec2 map(vec3 p){float X=mod(p.x,PER);float d=1e3;
 float gx=X;float ground=p.y-14.-noise(vec3(sin(X/PER*2.*PI)*3.,cos(X/PER*2.*PI)*3.,p.z*.02))*22.;d=ground;
 // grande arcade à deux étages, rongée
 {float cw=96.;float c=floor(X/cw);float x=X-(c+.5)*cw;float id=c;float top=170.+hash(id)*70.;if(id==3.||id==4.||id==8.)top=70.+hash(id+4.)*30.;float n=(noise(vec3(X*.06,p.y*.05,3.))-.5)*50.;
  float v=max(abs(p.z)-12.,p.y-top-n);v=max(v,-ga(vec2(x,p.y),30.,92.));v=max(v,-ga(vec2(abs(x)-15.,p.y-150.),9.5,26.));
  float pil=max(max(abs(abs(x)-48.)-8.,abs(p.z)-19.),p.y-top-n+14.);v=min(v,pil);for(float s=-1.;s<2.;s+=2.)v=min(v,max(length(vec2(x-s*37.,p.z-12.))-4.,p.y-92.));
  v=min(v,max(max(abs(p.z)-15.,abs(p.y-136.)-2.6),p.y-top-n));v=min(v,max(max(ga(vec2(x,p.y),35.,92.),-ga(vec2(x,p.y),29.,92.)),max(abs(p.z)-15.,p.y-top-n)));d=min(d,v);}
 d=min(d,colosse(vec3(X-378.,p.y-14.,p.z-6.)));
 // cloche géante suspendue à une potence
 {vec3 q=vec3(X-820.,p.y,p.z-22.);d=min(d,cone2(q,vec3(-30,10,0),vec3(-30,190,0),7.,5.));d=min(d,cone2(q,vec3(-34,186,0),vec3(36,186,0),5.,3.6));d=min(d,cone2(q,vec3(-30,140,0),vec3(4,184,0),3.6,3.));vec3 b=q-vec3(22,128,0);b.xy*=rot(.10);float t=clamp((b.y+30.)/60.,0.,1.);float R=mix(33.,14.,pow(t,.55))+4.*exp(-t*9.);d=min(d,max(length(b.xz)-R,abs(b.y)-30.)*.7);d=min(d,cone2(b,vec3(0,28,0),vec3(-2,56,0),1.6,1.6));}
 return vec2(d*.75,26.);}
void surface(vec3 p,vec3 n,inout float m,inout float L){float mist=smoothstep(120.,0.,p.y)*.34;float wet=noise(vec3(p.x*.2,p.y*.02,0.));
 L=L*.62+.02+mist+(noise(p*.12)-.5)*.10-smoothstep(.6,.8,wet)*.05-smoothstep(.05,0.,crack(p*.028))*.09;}`,
    bakes: { 'bg-mid': { w: 960, h: 300, ox: 0, oy: 292, outline: true, rough: 0.7, ss: 3, seed: 8 } } },

  { name: 'piliers', yaw: 0, pitch: 0, glsl: CITY + /* glsl */`
#define PER 960.
vec2 map(vec3 p){float X=mod(p.x,PER);float d=1e3;float Y=mod(p.y,192.);
 for(float i=0.;i<4.;i++){float c=i<1.?110.:i<2.?430.:i<3.?506.:800.;float w=i<1.?24.:i<2.?15.:i<3.?15.:30.;vec3 q=vec3(X-c,p.y,p.z);
  float s=1e3;for(float k=0.;k<4.;k++){float a=k*PI*.5+PI*.25;s=min(s,length(q.xz-vec2(cos(a),sin(a))*w*.45)-w*.55);}for(float k=0.;k<4.;k++){float a=k*PI*.5;s=min(s,length(q.xz-vec2(cos(a),sin(a))*w*.92)-w*.17);}
  float ry=abs(mod(p.y+20.,192.)-96.);s=min(s,max(length(q.xz)-w*1.22,abs(ry-86.)-5.));s=min(s,max(length(q.xz)-w*1.12,abs(ry-74.)-2.5));s+=smoothstep(1.4,0.,abs(mod(p.y,48.)-24.))*1.2;d=min(d,s);}
 for(float i=0.;i<2.;i++){vec3 q=vec3(X-(i<1.?276.:664.),mod(p.y+i*9.,24.)-12.,p.z);float l=length(vec2(length(vec2(q.x,max(abs(q.y)-4.,0.)))-4.6,q.z))-1.6;vec3 r=vec3(q.z,mod(p.y+i*9.+12.,24.)-12.,q.x);float l2=length(vec2(length(vec2(r.x,max(abs(r.y)-4.,0.)))-4.6,r.z))-1.6;d=min(d,min(l,l2));}
 return vec2(d*.8,27.);}
void surface(vec3 p,vec3 n,inout float m,inout float L){float Y=p.y/192.*2.*PI;vec3 q=vec3(p.x*.08,cos(Y)*3.,sin(Y)*3.+p.z*.05);L=L*.8+.02+(noise(q*2.)-.5)*.14;}`,
    bakes: { 'bg-near': { w: 960, h: 192, ox: 0, oy: 192, outline: true, ss: 3, seed: 2 } } },

  // --------------------------------------------------------------- La Forêt des Murmures
  { name: 'foret-far', yaw: 0, pitch: 0.03, glsl: WOOD + /* glsl */`
vec2 map(vec3 p){float d=1e3;
 for(float r=0.;r<3.;r++){float cw=r<.5?160.:r<1.5?120.:80.;float x=p.x+r*47.,z=p.z+r*80.,c=floor(x/cw);for(float k=-1.;k<2.;k++){float id=mod(c+k,PER/cw)+r*29.+2.;d=min(d,tree(vec3(x-(c+k+.5)*cw-(hash(id)-.5)*cw*.5,p.y,z),id,8.+hash(id+1.)*13.-r*2.));}}
 float X=p.x/PER*2.*PI;d=min(d,p.y-10.-noise(vec3(sin(X)*4.,cos(X)*4.,p.z*.02))*26.);
 // la voûte des feuillages, percée de clairières
 {vec3 q=vec3(sin(X)*5.,cos(X)*5.,p.z*.012);float roof=236.-noise(q+3.)*90.-noise(vec3(sin(X*7.)*3.,cos(X*7.)*3.,p.y*.03+p.z*.01))*34.;d=min(d,(roof-p.y)*.55);}
 return vec2(d*.7,25.);}
void surface(vec3 p,vec3 n,inout float m,inout float L){float depth=clamp((30.-p.z)/240.,0.,1.);float mist=smoothstep(130.,0.,p.y)*.34;L=L*mix(.55,.14,depth)+mix(.02,.46,depth)+mist*(1.-depth*.4)+(noise(vec3(p.x*.3,p.y*.05,p.z*.1))-.5)*.08;
 vec2 g=vec2(mod(p.x,23.)-11.5,mod(p.y,31.)-15.);float id=hash(floor(p.x/23.)+floor(p.y/31.)*37.);if(id>.86&&p.y>40.&&p.y<190.&&length(g-vec2(id*8.-7.,0))<1.5){m=AMBER;L=.6+.4*id;}}`,
    bakes: { 'foret-far': { w: 960, h: 300, ox: 0, oy: 292, outline: false, rough: 0.8, ss: 3, seed: 4, ramps: { 25: ramp('06191b 0a2627 10383a 1a5150 2b6d64 4a8d78 79b192 b3d6ae e4f3cd'), 22: ramp('4a6a2a 9cc24a eaf59a fffce0') } } } },

  { name: 'foret-mid', yaw: 0, pitch: 0.03, glsl: WOOD + /* glsl */`
vec2 map(vec3 p){float d=1e3,X=mod(p.x,PER);float a=p.x/PER*2.*PI;
 d=p.y-12.-noise(vec3(sin(a)*6.,cos(a)*6.,p.z*.03))*30.;
 for(float i=0.;i<5.;i++){float c=i<1.?70.:i<2.?265.:i<3.?470.:i<4.?690.:860.;float s=mod(X-c+PER*.5,PER)-PER*.5;d=min(d,oldtree(vec3(s,p.y,p.z-hash(i+3.)*30.),i+1.,20.+hash(i)*13.));}
 // arche de racines
 {float s=mod(X-380.+PER*.5,PER)-PER*.5;vec3 q=vec3(s,p.y-10.,p.z-10.);q.y+=sin(q.x*.11)*4.;d=min(d,torus(q*vec3(1.,.8,1.),64.,7.+noise(vec3(q.x*.1,q.y*.1,2.))*5.));q.x+=9.;d=min(d,torus((q-vec3(0,4.,5.))*vec3(1.,.95,1.),70.,3.4));}
 return vec2(d*.62,26.);}
void surface(vec3 p,vec3 n,inout float m,inout float L){float mist=smoothstep(110.,0.,p.y)*.30;L=L*.66+.02+mist+(noise(vec3(p.x*.5,p.y*.06,p.z*.4))-.5)*.16;if(n.y>.55&&fbm(p*.07)>.46)L+=.16;}`,
    bakes: { 'foret-mid': { w: 960, h: 300, ox: 0, oy: 292, outline: true, rough: 0.7, ss: 3, seed: 7, ramps: { 26: ramp('030b0d 06151a 0a2226 103235 1a4742 2c6052 4b7f62') } } } },

  { name: 'foret-near', yaw: 0, pitch: 0, glsl: WOOD + /* glsl */`
vec2 map(vec3 p){float X=mod(p.x,PER),d=1e3,Y=p.y/192.*2.*PI;for(float i=0.;i<4.;i++){float c=i<1.?90.:i<2.?390.:i<3.?452.:770.,w=i<1.?26.:i<2.?11.:i<3.?17.:33.;vec3 q=vec3(X-c+sin(Y+i*2.)*7.,p.y,p.z);float a=atan(q.z,q.x);d=min(d,length(q.xz)-w-sin(a*5.+sin(Y+i)*1.4)*w*.09-noise(vec3(a*3.,cos(Y)*2.,sin(Y)*2.+i))*w*.2);
  vec3 v=q;v.xz=rot(p.y/192.*2.*PI+i)*v.xz;d=min(d,length(v.xz-vec2(w+1.,0))-2.6);}
 for(float i=0.;i<4.;i++){float c=i<1.?210.:i<2.?560.:i<3.?598.:900.;d=min(d,length(vec2(X-c-sin(Y*2.+i)*3.,p.z))-1.4-step(.8,sin(Y*8.+i))*1.6);}
 return vec2(d*.7,27.);}
void surface(vec3 p,vec3 n,inout float m,inout float L){float Y=p.y/192.*2.*PI;L=L*.8+.02+(noise(vec3(p.x*.5,cos(Y)*2.,sin(Y)*2.))-.5)*.16;}`,
    bakes: { 'foret-near': { w: 960, h: 192, ox: 0, oy: 192, outline: true, ss: 3, seed: 2, ramps: { 27: ramp('020708 040d0f 071618 0b2122 11302e 1b423b') } } } },

  // ------------------------------------------------------------------ Les Mines Oubliées
  { name: 'mines-far', yaw: 0, pitch: 0.04, glsl: MINE + /* glsl */`
vec2 map(vec3 p){float X=mod(p.x,PER),d=1e3,a=p.x/PER*2.*PI;vec3 loop=vec3(sin(a)*5.,cos(a)*5.,0.);
 // parois en gradins, creusées de main d'homme
 for(float r=0.;r<4.;r++){float y=18.+r*46.;float z=p.z+30.+r*52.;d=min(d,max(z-noise(loop*1.6+r*3.)*46.,p.y-y-noise(loop*4.+r)*9.)*.7);}
 {float roof=262.-noise(loop*1.2+9.)*70.;float cw=40.,c=floor(p.x/cw);for(float k=-1.;k<2.;k++){float id=mod(c+k,PER/cw);d=min(d,cone2(p,vec3((c+k+.5)*cw+hash(id)*20.,roof+20.,-60.-hash(id+3.)*90.),vec3((c+k+.5)*cw+hash(id)*20.,roof-20.-hash(id+1.)*70.,-60.-hash(id+3.)*90.),11.+hash(id+2.)*9.,.5));}d=min(d,(roof-p.y)*.6);}
 d=min(d,wheel(vec3(mod(X-250.+480.,PER)-480.,p.y-118.,p.z+40.),64.));
 d=min(d,trestle(vec3(p.x,p.y-20.,p.z+18.),96.));d=min(d,crane(vec3(mod(X-660.+480.,PER)-480.,p.y-18.,p.z+30.),150.));
 return vec2(d*.75,25.);}
void surface(vec3 p,vec3 n,inout float m,inout float L){float depth=clamp((20.-p.z)/240.,0.,1.);L=L*mix(.7,.22,depth)+mix(0.,.36,depth)+smoothstep(100.,0.,p.y)*.2+(noise(p*.1)-.5)*.08;
 float id=hash(floor(p.x/31.)+floor(p.y/23.)*37.);vec2 g=vec2(mod(p.x,31.)-15.,mod(p.y,23.)-11.);if(id>.86&&p.y>30.&&p.y<190.&&length(g)<1.7){m=AMBER;L=.5+.5*id;}
 if(p.z<-36.&&p.y<200.&&fbm(p*.045+5.)>.60&&noise(p*.42)>.52){m=GLASS;L=.3+.6*noise(p*.4);}}`,
    bakes: { 'mines-far': { w: 960, h: 300, ox: 0, oy: 292, outline: false, rough: 0.8, ss: 3, seed: 6, ramps: { 25: ramp('140b0a 21120f 341e18 4d2f22 6b4530 8d6242 b48760 d8b48a f2dcb4'), 14: ramp('0f3440 1b5a68 2f8f98 74d3cf') } } } },

  { name: 'mines-mid', yaw: 0, pitch: 0.04, glsl: MINE + /* glsl */`
vec2 map(vec3 p){float X=mod(p.x,PER),d=1e3,a=p.x/PER*2.*PI;vec3 loop=vec3(sin(a)*7.,cos(a)*7.,0.);
 d=p.y-14.-noise(loop+vec3(0,0,p.z*.03))*34.;
 for(float i=0.;i<4.;i++){float c=i*240.+60.+hash(i)*60.;float s=mod(X-c+480.,PER)-480.;vec3 q=vec3(s,p.y,p.z+10.);float w=16.+hash(i+2.)*16.;d=min(d,length(q.xz*vec2(1.,.8))-w-(noise(vec3(s*.05,p.y*.045,i))-.3)*30.-smoothstep(60.,0.,p.y)*22.-smoothstep(170.,260.,p.y)*36.);}
 d=min(d,trestle(vec3(p.x+30.,p.y-8.,p.z-16.),132.));
 for(float i=0.;i<5.;i++){float c=i*192.+120.+hash(i+7.)*70.,s=mod(X-c+480.,PER)-480.;for(float k=0.;k<4.;k++){float b=(k-1.5)*.34+hash(i+k)*.2;vec3 o=vec3(s-k*7.+10.,p.y-20.,p.z-26.);o.xy=rot(b)*o.xy;float h=18.+hash(i*3.+k)*26.;vec3 q=abs(o);float v=max(max(q.x,q.x*.5+q.z*.87)-5.+max(0.,o.y-h+9.)*.5,o.y-h);d=min(d,max(v,-o.y-20.));}}
 return vec2(d*.7,26.);}
void surface(vec3 p,vec3 n,inout float m,inout float L){float mist=smoothstep(90.,0.,p.y)*.22;L=L*.66+.02+mist+(noise(p*.12)-.5)*.10-smoothstep(.05,0.,crack(p*.045))*.12;if(p.z>21.5&&p.y<78.&&abs(n.y)<.75&&p.z<34.){float X=mod(p.x,PER);float near=1e3;for(float i=0.;i<5.;i++){float c=i*192.+120.+hash(i+7.)*70.;near=min(near,abs(mod(X-c+480.,PER)-480.));}if(near<34.&&p.y>24.){m=GLASS;L=L*.9+.12;}}}`,
    bakes: { 'mines-mid': { w: 960, h: 300, ox: 0, oy: 292, outline: true, rough: 0.7, ss: 3, seed: 9, ramps: { 26: ramp('0a0606 140c0a 211410 33201a 4a3024 684633 8a6247'), 14: ramp('07202a 0e3a48 1a6270 349aa0 86dcd2') } } } },

  { name: 'mines-near', yaw: 0, pitch: 0, glsl: MINE + /* glsl */`
vec2 map(vec3 p){float X=mod(p.x,PER),d=1e3,Y=mod(p.y,192.);
 for(float i=0.;i<4.;i++){float c=i<1.?120.:i<2.?232.:i<3.?620.:732.;d=min(d,rbox(vec3(X-c,0,p.z),vec3(8.,1.,8.),1.5));d=min(d,rbox(vec3(X-c,Y-40.,p.z),vec3(10.,3.,10.),1.));}
 for(float i=0.;i<2.;i++){float c=i*500.+176.;vec3 q=vec3(X-c,Y-96.,p.z);d=min(d,rbox(vec3(q.x,abs(q.y)-78.,q.z),vec3(64.,5.5,5.),1.));vec3 b=q;b.xy=rot(.93)*b.xy;d=min(d,rbox(b,vec3(84.,4.,3.5),1.));}
 d=min(d,length(vec2(X-430.-sin(p.y/192.*4.*PI)*1.5,p.z))-2.2);d=min(d,length(vec2(X-900.,p.z))-2.2);
 return vec2(d*.85,27.);}
void surface(vec3 p,vec3 n,inout float m,inout float L){float Y=p.y/192.*2.*PI;L=L*.8+.02+(noise(vec3(p.x*.12,cos(Y)*6.,sin(Y)*6.))-.5)*.18;}`,
    bakes: { 'mines-near': { w: 960, h: 192, ox: 0, oy: 192, outline: true, ss: 3, seed: 2, ramps: { 27: ramp('050303 0a0605 120b09 1d120e 2b1c15 3d2a1f') } } } },

  // ------------------------------------------------------------------- Le Lac des Âmes
  { name: 'lac-far', yaw: 0, pitch: 0.05, glsl: BONES + /* glsl */`
vec2 map(vec3 p){float X=mod(p.x,PER),d=1e3,a=p.x/PER*2.*PI;d=p.y-40.;
 // un léviathan est mort là, debout dans l'eau
 {vec3 q=vec3(mod(X-560.+480.,PER)-480.,p.y-40.,p.z+110.);for(float i=0.;i<9.;i++){float x=(i-4.)*29.,h=(x<10.?mix(86.,124.,(x+140.)/150.):mix(124.,64.,(x-10.)/140.))-2.;vec3 r=q-vec3(x+sin(i)*4.,0,0);r.x+=r.y*.12;d=min(d,rib(r,h,46.-abs(i-4.)*4.,3.8));}d=min(d,cone2(q,vec3(-140.,86.,0),vec3(10,124.,0),5.,9.));d=min(d,cone2(q,vec3(10,124.,0),vec3(150,64.,0),9.,5.));for(float i=0.;i<13.;i++){float t=i/12.;vec3 v=mix(vec3(-140,86,0),vec3(150,64,0),t)+vec3(0,sin(t*PI)*48.,0);d=min(d,cone2(q,v,v+vec3(-7.,20.,0),4.,.6));}d=min(d,skull(q-vec3(196.,44.,6.)));}
 for(float i=0.;i<6.;i++){float c=i*160.+hash(i)*90.,s=mod(X-c+480.,PER)-480.;vec3 q=vec3(s,p.y-40.,p.z+60.+hash(i+4.)*130.);q.xy=rot((hash(i+9.)-.5)*.3)*q.xy;float w=9.+hash(i+1.)*8.,h=40.+hash(i+2.)*80.;d=min(d,max(max(abs(q.x),abs(q.z))-w,q.y-h-noise(vec3(q.x*.2,i,1.))*18.));d=min(d,max(max(abs(q.x),abs(q.z))-w-2.5,abs(q.y-h*.7)-2.));}
 {vec3 l=vec3(sin(a)*5.,cos(a)*5.,2.);float roof=280.-noise(l)*80.;float cw=48.,c=floor(p.x/cw);for(float k=-1.;k<2.;k++){float id=mod(c+k,PER/cw);float x=(c+k+.5)*cw+hash(id)*24.;d=min(d,cone2(p,vec3(x,roof+20.,-70.),vec3(x,roof-30.-hash(id+1.)*80.,-70.),13.,.5));}d=min(d,(roof-p.y)*.6);}
 return vec2(d*.72,25.);}
void surface(vec3 p,vec3 n,inout float m,inout float L){float depth=clamp((40.-p.z)/260.,0.,1.);L=L*mix(.6,.24,depth)+mix(.02,.36,depth)+smoothstep(110.,30.,p.y)*.16+(noise(p*.1)-.5)*.06;
 if(p.y<41.&&n.y>.6){float w=noise(vec3(p.x*.05,p.z*.35,1.))+.4*noise(vec3(p.x*.2,p.z*.9,2.));L=.16+depth*.34+smoothstep(.72,1.,w)*.30;if(hash(floor(p.x/14.)+floor(p.z/22.)*31.)>.95&&length(vec2(mod(p.x,14.)-7.,mod(p.z,22.)-11.))<3.){m=RUNE;L=.9;}}}`,
    bakes: { 'lac-far': { w: 960, h: 300, ox: 0, oy: 292, outline: false, rough: 0.75, ss: 3, seed: 5, ramps: { 25: ramp('080c26 0e1638 16244e 213a68 32568a 4d79a6 7ba4c0 b0cfd6 e6f4e6'), 15: ramp('8a78d0 d0c0ff fff4ff', { weight: 1.6, glow: true }) } } } },

  { name: 'lac-mid', yaw: 0, pitch: 0.05, glsl: BONES + /* glsl */`
vec2 map(vec3 p){float X=mod(p.x,PER),d=1e3,a=p.x/PER*2.*PI;d=p.y-26.-sin(p.z*.3)*.5;
 for(float i=0.;i<5.;i++){float c=i*192.+40.+hash(i)*70.,s=mod(X-c+480.,PER)-480.;vec3 q=vec3(s,p.y-20.,p.z+hash(i+4.)*40.);float w=30.+hash(i+1.)*26.;d=min(d,(length(q.xz*vec2(1.,1.4))-w+q.y*.9+(noise(vec3(q.x*.08,q.y*.08,i))-.5)*26.)*.6);if(i==1.||i==3.)d=min(d,cone2(q,vec3(-6,10,0),vec3(4,96.+hash(i)*70.,0),17.,3.+noise(vec3(q.y*.1,1,1))*5.));}
 // mâts des barques qui ne sont pas revenues
 for(float i=0.;i<4.;i++){float c=i*240.+150.+hash(i+8.)*60.,s=mod(X-c+480.,PER)-480.;vec3 q=vec3(s,p.y-24.,p.z-20.);q.xy=rot((hash(i+3.)-.5)*.7)*q.xy;d=min(d,cone2(q,vec3(0,-8,0),vec3(0,74.,0),2.6,1.3));d=min(d,caps(q,vec3(-17,56,0),vec3(17,60,0),1.1));float hull=max(ell(q-vec3(0,2.,0),vec3(36.,15.,13.)),q.y-5.+abs(q.x)*-.16);hull=max(hull,-ell(q-vec3(0,8.,0),vec3(32.,12.,10.)));d=min(d,hull);vec3 t=q-vec3(8.,44.,0);d=min(d,max(rbox(t,vec3(8.,13.,.6),.4),-13.+noise(vec3(t.x*.4,i,1.))*18.-t.y));}
 return vec2(d*.72,26.);}
void surface(vec3 p,vec3 n,inout float m,inout float L){L=L*.66+.03+smoothstep(80.,20.,p.y)*.12+(noise(p*.14)-.5)*.10;if(p.y<27.2&&n.y>.7){float w=noise(vec3(p.x*.06,p.z*.4,1.))+.4*noise(vec3(p.x*.2,p.z*.9,2.));L=.12+smoothstep(.7,1.,w)*.45;}}`,
    bakes: { 'lac-mid': { w: 960, h: 300, ox: 0, oy: 292, outline: true, rough: 0.7, ss: 3, seed: 3, ramps: { 26: ramp('050818 0a1028 101b3e 192c58 284674 40668e 6890ac') } } } },

  // ------------------------------------------------------------------ Le Cœur de l'Abîme
  { name: 'coeur-far', yaw: 0, pitch: 0.03, glsl: BONES + /* glsl */`
vec2 map(vec3 p){float X=mod(p.x,PER),d=1e3,a=p.x/PER*2.*PI;vec3 l=vec3(sin(a)*6.,cos(a)*6.,p.z*.02);
 d=(p.y-16.-noise(l)*40.)*.7;d=min(d,(270.-noise(l+4.)*60.-p.y)*.7);
 for(float i=0.;i<8.;i++){float s=mod(X-i*120.-hash(i)*40.+480.,PER)-480.;vec3 q=vec3(s,p.y-10.,p.z+60.+mod(i,2.)*60.);q.x+=q.y*.10*(hash(i+2.)-.5)*4.;d=min(d,rib(q,230.,78.+hash(i+1.)*30.,8.+hash(i+3.)*5.));}
 // la silhouette du cœur, très loin, retenue par ses artères
 {vec3 q=vec3(mod(X-420.+480.,PER)-480.,p.y-150.,p.z+210.);float h=ell(q,vec3(62.,70.,50.));h=smin(h,ell(q-vec3(26.,-34.,0),vec3(40.,46.,36.)),20.);h+=(noise(q*.06)-.5)*16.;d=min(d,h);for(float i=0.;i<6.;i++){float b=i*1.05+.3;d=smin(d,cone2(q,vec3(cos(b)*40.,sin(b)*46.,0),vec3(cos(b)*190.,sin(b)*170.,40.),15.,5.),9.);}}
 return vec2(d*.72,25.);}
void surface(vec3 p,vec3 n,inout float m,inout float L){float depth=clamp((20.-p.z)/280.,0.,1.);L=L*mix(.62,.36,depth)+mix(.02,.28,depth)+(noise(p*.09)-.5)*.12;float v=abs(noise(p*.045+3.)-.5);if(p.z<-34.&&p.y<232.&&p.y>28.&&v<.010&&noise(p*.07+9.)>.44){m=AMBER;L=.15+.55*noise(p*.1);}}`,
    bakes: { 'coeur-far': { w: 960, h: 300, ox: 0, oy: 292, outline: false, rough: 0.8, ss: 3, seed: 8, ramps: { 25: ramp('120308 200610 340c1a 501626 722433 983a40 bf5c4c e28a62 ffc890'), 22: ramp('7a1c10 c8401c ff8a34 ffe29a') } } } },

  { name: 'coeur-mid', yaw: 0, pitch: 0.03, glsl: BONES + /* glsl */`
vec2 map(vec3 p){float X=mod(p.x,PER),d=1e3,a=p.x/PER*2.*PI;vec3 l=vec3(sin(a)*8.,cos(a)*8.,p.z*.03);
 d=(p.y-10.-noise(l)*44.)*.7;
 for(float i=0.;i<7.;i++){float c=i*137.+hash(i)*60.,s=mod(X-c+480.,PER)-480.;vec3 q=vec3(s+sin(p.y*.025+i)*16.,p.y,p.z+hash(i+4.)*40.);float w=7.+hash(i+1.)*11.;d=smin(d,length(q.xz)-w-sin(p.y*.09+i*2.)*w*.16-smoothstep(70.,0.,p.y)*22.-smoothstep(190.,290.,p.y)*26.,10.);}
 for(float i=0.;i<5.;i++){float c=i*192.+90.+hash(i+5.)*50.,s=mod(X-c+480.,PER)-480.;vec3 q=vec3(s,p.y-190.+hash(i+6.)*70.,p.z-14.);d=min(d,ell(q,vec3(15.,22.,14.))+(noise(q*.2)-.5)*4.);d=smin(d,cone2(q,vec3(0,18,0),vec3(4,120,0),5.,3.),5.);}
 return vec2(d*.7,26.);}
void surface(vec3 p,vec3 n,inout float m,inout float L){float X=mod(p.x,PER);L=L*.7+.02+smoothstep(90.,0.,p.y)*.12+(noise(vec3(p.x*.3,p.y*.08,p.z*.3))-.5)*.16;float v=abs(noise(p*.05+7.)-.5);if(v<.016)L+=.3;for(float i=0.;i<5.;i++){float c=i*192.+90.+hash(i+5.)*50.;vec3 q=vec3(mod(X-c+480.,PER)-480.,p.y-190.+hash(i+6.)*70.,0.);float k=length(q.xy/vec2(15.,22.));if(k<1.&&p.z>8.){m=AMBER;L=.25+(1.-k)*.7+(noise(p*.3)-.5)*.3;}}}`,
    bakes: { 'coeur-mid': { w: 960, h: 300, ox: 0, oy: 292, outline: true, rough: 0.7, ss: 3, seed: 5, ramps: { 26: ramp('0a0206 15050c 260a14 3c1220 581e2e 7c323c a24e4a'), 22: ramp('4a0e10 94281a e0602a ffc468') } } } },

  { name: 'coeur-near', yaw: 0, pitch: 0, glsl: BONES + /* glsl */`
vec2 map(vec3 p){float X=mod(p.x,PER),d=1e3,Y=p.y/192.*2.*PI;for(float i=0.;i<5.;i++){float c=i<1.?70.:i<2.?120.:i<3.?430.:i<4.?690.:850.,w=i<1.?20.:i<2.?7.:i<3.?12.:i<4.?27.:9.;vec3 q=vec3(X-c+sin(Y+i*1.7)*13.,p.y,p.z);d=smin(d,length(q.xz)-w-sin(Y*4.+i)*w*.13-noise(vec3(atan(q.z,q.x)*2.,cos(Y)*3.,sin(Y)*3.+i))*w*.25,5.);}
 return vec2(d*.72,27.);}
void surface(vec3 p,vec3 n,inout float m,inout float L){float Y=p.y/192.*2.*PI;L=L*.8+.02+(noise(vec3(p.x*.4,cos(Y)*4.,sin(Y)*4.))-.5)*.2;}`,
    bakes: { 'coeur-near': { w: 960, h: 192, ox: 0, oy: 192, outline: true, ss: 3, seed: 2, ramps: { 27: ramp('060103 0e0307 18060d 260a15 38121f 501d2b') } } } },
];

// La Cathédrale voit la même cité de plus haut, sous une lune froide ; le Royaume
// Déchu est cette cité même, d'avant, et son Cadran encore entier.
const [cite, nef] = BACKDROPS;
const far = cite.bakes['bg-far'], mid = nef.bakes['bg-mid'];
Object.assign(cite.bakes, {
  'cathedrale-far': { ...far, seed: 11, ramps: { 25: ramp('07080f 0d0f1b 161a2c 232a42 363f5c 50597a 757d9a a8aec0 dfe2e4'), 22: ramp('5a1a1c a03a30 ec7a50 ffd9a0') } },
  'royaume-far': { ...far, seed: 17, params: [1], ramps: { 25: ramp('150f16 241a20 3a2a2c 57403a 7a5d4c a18063 c9a981 e6cfa4 fbeecb'), 10: ramp('5a3012 9a5c1e d89a34 ffd873 fff6c8'), 22: ramp('8a4a1a d88a30 ffd070 fff4c8') } },
});
Object.assign(nef.bakes, {
  'cathedrale-mid': { ...mid, seed: 13, ramps: { 26: ramp('030409 07080f 0d0f1a 161a2a 242a3e 3a4158 5a6178') } },
  'royaume-mid': { ...mid, seed: 19, ramps: { 26: ramp('0a070b 140e12 221a1c 35292a 503f3b 735c4f 9a7e68') } },
});

BACKDROPS.push(...LATE_BACKDROPS, ...SAGA_BACKDROPS);

/** Ciels de chaque région : couleurs, place et force de la lumière. */
export const SKIES = {
  bg: {},
  foret: { colors: '04100f 08201d 0d322d 15493f 226455 3a8468 66a981 a3cf9a d8efb4 f8ffd8', at: [0.44, 0.3], beam: 0.42, seed: 20 },
  mines: { colors: '080404 120908 1e100c 301a13 47291c 653d28 8a5a3a b48256 dbb07c f8e0b0', at: [0.55, 0.62], size: [0.4, 0.34], beam: 0, power: 0.5, seed: 40, roof: 1.3 },
  cathedrale: { colors: '030308 07080f 0c0f1a 141829 20263c 323a54 4e5772 78819a adb4c2 e4e8ea', at: [0.5, 0.32], size: [0.3, 0.42], beam: 0.3, seed: 60, roof: 0.6 },
  lac: { colors: '04061a 080c2a 0e173e 162656 223c72 36598e 5a82aa 8fb0c4 c4dcdc f4fbf0', at: [0.5, 0.52], size: [0.6, 0.3], beam: 0.16, power: 0.62, seed: 80 },
  royaume: { colors: '0c080c 181016 281c22 3e2c2e 5a433c 7c6050 a4846a ccae88 eed6ac fffae0', at: [0.6, 0.4], size: [0.5, 0.5], beam: 0.4, power: 0.62, seed: 100, roof: 0.8 },
  coeur: { colors: '080104 14030a 240712 3a0d1c 581826 7e2a30 aa463a d6704a f8a868 ffe6b0', at: [0.44, 0.46], size: [0.34, 0.46], beam: 0, power: 0.66, seed: 120, roof: 1.2 },
  ...LATE_SKIES,
  ...SAGA_SKIES,
};
