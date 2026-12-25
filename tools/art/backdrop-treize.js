// Plans lointains de la treizième heure, périodiques en x comme les autres.
import { ramp } from './ramps.js';

const HOUSE = /* glsl */`
#define PER 960.
float near0(float x,float c){return mod(x-c+PER*.5,PER)-PER*.5;}
float gable(vec3 p,float w,float h,float z){return max(max(abs(p.x)*(h/w)+p.y-h,-p.y)*.72,abs(p.z)-z);}
// Une maison étroite, parfois surmontée d'une autre, plus petite et de travers.
float house(vec3 p,float id,float w){float h=w*(1.1+hash(id)*1.5),d=rbox(p-vec3(0,h*.5,0),vec3(w,h*.5,w*.8),1.);d=min(d,gable(p-vec3(0,h,0),w+5.,w*(.9+hash(id+1.)*.9),w+3.));
 d=min(d,rbox(p-vec3((hash(id+2.)<.5?-1.:1.)*w*.5,h+w*.9,0),vec3(3.4,w*.7,3.4),.4));
 if(hash(id+3.)>.45){vec3 q=p-vec3((hash(id+4.)-.5)*w,h+w*.6,-2.);q.xy=rot((hash(id+5.)-.5)*.16)*q.xy;float v=w*.56,k=v*(1.4+hash(id+6.));d=min(d,rbox(q-vec3(0,k*.5,0),vec3(v,k*.5,v),1.));d=min(d,gable(q-vec3(0,k,0),v+3.4,v*1.7,v+2.));}
 return d;}
`;
const WHEEL = /* glsl */`
#define PER 960.
float near0(float x,float c){return mod(x-c+PER*.5,PER)-PER*.5;}
float gear(vec3 p,float R,float n,float k,float t){float r=length(p.xy),a=atan(p.y,p.x);float d=max(abs(r-R*.88)-R*.08-2.,abs(p.z)-t);float s=2.*PI/n,b=mod(a+s*.5,s)-s*.5;vec2 e=r*vec2(cos(b),sin(b));d=min(d,box(vec3(e-vec2(R+3.,0),p.z),vec3(5.,R*PI/n*.5,t*.9)));
 float s2=2.*PI/k,c=mod(a+s2*.5,s2)-s2*.5;vec2 f=r*vec2(cos(c),sin(c));d=min(d,max(max(abs(f.y)-R*.045-1.6,abs(p.z)-t*.6),max(-f.x,f.x-R*.84)));d=min(d,max(r-R*.18-2.,abs(p.z)-t*1.5));return min(d,max(abs(r-R*.5)-2.,abs(p.z)-t*.5));}
`;
const HAZY = 'float depth=clamp((30.-p.z)/240.,0.,1.);';

