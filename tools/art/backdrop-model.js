// Plans lointains, périodiques en x (ils défilent sans couture).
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
];
