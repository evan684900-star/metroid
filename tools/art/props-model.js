// Le mobilier de Nétherion, sculpté en volume puis converti en pixels.
// Chaque modèle peut donner plusieurs images (`bakes`) : graine, usure, taille.

const FIGURE = /* glsl */`
// Drapé : cône dont les plis se creusent vers le bas.
float robe(vec3 p,float h,float r0,float r1,float k,float ph){
 float t=clamp(1.-p.y/h,0.,1.);float a=atan(p.z,p.x);
 float w=mix(r0,r1,pow(t,1.3));
 float f=(abs(sin(a*k+t*1.8+ph))-.5)*mix(.4,2.6,t)+sin(a*2.+ph)*.8*t;
 float d=length(p.xz*vec2(1.,1.2))-w-f;return max(max(d,p.y-h),-p.y)*.6;}
float plinth(vec3 p,float w,float h){
 float d=rbox(p-vec3(0,h*.5,0),vec3(w,h*.5,w*.7),.6);
 d=min(d,rbox(p-vec3(0,2.,0),vec3(w+3.5,2.2,w*.7+3.5),.8));
 d=min(d,rbox(p-vec3(0,h-1.5,0),vec3(w+2.4,1.7,w*.7+2.4),.7));
 vec3 q=p-vec3(0,h*.5,w*.7);d=max(d,-rbox(q,vec3(w-4.,h*.5-6.,1.2),.4));return d;}
float wear(vec3 p,float k){return (noise(p*.22)-.5)*k+(noise(p*.7)-.5)*k*.35;}
void weather(vec3 p,vec3 n,inout float m,inout float L){
 if(m==STONE||m==RUIN){
  float c=crack(p*.075+3.);L-=smoothstep(.045,.0,c)*.32;
  L+=(noise(p*.35)-.5)*.14-(1.-smoothstep(.0,26.,p.y))*.07;
  float wet=noise(vec3(p.x*.5,p.y*.05,p.z*.5));L-=smoothstep(.62,.8,wet)*.12;
  float mo=fbm(p*.11+7.)+n.y*.24-(p.y)*.0022;
  if(mo>.70&&n.y>-.2)m=MOSS;}}
`;

export const M = (name, glsl, bakes, extra = {}) => ({ name, glsl: FIGURE + glsl, bakes, ...extra });