export const LATE_BACKDROPS = [
  // ------------------------------------------------------------------------ Les Hauts Vents
  { name: 'vents-far', yaw: 0, pitch: 0.03, glsl: HOUSE + /* glsl */`
vec2 map(vec3 p){float d=1e3,hd=1e3;
 for(float r=0.;r<3.;r++){float cw=r<.5?160.:r<1.5?120.:96.;float x=p.x+r*53.,z=p.z+r*76.,c=floor(x/cw);for(float k=-1.;k<2.;k++){float id=mod(c+k,PER/cw)+r*31.+3.;float px=x-(c+k+.5)*cw-(hash(id)-.5)*cw*.4,top=70.+hash(id+7.)*110.+r*16.,w=15.+hash(id+8.)*13.-r*2.;
   vec3 q=vec3(px,p.y,z);float n=(noise(vec3(px*.09+id*9.,p.y*.05,z*.09))-.5)*12.;float t=clamp(p.y/top,0.,1.);float rock=max(length(q.xz*vec2(1.,1.1))-mix(w*1.5,w*.5,t)-smoothstep(.72,1.,t)*w*1.1-n,p.y-top);d=min(d,rock*.62);if(p.y>top-20.)hd=min(hd,house(q-vec3(0,top-1.,0),id,w));
   // le fil à linge jusqu'au voisin
   float id2=mod(c+k+1.,PER/cw)+r*31.+3.;float t2=70.+hash(id2+7.)*110.+r*16.,x2=cw+(hash(id2)-.5)*cw*.4-(hash(id)-.5)*cw*.4;float f=clamp(px/x2,0.,1.);float y=mix(top+w*1.2,t2+w,f)-sin(f*PI)*20.;d=min(d,max(max(abs(p.y-y)-1.,abs(z-2.)-1.),max(-px,px-x2)));
   float s=mod(px,13.)-6.5;if(hash(floor(px/13.)+id)>.36)d=min(d,max(max(max(abs(s)-3.6,p.y-y),y-p.y-7.-hash(floor(px/13.)+id*2.)*7.),max(abs(z-2.-sin(p.y*.4+s)*.8)-.9,max(-px,px-x2)))*.7);}}
 return d<hd?vec2(d,25.):vec2(hd,24.);}
void surface(vec3 p,vec3 n,inout float m,inout float L){bool home=m==24.;m=25.;${HAZY}L=L*mix(.68,.2,depth)+mix(.02,.44,depth)+smoothstep(120.,0.,p.y)*.24*(1.-depth*.4)+(noise(vec3(p.x*.12,p.y*.3,p.z*.1))-.5)*.08;
 vec2 g=vec2(mod(p.x,11.)-5.5,mod(p.y,13.)-6.5);float id=hash(floor(p.x/11.)+floor(p.y/13.)*37.);if(home&&id>.82&&n.z>.8&&p.y>90.&&abs(g.x)<1.6&&abs(g.y)<2.2){m=AMBER;L=.55+.45*id;}}`,
    bakes: { 'vents-far': { w: 960, h: 300, ox: 0, oy: 292, outline: false, rough: 0.75, ss: 3, seed: 5, ramps: { 25: ramp('1a1430 2a2044 443058 66466c 92607a c08488 e2ae96 f6d6b0 fff2d8'), 22: ramp('a04a30 e88a40 ffd070 fff4c8') } } } },

  { name: 'vents-mid', yaw: 0, pitch: 0.04, glsl: HOUSE + /* glsl */`
vec2 map(vec3 p){float d=1e3,hd=1e3;
 for(float i=0.;i<5.;i++){float c=i*192.+50.+hash(i)*70.,top=66.+hash(i+3.)*90.,w=22.+hash(i+5.)*12.;vec3 q=vec3(near0(p.x,c),p.y,p.z+hash(i+8.)*30.);float n=(noise(vec3(q.x*.07+i*7.,p.y*.05,q.z*.07))-.5)*16.;float t=clamp(p.y/top,0.,1.);d=min(d,max(length(q.xz*vec2(1.,1.1))-mix(w*1.7,w*.6,t)-smoothstep(.7,1.,t)*w-n,p.y-top)*.6);hd=min(hd,house(q-vec3(0,top-1.,0),i*5.+2.,w));
  // échelles et étais
  d=min(d,cone2(q,vec3(w*1.4,top,0),vec3(w*.5,top-34.,0),2.4,2.));d=min(d,cone2(q,vec3(-w*1.4,top,0),vec3(-w*.5,top-34.,0),2.4,2.));float lx=abs(q.x-w*1.2)-4.;d=min(d,max(min(abs(lx)-.9,max(lx,abs(mod(p.y,7.)-3.5)-.8)),max(abs(q.z-w*.3)-1.,max(p.y-top,-p.y+top-50.))));
  float j=mod(i+1.,5.),c2=j*192.+50.+hash(j)*70.,t2=66.+hash(j+3.)*90.;float span=mod(c2-c+PER,PER),f=clamp(q.x/span,0.,1.),y=mix(top,t2,f)-sin(f*PI)*24.;d=min(d,max(max(abs(p.y-y)-1.6,abs(p.z)-7.),max(-q.x,q.x-span)));d=min(d,max(max(abs(p.y-y-12.)-.7,abs(p.z-6.)-.8),max(-q.x,q.x-span)));d=min(d,max(max(abs(mod(q.x,18.)-9.)-.7,abs(p.y-y-6.)-6.),max(abs(p.z-6.)-.8,max(-q.x,q.x-span))));}
 // une éolienne de toile
 {vec3 q=vec3(near0(p.x,610.),p.y-196.,p.z-8.);d=min(d,cone2(q,vec3(0,-140.,-6.),vec3(0,0,-6.),7.,3.));float a=atan(q.y,q.x)+.3,r=length(q.xy),s=PI/3.,b=mod(a+s*.5,s)-s*.5;vec2 e=r*vec2(cos(b),sin(b));d=min(d,max(max(-e.y-1.,e.y-e.x*.24),max(e.x-50.,abs(q.z)-1.2))*.7);d=min(d,length(q)-5.);}
 return d<hd?vec2(d,26.):vec2(hd,24.);}
void surface(vec3 p,vec3 n,inout float m,inout float L){bool home=m==24.;m=26.;L=L*.66+.02+smoothstep(100.,0.,p.y)*.28+(noise(vec3(p.x*.1,p.y*.4,p.z*.1))-.5)*.12;float id=hash(floor(p.x/15.)+floor(p.y/19.)*37.);vec2 g=vec2(mod(p.x,15.)-7.5,mod(p.y,19.)-9.5);if(home&&id>.82&&n.z>.8&&p.y>80.&&abs(g.x)<2.4&&abs(g.y)<3.4){m=AMBER;L=.5+.5*id;}}`,
    bakes: { 'vents-mid': { w: 960, h: 300, ox: 0, oy: 292, outline: true, rough: 0.7, ss: 3, seed: 4, ramps: { 26: ramp('0c0a1c 16122c 261e42 3c2e58 58446e 7c6284 a88c98'), 22: ramp('a04a30 e88a40 ffd070 fff4c8') } } } },

  // ------------------------------------------------------------------------- Le Grand Rouage
  { name: 'rouage-far', yaw: 0, pitch: 0.03, glsl: WHEEL + /* glsl */`
vec2 map(vec3 p){float d=1e3;
 for(float i=0.;i<9.;i++){float c=i*107.+hash(i)*60.,y=40.+hash(i+2.)*210.,R=34.+hash(i+4.)*62.,z=-20.-hash(i+6.)*170.;d=min(d,gear(vec3(near0(p.x,c),p.y-y,p.z-z),R,floor(R*.42),floor(4.+hash(i)*3.),5.));}
 for(float r=0.;r<2.;r++){float cw=r<.5?120.:80.,x=mod(p.x+r*37.,cw)-cw*.5,id=floor((p.x+r*37.)/cw);id=mod(id,PER/cw)+r*13.;float w=7.+hash(id)*8.;vec3 q=vec3(x,p.y,p.z+70.+r*90.);float t=length(q.xz)-w;t=min(t,max(length(q.xz)-w-4.,abs(mod(p.y+id*17.,64.)-32.)-3.));d=min(d,t);}
 d=min(d,rbox(vec3(mod(p.x,60.)-30.,p.y-34.,p.z+30.),vec3(30.5,3.,9.),.4));d=min(d,rbox(vec3(mod(p.x,60.)-30.,p.y-184.,p.z+120.),vec3(30.5,3.,9.),.4));d=min(d,max(length(vec2(mod(p.x,20.)-10.,p.z+22.))-1.,abs(p.y-44.)-9.));d=min(d,length(vec2(p.y-53.,p.z+22.))-1.1);
 d=min(d,p.y-6.-noise(vec3(sin(p.x/PER*2.*PI)*5.,cos(p.x/PER*2.*PI)*5.,p.z*.03))*20.);
 return vec2(d*.8,25.);}
void surface(vec3 p,vec3 n,inout float m,inout float L){${HAZY}L=L*mix(.72,.22,depth)+mix(0.,.42,depth)+smoothstep(110.,0.,p.y)*.24+(noise(p*.09)-.5)*.1;if(fbm(p*.03+3.)>.6)L-=.05;}`,
    bakes: { 'rouage-far': { w: 960, h: 300, ox: 0, oy: 292, outline: false, rough: 0.75, ss: 3, seed: 8, ramps: { 25: ramp('120c0c 221612 3a2418 5a3a20 82582c b0803e d6aa5e f0d08c fff0c4') } } } },

  { name: 'rouage-mid', yaw: 0, pitch: 0.04, glsl: WHEEL + /* glsl */`
vec2 map(vec3 p){float d=1e3;
 d=gear(vec3(near0(p.x,200.),p.y-70.,p.z+10.),104.,34.,6.,8.);d=min(d,gear(vec3(near0(p.x,372.),p.y-166.,p.z+18.),66.,22.,5.,7.));d=min(d,gear(vec3(near0(p.x,700.),p.y-210.,p.z+16.),84.,28.,6.,8.));d=min(d,gear(vec3(near0(p.x,842.),p.y-116.,p.z+4.),58.,20.,4.,7.));
 for(float i=0.;i<4.;i++){float c=i<1.?20.:i<2.?290.:i<3.?540.:930.;vec3 q=vec3(near0(p.x,c),p.y,p.z-4.);float w=i==2.?22.:14.;float t=length(q.xz)-w;t=min(t,max(length(q.xz)-w-5.,abs(mod(p.y+i*20.,72.)-36.)-4.));t=min(t,length(q.xz-vec2(w+7.,2.))-3.4);t=min(t,length(q.xz-vec2(-w-6.,3.))-2.4);d=min(d,t);}
 // un balancier de la taille d'une maison
 {vec3 q=vec3(near0(p.x,590.),p.y-300.,p.z-12.);q.xy=rot(.2)*q.xy;d=min(d,rbox(q-vec3(0,-90.,0),vec3(3.,92.,2.),.5));d=min(d,max(length(q.xy-vec2(0,-196.))-24.,abs(q.z)-5.));}
 d=min(d,p.y-12.-noise(vec3(sin(p.x/PER*2.*PI)*7.,cos(p.x/PER*2.*PI)*7.,p.z*.03))*24.);
 return vec2(d*.8,26.);}
void surface(vec3 p,vec3 n,inout float m,inout float L){L=L*.68+.02+smoothstep(90.,0.,p.y)*.24+(noise(p*.14)-.5)*.12;if(fbm(p*.05)>.6){m=VERDI;L*=.7;}}`,
    bakes: { 'rouage-mid': { w: 960, h: 300, ox: 0, oy: 292, outline: true, rough: 0.7, ss: 3, seed: 3, ramps: { 26: ramp('090606 140d0a 251711 3c261a 5a3b24 7e5834 a87e50'), 5: ramp('07100e 0d1c1a 162e2a 24463e 3a6456 5a8a76') } } } },

  { name: 'rouage-near', yaw: 0, pitch: 0, glsl: WHEEL + /* glsl */`
vec2 map(vec3 p){float X=mod(p.x,PER),d=1e3;for(float i=0.;i<3.;i++){float c=i<1.?130.:i<2.?520.:790.,w=i<1.?20.:i<2.?11.:26.;vec3 q=vec3(X-c,p.y,p.z);d=min(d,length(q.xz)-w);d=min(d,max(length(q.xz)-w-4.,abs(mod(p.y+i*30.,96.)-48.)-5.));}
 for(float i=0.;i<3.;i++){vec3 q=vec3(X-(i<1.?250.:i<2.?278.:660.),mod(p.y+i*9.,24.)-12.,p.z);d=min(d,min(length(vec2(length(vec2(q.x,max(abs(q.y)-4.,0.)))-4.6,q.z))-1.6,length(vec2(length(vec2(q.z,max(abs(mod(p.y+i*9.+12.,24.)-12.)-4.,0.)))-4.6,q.x))-1.6));}
 return vec2(d*.85,27.);}
void surface(vec3 p,vec3 n,inout float m,inout float L){L=L*.8+.02;}`,
    bakes: { 'rouage-near': { w: 960, h: 192, ox: 0, oy: 192, outline: true, ss: 3, seed: 2, ramps: { 27: ramp('050303 0a0605 130c09 20140e 30201a 46301f') } } } },

  // ------------------------------------------------------------------ La Ville sans Fenêtres
  { name: 'ville-far', yaw: 0, pitch: 0.05, glsl: HOUSE + /* glsl */`
vec2 map(vec3 p){float d=1e3;
 for(float r=0.;r<4.;r++){float cw=r<.5?80.:r<1.5?64.:r<2.5?60.:48.;float x=p.x+r*31.,z=p.z+10.+r*54.,c=floor(x/cw);for(float k=-1.;k<2.;k++){float id=mod(c+k,PER/cw)+r*23.+1.;d=min(d,house(vec3(x-(c+k+.5)*cw-(hash(id)-.5)*12.,p.y-r*30.-hash(id+9.)*26.+8.,z),id,cw*.42+hash(id+4.)*8.));}d=min(d,max(z,p.y-r*30.-4.));}
 // le beffroi, dont le cadran n'a pas d'aiguilles
 {vec3 q=vec3(near0(p.x,560.),p.y,p.z+110.);d=min(d,rbox(q-vec3(0,100.,0),vec3(21.,120.,21.),1.));d=min(d,rbox(q-vec3(0,214.,0),vec3(26.,4.,26.),.6));float t=max(abs(q.x),abs(q.z));d=min(d,max(t*.94+(q.y-216.)*.34-22.,-q.y+216.)*.8);d=min(d,max(length(q.xy-vec2(0,186.))-14.,abs(q.z-21.)-1.6));}
 return vec2(d*.85,25.);}
void surface(vec3 p,vec3 n,inout float m,inout float L){${HAZY}vec3 b=vec3(near0(p.x,560.),p.y-186.,p.z);L=L*mix(.6,.2,depth)+mix(.02,.4,depth)+smoothstep(100.,0.,p.y)*.18+(noise(vec3(p.x*.2,floor(p.y/5.),p.z*.1))-.5)*.08;
 // une seule fenêtre, dans toute la ville
 if(abs(p.x-313.)<3.4&&abs(p.y-118.)<5.&&n.z>.3){m=AMBER;L=.8;}
 if(length(b.xy)<13.&&p.z<-84.&&p.z>-92.){L=.74+.1*step(11.,length(b.xy));}}`,
    bakes: { 'ville-far': { w: 960, h: 300, ox: 0, oy: 292, outline: false, rough: 0.75, ss: 3, seed: 6, ramps: { 25: ramp('0a0a16 12122a 1e2040 2e325a 444a74 606890 848cac acb2c6 d8dae0'), 22: ramp('a05a18 e8a030 ffdc70 fffad0') } } } },

  { name: 'ville-mid', yaw: 0, pitch: 0.05, glsl: HOUSE + /* glsl */`
vec2 map(vec3 p){float d=1e3;for(float i=0.;i<6.;i++){float c=i*160.+30.+hash(i)*36.,w=40.+hash(i+3.)*20.;d=min(d,house(vec3(near0(p.x,c),p.y+34.-hash(i+5.)*30.,p.z+20.+hash(i+7.)*20.),i*4.+1.,w));}
 for(float i=0.;i<4.;i++){float c=i*240.+118.+hash(i+11.)*40.;vec3 q=vec3(near0(p.x,c),p.y,p.z-26.);d=min(d,cone2(q,vec3(0,0,0),vec3(0,82.,0),3.,1.7));d=min(d,max(length(q.xz)-6.,abs(q.y-5.)-5.));d=min(d,caps(q,vec3(0,82.,0),vec3(14.,92.,0),1.4));vec3 l=q-vec3(15.,80.,0);d=min(d,max(max(abs(l.x),abs(l.z))-6.-l.y*.16,abs(l.y)-8.));d=min(d,max(max(abs(l.x),abs(l.z))-9.+(l.y-8.)*1.2,abs(l.y-11.)-3.));}
 d=min(d,p.y-8.);return vec2(d*.85,26.);}
void surface(vec3 p,vec3 n,inout float m,inout float L){float r=floor(p.y/5.);L=L*.66+.02+smoothstep(90.,0.,p.y)*.2;if(p.z<16.&&p.y>8.){if(fract(p.y/5.)<.2||fract(p.x/11.+mod(r,2.)*.5)<.09)L-=.05;L+=(noise(vec3(floor(p.x/11.+mod(r,2.)*.5),r,1.))-.5)*.1;
  // fenêtres murées
  vec2 g=vec2(mod(p.x,34.)-17.,mod(p.y,42.)-21.);if(n.z>.8&&abs(g.x)<8.&&abs(g.y)<11.&&hash(floor(p.x/34.)+floor(p.y/42.)*7.)>.35){float e=max(abs(g.x)-8.,abs(g.y)-11.);L=e>-1.8?L+.1:L*.6+(fract(p.y/4.)<.25?-.03:.05);}}}`,
    bakes: { 'ville-mid': { w: 960, h: 300, ox: 0, oy: 292, outline: true, rough: 0.7, ss: 3, seed: 9, ramps: { 26: ramp('05050e 0b0b1a 14152c 212442 34385c 4e547a 737a9c') } } } },

  // ------------------------------------------------------------------ Le Théâtre des Ombres
  { name: 'theatre-far', yaw: 0, pitch: 0.02, glsl: WHEEL + /* glsl */`
vec2 map(vec3 p){float cw=96.,x=mod(p.x,cw)-cw*.5,fl=mod(p.y+4.,82.)-41.,id=mod(floor(p.x/cw),10.)+floor((p.y+4.)/82.)*11.;vec2 r=vec2(p.z+46.,25.);
 // loges : une niche, un balcon ventru, des rideaux
 float hole=max(max(abs(x)-33.,fl-22.-sqrt(max(0.,1.-x*x/1089.))*9.),-fl-22.);r.x=max(r.x,-max(hole,-p.z-90.));r=U(r,vec2(p.z+92.,25.));
 float bal=max(length(vec2(x*.72,p.z+52.))-30.,abs(fl+26.)-8.);r=U(r,vec2(bal*.9,25.));r=U(r,vec2(max(length(vec2(x*.72,p.z+52.))-32.,abs(abs(fl+26.)-8.)-1.6),GOLD));
 float open=hash(id)>.3?1.:0.;float ed=mix(6.,25.,open)+sin(fl*.05)*3.;float cu=max(max(abs(p.z+50.+sin(x*1.1)*1.4)-1.8,ed-abs(x)),max(abs(x)-34.,abs(fl)-25.));r=U(r,vec2(cu*.6,RED));
 float px=mod(p.x+cw*.5,cw)-cw*.5;r=U(r,vec2(length(vec2(px,p.z+44.))-6.,25.));r=U(r,vec2(max(length(vec2(px,p.z+44.))-8.4,abs(abs(fl)-34.)-3.),GOLD));
 r=U(r,vec2(rbox(vec3(x,fl+38.,p.z+44.),vec3(49.,3.,8.),.6),25.));return vec2(r.x*.85,r.y);}
void surface(vec3 p,vec3 n,inout float m,inout float L){float fog=.12+smoothstep(140.,0.,p.y)*.16;L=L*.6+fog*(m==25.?1.:.6);if(p.z<-62.)L*=.5;
 // dans certaines loges, quelqu'un regarde
 float id=mod(floor(p.x/96.),10.)+floor((p.y+4.)/82.)*11.;float x=mod(p.x,96.)-48.,fl=mod(p.y+4.,82.)-41.;if(p.z<-80.&&hash(id)>.3&&hash(id+5.)>.62){for(float s=-1.;s<2.;s+=2.)if(length(vec2(x-s*2.6,fl+4.))<1.2){m=AMBER;L=.8;}}}`,
    bakes: { 'theatre-far': { w: 960, h: 300, ox: 0, oy: 292, outline: false, rough: 0.7, ss: 3, seed: 7, ramps: { 25: ramp('0e0612 1c0c1e 30142c 4a213c 6a344e 8e5062 b4787e d8aca0 f4dcc8'), 7: ramp('16040e 300a1c 541430 7e2444 aa4058 d8746c'), 10: ramp('2a1608 5a3412 966020 d09a3c ffdc84'), 22: ramp('a86018 f0b040 ffe690 fffce0') } } } },

  { name: 'theatre-mid', yaw: 0, pitch: 0.03, glsl: WHEEL + /* glsl */`
float cloud(vec3 p,float s){float d=1e3;for(float i=0.;i<5.;i++)d=min(d,length(p.xy-vec2((i-2.)*s*.8,abs(i-2.)*-s*.3))-s*(.9-.16*abs(i-2.)));return max(max(d,-p.y-s*.6),abs(p.z)-2.);}
vec2 map(vec3 p){float d=1e3,a=p.x/PER*2.*PI;
 // des vagues de carton, sur trois rails
 for(float r=0.;r<3.;r++){float k=12.+r*4.,y=26.+r*20.+abs(sin(p.x/PER*PI*k+r))*16.;d=min(d,max((p.y-y)*.6,abs(p.z-20.+r*22.)-2.));}
 // des toits, une lune, des nuages : tout pend à des fils
 for(float i=0.;i<4.;i++){float c=i*240.+70.+hash(i)*60.,y=140.+hash(i+3.)*80.;vec3 q=vec3(near0(p.x,c),p.y-y,p.z+20.);d=min(d,cloud(q,17.+hash(i+6.)*9.));for(float s=-1.;s<2.;s+=2.)d=min(d,max(length(q.xz-vec2(s*12.,0))-.9,-q.y));}
 {vec3 q=vec3(near0(p.x,520.),p.y-196.,p.z+4.);d=min(d,max(max(length(q.xy)-36.,-(length(q.xy-vec2(16.,8.))-30.)),abs(q.z)-2.4));d=min(d,max(length(q.xz-vec2(-10.,0))-.9,-q.y+20.));}
 // mâts, sacs de sable
 for(float i=0.;i<4.;i++){float c=i*240.+180.+hash(i+9.)*40.;vec3 q=vec3(near0(p.x,c),p.y,p.z-16.);d=min(d,length(q.xz)-4.);d=min(d,max(length(q.xz)-6.,abs(mod(p.y,100.)-50.)-2.));float h=110.+hash(i+12.)*90.;d=min(d,max(length(q.xz-vec2(16.,0))-.8,-p.y+h));d=min(d,ell(q-vec3(16.,h-8.,0),vec3(6.,10.,6.)));}
 return vec2(d,26.);}
void surface(vec3 p,vec3 n,inout float m,inout float L){L=L*.7+.04+smoothstep(80.,0.,p.y)*.18+(noise(p*.16)-.5)*.1;vec2 q=vec2(near0(p.x,520.),p.y-196.);if(length(q)<37.&&abs(p.z+4.)<3.&&length(q-vec2(16.,8.))>29.){m=AMBER;L=L*.6+.4;}}`,
    bakes: { 'theatre-mid': { w: 960, h: 300, ox: 0, oy: 292, outline: true, rough: 0.7, ss: 3, seed: 3, ramps: { 26: ramp('08030a 120816 221026 361c3a 502c50 744868 a07088'), 22: ramp('2c1810 5c3a1c 9c7030 d8ac58') } } } },

  { name: 'theatre-near', yaw: 0, pitch: 0, glsl: WHEEL + /* glsl */`
vec2 map(vec3 p){float X=mod(p.x,PER),d=1e3;for(float i=0.;i<2.;i++){float c=i<1.?110.:640.,w=i<1.?44.:58.;float x=X-c;float f=sin(x*.42)*5.+sin(x*1.1)*1.4;d=min(d,max(abs(p.z+f)-3.,abs(x)-w)*.5);}
 for(float i=0.;i<4.;i++){float c=i<1.?300.:i<2.?322.:i<3.?480.:850.;d=min(d,length(vec2(X-c-sin(p.y/192.*4.*PI+i)*1.4,p.z))-1.7+sin(p.y/192.*48.*PI)*.3);}return vec2(d,27.);}
void surface(vec3 p,vec3 n,inout float m,inout float L){float Y=p.y/192.*2.*PI;L=L*.84+.02+(noise(vec3(p.x*.8,cos(Y),sin(Y)))-.5)*.1;}`,
    bakes: { 'theatre-near': { w: 960, h: 192, ox: 0, oy: 192, outline: true, ss: 3, seed: 2, ramps: { 27: ramp('060207 0e0510 1a0a1a 2a1026 3e1a34 562a42') } } } },

  // ------------------------------------------------------------------------------ La Chambre : le monde à hauteur d'enfant
  { name: 'chambre-far', yaw: 0, pitch: 0.02, glsl: HOUSE + /* glsl */`
vec2 map(vec3 p){float d=1e3,a=p.x/PER*2.*PI;
 // une étagère grande comme une falaise
 d=p.z+92.;for(float y=0.;y<3.;y++)d=min(d,rbox(vec3(mod(p.x,240.)-120.,p.y-44.-y*92.,p.z+70.),vec3(120.5,4.,26.),.6));d=min(d,rbox(vec3(mod(p.x+120.,240.)-120.,p.y-140.,p.z+70.),vec3(5.,170.,26.),.6));
 // ce qu'on y a rangé : livres, cubes, balles, maisons
 for(float y=0.;y<3.;y++){float cw=24.,c=floor(p.x/cw),X=mod(p.x,cw)-cw*.5,id=mod(c,40.)+y*41.;float base=48.+y*92.,h=30.+hash(id)*34.;float k=hash(id+3.);vec3 q=vec3(X,p.y-base,p.z+62.);if(k<.5)d=min(d,min(rbox(q-vec3(-5.,h*.5,0),vec3(4.6,h*.5,13.),.5),rbox(q-vec3(5.,h*.42,0),vec3(4.4,h*.42,13.),.5)));else if(k<.66)d=min(d,rbox(q-vec3(0,10.,0),vec3(10.,10.,10.),1.));else if(k<.78)d=min(d,length(q-vec3(0,11.,0))-11.);else if(k<.9)d=min(d,house(q,id,8.));}
 return vec2(d*.8,25.);}
void surface(vec3 p,vec3 n,inout float m,inout float L){L=L*.62+.06+smoothstep(120.,0.,p.y)*.12+(noise(vec3(p.x*.05,p.y*.6,p.z*.1))-.5)*.08;if(p.z<-88.){vec2 g=mod(p.xy,vec2(48.,48.))-24.;float s=length(g);float a=atan(g.y,g.x);if(s<3.+cos(a*5.)*1.2){m=AMBER;L=.5;}else L*=.7;}}`,
    bakes: { 'chambre-far': { w: 960, h: 300, ox: 0, oy: 292, outline: false, rough: 0.7, ss: 3, seed: 5, ramps: { 25: ramp('0c0c1e 16183a 242a58 36407a 505e9a 7484b4 a0b0cc ccd8dc f4f4e4'), 22: ramp('5a4420 a88838 ecc860 fff4b8') } } } },

  { name: 'chambre-mid', yaw: 0, pitch: 0.04, glsl: HOUSE + /* glsl */`
vec2 map(vec3 p){float d=p.y-10.;
 // des tours de cubes, un train, une toupie
 for(float i=0.;i<6.;i++){float c=i*160.+40.+hash(i)*50.;vec3 q=vec3(near0(p.x,c),p.y-10.,p.z);float n=2.+floor(hash(i+2.)*4.);for(float k=0.;k<5.;k++){if(k>=n)break;vec3 b=q-vec3((hash(i*5.+k)-.5)*14.,15.+k*30.,(hash(i+k)-.5)*8.);b.xz=rot(hash(i*3.+k)*1.4)*b.xz;d=min(d,max(rbox(b,vec3(14.6),1.6),-(max(abs(abs(b.z)-14.8)-.8,max(max(abs(b.x),abs(b.y))-10.,-(max(abs(b.x),abs(b.y))-8.6))))));}
  if(hash(i+9.)>.5)d=min(d,gable(q-vec3(0,n*30.,0),17.,20.,12.));}
 {vec3 q=vec3(near0(p.x,480.),p.y-10.,p.z-16.);d=min(d,rbox(q-vec3(0,18.,0),vec3(26.,9.,11.),2.));d=min(d,cyl(q-vec3(18.,34.,0),4.,9.));d=min(d,rbox(q-vec3(-16.,34.,0),vec3(10.,9.,11.),1.));for(float k=-1.;k<2.;k++)d=min(d,max(length(q.xy-vec2(k*17.,8.))-7.6,abs(abs(q.z)-11.)-2.));vec3 w=q-vec3(-64.,0,0);d=min(d,rbox(w-vec3(0,18.,0),vec3(22.,8.,11.),1.));for(float k=-1.;k<2.;k+=2.)d=min(d,max(length(w.xy-vec2(k*13.,8.))-7.6,abs(abs(w.z)-11.)-2.));}
 // un mobile : des étoiles et une lune au bout de fils
 for(float i=0.;i<7.;i++){float c=i*137.+hash(i+20.)*50.,y=150.+hash(i+21.)*100.;vec3 q=vec3(near0(p.x,c),p.y-y,p.z-6.);float a=atan(q.y,q.x);d=min(d,max(length(q.xy)-10.-cos(a*5.+1.)*3.6,abs(q.z)-2.)*.7);d=min(d,max(length(q.xz)-.7,-q.y+6.));}
 return vec2(d*.85,26.);}
void surface(vec3 p,vec3 n,inout float m,inout float L){L=L*.68+.03+smoothstep(80.,0.,p.y)*.14+(noise(p*.2)-.5)*.08;if(p.y>130.&&abs(p.z-6.)<2.6&&n.z>.5){m=AMBER;L=L*.7+.1;}}`,
    bakes: { 'chambre-mid': { w: 960, h: 300, ox: 0, oy: 292, outline: true, rough: 0.7, ss: 3, seed: 6, ramps: { 26: ramp('07071a 0f1030 1a1e4a 2a3268 424e88 6474a4 90a0bc'), 22: ramp('3a2c1a 7c602c c49c48 f4d884') } } } },
];