export const PROPS = [
  // ------------------------------------------------------------- statues
  M('pleureuse', /* glsl */`
vec2 map(vec3 p){
 float w=wear(p,1.);vec2 r=vec2(plinth(p,17.,25.)+w*.5,STONE);
 vec3 q=p-vec3(0,25,0);
 r=U(r,vec2(robe(q,62.,8.,16.5,5.,1.)+w*.4,STONE));
 // manteau ouvert sur les côtés
 {float a=atan(q.z,q.x);float t=clamp((66.-q.y)/62.,0.,1.);float W=mix(7.,19.,pow(t,.7))+sin(a*6.)*1.1*t;
  float d=abs(length(q.xz*vec2(1.,1.15))-W)-1.1;d=max(d,q.y-66.);d=max(d,7.+noise(vec3(a*3.,1.,2.))*9.-q.y);
  d=max(d,(.55+t*.5-abs(a-PI*.5))*max(length(q.xz),1.));r=S(r,vec2(d*.6,STONE),1.);}
 // bras repliés, mains sur le visage
 for(float s=-1.;s<2.;s+=2.){vec3 sh=vec3(s*9.,57.,0),el=vec3(s*11.5,43.,9.),ha=vec3(s*2.6,63.,12.);
  r=S(r,vec2(cone2(q,sh,el,5.4,4.8),STONE),2.);r=S(r,vec2(cone2(q,el,ha,4.6,2.),STONE),1.5);
  for(float i=0.;i<4.;i++)r=S(r,vec2(caps(q,ha+vec3(0,0,.6),ha+vec3(s*(i*1.1-1.4),6.4-abs(i-1.3)*.7,-.4),.72),STONE),.3);}
 vec3 h=q-vec3(0,69,3.);h.yz*=rot(-.28);
 float o=ell(h,vec3(8.4,10.5,9.));o=smin(o,cone2(h,vec3(0,6,-2),vec3(0,8.5,-9.),5.,1.5),3.);
 o=smin(o,cone2(h,vec3(0,-6,-1),vec3(0,-14,-2),7.,10.),4.);
 float in_=ell(h-vec3(0,-1.,6.),vec3(5.9,8.,7.));r=S(r,vec2(smax(o,-in_,1.),STONE),1.);
 r=U(r,vec2(ell(h-vec3(0,-1.,2.5),vec3(5.,7.,5.)),STONE));
 r.x+=smoothstep(.07,.0,crack(p*.07))*.5;return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){weather(p,n,m,L);if(p.y>86.&&p.z>4.&&abs(p.x)<5.&&n.z>.3&&p.z<9.)L*=.55;}`,
  { 'statue-0': { w: 62, h: 116, oy: 112, yaw: 0.38 } }),

  M('gardien', /* glsl */`
vec2 map(vec3 p){
 float w=wear(p,1.);vec2 r=vec2(plinth(p,18.,18.)+w*.5,STONE);
 vec3 q=p-vec3(0,18,0);
 r=U(r,vec2(robe(q,40.,9.5,15.,4.,.4)+w*.3,STONE));
 r=S(r,vec2(cone2(q,vec3(0,36,0),vec3(0,56,0),9.5,12.),STONE),3.);
 for(float s=-1.;s<2.;s+=2.){
  r=S(r,vec2(ell(q-vec3(s*13.5,59.,0),vec3(6.6,5.4,6.4)),STONE),1.);
  r=S(r,vec2(ell(q-vec3(s*14.8,55.,0),vec3(6.2,4.6,6.)),STONE),.5);
  vec3 el=vec3(s*16.,42.,6.),ha=vec3(s*1.6,41.,15.);
  r=S(r,vec2(cone2(q,vec3(s*14.,56.,0),el,5.,4.2),STONE),1.);r=S(r,vec2(cone2(q,el,ha,4.4,3.),STONE),1.);
  r=U(r,vec2(length(q-ha)-3.2,STONE));}
 // épée fichée devant lui
 r=U(r,vec2(max(box(q-vec3(0,18.,15.),vec3(2.6,21.,.9)),abs(q.x)*.5+abs(q.z-15.)-1.3),IRON));
 r=U(r,vec2(rbox(q-vec3(0,37.5,15.),vec3(9.5,1.3,1.4),.5),BRONZE));r=U(r,vec2(length(q-vec3(0,46.8,15.))-2.,BRONZE));
 // plastron, ceinture
 r=U(r,vec2(torus((q-vec3(0,37,0)).xzy,10.2,1.5),STONE));
 // heaume fendu, couronne de pointes
 vec3 h=q-vec3(0,70,1.);float o=ell(h,vec3(7.6,9.5,8.4));o=smax(o,-(h.y+8.),1.);
 o=max(o,-box(h-vec3(0,0,8.),vec3(5.2,.9,4.)));o=max(o,-box(h-vec3(0,-4.,8.),vec3(.8,4.5,4.)));
 float a=atan(h.x,h.z),k=mod(a+PI/7.,2.*PI/7.)-PI/7.;float R=length(h.xz);vec3 c=vec3(sin(k)*R,h.y-6.,cos(k)*R-7.4);
 float sp=max(abs(c.x)*1.2+c.y*.32-2.4,abs(c.z)-.9);sp=max(sp,-c.y);sp=max(sp,(a>.5&&a<1.6)?c.y-2.5:c.y-9.);
 r=U(r,vec2(o,STONE));r=U(r,vec2(sp*.7,BRONZE));
 // cape
 {float t=clamp((60.-q.y)/60.,0.,1.);float d=abs(q.z+7.+t*6.+sin(q.x*.55)*1.2*t)-1.;d=max(d,abs(q.x)-mix(12.,21.,t));d=max(d,q.y-60.);d=max(d,3.+noise(vec3(q.x*.3,0,0))*12.-q.y);r=S(r,vec2(d*.7,STONE),1.);}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){weather(p,n,m,L);if(m==BRONZE&&fbm(p*.2)>.5)m=VERDI;}`,
  { 'statue-1': { w: 66, h: 112, oy: 108, yaw: -0.42 } }),

  M('ange', /* glsl */`
float feather(vec3 p,vec3 a,vec3 b,float w,float th){vec3 q=p-a,d=b-a;float L=length(d);vec3 u=d/L;float h=clamp(dot(q,u)/L,0.,1.);
 vec3 r=q-u*h*L;vec3 v=normalize(vec3(-u.y,u.x,0));float x=dot(r,v),z=r.z,ax=dot(r,u);float ww=w*(.55+.75*sin(min(h*1.25+.15,1.)*2.6));
 return (length(vec3(max(abs(x)-ww,0.),max(abs(z)-th,0.),ax))-.5+abs(x)*.10)*.8;}
float wing(vec3 p,float s,float cut){
 float d=1e3;for(float i=0.;i<9.;i++){float t=i/8.;float a=mix(1.30,-1.05,t);float len=mix(46.,20.,pow(t,.8));if(i<cut)len*=.30+.05*i;
  vec3 o=vec3(s*(3.+t*3.),12.-t*12.,-2.-t*2.5);d=min(d,feather(p,o,o+vec3(s*cos(a)*len,sin(a)*len,-3.),3.4,.7));}
 for(float i=0.;i<7.;i++){float t=i/6.;float a=mix(1.25,-.95,t);float len=mix(25.,12.,t);if(i<cut-1.)len*=.5;vec3 o=vec3(s*3.,11.-t*11.,1.5-t*2.);d=min(d,feather(p,o,o+vec3(s*cos(a)*len,sin(a)*len,-1.),3.,.8));}
 d=smin(d,cone2(p,vec3(s*2.,8,2.),vec3(s*9.,18,1.),3.6,2.6),1.5);return d;}
vec2 map(vec3 p){
 float w=wear(p,1.);vec2 r=vec2(plinth(p,16.,20.)+w*.5,STONE);vec3 q=p-vec3(0,20,0);
 r=U(r,vec2(robe(q,52.,6.5,14.,5.,2.2)+w*.4,STONE));
 r=S(r,vec2(cone2(q,vec3(0,46,0),vec3(0,60,0),6.8,8.4),STONE),2.5);
 r=S(r,vec2(wing(q-vec3(2,56,-8),1.,0.),STONE),.8);r=S(r,vec2(wing(q-vec3(-2,56,-8),-1.,6.),STONE),.8);
 // cou brisé : la tête repose au pied du socle
 float n_=cone2(q,vec3(0,60,0),vec3(0,69,.5),4.2,3.3);n_=max(n_,q.y-65.5-noise(q*.6)*3.);r=S(r,vec2(n_,STONE),2.);
 // bras tendant une coupe
 r=S(r,vec2(cone2(q,vec3(8,58,0),vec3(12,46,8),4.,3.4),STONE),1.5);r=S(r,vec2(cone2(q,vec3(12,46,8),vec3(6,46,18),3.2,2.2),STONE),1.);
 r=S(r,vec2(cone2(q,vec3(-8,58,0),vec3(-12,46,8),4.,3.4),STONE),1.5);r=S(r,vec2(cone2(q,vec3(-12,46,8),vec3(-5,46,18),3.2,2.2),STONE),1.);
 vec3 c=q-vec3(0,49,20);float cup=max(abs(length(c*vec3(1.,1.3,1.))-6.5)-.8,c.y-1.);r=U(r,vec2(cup*.8,BRONZE));
 vec3 h=p-vec3(-21,6,12);h.xy*=rot(1.1);float o=ell(h,vec3(5.4,6.8,5.8));o=smin(o,ell(h-vec3(0,1,-2.),vec3(6.4,7.,5.4)),1.);r=U(r,vec2(o,STONE));
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){weather(p,n,m,L);}`,
  { 'statue-2': { w: 96, h: 136, ox: 46, oy: 132, yaw: 0.22 } }),

  // ------------------------------------------------------------- colonnes
  M('colonne', /* glsl */`
// uP0 : 0 base, 1 fût, 2 chapiteau, 3 sommet brisé
float shaft(vec3 p){float d=1e3;for(float i=0.;i<4.;i++){float a=i*PI*.5+PI*.25;d=smin(d,length(p.xz-vec2(cos(a),sin(a))*5.6)-6.2,1.2);}
 for(float i=0.;i<4.;i++){float a=i*PI*.5;d=min(d,length(p.xz-vec2(cos(a),sin(a))*9.8)-2.1);}return d;}
vec2 map(vec3 p){
 float k=uP[0];float row=floor(p.y/32.);float ox=(hash(row+uSeed)-.5)*.9;
 float d=shaft(p-vec3(ox,0,0));float jy=abs(mod(p.y+16.,32.)-16.);d+=smoothstep(1.1,0.,jy)*1.1;
 float w=wear(p,1.6);d+=w*.6;d+=smoothstep(.1,.0,crack(p*.06))*.8;
 if(k<.5){ // base octogonale
  float s=max(max(abs(p.x),abs(p.z)),(abs(p.x)+abs(p.z))*.7071);
  d=min(d,max(s-21.,abs(p.y-4.)-4.)+w*.4);d=min(d,max(s-17.5,abs(p.y-11.)-3.6)+w*.4);
  d=min(d,torus((p-vec3(0,16.5,0)).xzy,13.6,2.6));d=min(d,torus((p-vec3(0,21.5,0)).xzy,12.4,1.6));}
 if(k>1.5&&k<2.5){ // chapiteau à feuilles recourbées ; sommet à y=40
  float t=clamp((p.y-8.)/22.,0.,1.);float a=atan(p.z,p.x);
  d=min(d,torus((p-vec3(0,6,0)).xzy,12.6,1.8));
  float R=length(p.xz);d=smin(d,max(R-mix(11.,19.,t*t),abs(p.y-19.)-12.),1.);
  for(float j=0.;j<2.;j++){float n=8.;float ka=mod(a+j*PI/n+PI/n,2.*PI/n)-PI/n;vec3 q=vec3(sin(ka)*R,p.y-(13.+j*9.),cos(ka)*R-(13.6+j*3.6));
   d=min(d,cone2(q,vec3(0,-7,-1.5),vec3(0,2.4,1.),2.6,1.8));d=min(d,length(q-vec3(0,2.6,2.6))-2.1);}
  float s=max(max(abs(p.x),abs(p.z)),(abs(p.x)+abs(p.z))*.76);
  d=min(d,max(s-21.5,abs(p.y-33.)-2.6)+w*.3);d=min(d,max(s-24.,abs(p.y-38.)-2.4)+w*.3);}
 if(k>2.5){float cut=24.+(noise(vec3(p.xz*.16,uSeed))-.5)*30.+p.x*uP[1];d=max(d,(p.y-cut)*.7);}
 return vec2(d*.8,RUIN);}
void surface(vec3 p,vec3 n,inout float m,inout float L){
 float c=crack(p*.07+uSeed);L-=smoothstep(.05,.0,c)*.25;L+=(noise(p*.3)-.5)*.16;
 float wet=noise(vec3(p.x*.45,p.y*.04,p.z*.45));L-=smoothstep(.6,.8,wet)*.14;
 float lim=uP[0]<.5?.60+p.y*.004:uP[0]>1.5?.70:.79;if(fbm(p*.1+uSeed)+n.y*.2>lim)m=MOSS;}`,
  Object.fromEntries([
    ['column-base', { gain: 1.15, params: [0], w: 52, h: 48, oy: 45 }],
    ...[0, 1, 2, 3].map((i) => [`column-shaft-${i}`, { gain: 1.2, params: [1], w: 52, h: 64, oy: 63.5, pitch: 0, seed: 3 + i * 5 }]),
    ['column-cap', { gain: 1.35, params: [2], w: 56, h: 46, oy: 43 }],
    ...[0, 1, 2].map((i) => [`column-broken-${i}`, { gain: 1.2, params: [3, (i - 1) * 0.55], w: 52, h: 56, oy: 55.5, seed: 11 + i * 7 }]),
  ])),

  // ------------------------------------------------------------- arche à vitrail
  M('arche', /* glsl */`
float ga(vec2 p,float w,float s){float c=w*.75;return p.y<s?abs(p.x)-w:length(vec2(abs(p.x)+c,p.y-s))-(w+c);}
vec2 map(vec3 p){
 float w=wear(p,1.6);float o=ga(p.xy,60.,92.),i=ga(p.xy,41.,92.);
 float ruin=p.y-(uP[0]>.5?96.:178.)-p.x*(uP[0]>.5?-1.15:-.5)-(noise(vec3(p.xy*.09,uSeed))-.5)*44.;
 // blocs : joints rayonnants dans l'ogive, assises dans les piédroits
 float an=atan(p.y-92.,abs(p.x)+14.);float jo=p.y<92.?abs(mod(p.y,15.)-7.5):abs(mod(an,.2)-.1)*62.;float bl=smoothstep(1.3,0.,p.y<92.?7.5-jo:6.2-jo);
 float wall=max(max(o,-i),abs(p.z)-11.)+bl*.9+w*.5;
 float d=wall;d=min(d,max(max(ga(p.xy,60.5,92.),-ga(p.xy,53.,92.)),abs(p.z)-14.)+bl*.6+w*.4);
 d=min(d,max(abs(ga(p.xy,44.,92.))-2.4,abs(p.z)-13.5)+w*.3);
 for(float s=-1.;s<2.;s+=2.){vec3 q=p-vec3(s*50.,0,13.);d=min(d,max(length(q.xz)-3.4,abs(q.y-46.)-46.)+w*.2);
  d=min(d,rbox(q-vec3(0,92,0),vec3(6.,3.,5.),1.));d=min(d,rbox(q-vec3(0,4,0),vec3(6.5,4.5,6.),1.));}
 // remplage : deux lancettes et une rose
 vec2 h=vec2(abs(p.x)-20.5,p.y);float t=max(abs(ga(h,19.,78.))-1.5,abs(p.z)-3.);
 vec2 c=p.xy-vec2(0,119.);float R=length(c);t=min(t,max(abs(R-19.)-1.6,abs(p.z)-3.));
 float a=mod(atan(c.y,c.x)+PI/6.,PI/3.)-PI/6.;vec2 k=R*vec2(cos(a),sin(a));t=min(t,max(abs(length(k-vec2(11.5,0))-6.)-1.,abs(p.z)-2.4));
 t=max(t,i);t=max(t,(noise(vec3(p.xy*.055,4.+uSeed))-.70)*30.);
 d=min(d,t+w*.15);d=max(d,ruin*.6);vec2 r=vec2(d*.8,RUIN);
 // éclats de verre encore sertis
 float g=max(max(i,abs(p.z)-.5),ruin*.6);g=max(g,-(R-6.)*step(R,6.5));vec2 lz=vec2(p.x+p.y*.62,p.x-p.y*.62)/9.;vec2 lc=floor(lz);float shard=noise(vec3(p.xy*.045,2.+uSeed))+.30*hash(lc.x*7.+lc.y*13.);
 g=max(g,(.70-shard)*24.);if(p.y<34.)g=max(g,34.-p.y);
 float pick=fract(noise(vec3(lc*.31,3.))*1.7+.25*hash(lc.x*3.+lc.y*11.));r=U(r,vec2(g*.8,pick<.45?GLASS:pick<.78?AMBER:ROSE));
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){
 if(m==GLASS||m==AMBER||m==ROSE){vec2 lz=vec2(p.x+p.y*.62,p.x-p.y*.62)/9.;vec2 lc=floor(lz),lf=fract(lz);L=.42+.5*hash(lc.x*5.+lc.y*17.)+.16*(lf.x-lf.y);if(lf.x<.13||lf.y<.13){m=RUIN;L=.12;}return;}
 float c=crack(p*.06+uSeed);L-=smoothstep(.05,.0,c)*.24;L+=(noise(p*.3)-.5)*.14;
 if(fbm(p*.1+uSeed)+n.y*.22-p.y*.0012>.70)m=MOSS;}`,
  { 'arch-0': { w: 132, h: 184, oy: 180, params: [0], seed: 2 }, 'arch-1': { w: 132, h: 184, oy: 180, params: [1], seed: 7 } }),

  // ------------------------------------------------------------- lanterne : une orante de pierre tend la flamme
  M('orante', /* glsl */`
vec2 map(vec3 p){
 float w=wear(p,.8);vec2 r=vec2(rbox(p-vec3(0,2.,0),vec3(13.,2.4,9.),.8)+w*.4,STONE);
 vec3 q=p-vec3(0,4,0);
 // agenouillée, de profil
 float d=ell(q-vec3(-3.,5.,0),vec3(10.,6.,7.));d=smin(d,cone2(q,vec3(-1,6,0),vec3(1,20,0),7.,5.2),3.);
 float fold=sin(atan(q.z,q.x+3.)*7.)*.5*smoothstep(14.,0.,q.y);d+=fold;
 d=smin(d,ell(q-vec3(1.8,27.5,0),vec3(4.6,5.3,4.5)),1.6);d=smin(d,cone2(q,vec3(-1,30,0),vec3(-5,27,0),3.,1.),1.5);
 d=smax(d,-ell(q-vec3(5.4,26.6,0),vec3(3.4,4.,3.)),.4);r=U(r,vec2(d*.8,STONE));
 for(float s=-1.;s<2.;s+=2.){vec3 e=vec3(9.,21.,s*5.),h=vec3(11.5,31.,s*3.);
  r=S(r,vec2(cone2(q,vec3(2,20,s*4.6),e,2.7,2.3),STONE),1.);r=S(r,vec2(cone2(q,e,h,2.3,1.3),STONE),.7);}
 // cage de bronze
 vec3 c=q-vec3(12.,40.,0);float R=length(c.xz);
 r=U(r,vec2(torus((c+vec3(0,7.6,0)).xzy,4.4,1.),BRONZE));r=U(r,vec2(torus((c-vec3(0,7.6,0)).xzy,4.4,.9),BRONZE));
 float a=atan(c.z,c.x),k=mod(a,PI/3.)-PI/6.;vec2 b=vec2(cos(k),sin(k))*R;float bar=length(vec2(b.x-4.9-1.8*(1.-c.y*c.y/58.),b.y))-.55;r=U(r,vec2(max(bar,abs(c.y)-7.6),BRONZE));
 r=U(r,vec2(max(cone2(c,vec3(0,7.8,0),vec3(0,14.,0),5.6,.5),7.2-c.y),BRONZE));r=U(r,vec2(torus(c-vec3(0,15.6,0),1.8,.55),BRONZE));
 r=U(r,vec2(max(length(c+vec3(0,8.,0))-4.2,c.y+7.6),BRONZE));return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){
 if(m==STONE){L+=(noise(p*.4)-.5)*.12;L-=smoothstep(.06,.0,crack(p*.11))*.2;if(fbm(p*.16+2.)+n.y*.22-p.y*.004>.68)m=MOSS;}
 if(m==BRONZE&&fbm(p*.3)>.6)m=VERDI;}`,
  { lantern: { w: 48, h: 68, ox: 20, oy: 65, yaw: 0.28 } }),

  // ------------------------------------------------------------- stèle et cierges
  M('stele', /* glsl */`
vec2 map(vec3 p){
 float w=wear(p,1.);vec2 r=vec2(rbox(p-vec3(0,2.2,0),vec3(16.,2.6,9.),.8)+w*.5,STONE);
 vec3 q=p-vec3(0,4,0);q.xy*=rot(.045);float d=rbox(q-vec3(0,16.,0),vec3(11.,17.,3.6),1.);
 float top=length(q.xy-vec2(0,26.))-13.;d=max(d,q.y>26.?top:-1e3);d=max(d,q.y-41.+max(0.,q.x-2.)*1.1+noise(q*.5)*2.);
 d=max(d,-max(rbox(q-vec3(0,18.,3.9),vec3(8.4,13.5,1.),.4),0.-1e3));
 r=U(r,vec2(d+w*.35,STONE));
 // cire coulée
 for(float i=0.;i<5.;i++){float x=-13.+i*6.4+(hash(i+3.)-.5)*2.,z=8.+hash(i)*2.5,h=2.5+hash(i+9.)*6.5;vec3 c=p-vec3(x,4.4,z);
  float e=max(length(c.xz)-1.6+sin(c.y*1.2+i)*.18,abs(c.y-h*.5)-h*.5);e=smin(e,ell(c,vec3(2.8,1.3,2.4)),1.);r=U(r,vec2(e,WAX));
  r=U(r,vec2(ell(c-vec3(0,h+1.7,0),vec3(.75,1.9,.75)),FLAMEM));}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){
 if(m==STONE){L+=(noise(p*.4)-.5)*.1;L-=smoothstep(.06,.0,crack(p*.09))*.22;
  vec3 q=p-vec3(0,4,0);q.xy*=rot(.045);vec2 g=vec2(q.x+7.,q.y-7.);vec2 c=floor(g/vec2(3.6,5.));vec2 f=g-c*vec2(3.6,5.);
  if(q.z>2.&&c.x>=0.&&c.x<4.&&c.y>=0.&&c.y<5.){float k=c.x*3.+c.y*17.;bool on=false;
   if(f.x>.4&&f.x<1.5&&f.y>.6&&f.y<4.2&&hash(k)>.3)on=true;if(f.y>1.8&&f.y<2.9&&f.x>.4&&f.x<3.&&hash(k+1.)>.45)on=true;if(f.x>1.9&&f.x<3.&&f.y>2.&&f.y<4.2&&hash(k+2.)>.5)on=true;
   if(f.y>.6&&f.y<1.6&&f.x>1.2&&f.x<3.&&hash(k+5.)>.7)on=true;if(on&&hash(k+4.)>.15){m=RUNE;L=.45+.25*hash(k);}}
  else if(fbm(p*.15+4.)+n.y*.2>.72)m=MOSS;}
 if(m==WAX)L=.35+L*.8+p.y*.01;if(m==FLAMEM)L=.75;}`,
  { stele: { w: 46, h: 56, oy: 51, yaw: 0.2 } }),

  M('cierges', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(1e3,0);
 for(float i=0.;i<9.;i++){float x=(hash(i+1.)-.5)*uP[0],z=(hash(i+20.)-.5)*9.,h=2.+pow(hash(i+40.),2.)*15.;vec3 c=p-vec3(x,0,z);float R=1.25+hash(i+7.)*.8;
  float e=max(length(c.xz)-R+sin(c.y*1.3+i)*.2,abs(c.y-h*.5)-h*.5);e=smin(e,ell(c,vec3(R+1.9,1.4,R+1.6)),1.2);e=smin(e,cone2(c,vec3(R*.7,h,R*.4),vec3(R*1.1,h*.4,R*.5),.5,.3),.4);r=U(r,vec2(e,WAX));
  if(hash(i+3.)>.35)r=U(r,vec2(ell(c-vec3(0,h+1.7,0),vec3(.8,2.,.8)),FLAMEM));}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==WAX)L=.18+L*.75+p.y*.022;else L=.75;}`,
  { 'candles-0': { w: 34, h: 26, oy: 23, params: [22], seed: 2 }, 'candles-1': { w: 30, h: 26, oy: 23, params: [15], seed: 5 }, 'candles-2': { w: 44, h: 26, oy: 23, params: [32], seed: 9 } }),

  // ------------------------------------------------------------- Grande Porte
  M('portail', /* glsl */`
float ga(vec2 p,float w,float s){float c=w*.7;return p.y<s?abs(p.x)-w:length(vec2(abs(p.x)+c,p.y-s))-(w+c);}
vec2 map(vec3 p){
 float w=wear(p,1.6);vec2 r=vec2(1e3,0);
 float hole=ga(p.xy,40.,96.);
 // ébrasement : quatre voussures en retrait
 for(float i=0.;i<4.;i++){float W=44.+i*8.;float d=max(max(ga(p.xy,W+7.,96.),-ga(p.xy,W-1.,96.)),abs(p.z)-(5.+i*5.5));
  float an=atan(p.y-96.,abs(p.x)+28.),k=p.y<96.?mod(p.y+i*7.,14.):mod(an*100.,11.);d+=smoothstep(1.4,0.,min(k,(p.y<96.?14.:11.)-k))*1.3;
  float ro=length(vec2(ga(p.xy,W-1.,96.),p.z-(5.+i*5.5)))-1.5;d=min(d,ro);r=U(r,vec2(d+w*.35,STONE));}
 // contreforts, pinacles
 for(float s=-1.;s<2.;s+=2.){vec3 q=p-vec3(s*88.,0,6.);float d=rbox(q-vec3(0,64,0),vec3(11.,64.,16.),.8);
  d=min(d,rbox(q-vec3(0,6,0),vec3(14.5,6.5,20.),1.));d=min(d,rbox(q-vec3(0,56,0),vec3(13.,2.5,18.),1.));d=min(d,rbox(q-vec3(0,128,0),vec3(14.,3.5,19.),1.));
  vec3 t=q-vec3(0,131,4.);float kk=clamp(t.y/52.,0.,1.);float py=max(max(abs(t.x),abs(t.z))-mix(9.,1.,kk),abs(t.y-26.)-26.);py+=smoothstep(1.2,0.,abs(mod(t.y,9.)-4.5))*.0;
  if(s>0.)py=max(py,t.y-27.+t.x*1.2-noise(t*.4)*7.);
  for(float j=0.;j<5.;j++){float y=6.+j*9.;float W=mix(9.,1.,y/52.)+1.;if(s>0.&&y>22.)break;py=min(py,length(vec3(abs(t.x)-W,t.y-y,abs(t.z)-W))-2.3);}
  d=min(d,py*.8);
  // niche avec une silhouette voilée
  d=max(d,-max(ga(q.xy-vec2(0,64),7.,40.),abs(q.z-16.)-7.));d=max(d,-max(ga(q.xy-vec2(0,14),7.,24.),abs(q.z-16.)-6.));
  r=U(r,vec2(d+w*.4,STONE));
  vec3 v=q-vec3(0,64,11.);r=U(r,vec2(robe(v,30.,3.,5.6,4.,s)+w*.1,STONE));r=U(r,vec2(ell(v-vec3(0,33,1),vec3(3.6,5.,3.8)),STONE));
  // colonnettes
  for(float j=0.;j<3.;j++){vec3 c=p-vec3(s*(47.+j*8.),0,8.+j*5.5);r=U(r,vec2(max(length(c.xz)-2.5,abs(c.y-48.)-48.),STONE));r=U(r,vec2(rbox(c-vec3(0,95,0),vec3(4.2,3.,4.2),.8),STONE));r=U(r,vec2(rbox(c-vec3(0,4,0),vec3(4.4,4.4,4.4),.8),STONE));}}
 // gâble et cadran éteint au sommet
 {vec2 g=vec2(abs(p.x),p.y-128.);float gb=max(max(g.x*.80+g.y*.60-73.,-g.y),abs(p.z-4.)-9.);gb=max(gb,-ga(p.xy,71.,96.));float inn=max(g.x*.80+g.y*.60-66.,3.-g.y);gb=max(gb,-max(inn,9.-p.z));
  r=U(r,vec2(gb+w*.4,STONE));vec3 c=p-vec3(0,229.,15.);float R=length(c.xy);
  float d=max(abs(R-11.)-1.8,abs(c.z)-3.);float a=atan(c.y,c.x),k=mod(a+PI/12.,PI/6.)-PI/12.;vec2 t=R*vec2(cos(k),sin(k));d=min(d,rbox(vec3(t-vec2(15.,0),c.z),vec3(3.6,1.1,1.6),.3));
  d=max(d,-(abs(a-1.1)-.35)*12.);r=U(r,vec2(d,BRONZE));r=U(r,vec2(max(R-4.5,abs(c.z)-3.5),BRONZE));}
 // chatons des trois runes
 for(float i=-1.;i<2.;i++){vec3 q=p-vec3(i*44.,186.-abs(i)*38.,25.);r.x=max(r.x,-(length(q.xy)-6.5));r=U(r,vec2(torus(q,7.6,1.9),BRONZE));r=U(r,vec2(max(length(q.xy)-7.,abs(q.z+4.)-1.),VOID));}
 r.x=max(r.x,-max(hole,-200.));return vec2(r.x*.78,r.y);}
void surface(vec3 p,vec3 n,inout float m,inout float L){
 if(m==STONE){L-=smoothstep(.05,.0,crack(p*.045))*.26;L+=(noise(p*.28)-.5)*.15;float wet=noise(vec3(p.x*.4,p.y*.03,1.));L-=smoothstep(.62,.8,wet)*.12;
  float jy=mod(p.y,17.);if(abs(p.x)>76.&&p.y<126.&&jy<1.)L-=.22;if(fbm(p*.08+3.)+n.y*.24-p.y*.0009>.69)m=MOSS;}
 if(m==BRONZE&&fbm(p*.16)>.52)m=VERDI;}`,
  { 'door-frame': { w: 220, h: 262, oy: 257, pitch: 0.06, gain: 1.08 } }),

  M('vantail', /* glsl */`