export const LATE_SKIES = {
  vents: { colors: '140f2a 221840 38265a 5a386e 84527c b47684 dca28e f4cea4 ffecc4 fffbe8', at: [0.56, 0.62], size: [0.7, 0.4], beam: 0.24, power: 0.7, seed: 140, roof: 0.1 },
  rouage: { colors: '0a0606 160d0a 261710 3e2616 5e3c1e 86592c b4823e dcae62 f6d898 fff4d0', at: [0.5, 0.36], size: [0.5, 0.5], beam: 0.3, power: 0.6, seed: 160, roof: 0.6 },
  ville: { colors: '05050f 0a0b1c 12142e 1e2244 2e345e 444c7a 646e98 8e98b6 bcc4d4 eceef0', at: [0.34, 0.3], size: [0.3, 0.3], beam: 0.06, power: 0.44, seed: 180, roof: 0.5 },
  theatre: { colors: '08030a 140816 240f26 3a1838 582648 7e3c58 aa606a d09080 f0c8a4 fff2d4', at: [0.5, 0.24], size: [0.3, 0.6], beam: 0.6, power: 0.62, seed: 200, roof: 0.8 },
  chambre: { colors: '060618 0c0d2c 161a46 242c64 384486 5464a4 7c8cbe aab8d2 d8e0e2 fffce8', at: [0.62, 0.3], size: [0.34, 0.4], beam: 0.4, power: 0.6, seed: 220 },
};