float ga(vec2 p,float w,float s){float c=w*.7;return p.y<s?abs(p.x)-w:length(vec2(abs(p.x)+c,p.y-s))-(w+c);}
vec2 map(vec3 p){
 float w=wear(p,1.);float d=max(ga(p.xy,41.,96.),abs(p.z)-4.);
 float se=abs(p.x);d+=smoothstep(1.,0.,se)*2.4;
 vec2 e=p.xy-vec2(0,92.);
 // panneaux gravés
 vec2 g=vec2(abs(p.x)-20.,p.y-30.);d=max(d,-rbox(vec3(g,p.z-4.6),vec3(13.,20.,1.6),.5));
 d=min(d,rbox(vec3(g,p.z-3.6),vec3(8.,15.,1.4),.6));
 // l'œil clos : globe, paupières, cils
 float ey=ell(vec3(e,p.z-1.),vec3(30.,17.,12.));vec2 r=vec2(d+w*.35,STONE);
 float lid=e.y+9.-7.*(1.-(e.x*e.x)/900.)*-1.;float line=e.y+3.+sqrt(max(0.,1.-e.x*e.x/900.))*8.;
 ey+=smoothstep(1.3,0.,abs(line))*2.6;r=S(r,vec2(ey+w*.2,STONE),1.);
 float rim=abs(length(e/vec2(34.,21.))-1.)*22.-1.5;r=U(r,vec2(max(rim,abs(p.z-4.)-3.6)*.7,BRONZE));
 for(float i=-4.;i<5.;i++){float x=i*6.4;float y0=-3.-sqrt(max(0.,1.-x*x/900.))*8.;r=U(r,vec2(cone2(vec3(e,p.z),vec3(x,y0,11.-abs(i)*1.4),vec3(x*1.22,y0-7.5-abs(i)*.4,8.),1.1,.5),BRONZE));}
 // larmes
 for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(cone2(vec3(e,p.z),vec3(s*11.,-22.,5.),vec3(s*11.,-34.,5.),.6,2.),BRONZE));
 // rayons au-dessus de l'œil
 for(float i=-3.;i<4.;i++){float a=PI*.5+i*.36;vec2 c=vec2(cos(a),sin(a));r=U(r,vec2(cone2(vec3(e,p.z),vec3(c*26.,4.5),vec3(c*(38.+4.*cos(i*PI)),4.5),1.3,.7),BRONZE));}
 // clous
 vec2 b=vec2(abs(abs(p.x)-20.)-15.5,abs(p.y-30.)-22.5);r=U(r,vec2(length(vec3(b,p.z-4.5))-1.6,BRONZE));
 r.x=max(r.x,ga(p.xy,41.,96.));return vec2(r.x*.75,r.y);}
void surface(vec3 p,vec3 n,inout float m,inout float L){
 vec2 e=p.xy-vec2(0,92.);float op=uP[0]*(1.-e.x*e.x/900.);if(op>0.&&m==STONE&&p.z>2.&&abs(e.y+1.)<13.*sqrt(op)*uP[0]){float R=length(e+vec2(0,1.));L=.55+.3*L;m=BONE;if(R<12.){m=AMBER;L=.55+.45*noise(vec3(atan(e.y+1.,e.x)*5.,R*.2,1.))*(1.1-R/14.);}if(abs(e.x)<3.4*sqrt(max(0.,1.-e.y*e.y/110.)))m=VOID;if(R>11.2&&R<12.6)m=BRONZE,L=.3;return;}
 if(m==STONE){L-=smoothstep(.05,.0,crack(p*.05+1.))*.24;L+=(noise(p*.3)-.5)*.13;L-=.05;if(fbm(p*.09+8.)+n.y*.24-p.y*.002>.72)m=MOSS;}
 if(m==BRONZE&&fbm(p*.16)>.54)m=VERDI;}`,
  { 'door-leaf': { w: 84, h: 160, oy: 159, pitch: 0.02 }, 'door-leaf-half': { w: 84, h: 160, oy: 159, pitch: 0.02, params: [0.5] }, 'door-leaf-open': { w: 84, h: 160, oy: 159, pitch: 0.02, params: [1] } }),

  // ------------------------------------------------------------- grands débris
  M('cloche', /* glsl */`
vec2 map(vec3 p){vec3 q=p-vec3(0,24,0);q.xy*=rot(-.62);
 float y=q.y;float t=clamp((y+26.)/52.,0.,1.);float R=mix(28.,13.,pow(t,.55))+3.5*exp(-t*9.);R-=smoothstep(.86,1.,t)*7.;
 float d=abs(length(q.xz)-R)-1.6;d=max(d,abs(y)-26.);d=min(d,max(length(q.xz)-R,abs(y-24.)-2.5));
 for(float i=0.;i<3.;i++){float yy=i<1.?-21.:i<2.?-14.:15.;float RR=mix(28.,13.,pow(clamp((yy+26.)/52.,0.,1.),.55))+3.5*exp(-clamp((yy+26.)/52.,0.,1.)*9.);d=min(d,torus((q-vec3(0,yy,0)).xzy,RR+1.2,1.1));}
 d=min(d,torus(q-vec3(0,31,0),4.4,1.7));vec3 f=q-vec3(8,-26,24);d=max(d,-ell(f,vec3(8.,17.,20.)));
 float a=atan(q.z,q.x);vec2 r=vec2(d*.75+wear(p,.6)*.3,BRONZE);
 r=U(r,vec2(cone2(q,vec3(0,18,0),vec3(3,-24,3),1.3,1.6),IRON));r=U(r,vec2(length(q-vec3(3,-26,3))-4.6,IRON));
 for(float i=0.;i<9.;i++){vec3 c=p-vec3((hash(i)-.5)*74.,0.,(hash(i+5.)-.5)*34.+6.);float s=2.+hash(i+11.)*5.;c.xy*=rot(hash(i+2.)*3.);r=U(r,vec2(rbox(c,vec3(s,s*.7,s*.8),.7),STONE));}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==BRONZE){vec3 q=p-vec3(0,24,0);q.xy*=rot(-.62);L+=(noise(p*.3)-.5)*.16;
 if(q.y>-8.&&q.y<9.){float a=atan(q.z,q.x)*18.;float k=floor(a/3.);if(fract(a/3.)<.55&&hash(k+floor(q.y/4.)*7.)>.45&&mod(q.y,4.)<3.)L-=.16;}
 if(fbm(p*.1+1.)+n.y*.12>.50)m=VERDI;if(fbm(p*.13+6.)+n.y*.3>.86)m=MOSS;}else weather(p,n,m,L);}`,
  { bell: { w: 88, h: 66, ox: 44, oy: 60, yaw: 0.3 } }),

  M('sarcophage', /* glsl */`
vec2 map(vec3 p){float w=wear(p,1.);
 float d=rbox(p-vec3(0,13,0),vec3(40.,10.,15.),1.);d=min(d,rbox(p-vec3(0,3.,0),vec3(45.,3.2,19.),1.));d=min(d,rbox(p-vec3(0,22.5,0),vec3(42.,1.8,17.),.8));
 d=max(d,-box(p-vec3(0,20,0),vec3(36.,12.,11.5)));
 // arcature sur la face
 float x=mod(p.x+8.,16.)-8.;vec2 g=vec2(x,p.y-6.);float c=4.;float ar=g.y<7.?abs(x)-5.2:length(vec2(abs(x)+c,g.y-7.))-(5.2+c);if(abs(p.x)<39.)d=max(d,-max(max(ar,-g.y),abs(p.z-15.)-1.8));
 vec2 r=vec2(d+w*.35,STONE);
 vec3 v=vec3(x,p.y-6.,p.z-13.5);if(abs(p.x)<39.){r=U(r,vec2(robe(v,8.5,1.2,2.8,3.,1.),STONE));r=U(r,vec2(length(v-vec3(0,9.6,.4))-1.7,STONE));}
 // couvercle repoussé, posé de biais
 vec3 q=p-vec3(-34.,20.,17.);q.xy*=rot(-.95);q.yz*=rot(.12);float l=rbox(q,vec3(27.,2.4,12.),.8);l=max(l,-(q.x+20.+noise(q*.4)*7.));r=U(r,vec2(l+w*.3,STONE));
 // gisant sculpté sur le couvercle
 r=S(r,vec2(ell(q-vec3(2.,2.6,0),vec3(17.,3.4,5.)),STONE),1.);r=S(r,vec2(ell(q-vec3(20.,3.6,0),vec3(4.,3.6,3.6)),STONE),1.);
 // drap rouge qui déborde
 {float t=clamp((24.-p.y)/20.,0.,1.);vec3 s=p-vec3(16.,0,0);float z=17.+sin(s.x*.9)*1.2*t+t*1.4;float c=max(abs(p.z-z)-.7,abs(s.x)-(8.5+t*2.5));c=max(c,p.y-24.5);c=max(c,7.+noise(vec3(s.x*.45,0,0))*8.-p.y);r=U(r,vec2(c*.7,RED));
  r=U(r,vec2(max(rbox(p-vec3(16,24.6,8.),vec3(8.5,.8,9.8),.6)+sin(p.x*.9)*.3,-100.),RED));}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){weather(p,n,m,L);if(m==RED)L+=.06+(noise(p*.6)-.5)*.1;}`,
  { sarcophagus: { w: 112, h: 58, ox: 62, oy: 51, yaw: -0.12, pitch: 0.16 } }),

  M('barque', /* glsl */`
vec2 map(vec3 p){vec3 q=p-vec3(0,8,0);q.xy*=rot(.09);float t=q.x/46.;float W=13.*(1.-t*t*t*t)-1.;float ke=-7.+t*t*t*t*16.;float up=7.+t*t*11.;
 float y=clamp((q.y-ke)/(up-ke),0.,1.);float half_=W*sqrt(y)+.3;float d=abs(abs(q.z)-half_)-1.1;d=max(d,q.y-up);d=max(d,ke-q.y);d=max(d,abs(q.x)-46.);d=min(d,max(max(abs(q.z)-half_,abs(q.y-ke-2.)-1.5),abs(q.x)-42.));
 float pl=abs(mod(y*4.,1.)-.5);d+=smoothstep(.1,0.,.5-pl)*.0+smoothstep(.42,.5,pl)*.9;
 d=max(d,-(length(vec3(q.x+18.,q.y-2.,q.z-13.))-7.-noise(q*.6)*3.));vec2 r=vec2(d*.6,WOOD);
 r=U(r,vec2(max(abs(abs(q.z)-half_)-1.8,abs(q.y-up)-1.)*.7+step(46.,abs(q.x))*4.,WOOD));
 for(float i=-1.;i<2.;i++)r=U(r,vec2(rbox(q-vec3(i*17.,4.,0),vec3(2.4,.9,10.),.3),WOOD));
 // mât rompu et lanterne éteinte à la proue
 float m=cone2(q,vec3(4,-2,0),vec3(1,38,0),2.,1.5);m=max(m,q.y-31.-noise(q*.8)*6.);r=U(r,vec2(m,WOOD));
 r=U(r,vec2(cone2(q,vec3(43,16,0),vec3(50,34,0),1.5,.9),WOOD));r=U(r,vec2(cone2(q,vec3(50,34,0),vec3(57,33,0),.9,.7),WOOD));vec3 l=q-vec3(56.5,27.,0);r=U(r,vec2(max(length(l.xz)-3.,abs(l.y)-3.6),BRONZE));r=U(r,vec2(cone2(l,vec3(0,3.6,0),vec3(0,6.,0),3.4,.4),BRONZE));
 {vec3 s=q-vec3(-6,17,0);float tt=clamp((28.-q.y)/24.,0.,1.);float c=max(abs(q.z-1.-sin(q.x*.5+q.y*.15)*1.6)-.6,max(-(q.x+20.*tt+1.),q.x-1.));c=max(c,q.y-29.);c=max(c,6.+noise(vec3(q.x*.35,0,1))*13.-q.y);r=U(r,vec2(c*.6,RED));}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==WOOD){L+=(noise(p*vec3(.12,1.4,.5))-.5)*.3;if(fbm(p*.12)+n.y*.25-p.y*.006>.66)m=MOSS;}if(m==RED)L-=.05;}`,
  { boat: { w: 124, h: 62, ox: 54, oy: 55, yaw: -0.3, pitch: 0.16 } }),

  M('gravats', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(1e3,0);float N=uP[0],W=uP[1];
 for(float i=0.;i<N;i++){float u=hash(i+1.)-.5;float s=mix(2.,8.5,pow(hash(i+30.),1.6))*(1.-abs(u)*.8);vec3 c=p-vec3(u*W,s*.45+hash(i+4.)*3.*(1.-abs(u)*2.),(hash(i+60.)-.5)*18.);
  c.xy*=rot(hash(i+80.)*3.);c.xz*=rot(hash(i+90.)*3.);float d=rbox(c,vec3(s,s*(.45+.4*hash(i+7.)),s*.75),.8)+wear(c,1.6)*.7;r=U(r,vec2(d*.85,STONE));}
 if(uP[2]>.5){vec3 c=p-vec3(W*.16,8.5,2.);c.xy*=rot(1.25);float a=atan(c.z,c.x);float d=max(length(c.xz)-10.-abs(sin(a*6.))*1.2,abs(c.y)-11.);d=max(d,c.y-6.-noise(c*.4)*7.);r=U(r,vec2(d*.8,STONE));}
 if(uP[2]>1.5){vec3 h=p-vec3(-W*.24,7.,8.);h.xy*=rot(.5);float d=ell(h,vec3(6.4,8.,6.6));d=smin(d,ell(h-vec3(0,1.,-2.),vec3(7.4,8.6,6.)),1.);d=smax(d,-(length(h-vec3(2.4,1.,7.))-1.8),.4);d=smax(d,-(length(h-vec3(-2.4,1.,7.))-1.8),.4);d=smin(d,cone2(h,vec3(0,2,6.4),vec3(0,-1.5,7.4),.8,1.1),.6);r=U(r,vec2(d,STONE));}
 r.x=max(r.x,-p.y-.5);return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){weather(p*vec3(1,1,1)+vec3(uSeed*9.,0,0),n,m,L);}`,
  { 'rubble-0': { w: 60, h: 26, oy: 23, params: [16, 48, 0], seed: 3 }, 'rubble-1': { w: 72, h: 32, oy: 28, params: [18, 60, 1], seed: 6 }, 'rubble-2': { w: 44, h: 20, oy: 17, params: [11, 34, 0], seed: 14 }, 'rubble-3': { w: 72, h: 32, oy: 28, params: [18, 58, 2], seed: 21 } }),

  M('depouille', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(1e3,0);
 // armure affaissée, crâne, lame plantée
 vec3 q=p-vec3(-4,8,0);q.xy*=rot(.42);float d=ell(q,vec3(7.4,8.6,5.8));d=max(d,-(q.y+7.));d=max(abs(d+.6)-.8,-1.);r=U(r,vec2(d,IRON));
 r=U(r,vec2(ell(p-vec3(-10.5,13,3.4),vec3(4.,3.2,4.)),IRON));r=U(r,vec2(ell(p-vec3(1.4,12.4,4.),vec3(3.8,3.,3.8)),IRON));
 vec3 h=p-vec3(-2.2,19.4,3.);h.xy*=rot(.35);d=ell(h,vec3(4.2,4.4,4.4));d=smin(d,rbox(h-vec3(.6,-3.8,1.6),vec3(2.3,1.7,2.),.7),1.);d=smax(d,-(length(h-vec3(2.2,-.4,3.6))-1.35),.2);d=smax(d,-(length(h-vec3(-1.3,-.4,4.))-1.35),.2);r=U(r,vec2(d,BONE));
 r=U(r,vec2(cone2(p,vec3(2,11,4),vec3(8.5,6,6),1.1,.9),BONE));r=U(r,vec2(cone2(p,vec3(8.5,6,6),vec3(12.5,1,7),.9,.8),BONE));
 r=U(r,vec2(cone2(p,vec3(-2,3,2),vec3(9,4.5,4),2.6,2.),IRON));r=U(r,vec2(cone2(p,vec3(9,4.5,4),vec3(18,1.6,5),1.9,1.5),IRON));r=U(r,vec2(ell(p-vec3(19.6,2.6,5),vec3(1.7,3.2,1.7)),IRON));
 vec3 s=p-vec3(-17,16,0);s.xy*=rot(-.16);r=U(r,vec2(max(box(s-vec3(0,-3,0),vec3(1.5,15.,.6)),abs(s.x)*.6+abs(s.z)-.95),IRON));r=U(r,vec2(rbox(s-vec3(0,12,0),vec3(5.,.9,1.),.4),BRONZE));r=U(r,vec2(max(length(s.xz)-.9,abs(s.y-16.)-4.),BOOT));r=U(r,vec2(length(s-vec3(0,21,0))-1.5,BRONZE));
 {vec3 c=s-vec3(0,6,1.4);float t=clamp((6.-c.y)/14.,0.,1.);float k=max(abs(c.z-sin(c.x*1.2)*.5)-.5,abs(c.x-1.-t*2.)-(2.4+t));k=max(k,c.y-5.);k=max(k,-9.+noise(vec3(c.x*.8,0,0))*6.-c.y);r=U(r,vec2(k*.7,RED));}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==IRON){L+=.05+(noise(p*.6)-.5)*.2;if(fbm(p*.25+2.)>.60)m=BRONZE,L*=.55;if(fbm(p*.2)+n.y*.25>.80)m=MOSS;}if(m==BONE)L+=.08;}`,
  { remains: { w: 54, h: 44, ox: 28, oy: 40, yaw: 0.15 } }),

  M('urnes', /* glsl */`
float urn(vec3 p,float h,float b){float t=p.y/h;float R=b*(.42+.75*sin(clamp(t*1.12+.12,0.,1.)*PI*.86));if(t>.78)R=b*.5+smoothstep(.86,1.,t)*b*.25;return max(length(p.xz)-R,abs(p.y-h*.5)-h*.5);}
vec2 map(vec3 p){vec2 r=vec2(urn(p-vec3(-9,0,0),25.,8.5),BRONZE);vec3 q=p-vec3(8,6.5,5);q.xy*=rot(-1.32);q.y+=8.;r=U(r,vec2(max(urn(q,20.,7.4),q.y-14.-noise(q*.5)*5.),BRONZE));
 r=U(r,vec2(max(abs(urn(p-vec3(4,0,-9),18.,7.)),-1.),STONE));for(float i=0.;i<5.;i++){vec3 c=p-vec3(16.+hash(i)*9.,.8,4.+hash(i+3.)*9.);c.xy*=rot(hash(i+5.)*2.);r=U(r,vec2(rbox(c,vec3(1.6+hash(i+8.)*1.4,.6,1.6),.3),BRONZE));}
 return vec2(r.x*.8,r.y);}
void surface(vec3 p,vec3 n,inout float m,inout float L){L-=.06;float b=mod(p.y,6.5);if(b<1.1&&p.x<0.)L-=.2;if(p.x<0.&&p.y>9.&&p.y<14.&&mod(atan(p.z,p.x+9.)*6.+p.y,2.)<.8)L+=.2;L+=(noise(p*.4)-.5)*.16;if(fbm(p*.14)+n.y*.2>.66)m=VERDI;}`,
  { urns: { w: 56, h: 32, ox: 26, oy: 29 } }),

  // ------------------------------------------------------------- suspendus
  M('etendard', /* glsl */`
vec2 map(vec3 p){float H=uP[0];vec3 q=p+vec3(0,6,0);float t=clamp(-q.y/H,0.,1.);
 float z=sin(q.x*.38+t*2.+uSeed)*2.2*(.35+t)+sin(t*5.+uSeed)*2.2*t;float W=15.-t*1.5;
 float d=max(abs(q.z-z)-.6,abs(q.x+sin(t*4.+uSeed)*1.4*t)-W);d=max(d,q.y);
 float hem=-H+pow(noise(vec3(q.x*.24,uSeed,0)),1.4)*34.+noise(vec3(q.x*.8,uSeed,3.))*7.-abs(q.x)*.5;d=max(d,hem-q.y);
 d=max(d,-(length((q.xy-vec2(6.,-H*.62))*vec2(1.,.55))-3.5-noise(q*.35)*4.));vec2 r=vec2(d*.6,RED);
 r=U(r,vec2(max(length(q.yz)-1.5,abs(q.x)-19.),BRONZE));r=U(r,vec2(length(vec3(abs(q.x)-19.5,q.yz))-2.6,BRONZE));
 for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(cone2(q,vec3(s*17.,0,0),vec3(0,14,0),.6,.6),IRON));return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m!=RED)return;vec3 q=p+vec3(0,6,0);L+=(noise(p*vec3(.9,.12,.9))-.5)*.16-.04;float H=uP[0];
 vec2 e=q.xy-vec2(0,-H*.33);float R=length(e*vec2(1.,1.5));bool em=abs(R-9.5)<1.1&&e.y<1.5||abs(length(e-vec2(0,8.))-11.)<.9&&e.y<-1.&&abs(e.x)<8.5;
 float a=atan(e.y,e.x);if(R>11.5&&R<15.5&&fract(a*7./PI)<.28&&e.y>0.)em=true;if(e.y<-6.&&e.y>-13.&&abs(mod(e.x+2.,4.)-2.)<.7&&abs(e.x)<7.)em=true;
 if(em&&noise(p*.5)>.32){m=GOLD;L=L*.8+.1;}if(abs(abs(q.x)-12.6)<.7&&noise(p*.4)>.4){m=GOLD;L=L*.7;}if(q.y<-H*.72)L-=.08;}`,
  { 'banner-0': { w: 48, h: 128, ox: 24, oy: 18, params: [104], seed: 2, yaw: 0.15 }, 'banner-1': { w: 48, h: 104, ox: 24, oy: 18, params: [80], seed: 9, yaw: -0.2 } }),

  M('chaine', /* glsl */`
// uP0 : 0 maillons (période 16), 1 crochet, 2 cage, 3 encensoir
float link(vec3 p){vec3 q=p;q.y=abs(q.y)-2.6;q.y=max(q.y,0.);return length(vec2(length(q.xy)-2.,q.z))-.75;}
float chain(vec3 p){float d=1e3;for(float k=-1.;k<2.;k++){float c=floor(p.y/7.+.5)+k;float h=mod(c,2.);vec3 q=p-vec3(0,c*7.,0);if(h>.5)q=q.zyx;d=min(d,link(q));}return d;}
vec2 map(vec3 p){float k=uP[0];vec2 r=vec2(1e3,0);
 if(k<.5)return vec2(chain(p-vec3(0,3.5,0)),IRON);
 r=vec2(max(chain(p-vec3(0,3.5,0)),-6.-p.y),IRON);vec3 q=p+vec3(0,8,0);
 if(k<1.5){float d=cone2(q,vec3(0,2,0),vec3(0,-8,0),1.3,1.6);vec3 c=q-vec3(4.,-9.,0);float ho=length(vec2(length(c.xy)-4.5,c.z))-1.5;ho=max(ho,c.y-max(0.,-c.x)*2.-1.);d=min(d,ho);d=min(d,cone2(c,vec3(4.5,1,0),vec3(5.4,5,0),1.4,.3));r=U(r,vec2(d,IRON));}
 else if(k<2.5){vec3 c=q-vec3(0,-24,0);float R=length(c.xz);float a=atan(c.z,c.x),kk=mod(a,PI/5.)-PI/10.;vec2 b=vec2(cos(kk),sin(kk))*R;float t=clamp(c.y/22.,-1.,1.);float pr=c.y>6.?mix(12.,2.,pow((c.y-6.)/16.,1.4)):12.;
  float d=max(length(vec2(b.x-pr,b.y))-.75,abs(c.y)-22.);if(c.y>24.)d=1e3;for(float i=0.;i<3.;i++)d=min(d,torus((c-vec3(0,-21.+i*13.5,0)).xzy,12.,1.));d=min(d,max(R-12.,abs(c.y+21.5)-1.2));d=min(d,length(c-vec3(0,23,0))-2.6);r=U(r,vec2(d*.8,IRON));
  // ce qui reste du prisonnier
  r=U(r,vec2(ell(c-vec3(3,-16.5,3),vec3(3.8,3.8,4.)),BONE));r=U(r,vec2(cone2(c,vec3(-7,-19,2),vec3(1,-18.6,5),1.2,1.),BONE));r=U(r,vec2(cone2(c,vec3(-3,-19,-4),vec3(-6,-8,5),1.,.9),BONE));r=U(r,vec2(cone2(c,vec3(11,-8,4),vec3(15,-13,8),.9,.8),BONE));}
 else{vec3 c=q-vec3(0,-20,0);float d=max(abs(length(c*vec3(1.,1.25,1.))-8.)-.9,c.y);r=U(r,vec2(d*.8,BRONZE));float l=max(abs(length(c*vec3(1,.9,1))-7.6)-.8,-c.y);float a=atan(c.z,c.x);l=max(l,-(length(vec2(sin(a*3.)*3.,c.y-3.4))-1.5));r=U(r,vec2(l*.7,BRONZE));r=U(r,vec2(torus(c.xzy,8.4,1.1),BRONZE));
  for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(cone2(c,vec3(s*8.,0,0),vec3(0,18,0),.55,.55),IRON));r=U(r,vec2(cone2(c,vec3(0,-6,0),vec3(0,-11,0),1.6,.4),BRONZE));r=U(r,vec2(length(c-vec3(0,1,0))-4.5,FLAMEM));}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==IRON){L+=(noise(p*.8)-.5)*.2;if(noise(p*.23+4.)>.74)m=BRONZE,L*=.5;}if(m==BRONZE&&fbm(p*.2)>.55)m=VERDI;if(m==FLAMEM)L=.3+.5*noise(p*.6);}`,
  { 'chain-link': { w: 11, h: 28, ox: 5.5, oy: 28, params: [0], pitch: 0, yaw: 0.5 }, 'chain-end-0': { w: 20, h: 34, ox: 8, oy: 8, params: [1], pitch: 0, yaw: 0.2 }, 'chain-end-1': { w: 34, h: 66, ox: 16, oy: 8, params: [2], pitch: 0.12, yaw: 0.2 }, 'chain-end-2': { w: 24, h: 50, ox: 12, oy: 8, params: [3], pitch: 0.1, yaw: 0.3 } }),

  // ------------------------------------------------------------- pierre naturelle, plateformes
  M('stalactite', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(1e3,0);for(float i=0.;i<5.;i++){float h=uP[0]*(i<1.?1.:.25+.5*hash(i+2.));float x=i<1.?0.:(hash(i+6.)-.5)*uP[1];vec3 a=vec3(x,3,(hash(i+9.)-.5)*8.);
  float d=cone2(p,a,a+vec3((hash(i+12.)-.5)*3.,-h,0),h*.17+1.6,.35);d+=sin(p.y*.35+i*2.+noise(p*.3)*3.)*.35+wear(p,3.4)*.6;r=S(r,vec2(d*.8,STONE),2.4);}
 r.x=smin(r.x,ell(p-vec3(0,2,0),vec3(uP[1]*.62,4.,7.)),2.);return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){L+=(noise(p*vec3(.6,.2,.6))-.5)*.2;L-=smoothstep(-6.,2.,p.y)*.12;if(fbm(p*.13+uSeed)>.66)m=MOSS;}`,
  Object.fromEntries([0, 1, 2, 3].map((i) => [`stalactite-${i}`, { w: 34, h: [52, 34, 44, 28][i], oy: 3, params: [[46, 27, 37, 21][i], [18, 22, 14, 26][i]], seed: 4 + i * 3, pitch: -0.05 }]))),

  M('corniche', /* glsl */`
vec2 map(vec3 p){float W=uP[0]*.5;vec3 q=p;float w=wear(p,1.4);vec2 r=vec2(1e3,0);
 // dalles irrégulières, clef sculptée, corbeaux
 float n=floor(uP[0]/18.+.5),s=uP[0]/n;float i=clamp(floor((q.x+W)/s),0.,n-1.);float cx=-W+s*(i+.5);
 float dy=0.,h=3.6+hash(i+uSeed)*1.4;vec3 c=q-vec3(cx,-h,0);float d=rbox(c,vec3(s*.5-.35,h,9.),.7);
 d=max(d,-(length(c-vec3((hash(i+3.)-.5)*s,-h,9.))-2.6*hash(i+8.)));r=U(r,vec2(d+w*.25*step(q.y,-2.),STONE));
 r=U(r,vec2(rbox(q-vec3(0,-8.6,-1.),vec3(W-3.,2.,6.5),.6)+w*.4,STONE));
 for(float k=-1.;k<2.;k+=2.){vec3 b=q-vec3(k*(W-10.),-12.,-1.);float e=max(rbox(b,vec3(3.6,5.,5.5),.8),(-b.y*.8-b.x*-k*.0+b.z*.6)-4.6);r=U(r,vec2(e+w*.3,STONE));r=U(r,vec2(length(b-vec3(0,-4.6,1.6))-2.4,STONE));}
 // racines qui pendent
 for(float k=0.;k<6.;k++){float x=(hash(k+20.)-.5)*(uP[0]-8.),l=4.+hash(k+30.)*13.;vec3 o=vec3(x,-8,3.);r=U(r,vec2(cone2(p,o,o+vec3(sin(k*3.)*3.,-l,0),.9,.3),MOSS));}
 return vec2(r.x*.85,r.y);}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==STONE){L+=.06+(noise(p*.4)-.5)*.14;L-=smoothstep(.05,.0,crack(p*.1+uSeed))*.24;
 float top=smoothstep(-5.,0.,p.y);if(fbm(vec3(p.x*.12,p.y*.3,uSeed))+top*.17>.67)m=MOSS;}}`,
  Object.fromEntries([[3, 48], [4, 64], [5, 80], [9, 144]].flatMap(([t, W]) => [0, 1].map((v) => [`platform-${t}-${v}`, { w: W + 4, h: 34, oy: 4, params: [W], seed: t * 3 + v * 11, pitch: 0.1 }])))),

  M('champignons', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(1e3,0);for(float i=0.;i<6.;i++){float x=(hash(i+1.)-.5)*uP[0],h=4.+hash(i+5.)*uP[1],z=(hash(i+9.)-.5)*8.;vec3 a=vec3(x,-1,z),b=vec3(x+(hash(i+2.)-.5)*5.,h,z);
  r=U(r,vec2(cone2(p,a,b,1.1,.7),BONE));vec3 c=p-b;float R=2.2+hash(i+13.)*3.4;float d=max(ell(c,vec3(R,R*.9,R)),-(c.y+.2));d=max(d,-ell(c+vec3(0,.6,0),vec3(R*.8,R*.55,R*.8)));r=U(r,vec2(d*.8,GLASS));}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==GLASS){L=L*.7+.42;if(noise(p*1.3)>.72)L=.98;}}`,
  { 'glowcaps-0': { w: 34, h: 24, oy: 21, params: [22, 12], seed: 3 }, 'glowcaps-1': { w: 26, h: 18, oy: 15, params: [16, 7], seed: 8 } }),

  M('nenuphar', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(1e3,0);for(float i=0.;i<5.;i++){vec3 c=p-vec3(-20.+i*10.+hash(i)*4.,0,(hash(i+4.)-.5)*12.);float R=4.+hash(i+8.)*3.5;float a=atan(c.z,c.x);float d=max(length(c.xz)-R,abs(c.y)-.6);d=max(d,(.28-abs(a-hash(i)*3.))*length(c.xz));r=U(r,vec2(d,MOSS));}
 vec3 f=p-vec3(3,1,2);for(float l=0.;l<2.;l++)for(float i=0.;i<8.;i++){float a=i*PI*.25+l*.39;float o=mix(.75,1.15,l);vec3 dir=vec3(cos(a)*cos(o),sin(o),sin(a)*cos(o));r=U(r,vec2(cone2(f,dir*1.5,dir*(8.-l),1.7,.4),GLASS));}
 r=U(r,vec2(length(f-vec3(0,3,0))-1.8,GOLD));return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==GLASS)L=L*.7+.45;if(m==GOLD)L=.95;}`,
  { lotus: { w: 58, h: 20, ox: 29, oy: 14, pitch: 0.3 } }),

  // ------------------------------------------------------------- parties 2 et 3 : reliques, coffres, mécanismes
  M('autel', /* glsl */`
vec2 map(vec3 p){float w=wear(p,1.2)*.4;vec2 r=vec2(rbox(p-vec3(0,2.5,0),vec3(21.,2.6,13.),.8)+w,STONE);
 r=U(r,vec2(rbox(p-vec3(0,6.5,0),vec3(17.,2.,10.5),.6)+w,STONE));float a=atan(p.z,p.x);
 float t=clamp((p.y-8.)/16.,0.,1.);float col=length(p.xz)-(7.4-4.*sin(t*PI)*.6)-abs(sin(a*5.))*.8;col=max(col,abs(p.y-16.)-8.6);r=U(r,vec2(col*.8,STONE));
 float bowl=max(abs(length((p-vec3(0,31.5,0))*vec3(1.,1.35,1.))-11.)-1.1,p.y-27.6);r=U(r,vec2(bowl*.7,STONE));r=U(r,vec2(torus((p-vec3(0,27.2,0)).xzy,10.6,1.1),GOLD));
 for(float i=0.;i<4.;i++){float b=i*PI*.5+.6;vec3 h=vec3(cos(b)*8.6,20.,sin(b)*8.6);r=U(r,vec2(cone2(p,h,vec3(cos(b)*9.6,28.,sin(b)*9.6),1.3,1.),STONE));}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){weather(p,n,m,L);if(m==STONE&&p.y>3.6&&p.y<8.&&n.z>.5&&abs(mod(p.x+2.,5.)-2.5)<.7&&hash(floor((p.x+2.)/5.))>.3){m=RUNE;L=.3;}}`,
  { autel: { w: 56, h: 40, ox: 28, oy: 36, seed: 4, pitch: 0.2 } }),

  M('relique', /* glsl */`
vec2 map(vec3 p){float k=uP[0];vec2 r=vec2(1e3,0);
 if(k<.5){ // diapason : l'Onde spectrale
  r=vec2(caps(p,vec3(0,-10,0),vec3(0,-3,0),1.2),BRONZE);vec3 q=p-vec3(0,0,0);float u=max(abs(length(vec2(q.x,min(q.y,0.)))-3.6)-1.,abs(q.z)-1.1);u=max(u,q.y-10.);r=U(r,vec2(u*.8,GOLD));r=U(r,vec2(length(p-vec3(0,-11,0))-1.8,GOLD));
  for(float i=0.;i<2.;i++)r=U(r,vec2(max(abs(length(p.xy-vec2(0,6.))-(8.+i*3.4))-.45,max(abs(p.z)-.5,abs(p.y-6.)-2.6-i)),RUNE));}
 else if(k<1.5){ // plume noire : le Dash abyssal
  vec3 q=p;q.xy=rot(.55)*q.xy;float t=clamp((q.y+11.)/23.,0.,1.);q.x+=sin(t*2.6)*2.6-1.;float w=4.6*pow(sin(PI*clamp(t*.92+.06,0.,1.)),.7);float d=max(abs(q.x)-w,abs(q.z)-.6-w*.08);d=max(d,abs(q.y-.5)-11.5);d=max(d,-(abs(fract((q.y+abs(q.x)*.9)*.19)-.5)-.40)*4.*step(1.4,abs(q.x))*-1.-9.);
  r=vec2(d*.6,FUNGUS);r=U(r,vec2(cone2(q,vec3(0,-14,0),vec3(0,11,0),.8,.25),BONE));}
 else if(k<2.5){ // ailes d'os : le Double saut
  for(float s=-1.;s<2.;s+=2.)for(float i=0.;i<5.;i++){float a=.35+i*.33;vec3 o=vec3(s*2.,-2.+i*.3,0),e=o+vec3(s*sin(a)*(13.-i*1.3),cos(a)*(13.-i*1.3),-i*.4);vec3 m=mix(o,e,.55)+vec3(0,1.4,0);r=U(r,vec2(cone2(p,o,m,1.2,1.5),BONE));r=U(r,vec2(cone2(p,m,e,1.5,.25),BONE));}
  r=U(r,vec2(ell(p-vec3(0,-3,0),vec3(2.6,4.,2.4)),GOLD));r=U(r,vec2(length(p-vec3(0,-2.4,2.))-1.2,RUNE));}
 else if(k<3.5){ // trois griffes d'obsidienne : la Griffe dimensionnelle
  for(float i=-1.;i<2.;i++){vec3 a=vec3(i*4.6-1.,8.-abs(i)*1.6,0),b=vec3(i*5.6-2.,-1.,2.6),c=vec3(i*4.-4.4,-11.+abs(i)*2.,-.6);r=U(r,vec2(cone2(p,a,b,2.1,1.7),IRON));r=U(r,vec2(cone2(p,b,c,1.7,.2),FUNGUS));}
  r=U(r,vec2(rbox(p-vec3(-1,8.6,0),vec3(7.6,1.7,2.4),.8),GOLD));}
 else{ // œil-médaillon : la Vision des souvenirs
  float d=max(length(p.xy-vec2(0,-6.))-13.,length(p.xy-vec2(0,6.))-13.);r=vec2(max(abs(d)-1.1,abs(p.z)-1.8),GOLD);r=U(r,vec2(max(d,abs(p.z)-.8),BONE));r=U(r,vec2(ell(p-vec3(0,0,.6),vec3(4.4,4.4,2.2)),RUNE));r=U(r,vec2(ell(p-vec3(0,0,2.),vec3(1.2,3.2,1.6)),VOID));
  for(float i=-2.;i<3.;i++){float a=i*.42;r=U(r,vec2(cone2(p,vec3(sin(a)*9.,cos(a)*9.-1.,0),vec3(sin(a)*13.4,cos(a)*13.4-1.,0),.9,.2),GOLD));r=U(r,vec2(cone2(p,vec3(sin(a)*7.,-cos(a)*7.8,0),vec3(sin(a)*7.6,-cos(a)*10.6,0),.6,.2),GOLD));}}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==GOLD)L=L*.7+.28;if(m==FUNGUS)L=L*.6+(uP[0]<1.5?.10:.42)+noise(p*.7)*.14;if(m==RUNE)L=.65;if(m==IRON)L=L*.9+.16;if(m==BONE)L=L*.8+.2;}`,
  Object.fromEntries(['onde', 'dash', 'saut', 'griffe', 'vision'].map((k, i) => [`relique-${k}`, { w: 32, h: 32, ox: 16, oy: 16, params: [i], yaw: 0.25, pitch: 0.05 }]))),

  M('eclat', /* glsl */`
vec2 map(vec3 p){vec3 q=p;q.y*=.72;vec3 a=abs(q);float d=(a.x+a.y+a.z*1.2-5.4)*.52;d=max(d,length(q.xz)-3.8);vec2 r=vec2(d,uP[0]<.5?ROSE:GLASS);for(float i=0.;i<3.;i++){vec3 c=p-vec3((hash(i+2.)-.5)*8.,-4.+hash(i)*5.,(hash(i+5.)-.5)*4.);r=U(r,vec2((abs(c.x)+abs(c.y)*.6+abs(c.z)-1.7)*.5,uP[0]<.5?ROSE:GLASS));}return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){L=L*.7+.36;}`,
  { 'eclat-vie': { w: 18, h: 22, ox: 9, oy: 11, params: [0], yaw: 0.5 }, 'eclat-echo': { w: 18, h: 22, ox: 9, oy: 11, params: [1], yaw: 0.5 } }),

  M('coffre', /* glsl */`
vec2 map(vec3 p){float o=uP[0];float w=wear(p,.8)*.3;vec2 r=vec2(max(rbox(p-vec3(0,7.5,0),vec3(15.,7.4,9.),1.),-rbox(p-vec3(0,11.,0),vec3(13.2,7.,7.4),.4))+w,WOOD);
 vec3 q=p-vec3(0,14.6,-9.);q.yz=rot(o*1.75)*q.yz;q-=vec3(0,0,9.);float lid=max(length(q.yz*vec2(1.25,1.))-9.4,abs(q.x)-15.4);lid=max(lid,-q.y);lid=max(lid,-max(length(q.yz*vec2(1.25,1.))-7.8,abs(q.x)-13.8));r=U(r,vec2(lid*.8,WOOD));
 for(float s=-1.;s<2.;s++){r=U(r,vec2(max(rbox(p-vec3(s*11.5,7.5,0),vec3(1.7,8.,9.7),.4),-rbox(p-vec3(0,11.,0),vec3(13.4,7.4,7.6),.4)),BRONZE));r=U(r,vec2(max(max(abs(length(q.yz*vec2(1.25,1.))-9.6)-.6,abs(q.x-s*11.5)-1.7),-q.y),BRONZE));}
 r=U(r,vec2(rbox(q-vec3(0,1.,9.4),vec3(2.6,2.8,1.),.5),GOLD));if(o>.5)r=U(r,vec2(ell(p-vec3(0,9.,0),vec3(12.,3.6,6.6)),RUNE));return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==WOOD){L+=(noise(p*vec3(.12,.9,.9))-.5)*.3;if(abs(fract(p.y*.26)-.5)>.44)L-=.2;if(fbm(p*.16)>.64)m=MOSS;}if(m==BRONZE&&fbm(p*.25+2.)>.55)m=VERDI;if(m==RUNE)L=.3+.6*noise(p*.5);}`,
  { coffre: { w: 44, h: 32, ox: 22, oy: 28, params: [0], yaw: 0.32, pitch: 0.2, seed: 3 }, 'coffre-ouvert': { w: 44, h: 40, ox: 22, oy: 36, params: [1], yaw: 0.32, pitch: 0.2, seed: 3 } }),

  M('cristal', /* glsl */`
float shard(vec3 p,vec3 a,vec3 b,float r){vec3 ba=b-a;float h=dot(p-a,ba)/dot(ba,ba);vec3 q=p-a-ba*h;vec3 u=normalize(cross(ba,vec3(.3,.1,1))),v=normalize(cross(ba,u));float an=atan(dot(q,v),dot(q,u)),s=PI/3.;an=mod(an+s*.5,s)-s*.5;float d=length(q)*cos(an);float w=r*(h>.7?(1.-(h-.7)/.3):1.);return max(d-w,max(-h,h-1.)*length(ba))*.7;}
vec2 map(vec3 p){vec2 r=vec2(ell(p-vec3(0,-.5,0),vec3(13.,5.,9.))+wear(p,3.)*.7,STONE);r=U(r,vec2(shard(p,vec3(0,0,0),vec3(1.5,34,0),5.),GLASS));r=U(r,vec2(shard(p,vec3(-4,0,2),vec3(-12,20,3),3.4),GLASS));r=U(r,vec2(shard(p,vec3(5,0,1),vec3(13,16,2),3.),GLASS));r=U(r,vec2(shard(p,vec3(2,0,5),vec3(5,11,9),2.4),GLASS));r=U(r,vec2(shard(p,vec3(-3,0,-3),vec3(-6,25,-5),2.8),GLASS));
 r=U(r,vec2(max(torus((p-vec3(.6,14,0)).xzy,5.6,.8),-1.),BRONZE));return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==GLASS){L=L*.62+.10+uP[0]*.46+smoothstep(.72,.9,noise(p*vec3(.5,.18,.5)))*.2;if(uP[0]>.5&&noise(p*vec3(.4,.12,.4)+3.)>.52)m=RUNE;}}`,
  { cristal: { w: 40, h: 44, ox: 20, oy: 39, params: [0], yaw: 0.3, seed: 2 }, 'cristal-vif': { w: 40, h: 44, ox: 20, oy: 39, params: [1], yaw: 0.3, seed: 2 } }),

  M('herse', /* glsl */`
vec2 map(vec3 p){float d=1e3;for(float i=-1.;i<2.;i++){vec3 q=p-vec3(i*6.4,0,0);d=min(d,rbox(q-vec3(0,42,0),vec3(1.4,42.,1.4),.4));d=min(d,cone2(q,vec3(0,1,0),vec3(0,-6,0),2.,.1));}
 for(float i=0.;i<6.;i++){d=min(d,rbox(p-vec3(0,8.+i*14.,1.2),vec3(9.2,1.5,1.),.4));}vec2 r=vec2(d+(noise(p*.5)-.5)*.4,IRON);for(float i=0.;i<6.;i++)for(float j=-1.;j<2.;j++)r=U(r,vec2(length(p-vec3(j*6.4,8.+i*14.,2.4))-1.2,BRONZE));
 r=U(r,vec2(max(abs(length(p.xy-vec2(0,43.))-5.4)-1.1,abs(p.z-2.)-1.2),GOLD));r=U(r,vec2(ell(p-vec3(0,43,2),vec3(3.4,3.4,1.6)),GLASS));return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==IRON){L+=(noise(p*.8)-.5)*.2;if(noise(p*.21+4.)>.7){m=BRONZE;L*=.6;}}if(m==GLASS)L=L*.6+.4;}`,
  { herse: { w: 26, h: 96, ox: 13, oy: 88, yaw: 0.3, pitch: 0.04 } }),

  M('ronces', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(1e3,0);for(float i=0.;i<7.;i++){vec3 A=vec3((hash(i+uSeed)-.5)*26.,-3,(hash(i+9.)-.5)*9.);float an=hash(i+3.)*6.;for(float k=0.;k<6.;k++){vec3 B=A+vec3(sin(an+k*1.5+i)*8.5,12.6+sin(k*2.+i)*3.,cos(an+k)*3.);B.x=clamp(B.x,-14.,14.);float w=2.5-k*.24;r=U(r,vec2(cone2(p,A,B,w,w-.22),uP[0]<.5?BOOT:FUNGUS));
   vec3 M1=mix(A,B,.5),n=normalize(vec3(-(B-A).y,(B-A).x,3.*sin(k+i)));r=U(r,vec2(cone2(p,M1,M1+n*6.,1.3,.1),BONE));r=U(r,vec2(cone2(p,mix(A,B,.15),mix(A,B,.15)-n*5.,1.2,.1),BONE));A=B;}}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==BOOT){L=L*.9+.08;if(noise(p*.35)>.66)m=ROSE;}}`,
  { ronces: { w: 48, h: 86, ox: 24, oy: 82, params: [0], seed: 5, yaw: 0.2 } }),

  M('rocher', /* glsl */`
vec2 map(vec3 p){vec2 r=vec2(1e3,0);
 for(float i=0.;i<9.;i++){float a=i*2.4;vec3 c=vec3(cos(a)*(i<4.?5.:15.)*(.7+.5*hash(i)),(i<4.?8.:3.5)*(1.-.1*hash(i+3.)),sin(a)*6.);vec3 q=p-c;q.xy=rot((hash(i+7.)-.5)*1.3)*q.xy;q.xz=rot(hash(i+9.)*3.)*q.xz;float s=(i<4.?7.6:4.8)*(.8+.4*hash(i+5.));r=U(r,vec2(rbox(q,vec3(s,s*.72,s*.8),1.2)+wear(p,i)*.4,STONE));}
 r.x=max(r.x,-p.y);
 for(float i=0.;i<4.;i++){vec3 c=p-vec3(-20.+i*13.+hash(i)*3.,0.,9.+hash(i+2.)*2.);float h=6.+hash(i+4.)*7.;r=U(r,vec2(cone2(c,vec3(0),vec3(0,h,0),1.8,1.5),WAX));r=U(r,vec2(ell(c-vec3(0,h+2.4,0),vec3(1.1,2.4,1.1)),FLAMEM));}return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){weather(p,n,m,L);if(m==FLAMEM)L=.7;}`,
  { rocher: { w: 60, h: 30, ox: 30, oy: 26, seed: 6, pitch: 0.12 } }),

  M('bourdon', /* glsl */`
vec2 map(vec3 p){vec3 q=p;float t=clamp(-q.y/74.,0.,1.);float w=mix(17.,34.,pow(t,2.4))+10.*sin(t*PI*.5)*(1.-t)+sin(t*3.)*2.;float R=length(q.xz);float d=max(abs(R-w)-1.8,abs(q.y+38.)-37.);d=max(d,-(crack(vec3(atan(q.z,q.x)*1.6,q.y*.045,2.))-.0)*9.+.25-step(-34.,q.y)*9.);vec2 r=vec2(d*.6,BRONZE);
 r=U(r,vec2(max(ell(q-vec3(0,-2,0),vec3(18.,11.,18.)),-q.y-3.),BRONZE));for(float i=0.;i<4.;i++){float y=-10.-i*19.+i*i*.6;float tt=clamp(-y/74.,0.,1.);float ww=mix(17.,34.,pow(tt,2.4))+10.*sin(tt*PI*.5)*(1.-tt)+sin(tt*3.)*2.;r=U(r,vec2(torus((q-vec3(0,y,0)).xzy,ww+1.2,1.1),GOLD));}
 r=U(r,vec2(torus(q-vec3(0,12,0),6.,2.3),IRON));r=U(r,vec2(caps(q,vec3(0,-6,0),vec3(5,-80,0),2.),IRON));r=U(r,vec2(ell(q-vec3(5.4,-86,0),vec3(6.4,8.,6.4)),IRON));return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){float a=atan(p.z,p.x);if(m==BRONZE){if(fbm(p*.07+2.)+noise(vec3(a*6.,p.y*.03,1.))*.18>.66)m=VERDI;L+=(noise(p*.3)-.5)*.12;
  float y=p.y+43.;float g=abs(fract(a*2.6)-.5);if(abs(y)<6.&&g<.32&&abs(length(vec2(g*14.,y*.7))-3.)<.9){m=GOLD;L*=.9;}}if(m==GOLD)L*=.85;}`,
  { bourdon: { w: 80, h: 118, ox: 40, oy: 20, yaw: 0.2, pitch: -0.05, seed: 2 } }),

  // ------------------------------------------------------------- premier plan : silhouettes
  M('trone', /* glsl */`
vec2 map(vec3 p){float w=wear(p,2.)*.5;vec2 r=vec2(rbox(p-vec3(0,4,2),vec3(34.,4.,18.),1.)+w,STONE);r=U(r,vec2(rbox(p-vec3(0,10,1),vec3(27.,3.,15.),1.)+w,STONE));
 r=U(r,vec2(rbox(p-vec3(0,22,0),vec3(19.,10.,12.),1.4)+w,STONE));r=U(r,vec2(rbox(p-vec3(0,33,1.),vec3(17.,2.,11.5),1.),RED));
 for(float s=-1.;s<2.;s+=2.){r=U(r,vec2(rbox(p-vec3(s*21.,28.,1.),vec3(4.4,15.,12.),1.)+w,STONE));r=U(r,vec2(ell(p-vec3(s*21.,46.,10.),vec3(5.4,5.,6.4)),STONE));r=U(r,vec2(ell(p-vec3(s*21.,48.,15.),vec3(3.6,3.4,4.)),STONE));
  vec3 q=p-vec3(s*19.,0,-9.);float col=max(length(q.xz)-4.6-sin(atan(q.z,q.x)*8.)*.4,abs(q.y-58.)-40.);r=U(r,vec2(col,STONE));r=U(r,vec2(cone2(p,vec3(s*19.,97.,-9.),vec3(s*19.,116.,-9.),5.2,.4),GOLD));r=U(r,vec2(torus((p-vec3(s*19.,96.,-9.)).xzy,5.,1.3),GOLD));}
 float back=rbox(p-vec3(0,66,-10.),vec3(16.5,34.,3.),1.);back=max(back,-(max(abs(p.x)-9.5,abs(p.y-58.)-20.)+.0)*step(-9.,p.z)-(p.z+9.)*0.);r=U(r,vec2(back+w,STONE));r=U(r,vec2(rbox(p-vec3(0,60,-7.4),vec3(10.,22.,1.2),1.),RED));
 // cadran solaire brisé : le même que celui d'Eon, avec le même morceau en moins
 vec3 q=p-vec3(0,112,-9.);float a=atan(q.y,q.x);float ring=max(abs(length(q.xy)-20.)-2.2,abs(q.z)-1.8);float gap=step(.35,a)*step(a,1.35);r=U(r,vec2(ring+gap*9.,GOLD));r=U(r,vec2(max(abs(length(q.xy)-13.)-.9,abs(q.z)-1.2)+gap*9.,GOLD));
 for(float i=0.;i<12.;i++){float b=i*PI/6.+.26;if(b>.35&&b<1.35)continue;vec3 o=vec3(cos(b),sin(b),0);r=U(r,vec2(cone2(q,o*21.,o*(mod(i,3.)<1.?33.:27.),1.8,.3),GOLD));}
 r=U(r,vec2(cone2(q,vec3(0,0,0),vec3(-8.,-9.,1.),1.2,.5),GOLD));r=U(r,vec2(length(q)-3.2,GOLD));return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){float m0=m;weather(p,n,m,L);if(m0==RED){m=RED;L=L*.7+(noise(p*vec3(.5,.1,.5))-.5)*.24;if(noise(p*.2+3.)>.72)m=STONE;}if(m0==GOLD){m=GOLD;L=L*.8+.12+(noise(p*.4)-.5)*.2;if(fbm(p*.14)>.63)m=VERDI;}}`,
  { trone: { w: 100, h: 156, ox: 50, oy: 151, seed: 9, yaw: 0.14, pitch: 0.06 } }),

  M('avant-plan', /* glsl */`
vec2 map(vec3 p){float k=uP[0];float d=1e3;
 if(k<.5){ // balustrade effondrée
  for(float i=0.;i<6.;i++){vec3 q=p-vec3(-60.+i*24.,0,0);if(i==3.)continue;float t=q.y/34.;float R=3.4+3.6*pow(abs(sin(t*PI*1.5+.4)),1.5);d=min(d,max(length(q.xz)-R,abs(q.y-17.)-17.));}
  float rail=rbox(p-vec3(-28,38,0),vec3(50.,4.6,8.),1.);rail=max(rail,p.x-14.+noise(p*.2)*12.);d=min(d,rail);d=min(d,rbox(p-vec3(52,38,0),vec3(18.,4.6,8.),1.));d=min(d,rbox(p-vec3(0,-3,0),vec3(84.,5.,12.),1.));vec3 h=p-vec3(-72,58,0);d=min(d,ell(h,vec3(9,11,9)));d=min(d,cone2(p,vec3(-72,42,0),vec3(-72,48,0),9.,5.));}
 else if(k<1.5){ // main colossale
  vec3 q=p;d=cone2(q,vec3(0,-20,0),vec3(4,28,0),17.,15.);d=smin(d,ell(q-vec3(6,40,0),vec3(19.,17.,10.)),6.);
  for(float i=0.;i<4.;i++){float x=-8.+i*10.;float l=(i<1.?24.:i<2.?34.:i<3.?30.:19.);if(i==1.)l=16.;vec3 a=vec3(x,50.-abs(i-1.5)*3.,0),b=a+vec3((i-1.4)*3.4,l*.6,5.),c=b+vec3((i-1.)*1.4,l*.45,9.);d=smin(d,cone2(q,a,b,5.,4.4),2.);if(i!=1.)d=smin(d,cone2(q,b,c,4.4,3.),1.);}
  d=smin(d,cone2(q,vec3(-10,34,0),vec3(-30,48,6),6.,4.4),4.);d=smin(d,cone2(q,vec3(-30,48,6),vec3(-34,60,8),4.4,3.),1.);d+=wear(p,3.)*.6;}
 else if(k<2.5){ // grille de fer tordue
  for(float i=0.;i<9.;i++){float x=-62.+i*15.5;float h=58.+sin(i*2.)*7.;float be=i>5.?(i-5.)*5.:0.;vec3 a=vec3(x,-4,0),b=vec3(x+be*.4,h*.55,0),c=vec3(x+be*2.2,h-be*.8,0);d=min(d,cone2(p,a,b,1.6,1.5));d=min(d,cone2(p,b,c,1.5,1.4));d=min(d,ell(p-c-vec3(0,4,0),vec3(3.2,7.,2.)));}
  d=min(d,cone2(p,vec3(-68,16,0),vec3(66,14,0),1.8,1.8));d=min(d,cone2(p,vec3(-68,44,0),vec3(40,42,0),1.8,1.8));for(float i=0.;i<4.;i++)d=min(d,length(vec2(length((p-vec3(-54.+i*31.,30,0)).xy)-6.,p.z))-1.3);}
 else{ // racines et fougères
  for(float i=0.;i<9.;i++){float a=mix(-1.25,1.25,i/8.)+sin(i*5.)*.12;vec3 o=vec3(sin(a)*5.,-4,0);float l=34.+20.*hash(i+uSeed);for(float s=0.;s<4.;s++){float t0=s/4.,t1=(s+1.)/4.;vec3 A=o+vec3(sin(a*(1.+t0*.6))*l*t0*1.4,cos(a)*l*t0-t0*t0*13.,0),B=o+vec3(sin(a*(1.+t1*.6))*l*t1*1.4,cos(a)*l*t1-t1*t1*13.,0);d=min(d,cone2(p,A,B,1.5-t0,1.4-t1));
   for(float j=0.;j<3.;j++){vec3 m=mix(A,B,(j+.5)/3.);vec3 n=normalize(vec3(-(B-A).y,(B-A).x,0));float w=(1.-t0)*10.*(.4+t0*2.)*.8+1.5;d=min(d,cone2(p,m,m+n*w-vec3(0,3.5,0),2.2,.4));d=min(d,cone2(p,m,m-n*w-vec3(0,3.5,0),2.2,.4));}}}
  d=min(d,ell(p-vec3(0,-6,0),vec3(26,8,10)));}
 return vec2(d*.8,24.);}
void surface(vec3 p,vec3 n,inout float m,inout float L){L*=1.05;}`,
  Object.fromEntries([[0, 172, 78, 86], [1, 92, 106, 44], [2, 160, 76, 74], [3, 132, 62, 66]].map(([k, w, h, ox]) => [`foreground-${k}`, { w, h, ox, oy: h - 8, params: [k], seed: 3 + k, outline: true }]))),
];
