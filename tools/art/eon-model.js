// Eon : manteau long, pèlerine déchirée, capuche profonde et, derrière la tête,
// un cadran solaire brisé. L'écharpe est simulée en direct par le jeu.
export const EON_W = 60, EON_H = 60, EON_OX = 28, EON_OY = 57;

export const eonModel = {
  name: 'eon', yaw: 0.72, pitch: 0.1,
  glsl: /* glsl */`
vec3 J(int i){return vec3(uP[i*3],uP[i*3+1],uP[i*3+2]);}
// 0 bassin 1 poitrine 2 tête 3 genouG 4 piedG 5 genouD 6 piedD 7 coudeG 8 mainG 9 coudeD 10 mainD
#define SWAY uP[40]
#define FLARE uP[41]
#define LIFT uP[42]
#define PHASE uP[43]
#define BLINK uP[44]
#define NOD uP[45]
#define WEAPON uP[46]
#define WANG uP[47]
#define WTILT uP[48]
#define ROLL uP[49]
#define CHARGE uP[50]
// Où l'arme est tenue : la main, l'autre main ou le dos.
#define GRIP vec3(uP[51],uP[52],uP[53])
// Ciseaux et ombrelle : 0 fermés, 1 grands ouverts.
#define OPEN uP[54]
#define STEEL 40.
#define SPECTRE 41.
#define IVORY 42.
#define VENOM 43.
#define THREAD 44.
#define BELL 45.
#define VANE 46.
#define CANVAS 47.
#define HARP 50.
// Armes : x le long de la lame depuis la main, y le tranchant, z l'épaisseur.
vec2 arm(vec3 p){
 vec3 q=p-GRIP;q.xy=rot(WANG)*q.xy;q.xz=rot(WTILT)*q.xz;vec2 r=vec2(1e3,0);
 if(WEAPON<1.5){ // Épée ancienne : lame large, ébréchée, gouttière et garde de bronze
  float t=clamp((q.x-3.)/30.,0.,1.);float w=mix(3.3,2.4,t)*(1.-smoothstep(.82,1.,t)*.95);w-=max(0.,noise(vec3(q.x*.45,sign(q.y)*9.,2.))-.6)*3.6;
  float d=max(max(abs(q.y)-w,abs(q.z)-1.1+abs(q.y)*.2),max(3.-q.x,q.x-33.));r=vec2(d*.8,STEEL);
  r=U(r,vec2(caps(q,vec3(-4,0,0),vec3(3,0,0),.95),BOOT));r=U(r,vec2(length(q-vec3(-5,0,0))-1.5,GOLD));
  vec3 g=q-vec3(3.4-abs(q.y)*.18,0,0);r=U(r,vec2(rbox(g,vec3(1.,5.2,1.3),.4),GOLD));}
 else if(WEAPON<2.5){ // Lame spectrale : un trait de lumière courbe
  float t=clamp((q.x-3.)/28.,0.,1.);vec3 b=q;b.y+=t*t*4.6;float w=mix(1.9,.3,t*t)+.3;
  r=vec2(max(max(abs(b.y)-w,abs(b.z)-.8),max(2.6-q.x,q.x-31.))*.75,SPECTRE);
  r=U(r,vec2(caps(q,vec3(-5,.4,0),vec3(2,0,0),.85),IRON));r=U(r,vec2(torus(q.zyx-vec3(0,0,2.6),1.9,.55),GOLD));}
 else if(WEAPON<3.5){ // Lance abyssale : hampe de fer, fer barbelé au cœur violet
  r=vec2(caps(q,vec3(-20,0,0),vec3(25,0,0),.85),IRON);
  float t=clamp((q.x-24.)/16.,0.,1.);float w=3.3*sin(PI*pow(t,.62))+.3;float d=max(max(abs(q.y)-w,abs(q.z)-.9),max(24.-q.x,q.x-40.));r=U(r,vec2(d*.7,IVORY));
  r=U(r,vec2(max(max(abs(q.y)-w*.42,abs(q.z)-1.3),max(26.-q.x,q.x-37.))*.7,VENOM));
  for(float k=-1.;k<2.;k+=2.)r=U(r,vec2(cone2(q,vec3(26,k*1.5,0),vec3(20.5,k*6.2,0),1.15,.25),IVORY));
  r=U(r,vec2(torus(q.zyx-vec3(0,0,23.),1.5,.7),GOLD));r=U(r,vec2(cone2(q,vec3(-20,0,0),vec3(-25,0,0),1.3,.2),BRONZE));}
 else if(WEAPON<4.5){ // Faux maudite : manche noueux, croissant d'os au fil rouge
  vec3 h=q;h.y+=sin(q.x*.12)*1.1;r=vec2(caps(h,vec3(-17,0,0),vec3(24,0,0),1.05)+(noise(q*.7)-.5)*.5,WOOD);
  vec2 c=q.xy-vec2(8.,-1.);float a=atan(c.y,c.x),u=clamp((.30-a)/2.05,0.,1.);float w=mix(3.1,.3,pow(u,1.3))+.2;float R=length(c)-18.+w*.4;
  float d=max(max(abs(R)-w,abs(q.z)-.9),max(a-.30,-1.75-a)*12.);d=max(d,-q.x*0.-100.);r=U(r,vec2(d*.7,IVORY));
  r=U(r,vec2(max(max(abs(R-w*.62)-w*.42,abs(q.z)-1.05),max(a-.22,-1.72-a)*12.)*.7,THREAD));
  r=U(r,vec2(ell(q-vec3(24,.4,0),vec3(3.2,2.6,2.2)),IRON));r=U(r,vec2(length(q-vec3(24.5,.6,1.8))-1.1,GOLD));}
 else if(WEAPON<5.5){ // Grands ciseaux : deux lames, un clou doré, et deux anneaux trop petits pour des doigts normaux
  float o=.07+OPEN*.52;for(float k=-1.;k<2.;k+=2.){vec3 b=q-vec3(8.,0,k*.55);b.xy=rot(k*o)*b.xy;
   float t=clamp(b.x/25.,0.,1.),w=mix(2.5,.3,pow(t,1.4));float d=max(max(abs(b.y-k*w*.25)-w,abs(b.z)-.7),max(-2.-b.x,b.x-25.));r=U(r,vec2(d*.75,STEEL));
   r=U(r,vec2(cone2(b,vec3(-1.,0,0),vec3(-7.,-k*1.6,0),1.3,1.),STEEL));r=U(r,vec2(torus((b-vec3(-10.4,-k*2.8,0))*vec3(.8,1.,1.),2.7,.95),GOLD));}
  r=U(r,vec2(cyl((q-vec3(8.,0,0)).xzy,1.7,1.7),GOLD));}
 else if(WEAPON<6.5){ // Marteau du carillonneur : une cloche emmanchée, encore accordée
  vec3 h=q;h.y+=sin(q.x*.14)*.7;r=vec2(caps(h,vec3(-15.,0,0),vec3(24.,0,0),1.15)+(noise(q*.7)-.5)*.4,WOOD);
  vec3 b=q-vec3(26.,0,0);float t=clamp((6.-b.y)/14.,0.,1.);float w=4.2+3.8*t*t+1.5*smoothstep(.82,1.,t);float l=length(b.xz);
  float d=max(l-w,abs(b.y+1.)-7.);d=max(d,-max(l-w+1.7,b.y+3.5));r=U(r,vec2(d*.7,BELL));
  r=U(r,vec2(max(abs(l-w-.1)-.55,abs(b.y-1.4)-.7)*.8,GOLD));r=U(r,vec2(max(abs(l-w-.1)-.55,abs(b.y+6.6)-.8)*.8,GOLD));
  r=U(r,vec2(ell(b-vec3(0,6.6,0),vec3(3.4,2.2,3.4)),BELL));r=U(r,vec2(torus(b-vec3(0,9.6,0),1.9,.75),GOLD));r=U(r,vec2(length(b-vec3(0,-8.,0))-2.1,IRON));
  r=U(r,vec2(caps(q,vec3(-16.,0,0),vec3(-13.,0,0),1.8),BRONZE));}
 else if(WEAPON<7.5){ // Plume du Scribe : la pointe trempe encore dans l'encre
  vec3 b=q;b.y-=pow(max(0.,q.x-4.)/32.,2.)*5.;r=vec2(caps(b,vec3(-7.,0,0),vec3(33.,0,0),.62),IVORY);
  float t=clamp((b.x-5.)/32.,0.,1.);float side=b.y<0.?1.:.62;float w=6.4*pow(sin(PI*pow(t,.72)),.75)*side+.1;
  float slit=max(0.,sin(b.x*1.05-abs(b.y)*1.3+(b.y<0.?0.:2.))-.84)*13.;float d=max(max(abs(b.y)-w+slit*step(1.6,abs(b.y)),abs(b.z)-.55),max(5.-b.x,b.x-37.));r=U(r,vec2(d*.55,VANE));
  r=U(r,vec2(cone2(b,vec3(-7.,0,0),vec3(-12.,0,0),1.1,.15),GOLD));}
 else if(WEAPON<8.5){ // Ombrelle : une canne le reste du temps
  r=vec2(caps(q,vec3(-9.,0,0),vec3(33.,0,0),.7),WOOD);vec3 k=q-vec3(-9.,-3.,0);r=U(r,vec2(max(torus(k,3.,.95),k.x-.2),WOOD));r=U(r,vec2(length(q-vec3(-9.2,-6.,0))-1.2,GOLD));
  float a=atan(q.z,q.y),phi=.12+OPEN*1.05;vec2 c=vec2(31.-q.x,length(q.yz));vec2 u=vec2(cos(phi),sin(phi));float along=dot(c,u),off=c.y*u.x-c.x*u.y;off-=OPEN*sin(clamp(along/20.,0.,1.)*PI)*2.2;
  float d=max(abs(off)-.55-(1.-OPEN)*.9*(.6+.4*cos(a*8.)),max(along-19.5-cos(a*8.)*1.3,-along));r=U(r,vec2(d*.6,CANVAS));
  r=U(r,vec2(max(abs(off)-.8,abs(along-18.6-cos(a*8.)*1.3)-.7)*.6,GOLD));r=U(r,vec2(cone2(q,vec3(30.,0,0),vec3(37.,0,0),1.2,.25),GOLD));}
 else if(WEAPON<9.5){ // Arc-harpe : le bois d'une harpe, sa crosse, ses cordes ; la dernière se tend
  float u=clamp(q.y/19.,-1.,1.),bow=4.6-9.5*u*u+1.6*smoothstep(.0,1.,u)*sin(u*5.);float w=mix(1.75,.75,abs(u));
  r=vec2(max(length(vec2((q.x-bow)*.82,q.z))-w,abs(q.y)-19.)*.8,HARP);
  vec2 c=q.xy-vec2(-1.8,20.2);r=U(r,vec2(max(length(vec2(length(c)-2.5,q.z))-.85,-c.x-1.2),HARP));r=U(r,vec2(length(q-vec3(-2.6,19.6,0))-1.2,GOLD));
  r=U(r,vec2(cone2(q,vec3(-4.6,-18.4,0),vec3(-7.6,-21.,0),1.1,.4),GOLD));r=U(r,vec2(max(length(vec2(q.x-4.4,q.z))-2.1,abs(q.y)-2.6),BOOT));for(float k=-1.;k<2.;k+=2.)r=U(r,vec2(torus((q-vec3(4.1,k*3.4,0)).xzy,1.9,.6),GOLD));
  vec3 nock=vec3(-5.4-OPEN*7.6,0,0);r=U(r,vec2(caps(q,vec3(-4.6,18.2,0),nock,.42),SPECTRE));r=U(r,vec2(caps(q,vec3(-4.9,-18.2,0),nock,.42),SPECTRE));
  for(float k=0.;k<3.;k++)r=U(r,vec2(caps(q,vec3(-1.6-k*.9,15.4-k*.6,0),vec3(1.9-k*1.7,-9.6-k*2.6,0),.3),GOLD));
  if(OPEN>.25){r=U(r,vec2(caps(q,nock,vec3(17.,0,0),.62),SPECTRE));r=U(r,vec2(cone2(q,vec3(15.,0,0),vec3(21.,0,0),1.9,.1),SPECTRE));for(float k=-1.;k<2.;k+=2.)r=U(r,vec2(caps(q,nock+vec3(1.,0,0),nock+vec3(-2.,k*2.2,0),.6),SPECTRE));}}
 else if(WEAPON<10.5){ // Rivelaine : le pic à deux pointes des mineurs, usé par la même veine
  vec3 h=q;h.y+=sin(q.x*.13)*.6;r=vec2(caps(h,vec3(-13.,0,0),vec3(27.,0,0),1.1)+(noise(q*.7)-.5)*.4,WOOD);
  vec3 b=q-vec3(25.,0,0);float a=abs(b.y),t=clamp(a/15.,0.,1.);float bend=-t*t*4.4;float w=mix(2.3,.35,pow(t,.8));
  float d=max(max(abs(b.x-bend)-w,abs(b.z)-1.2+t*.5),a-15.);r=U(r,vec2(d*.7,STEEL));r=U(r,vec2(rbox(b,vec3(2.7,2.9,1.9),.5),IRON));r=U(r,vec2(length(b-vec3(0,0,2.))-.9,GOLD));
  for(float k=0.;k<3.;k++)r=U(r,vec2(torus(q.zyx-vec3(0,0,-9.+k*2.4),1.3,.55),RED));}
 else if(WEAPON<11.5){ // Encensoir : une boule de bronze ajourée au bout de sa chaîne, le feu dedans
  float sag=sin(clamp(q.x/19.,0.,1.)*PI)*1.6;vec3 h=q+vec3(0,sag,0);float x=clamp(h.x,1.,18.);float l=length(vec3(mod(h.x,2.8)-1.4,h.y,h.z)*vec3(.72,1.,1.))-.95;r=vec2(max(l,abs(h.x-9.5)-9.),GOLD);
  r=U(r,vec2(caps(q,vec3(-3.4,0,0),vec3(1.,0,0),.95),BOOT));r=U(r,vec2(torus(q-vec3(-5.4,0,0),1.9,.7),GOLD));
  vec3 b=q-vec3(25.,0,0);float R=length(b);float a=atan(b.z,b.y);float hole=max((abs(mod(a+.2,.898)-.449)-.2)*6.3,abs(b.x)-3.5);float shell=max(abs(R-6.3)-.8,-hole);r=U(r,vec2(shell*.6,BELL));r=U(r,vec2(R-4.6,FLAMEM));
  r=U(r,vec2(torus(b.yxz,6.5,.75),GOLD));r=U(r,vec2(cone2(b,vec3(-5.6,0,0),vec3(-9.,0,0),2.6,.9),BELL));r=U(r,vec2(cone2(b,vec3(6.,0,0),vec3(10.4,0,0),1.5,.3),GOLD));r=U(r,vec2(torus(b.yxz-vec3(0,-5.6,0),3.2,.8),GOLD));}
 else if(WEAPON<12.5){ // Cadran : l'heure, aiguisée. Ouvert (1), il est parti : la main est vide
  if(OPEN<.5){vec3 b=q-vec3(11.4,0,0);float R=length(b.xy),a=atan(b.y,b.x);float k=mod(a,PI/6.)-PI/12.;float edge=11.6+(.5-abs(k)/(PI/12.))*2.8;
  r=vec2(max(max(R-edge,7.4-R),abs(b.z)-.75-max(0.,9.5-R)*.2)*.62,STEEL);r=U(r,vec2(max(abs(R-7.3)-.8,abs(b.z)-1.3),GOLD));r=U(r,vec2(max(R-6.8,abs(b.z)-.5),WAX));
  r=U(r,vec2(caps(b,vec3(-1.6,-.6,1.),vec3(5.2,2.2,1.),.5),THREAD));r=U(r,vec2(caps(b,vec3(0,0,1.),vec3(-1.4,4.2,1.),.55),THREAD));r=U(r,vec2(length(b-vec3(0,0,1.))-1.2,GOLD));r=U(r,vec2(caps(q,vec3(-2.6,0,0),vec3(3.6,0,0),1.1),BOOT));}}
 else{ // Archet : la baguette, la mèche tendue, et une pointe qu'aucun luthier n'a voulue
  float t=clamp((q.x+3.)/35.,0.,1.);vec3 b=q;b.y-=3.1-sin(t*PI)*1.5;r=vec2(max(length(b.yz)-mix(1.05,.7,t),max(-7.-q.x,q.x-33.))*.8,WOOD);
  r=U(r,vec2(max(max(abs(q.y+.2)-.62,abs(q.z)-.9),max(1.-q.x,q.x-32.)),IVORY));r=U(r,vec2(rbox(q-vec3(-.4,1.2,0),vec3(2.3,1.9,1.1),.4),BOOT));r=U(r,vec2(length(q-vec3(-.4,1.2,1.2))-.9,GOLD));
  r=U(r,vec2(caps(q,vec3(32.,3.2,0),vec3(33.,-.4,0),.95),WOOD));r=U(r,vec2(max(max(abs(q.y-1.4+max(0.,q.x-33.)*.12)-1.5*clamp((41.-q.x)/8.,0.,1.),abs(q.z)-.6),max(32.6-q.x,q.x-41.))*.7,STEEL));r=U(r,vec2(length(q-vec3(-7.6,3.,0))-1.2,GOLD));}
 return r;}
vec2 map(vec3 p){
 if(ROLL!=0.){p.xy-=vec2(0,13);p.xy=rot(ROLL)*p.xy;p.xy+=vec2(0,13);}
 vec3 pel=J(0),che=J(1),hea=J(2);
 vec2 r=vec2(1e3,0);
 // Jambes et bottes
 for(int s=0;s<2;s++){vec3 hip=pel+vec3(0,0,s==0?1.9:-1.9),k=J(3+s*2),f=J(4+s*2);
  r=U(r,vec2(cone2(p,hip,k,2.1,1.6),BOOT));r=U(r,vec2(cone2(p,k,f+vec3(0,1.4,0),1.6,1.25),BOOT));
  vec3 q=p-f;r=S(r,vec2(ell(q-vec3(1.1,.9,0),vec3(2.7,1.3,1.4)),BOOT),.5);
  r=U(r,vec2(torus((q-vec3(0,4.4,0)).xzy,1.7,.5),GOLD));}
 // Bras
 for(int s=0;s<2;s++){vec3 sh=che+vec3(0,1.2,s==0?3.4:-3.4),e=J(7+s*2),h=J(8+s*2);
  r=U(r,vec2(cone2(p,sh,e,1.8,1.7),CLOAK2));r=U(r,vec2(cone2(p,e,mix(e,h,.8),1.9,1.5),CLOAK));r=U(r,vec2(cone2(p,e,h,1.2,1.),BOOT));r=U(r,vec2(length(p-h)-1.25,BONE));}
 // Torse
 r=S(r,vec2(cone2(p,pel,che,2.7,3.3),BOOT),.6);
 r=U(r,vec2(torus((p-pel-vec3(0,1.6,0)).xzy,2.8,.65),GOLD));
 // Manteau : cloche ouverte à l'avant, ourlet en lambeaux
 {float top=che.y+1.5,hem=4.2+LIFT;float t=clamp((top-p.y)/(top-hem),0.,1.);
  vec3 q=p-vec3(mix(che.x,pel.x,t),0,0);q.x-=SWAY*t*t+sin(PHASE+t*4.)*.55*t;
  float a=atan(q.z,q.x),w=mix(3.6,6.1+FLARE,pow(t,.8));
  float fold=sin(a*7.+t*1.5+PHASE*.5)*.55*t+sin(a*3.-PHASE)*.45*t;
  float d=(length(q.xz*vec2(1.,1.12))-w-fold);d=abs(d)-.55;
  float tear=noise(vec3(a*2.6,3.,1.))*5.2+noise(vec3(a*7.,1.,4.))*2.4;
  d=max(d,hem+tear-1.2-p.y);d=max(d,p.y-top);
  float open=.42+t*.55;d=max(d,(open-abs(a))*max(length(q.xz),1.));
  r=U(r,vec2(d*.62,CLOAK));}
 // Pèlerine courte, bordée d'or
 {vec3 q=p-che-vec3(0,2.4,0);float t=clamp(-q.y/7.5,0.,1.);q.x-=SWAY*.25*t;float a=atan(q.z,q.x);
  float w=mix(2.6,5.5+FLARE*.35,sqrt(t))+sin(a*5.+1.)*.3*t;
  float d=abs(length(q.xz*vec2(1.05,.9))-w)-.6;float hem=-6.3-noise(vec3(a*3.,8.,2.))*2.6-(a<0.?1.4:0.);
  d=max(d,hem-q.y);d=max(d,q.y-.3);r=U(r,vec2(d*.62,(q.y<hem+1.15)?GOLD:CLOAK2));}
 // Col d'écharpe
 r=U(r,vec2(torus((p-che-vec3(.5,3.5+sin(atan(p.z,p.x-che.x)*3.)*.4,0)).xzy*vec3(1.,1.1,1.),4.3,1.25),RED));
 // Capuche
 {vec3 q=p-hea;q.xy*=rot(NOD);
  float o=ell(q-vec3(-.5,.3,0),vec3(4.7,5.3,4.5));
  // Pointe qui retombe vers l'arrière, et tombant qui rejoint les épaules
  o=smin(o,cone2(q,vec3(-1.6,3.6,0),vec3(-6.6,3.4+SWAY*.05,0),3.2,1.3),2.);
  o=smin(o,cone2(q,vec3(-6.4,3.4+SWAY*.05,0),vec3(-9.6+SWAY*.1,-.6-SWAY*.25,0),1.3,.35),1.);
  o=smin(o,cone2(q,vec3(-1.4,-2.,0),vec3(-1.8,-7.,0),4.1,4.4),2.);
  o=smin(o,cone2(q,vec3(-.5,4.6,0),vec3(3.9,2.9,0),1.6,.9),1.6);
  float in_=ell(q-vec3(2.9,-.7,0),vec3(4.4,4.2,3.3));
  vec2 hood=vec2(smax(o,-in_,.5),CLOAK);
  if(in_<.7&&q.x>1.2)hood.y=CLOAK2;
  r=S(r,hood,.4);
  r=U(r,vec2(ell(q-vec3(.8,-.5,0),vec3(3.8,4.,3.)),VOID));
  // Cadran brisé
  vec3 c=q-vec3(-1.4,2.2,0)+vec3(sin(uYaw),0,cos(uYaw))*6.5;c.xz*=rot(.12);c.xy*=rot(.3+NOD*.5);float a=atan(c.y,c.x);
  float ring=length(vec2(length(c.xy)-8.6,c.z))-.72;ring=max(ring,-(abs(a+2.05)-.42)*8.);ring=max(ring,-(abs(a-.25)-.12)*8.);
  float ka=mod(a+PI/12.,PI/6.)-PI/12.;vec2 tick=length(c.xy)*vec2(cos(ka),sin(ka));
  float tk=box(vec3(tick-vec2(10.3,0),c.z),vec3(1.1,.42,.4));tk=max(tk,-(abs(a+2.05)-.5)*8.);
  r=U(r,vec2(min(ring,tk),GOLD));}
 if(WEAPON>.5)r=U(r,arm(p));
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){
 if(m==CLOAK||m==CLOAK2)L+=(noise(p*.9)-.5)*.10;
 if(m==GOLD)L=L*.75+.32;
 if(WEAPON>.5){vec3 q=p-GRIP;q.xy=rot(WANG)*q.xy;
  if(m==STEEL){L=L*.3+.70;if(WEAPON<1.5&&abs(q.y)<.8&&q.x<22.)L-=.30;L-=max(0.,noise(p*.8)-.6)*.7;}
  if(m==IRON&&length(q)>4.)L=L*.7+.16;
  if(m==SPECTRE)L=.35+.6*noise(vec3(q.x*.25,PHASE,0))+CHARGE*.4;
  if(m==VENOM)L=.45+.5*noise(vec3(q.x*.3,PHASE,1.))+CHARGE*.4;
  if(m==IVORY)L=L*.7+.24;if(m==THREAD)L=L*.5+.42+CHARGE*.3;
  if(m==BELL)L=L*.85+.2-max(0.,noise(p*.6)-.62)*.6;
  if(m==VANE){L=L*.4+.62-smoothstep(25.,33.,q.x+noise(p*.5)*5.)*.75;if(fract(q.x*.5-abs(q.y)*.55)<.3)L-=.12;}
  if(m==HARP)L=L*.8+.16+(noise(vec3(q.x*.7,q.y*.18,0))-.5)*.2+CHARGE*.12;
  if(m==FLAMEM)L=.12+.55*noise(vec3(q.xy*.4,PHASE*1.5))+CHARGE*.25;
  if(m==CANVAS){float a=atan(q.z,q.y);L=L*.7+.22+(cos(a*4.)>0.?.16:-.12);}}
 if(m==CLOAK&&p.y<11.)L-=.05*(11.-p.y)*.35;}
`,
};

const TAU = Math.PI * 2;
const mix = (a, b, t) => a + (b - a) * t;

/** Genou ou coude placé par géométrie : deux segments de longueurs données. */
export function bend(a, b, l1, l2, dir) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const d = Math.min(l1 + l2 - 0.05, Math.hypot(dx, dy) || 0.01);
  const h = Math.sqrt(Math.max(0, l1 * l1 - ((l1 * l1 - l2 * l2 + d * d) / (2 * d)) ** 2));
  const m = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const ux = dx / Math.hypot(dx, dy || 0.01), uy = dy / Math.hypot(dx, dy || 0.01);
  return [a[0] + ux * m - uy * h * dir, a[1] + uy * m + ux * h * dir, (a[2] + b[2]) / 2];
}

/** Point du modèle → pixel de l'image. */
export function project([x, y, z], yaw = eonModel.yaw) {
  const { pitch } = eonModel;
  return [EON_OX + x * Math.cos(yaw) - z * Math.sin(yaw), EON_OY - (y * Math.cos(pitch) - x * Math.sin(pitch) * Math.sin(yaw) - z * Math.sin(pitch) * Math.cos(yaw))];
}

/** Les yeux sont posés à la main, toujours nets : deux traits clairs au fond de la capuche. */
export function paintEyes(canvas, { head, nod, blink, roll = 0, yaw = eonModel.yaw }, dx0 = 0, dy0 = 0) {
  // Vu de dos, le visage disparaît.
  if (blink >= 1 || Math.cos(yaw - eonModel.yaw) < 0.35) return;
  const c = Math.cos(roll - nod), s = Math.sin(roll - nod);
  const [x, y] = project([head[0] + 4.2 * c + 0.4 * s, head[1] + 4.2 * s - 0.4 * c, head[2] + 1.6], yaw).map((v, i) => Math.round(v + (i ? dy0 : dx0)));
  const ctx = canvas.getContext('2d');
  for (const dx of [0, 2]) {
    ctx.fillStyle = '#fff6d8'; ctx.fillRect(x + dx, y - (blink ? 0 : 1), 1, 1);
    ctx.fillStyle = blink ? '#8d6f5c' : '#f0cf8e'; ctx.fillRect(x + dx, y, 1, 1);
  }
}

function pose(o) {
  const { x = 0, y = 0, lean = 0, headX = 0, headY = 0, feet, hands, sway = 0, flare = 0, lift = 0, phase = 0, blink = 0, nod = 0, weapon = 0, ang = 0, tilt = 0, grip = null, roll = 0, charge = 0, open = 0, yaw } = o;
  const pel = [x, 15.2 + y, 0];
  const che = [x + lean * 0.62, 23 + y, 0];
  const head = [che[0] + 1 + lean * 0.45 + headX, 31.2 + y + headY, 0];
  const J = [pel, che, head];
  feet.forEach(([fx, fy], i) => {
    const z = i ? -1.9 : 1.9;
    const hip = [pel[0], pel[1], z], foot = [fx, fy, z * 0.9];
    J.push(bend(hip, [foot[0], foot[1] + 1.4, foot[2]], 7.2, 7.4, 1), foot);
  });
  hands.forEach(([hx, hy, hz = 0], i) => {
    const z = (i ? -1 : 1) * 4;
    const sh = [che[0], che[1] + 1.2, z];
    let hand = [che[0] + hx, che[1] + hy, z + (i ? -1 : 1) * hz];
    // Deuxième main sur la hampe, à `grip` pixels de la première.
    if (i && grip !== null) { const a = J.at(-1); hand = [a[0] + Math.cos(ang) * Math.cos(tilt) * grip, a[1] + Math.sin(ang) * grip, a[2] - 1.5 + Math.sin(tilt) * grip]; }
    J.push(bend(sh, hand, 5.4, 5.2, -1), hand);
  });
  const params = J.flat();
  params[40] = sway; params[41] = flare; params[42] = lift; params[43] = phase; params[44] = blink; params[45] = nod;
  params[46] = weapon; params[47] = ang; params[48] = tilt; params[49] = roll; params[50] = charge;
  params.splice(51, 3, ...J[8]);
  params[54] = open;
  const at = (v) => { const c = Math.cos(roll), s = Math.sin(roll), y0 = v[1] - 13; return [v[0] * c - y0 * s, v[0] * s + y0 * c + 13, v[2]]; };
  return { params, blink, nod, head: at(head), roll, yaw, neck: project(at([che[0] - 0.4, che[1] + 3.2, 0]), yaw) };
}

const mixPose = (a, b, t) => {
  const e = t * t * (3 - 2 * t), m = (p, q) => p + (q - p) * e;
  return { ...a, params: a.params.map((v, i) => m(v, b.params[i])), nod: m(a.nod, b.nod), blink: t < 0.45 ? 1 : t < 0.6 ? 0.5 : 0, head: a.head.map((v, i) => m(v, b.head[i])), neck: a.neck.map((v, i) => m(v, b.neck[i])) };
};
const STAND = { y: -0.3, feet: [[2.2, 0], [-2.4, 0]], hands: [[1.4, -8.6], [-0.6, -8.8]], sway: -0.6 };
const SLUMP = { y: -9.4, lean: 5.4, headX: 2.4, headY: -4.4, nod: 0.62, feet: [[6.4, 0], [-3.6, 0]], hands: [[4.6, -8.6, 1], [1.4, -9]], sway: -1.2, flare: 3.4, lift: 1.4, blink: 1 };
const cycle = (n, fn) => Array.from({ length: n }, (_, i) => pose(fn((i / n) * TAU, i, i / n)));

/** Pied au sol la moitié du cycle, puis levé et ramené vers l'avant. */
function stride(p, length, height) {
  const t = ((p / TAU) % 1 + 1) % 1;
  if (t < 0.5) return [mix(length, -length, t * 2), 0];
  const s = (t - 0.5) * 2;
  return [mix(-length, length, s * s * (3 - 2 * s)), Math.sin(s * Math.PI) * height];
}

export const EON_ANIMS = {
  idle: { fps: 8, loop: true, frames: cycle(12, (a, i) => ({
    y: Math.sin(a) * 0.45 - 0.3, headY: Math.sin(a - 0.6) * 0.3, feet: [[2.2, 0], [-2.4, 0]],
    hands: [[1.4, -8.6 + Math.sin(a) * 0.3], [-0.6, -8.8]], sway: -0.6 + Math.sin(a) * 0.5, phase: a, blink: i === 8 ? 0.5 : 0 })) },
  walk: { fps: 14, loop: true, frames: cycle(12, (a) => ({
    y: Math.abs(Math.sin(a)) * 1 - 0.8, lean: 1.4, headX: 0.3, feet: [stride(a, 5.6, 3.2), stride(a + Math.PI, 5.6, 3.2)],
    hands: [[-Math.cos(a) * 3.6 + 0.4, -8], [Math.cos(a) * 3.6 + 0.4, -8]], sway: -2.2 + Math.sin(a * 2) * 0.7, flare: 0.4, phase: a * 2 })) },
  run: { fps: 18, loop: true, frames: cycle(12, (a) => ({
    y: Math.abs(Math.sin(a + 0.5)) * 2.4 - 1.7, lean: 6.2, headX: 1, headY: -1, nod: 0.12,
    feet: [stride(a, 8.6, 6.6), stride(a + Math.PI, 8.6, 6.6)].map(([x, y]) => [x + 0.6, y]),
    hands: [[-Math.cos(a) * 6 - 0.8, -5.4 + Math.sin(a) * 1.4], [Math.cos(a) * 6 - 0.8, -5.4 - Math.sin(a) * 1.4]],
    sway: -7.4 + Math.sin(a * 2) * 0.9, flare: 1, lift: 2.8, phase: a * 2 })) },
  jump: { fps: 14, loop: true, frames: cycle(6, (a) => ({
    y: 1.4, lean: 2.2, headY: 0.4, nod: -0.14, feet: [[4.6, 6.4], [-3.4, 1.4]], hands: [[3.4, -5.6, 1], [-4.2, -4.8, 1.4]],
    sway: -2.6, flare: -0.8, lift: 0.4, phase: a })) },
  apex: { fps: 14, loop: true, frames: cycle(6, (a) => ({
    y: 1.6, lean: 1.4, nod: -0.02, feet: [[3.8, 5.6], [-3.4, 3.4]], hands: [[4.4, -3.4, 2], [-4.6, -2.8, 2]],
    sway: -2, flare: 1.4, lift: 3.2, phase: a })) },
  fall: { fps: 16, loop: true, frames: cycle(6, (a) => ({
    y: 1, lean: 0.6, headY: -0.4, nod: 0.2, feet: [[3, 1.2], [-3.4, 3.6]], hands: [[5, 0.2, 3], [-5, 0.8, 3]],
    sway: -1.4, flare: 3.4 + Math.sin(a) * 0.5, lift: 7.4, phase: a * 2 })) },
  land: { fps: 18, loop: false, frames: [
    pose({ y: -6, lean: 4.4, headX: 1, headY: -2.4, nod: 0.3, feet: [[5, 0], [-4.4, 0]], hands: [[4.4, -8.4, 1], [-3.8, -5, 2]], flare: 3, lift: 2, phase: 1 }),
    pose({ y: -4.4, lean: 3.6, headX: 0.8, headY: -1.6, nod: 0.22, feet: [[4.6, 0], [-4, 0]], hands: [[3.6, -8, 1], [-3, -6, 1.4]], flare: 1.8, lift: 1, phase: 1.6 }),
    pose({ y: -2, lean: 2, headX: 0.4, headY: -0.6, nod: 0.1, feet: [[3.6, 0], [-3.2, 0]], hands: [[2.4, -8.2], [-1.8, -8]], flare: 0.6, phase: 2.2 }),
  ] },
  // --- cinématiques ---
  sleep: { fps: 5, loop: true, frames: cycle(8, (a) => ({ ...SLUMP, y: SLUMP.y + Math.sin(a) * 0.35, headY: SLUMP.headY + Math.sin(a - 0.5) * 0.3, phase: 1 })) },
  rise: { fps: 9, loop: false, frames: Array.from({ length: 12 }, (_, i) => mixPose(pose({ ...SLUMP, phase: 1 }), pose({ ...STAND, phase: 1 }), i / 11)) },
  gaze: { fps: 10, loop: false, frames: Array.from({ length: 6 }, (_, i) => ({ ...mixPose(pose(STAND), pose({ ...STAND, lean: -0.8, headX: -0.8, nod: -0.42, sway: -1.2 }), i / 5), blink: 0 })) },
  reach: { fps: 10, loop: false, frames: Array.from({ length: 7 }, (_, i) => ({ ...mixPose(pose(STAND), pose({ ...STAND, lean: 1.4, nod: -0.16, hands: [[10.4, 4.2, -2.4], [-1.2, -8.6]], sway: -1.6, flare: 0.4 }), i / 6), blink: 0 })) },
};

// ---------------------------------------------------------------- partie 2 : se battre et grimper
const deg = Math.PI / 180;
/** Interpole deux descriptions de pose, nombres et listes compris. */
export function blend(a, b, t) {
  if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * t;
  if (Array.isArray(a) && Array.isArray(b)) return a.map((v, i) => blend(v, b[i] ?? v, t));
  if (a && b && typeof a === 'object' && typeof b === 'object') return Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map((k) => [k, k in a && k in b ? blend(a[k], b[k], t) : a[k] ?? b[k]]));
  return t < 0.5 ? a : b;
}
/** Suite d'images à partir de poses clés : [[instant, pose], ...], une image par instant de `times`. */
function keyed(keys, times, extra = {}) {
  return times.map((t) => {
    let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
    const [t0, a] = keys[i], [t1, b] = keys[i + 1] ?? keys[i];
    const u = t1 === t0 ? 0 : Math.max(0, Math.min(1, (t - t0) / (t1 - t0)));
    return pose({ phase: t * 2.4, ...extra, ...blend(a, b, u) });
  });
}
const even = (n) => Array.from({ length: n }, (_, i) => i / (n - 1));
const FEET = [[2.6, 0], [-3, 0]];
const GUARD = { y: -1.2, lean: 1.4, feet: [[4.4, 0], [-4.4, 0]], hands: [[4.2, -5, 1], [-2.4, -6.5]], sway: -1 };
const HANG = { y: 2.6, lean: 1.2, headX: 0.4, headY: 0.2, nod: -0.2, feet: [[4.2, 3.2], [2.2, 0.4]], hands: [[7.2, 11.2, -1.6], [6.6, 11.4, -1.4]], sway: -1.4, flare: 0.4 };
const TUCK = { y: -4.5, lean: 3.2, headX: 0.4, headY: -4.6, nod: 0.5, feet: [[4.8, 4.2], [1.2, 3]], hands: [[5.2, -7], [4.6, -7.4]], sway: -2.4, flare: -0.6, lift: 6 };
const KNEEL = { y: -6.4, lean: 2.2, headX: 0.6, headY: -1.8, nod: 0.42, feet: [[5, 0], [-6.4, 0.6]], hands: [[4.6, -6.6, -1], [4.2, -7, -1.4]], sway: -1, flare: 2.6, lift: 0.6 };

Object.assign(EON_ANIMS, {
  dodge: { fps: 24, loop: false, frames: [
    pose({ y: -4, lean: 5.4, headX: 1.4, headY: -2.6, nod: 0.3, feet: [[4, 0], [-5.4, 0.4]], hands: [[5.4, -6], [-3, -5, 1]], sway: -4, lift: 3 }),
    ...Array.from({ length: 6 }, (_, i) => pose({ ...TUCK, roll: -(0.5 + i) / 6.2 * TAU, phase: i })),
    pose({ y: -5, lean: 3.6, headX: 1, headY: -2.4, nod: 0.26, feet: [[5.4, 0], [-3.4, 0]], hands: [[4.6, -7, 1], [-3, -5.4, 1.4]], sway: -3.4, flare: 1.6, lift: 2 }),
  ] },
  double: { fps: 20, loop: false, frames: Array.from({ length: 8 }, (_, i) => pose({
    y: 2, lean: 0.6, nod: -0.1, feet: [[2.6, 5 - i * 0.2], [-2.4, 2.4 + i * 0.2]], hands: [[5.2, 0.6 - i * 0.3, 3], [-5.2, 0.6 - i * 0.3, 3]],
    flare: 4.2 - i * 0.3, lift: 5.4, phase: i * 0.8, yaw: eonModel.yaw - ((i + 0.5) / 8) * TAU })) },
  dash: { fps: 16, loop: true, frames: cycle(4, (a) => ({
    y: 0.6, lean: 5.6, headX: 1.6, headY: -0.6, nod: -0.5, feet: [[-3.4, 2.6], [-5.6, 4.4]], hands: [[-4.6, -3.6, 2], [-5.4, -2.6, 2]],
    sway: -9, flare: -0.6, lift: 4 + Math.sin(a) * 0.6, phase: a * 2, roll: -0.62 })) },
  wall: { fps: 10, loop: true, frames: cycle(6, (a) => ({
    y: 0.4, lean: -1.6, headX: -0.6, nod: 0.24, feet: [[6.2, 7.4], [5.4, 1.4]], hands: [[7.4, 6.2, -1], [6.4, 0.6, -0.6]],
    sway: -2.6 + Math.sin(a) * 0.4, flare: 2 + Math.sin(a) * 0.4, lift: 8.4, phase: a * 2 })) },
  hang: { fps: 7, loop: true, frames: cycle(6, (a) => ({ ...HANG, sway: -1.6 + Math.sin(a) * 1.1, feet: [[4.2 + Math.sin(a) * 0.3, 3.2], [2.2 + Math.sin(a) * 0.7, 0.4]], phase: a })) },
  climb: { fps: 18, loop: false, frames: keyed([[0, HANG],
    [0.4, { ...HANG, y: 4, lean: 4, feet: [[4.8, 6.4], [1.6, 3]], hands: [[6.6, 1.8, -1.4], [6, 2, -1.2]] }],
    [0.72, { y: -5.6, lean: 5, headX: 1, headY: -2, nod: 0.24, feet: [[5, 0], [-4.6, 0.8]], hands: [[4.6, -8.4, 0], [2.4, -8.6, 0]], sway: -2, flare: 1.4, lift: 2 }],
    [1, { ...STAND, headX: 0, headY: 0, nod: 0, lean: 0, flare: 0, lift: 0 }]], even(6)) },
  hurt: { fps: 14, loop: false, frames: keyed([[0, { y: 0.6, lean: -4.6, headX: -1.4, headY: -0.4, nod: -0.5, feet: [[4.6, 2.4], [-1.6, 0.6]], hands: [[4.8, 1.6, 3], [2.6, 3, 3]], sway: 3.4, flare: 2, lift: 3 }],
    [1, { y: -2, lean: -1.6, headX: -0.6, headY: -0.6, nod: 0.2, feet: [[3.6, 0], [-3.6, 0]], hands: [[3, -5, 1.4], [-1, -6, 1]], sway: 1, flare: 1, lift: 1 }]], even(4)).map((f, i) => ({ ...f, blink: i < 2 ? 0.5 : 0 })) },
  death: { fps: 11, loop: false, frames: keyed([[0, { y: 0, lean: -4, headX: -1.2, headY: 0, nod: -0.6, feet: FEET, hands: [[4.4, 0, 3], [-3, 0, 3]], sway: 3, flare: 1.4, lift: 1.4, roll: 0 }],
    [0.3, { y: -5.8, lean: 0.6, headX: 0, headY: -1, nod: -0.1, feet: [[4.4, 0], [-6, 0]], hands: [[3.4, -7.6], [-2.4, -8]], sway: 0.4, flare: 2.8, lift: 0.8, roll: 0 }],
    [0.55, { ...KNEEL, nod: 0.6, roll: 0 }],
    [0.85, { ...KNEEL, y: -8.6, lean: 5.6, headX: 2, headY: -5.2, nod: 0.9, flare: 3.6, lift: 1.6, hands: [[7, -8.6, 1], [5, -9, 1]], roll: 0 }],
    [1, { ...KNEEL, y: -9.6, lean: 6.6, headX: 3, headY: -6.6, nod: 1.1, flare: 4, lift: 1.8, hands: [[8.4, -9.2, 1], [6, -9.4, 1]], roll: 0 }]], even(13)).map((f, i) => ({ ...f, blink: i > 6 ? 1 : i > 3 ? 0.5 : 0 })) },
  kneel: { fps: 9, loop: false, frames: keyed([[0, STAND], [1, KNEEL]], even(6), { phase: 1 }).map((f, i) => ({ ...f, blink: i > 3 ? 1 : 0 })) },
  receive: { fps: 10, loop: false, frames: keyed([[0, { ...STAND, headX: 0, nod: 0, flare: 0, lift: 0, lean: 0 }], [0.4, { y: -2.6, lean: 1.4, headX: 0, nod: 0.3, feet: FEET, hands: [[4, -2, -1.4], [4, -2, -1.4]], sway: 0, flare: 0, lift: 0 }],
    [1, { y: 0.4, lean: -1.4, headX: -0.8, nod: -0.44, feet: FEET, hands: [[3.4, 10.6, -1.6], [2.6, 10.8, -1.6]], sway: -1.4, flare: 1.8, lift: 1.4 }]], even(8)) },
  cast: { fps: 20, loop: false, frames: keyed([[0, { y: -1.4, lean: -2.6, headX: -0.4, nod: 0.1, feet: [[4, 0], [-4, 0]], hands: [[-4, -1.4, 1], [2, -5, 0]], sway: 1, flare: 0.6, lift: 0.6 }],
    [0.35, { y: -1.8, lean: 4.6, headX: 0.8, nod: -0.06, feet: [[6.4, 0], [-5.6, 0]], hands: [[10.2, 1, -1], [-4, -5, 1.6]], sway: -6, flare: 2.6, lift: 3.4 }],
    [1, { y: -0.8, lean: 1.8, headX: 0.2, nod: 0, feet: [[4.4, 0], [-4, 0]], hands: [[7, -2.6, 0], [-2.6, -7, 0]], sway: -2, flare: 0.6, lift: 0.8 }]], [0, 0.2, 0.35, 0.5, 0.75, 1]) },
  claw: { fps: 20, loop: false, frames: keyed([[0, { y: -2, lean: -2.4, headX: -0.4, nod: -0.1, feet: [[3.4, 0], [-4.6, 0]], hands: [[-5, 7.6, 2.6], [4.6, -2, 1]], sway: 0.4, flare: 1, lift: 1 }],
    [0.4, { y: -3.4, lean: 6, headX: 1, headY: -1, nod: 0.18, feet: [[7.6, 0], [-6, 0]], hands: [[9.6, -4, 3], [-5, -3, 2]], sway: -7, flare: 2.8, lift: 4 }],
    [1, { y: -2, lean: 3, headX: 0.6, headY: -0.6, nod: 0.1, feet: [[6, 0], [-4.6, 0]], hands: [[3, -8.6, 1], [-3, -6, 1]], sway: -2, flare: 0.8, lift: 1 }]], [0, 0.16, 0.3, 0.42, 0.6, 0.8, 1]) },
  focus: { fps: 9, loop: true, frames: cycle(6, (a) => ({ y: -1 + Math.sin(a) * 0.4, lean: 0.4, nod: 0.34, feet: FEET, hands: [[4.2, -3.4, -2.6], [4, -3.4, -2.6]], sway: Math.sin(a) * 1.4, flare: 2 + Math.sin(a) * 0.6, lift: 3 + Math.sin(a), phase: a, blink: 1 })) },
});

// ---------------------------------------------------------------- partie 3 : une planche par arme
export const ARMS_W = 144, ARMS_H = 118, ARMS_OX = 60, ARMS_OY = 90;
const AIR = [[4.4, 5.4], [-3.6, 2.2]];
// Coups : poses clés [instant, pose]. `ang` en degrés, 0 devant, 90 en l'air.
const P0 = (o) => ({ y: 0, lean: 0, headX: 0, headY: 0, nod: 0, sway: 0, flare: 0, lift: 0, tilt: 0, charge: 0, open: 0, feet: FEET, ...o, ang: (o.ang ?? 0) * deg });
const fall = (o) => ({ ...o, y: 1.4, feet: AIR, lift: (o.lift ?? 0) + 2.4, flare: (o.flare ?? 0) + 1 });
const airborne = (keys) => keys.map(([t, o]) => [t, fall(o)]);

const SWORD1 = [[0, P0({ y: -0.6, lean: -2, nod: -0.06, feet: [[3.4, 0], [-4, 0]], hands: [[-4.4, 6.4, 1], [2.4, -5]], ang: 142, sway: 0.6 })],
  [0.28, P0({ y: -0.4, lean: -2.6, nod: -0.1, feet: [[3.6, 0], [-4.2, 0]], hands: [[-5, 7.6, 1.4], [3, -5]], ang: 158, sway: 0.8 })],
  [0.42, P0({ y: -2.4, lean: 4.4, headX: 0.8, nod: 0.1, feet: [[7, 0], [-5, 0]], hands: [[9, 0.6, 0], [-4, -4, 1]], ang: 6, sway: -5, flare: 1.6, lift: 2 })],
  [0.58, P0({ y: -2.8, lean: 4.8, headX: 0.8, nod: 0.14, feet: [[7, 0], [-5, 0]], hands: [[6.6, -6, 0], [-4, -4.6, 1]], ang: -58, sway: -4, flare: 1.4, lift: 1.4 })],
  [1, P0({ y: -1.6, lean: 2.4, nod: 0.06, feet: [[5.4, 0], [-4.4, 0]], hands: [[4, -7.4, 0.6], [-2.6, -6.4]], ang: -74, sway: -1.2, flare: 0.4 })]];
const SWORD2 = [[0, P0({ y: -2.2, lean: 3, nod: 0.14, feet: [[5.4, 0], [-4.4, 0]], hands: [[2.4, -8, 0], [-3, -6]], ang: -112, sway: -1.6 })],
  [0.26, P0({ y: -2.8, lean: 3.6, nod: 0.2, feet: [[5.6, 0], [-4.6, 0]], hands: [[0.6, -8, 0.6], [-3, -6]], ang: -132, sway: -1 })],
  [0.42, P0({ y: -1.2, lean: 3.4, headX: 0.6, nod: -0.1, feet: [[7.4, 0], [-4.4, 0]], hands: [[9.6, -1.4, 0], [-4.4, -5, 1]], ang: 4, sway: -5, flare: 1.6, lift: 2 })],
  [0.58, P0({ y: -0.2, lean: 1, nod: -0.26, feet: [[7, 0], [-4.4, 0]], hands: [[6.6, 7.4, 0.6], [-4.6, -5, 1]], ang: 82, sway: -3, flare: 1.6, lift: 1.6 })],
  [1, P0({ y: -0.6, lean: 0, nod: -0.1, feet: [[5, 0], [-4, 0]], hands: [[2.4, 7.6, 1], [-2.6, -6.4]], ang: 118, sway: -0.6, flare: 0.4 })]];
const SWORD3 = [[0, P0({ y: 0.4, lean: -2.4, nod: -0.2, feet: [[4, 1], [-4, 0]], hands: [[-2, 10, 0], [0, 9]], ang: 108, sway: 0.6 })],
  [0.34, P0({ y: 1.6, lean: -3.6, nod: -0.3, feet: [[5.4, 4], [-3.4, 0]], hands: [[-4, 10.4, 0], [-1, 9.4]], ang: 146, sway: 1.4, lift: 1 })],
  [0.46, P0({ y: -3.4, lean: 6, headX: 1.2, nod: 0.16, feet: [[9.4, 0], [-6, 0]], hands: [[10.4, 1, 0], [8.4, 0.4]], ang: 12, sway: -8, flare: 2.6, lift: 4 })],
  [0.6, P0({ y: -5.2, lean: 6.6, headX: 1.4, headY: -1.6, nod: 0.36, feet: [[9.4, 0], [-6.4, 0]], hands: [[8.6, -7.6, 0], [6.6, -7]], ang: -46, sway: -6, flare: 3, lift: 2 })],
  [1, P0({ y: -4, lean: 4.6, headX: 0.8, headY: -1, nod: 0.24, feet: [[7.6, 0], [-5.4, 0]], hands: [[6.6, -8, 0], [4.4, -7.6]], ang: -52, sway: -1.6, flare: 1.4 })]];
const SPIN = (w, o = {}) => (n) => Array.from({ length: n }, (_, i) => { const u = i / (n - 1), k = Math.min(1, u * 1.25); return pose({ ...P0({ y: -2.6 + Math.sin(u * Math.PI) * 1.4, lean: 1.4, nod: 0.06, feet: [[4.4, 0], [-4.4, 0]], hands: [[9, -1.4, 0], [-5, -2, 2]], flare: 3.6 * Math.sin(u * Math.PI) + 0.4, lift: 4 * Math.sin(u * Math.PI), charge: 1 - u, ang: 4 - u * 8, ...o }), phase: u * 6, weapon: w, yaw: eonModel.yaw - k * TAU }); });

const DOWN = [[0, P0({ y: 2.4, lean: 1, nod: 0.3, feet: [[4.6, 7], [-1.4, 5.4]], hands: [[4, 6, 0], [1, 5]], ang: -30, flare: 1.4, lift: 4 })],
  [0.4, P0({ y: 1.6, lean: 2.6, nod: 0.5, feet: [[3.6, 8.4], [-2.8, 7]], hands: [[3.4, -7.6, 0.4], [1.6, -5]], ang: -88, flare: 2.6, lift: 7 })],
  [1, P0({ y: 1.6, lean: 2, nod: 0.4, feet: [[3.6, 7.6], [-3, 5.6]], hands: [[3, -7, 0.4], [1.4, -5]], ang: -92, flare: 2.6, lift: 6 })]];
const UP = [[0, P0({ y: -3, lean: 2, nod: -0.1, feet: [[4, 0], [-4.4, 0]], hands: [[5.6, -5.6, 0], [-3, -5]], ang: -18, sway: -1 })],
  [0.38, P0({ y: 0.4, lean: 0.6, headX: -0.4, nod: -0.46, feet: [[3.6, 0], [-3.6, 0]], hands: [[4.4, 9.6, 0], [-4.4, -4, 1]], ang: 78, sway: -2, flare: 1.6, lift: 2 })],
  [0.6, P0({ y: 0.4, lean: -1, headX: -0.8, nod: -0.4, feet: [[3.6, 0], [-3.6, 0]], hands: [[-1.4, 10, 0.6], [-3.4, -4, 1]], ang: 128, sway: 0, flare: 1.4, lift: 1.4 })],
  [1, P0({ y: -0.6, lean: -0.6, nod: -0.1, feet: [[3, 0], [-3.4, 0]], hands: [[-3.4, 7, 1], [-2, -6]], ang: 150, sway: 0.4 })]];
const HOLD = (o) => cycle(4, (a) => P0({ y: -3 + Math.sin(a) * 0.3, lean: -2.4, headX: 0.6, nod: 0.04, feet: [[5.4, 0], [-5.4, 0]], hands: [[-5.4, 1.6, 1.6], [3.4, -3.4, 0]], sway: Math.sin(a) * 0.8, flare: 0.8, lift: 1.4, phase: a, charge: 0.5 + Math.sin(a) * 0.5, ang: 176, ...o }));
const LANCE1 = [[0, P0({ y: -2, lean: -2.4, nod: 0, feet: [[4.4, 0], [-5, 0]], hands: [[-6.4, -1.6, 0.6], [0, 0]], grip: 12, ang: 2, sway: 0.6 })],
  [0.3, P0({ y: -2.6, lean: -3.4, nod: 0, feet: [[4.4, 0], [-5.4, 0]], hands: [[-7.6, -1.4, 0.6], [0, 0]], grip: 12, ang: 3, sway: 1 })],
  [0.42, P0({ y: -3.2, lean: 6.4, headX: 1, nod: 0.06, feet: [[9.6, 0], [-6.4, 0]], hands: [[9.8, -1.8, 0], [0, 0]], grip: -10, ang: -1, sway: -7, flare: 1.6, lift: 3 })],
  [0.62, P0({ y: -3, lean: 6, headX: 0.8, nod: 0.06, feet: [[9.4, 0], [-6.2, 0]], hands: [[9.2, -2, 0], [0, 0]], grip: -10, ang: -1, sway: -4, flare: 1, lift: 1.6 })],
  [1, P0({ y: -2, lean: 1.6, nod: 0, feet: [[5.4, 0], [-4.6, 0]], hands: [[1, -3.4, 0], [0, 0]], grip: 10, ang: 2, sway: -1 })]];
const tiltKeys = (keys, a) => keys.map(([t, o]) => [t, { ...o, ang: o.ang + a * deg }]);
const LANCE3 = [[0, P0({ y: -1.4, lean: -1.6, nod: -0.1, feet: [[4, 0], [-4.4, 0]], hands: [[-1.6, 7, 0], [0, 0]], grip: -9, ang: 128, sway: 0.6 })],
  [0.32, P0({ y: -1.4, lean: -3, nod: -0.16, feet: [[4, 0], [-4.6, 0]], hands: [[-3, 7.4, 0], [0, 0]], grip: -9, ang: 152, sway: 1 })],
  [0.46, P0({ y: -3, lean: 4.6, headX: 0.8, nod: 0.1, feet: [[8, 0], [-5.4, 0]], hands: [[7.6, 0.4, 0], [0, 0]], grip: -9, ang: 14, sway: -6, flare: 2.4, lift: 3 })],
  [0.62, P0({ y: -3.6, lean: 5, headX: 0.8, nod: 0.2, feet: [[8, 0], [-5.4, 0]], hands: [[6, -5, 0], [0, 0]], grip: -9, ang: -40, sway: -4, flare: 2, lift: 2 })],
  [1, P0({ y: -2.4, lean: 2.6, nod: 0.1, feet: [[6, 0], [-4.6, 0]], hands: [[4, -5.4, 0], [0, 0]], grip: -9, ang: -34, sway: -1 })]];
const REAP1 = [[0, P0({ y: -0.4, lean: -2, nod: -0.1, feet: [[4, 0], [-4.4, 0]], hands: [[-3.4, 6.4, 0], [0, 0]], grip: -10, ang: 118, sway: 0.6 })],
  [0.38, P0({ y: 0, lean: -3.8, headX: -0.4, nod: -0.24, feet: [[4.6, 1], [-4.6, 0]], hands: [[-5.4, 7, 0], [0, 0]], grip: -10, ang: 158, sway: 1.4 })],
  [0.5, P0({ y: -3.2, lean: 5.4, headX: 1, nod: 0.12, feet: [[8.6, 0], [-5.6, 0]], hands: [[7.8, 1.6, 0], [0, 0]], grip: -10, ang: 30, sway: -8, flare: 3, lift: 4 })],
  [0.64, P0({ y: -4.4, lean: 6, headX: 1.2, headY: -1, nod: 0.3, feet: [[8.6, 0], [-5.8, 0]], hands: [[6.8, -5, 0], [0, 0]], grip: -10, ang: -26, sway: -5, flare: 2.6, lift: 2.4 })],
  [1, P0({ y: -3, lean: 3.6, headX: 0.6, nod: 0.16, feet: [[6.6, 0], [-5, 0]], hands: [[3.4, -6, 0], [0, 0]], grip: -10, ang: -36, sway: -1.2, flare: 1 })]];
const REAP2 = [[0, P0({ y: -3, lean: 2.6, nod: 0.2, feet: [[6, 0], [-5, 0]], hands: [[-1.4, -6.4, 0.6], [0, 0]], grip: 10, ang: 206, sway: -0.6 })],
  [0.36, P0({ y: -3.6, lean: 1, nod: 0.24, feet: [[6, 0], [-5, 0]], hands: [[-4.4, -5.4, 1], [0, 0]], grip: 10, ang: 190, sway: 0.8 })],
  [0.5, P0({ y: -1.4, lean: 4.4, headX: 0.8, nod: -0.06, feet: [[8.6, 0], [-5, 0]], hands: [[7.4, -1, 0], [0, 0]], grip: -10, ang: 340, sway: -8, flare: 3, lift: 4 })],
  [0.66, P0({ y: 0, lean: 1.4, nod: -0.3, feet: [[8, 0], [-5, 0]], hands: [[5.4, 7.4, 0], [0, 0]], grip: -10, ang: 428, sway: -4, flare: 2.4, lift: 2.4 })],
  [1, P0({ y: -0.6, lean: -0.6, nod: -0.16, feet: [[5.4, 0], [-4.6, 0]], hands: [[0.4, 7.4, 0], [0, 0]], grip: -10, ang: 472, sway: -0.6, flare: 0.6 })]];
const T6 = [0, 0.28, 0.42, 0.52, 0.72, 1], T5 = [0, 0.28, 0.42, 0.6, 1], T8 = [0, 0.2, 0.36, 0.47, 0.56, 0.68, 0.84, 1];
const quick = (keys) => keys.map(([t, o]) => [t, { ...o, y: o.y - 0.6, lean: o.lean * 1.15 }]);
const both = (keys) => keys.map(([t, o]) => [t, { ...o, grip: -9 }]);
const lunge = (keys, dx) => keys.map(([t, o]) => [t, t > 0.4 && t < 0.7 ? { ...o, lean: o.lean + dx, y: o.y - 1 } : o]);
const kit = (w, moves) => Object.fromEntries(Object.entries(moves).map(([k, [keys, times, fps, loop]]) => [k, { fps, loop: !!loop, frames: typeof keys === 'function' ? keys(times) : Array.isArray(keys[0]) ? keyed(keys, times, { weapon: w }) : keys }]));
const held = (w, o) => HOLD({ weapon: w, ...o });

/** Ouvre puis referme (ciseaux) ou déploie (ombrelle) au fil du geste : [[instant, ouverture], …]. */
const opens = (keys, at) => { const of = (t) => { let i = 0; while (i < at.length - 2 && t > at[i + 1][0]) i++; const [t0, a] = at[i], [t1, b] = at[i + 1]; return a + (b - a) * Math.max(0, Math.min(1, (t - t0) / (t1 - t0))); }; return keys.map(([t, o]) => [t, { ...o, open: of(t) }]); };
const SNAP = [[0, 0.7], [0.3, 1], [0.44, 0], [1, 0.1]], BLOOM = [[0, 0], [0.3, 0], [0.46, 1], [0.7, 1], [1, 0.2]];
/** Estoc à une main. */
const poke = (keys) => keys.map(([t, o]) => [t, { ...o, grip: undefined, hands: [o.hands[0], [-4, -4, 1]] }]);

/** Tirer à l'arc-harpe : la corde vient à la joue, puis plus rien ne la retient. */
const draws = (ang = 0, o = {}) => {
  const aim = { y: -1.6, lean: 0.6, nod: 0, feet: [[5.4, 0], [-4.6, 0]], hands: [[9, 0.6, 0], [-3, 1.4, 0]], sway: -0.6, flare: 0.6, lift: 0.6, ...o, ang }, [bow, pull] = aim.hands;
  return [[0, P0({ ...aim, open: 0.3, hands: [[bow[0] - 1.4, bow[1] - 1, 0], [pull[0] + 4.6, pull[1] - 1, 0]] })], [0.28, P0({ ...aim, open: 1 })], [0.36, P0({ ...aim, open: 1, lean: aim.lean - 0.6 })],
    [0.42, P0({ ...aim, open: 0, lean: aim.lean + 1.4, hands: [[bow[0] + 0.8, bow[1], 0], [pull[0] - 3, pull[1] + 0.6, 1.4]], sway: -3, flare: aim.flare + 1, charge: 1 })], [0.6, P0({ ...aim, open: 0, hands: [[bow[0] + 0.4, bow[1] + 0.4, 0], [pull[0] - 3.4, pull[1] - 1, 1.6]] })], [1, P0({ ...aim, open: 0, lean: 0.4, hands: [[bow[0] - 2, bow[1] - 2.4, 0], [-1.4, -6, 1]] })]];
};

export const ARMS_ANIMS = {
  epee: kit(1, { 1: [SWORD1, T6, 22], 2: [SWORD2, T6, 22], 3: [SWORD3, T8, 20], haut: [UP, T5, 22], air: [airborne(SWORD1), T6, 24], bas: [DOWN, [0, 0.4, 0.7, 1], 20], tenir: [held(1, {}), 0, 9, true], charge: [SPIN(1), 9, 24] }),
  spectrale: kit(2, { 1: [quick(SWORD1), T5, 30], 2: [quick(SWORD2), T5, 30], 3: [quick(tiltKeys(LANCE1.map(([t, o]) => [t, { ...o, grip: undefined, hands: [o.hands[0], [-4, -4, 1]] }]), 4)), T5, 30], 4: [quick(SWORD3), T6, 26],
    haut: [quick(UP), T5, 28], air: [airborne(quick(SWORD2)), T5, 30], bas: [DOWN, [0, 0.4, 0.7, 1], 24], tenir: [held(2, { y: -5, lean: 4, ang: 192, hands: [[-6, -5.6, 1], [2, -6, -1]] }), 0, 10, true], charge: [lunge(LANCE1.map(([t, o]) => [t, { ...o, grip: undefined, hands: [o.hands[0], [-6, -2, 2]], lift: (o.lift ?? 0) + 2 }]), 1.4), T6, 22] }),
  lance: kit(3, { 1: [LANCE1, T6, 20], 2: [tiltKeys(LANCE1, 16), T6, 20], 3: [LANCE3, T8, 20], haut: [both(UP).map(([t, o]) => [t, { ...o, ang: Math.min(o.ang, 96 * deg) }]), T5, 20], air: [airborne(LANCE1), T6, 22], bas: [both(DOWN), [0, 0.4, 0.7, 1], 20], tenir: [held(3, { grip: 13, ang: 0, hands: [[-8, -1, 0.6], [0, 0]] }), 0, 9, true], charge: [lunge(LANCE1, 2), T8, 20] }),
  faux: kit(4, { 1: [REAP1, T8, 17], 2: [REAP2, T8, 17], haut: [both(UP), T6, 18], air: [airborne(REAP1), T8, 19], bas: [both(DOWN), [0, 0.4, 0.7, 1], 17], tenir: [held(4, { grip: -10, ang: 150, hands: [[-5, 6.4, 0], [0, 0]] }), 0, 8, true], charge: [SPIN(4, { grip: -9 }), 11, 22] }),
  ciseaux: kit(5, { 1: [opens(quick(SWORD1), SNAP), T5, 32], 2: [opens(quick(SWORD2), SNAP), T5, 32], 3: [opens(quick(poke(LANCE1)), SNAP), T6, 30],
    haut: [opens(quick(UP), SNAP), T5, 28], air: [opens(airborne(quick(SWORD1)), SNAP), T5, 32], bas: [opens(DOWN, [[0, 1], [0.4, 0.2], [1, 0]]), [0, 0.4, 0.7, 1], 24],
    tenir: [held(5, { ang: 20, open: 1, hands: [[-5, 0.6, 1], [2, -4, -1]] }), 0, 10, true], charge: [opens(lunge(poke(LANCE1), 1.6), SNAP), T8, 26] }),
  marteau: kit(6, { 1: [REAP1, T8, 16], 2: [both(SWORD3), T8, 16], haut: [both(UP), T6, 17], air: [airborne(REAP1), T8, 18], bas: [both(DOWN), [0, 0.4, 0.7, 1], 17],
    tenir: [held(6, { grip: -9, ang: 138, hands: [[-4, 7.4, 0], [0, 0]] }), 0, 8, true], charge: [both(quick(SWORD3)), T8, 15] }),
  plume: kit(7, { 1: [SWORD1, T6, 25], 2: [SWORD2, T6, 25], 3: [quick(SWORD3), T8, 24], haut: [UP, T5, 24], air: [airborne(SWORD2), T6, 25], bas: [DOWN, [0, 0.4, 0.7, 1], 21],
    tenir: [held(7, { ang: 168 }), 0, 9, true], charge: [SPIN(7), 9, 25] }),
  ombrelle: kit(8, { 1: [poke(LANCE1), T6, 25], 2: [SWORD2, T6, 25], 3: [opens(poke(LANCE1), BLOOM), T8, 21], haut: [opens(UP, BLOOM), T5, 21], air: [airborne(SWORD1), T6, 25],
    bas: [opens(DOWN, [[0, 0], [0.4, 0], [1, 0.1]]), [0, 0.4, 0.7, 1], 21], tenir: [held(8, { ang: 8, open: 1, lean: -1.4, hands: [[5.4, -1, 0], [-3.4, -5, 1]] }), 0, 8, true], charge: [SPIN(8, { open: 1 }), 11, 24] }),
  arc: kit(9, { 1: [draws(), T6, 24], 2: [draws(4, { y: -1.4, lean: 2 }), T6, 24], 3: [draws(-3, { y: -4.6, feet: [[7.4, 0], [-5.6, 0]] }), T8, 23], haut: [draws(74, { nod: -0.4, hands: [[2.6, 9.4, 0], [-1.4, 1.2, 0]], lean: -1 }), T6, 24],
    air: [airborne(draws(-6)), T6, 25], bas: [draws(-82, { y: 2, nod: 0.44, lean: 2.4, feet: [[3.8, 8], [-2.8, 6.4]], hands: [[4.4, -6.6, 0], [1.4, 1.6, 0]], flare: 2.4, lift: 5 }), [0, 0.25, 0.42, 0.6, 1], 22],
    tenir: [held(9, { ang: 2, open: 1, lean: -1, nod: 0.02, hands: [[8.8, 0.4, 0], [-3.6, 1.2, 0]] }), 0, 10, true], charge: [draws(1, { y: -3.4, lean: -0.6, feet: [[7, 0], [-6.4, 0]], flare: 2 }), T8, 22] }),
  rivelaine: kit(10, { 1: [REAP1, T6, 19], 2: [both(SWORD3), T8, 20], 3: [REAP2, T8, 19], haut: [both(UP), T6, 20], air: [airborne(REAP1), T8, 21], bas: [both(DOWN), [0, 0.4, 0.7, 1], 20],
    tenir: [held(10, { grip: -9, ang: 146, hands: [[-4.6, 7.4, 0], [0, 0]] }), 0, 8, true], charge: [both(lunge(SWORD3, 1.4)), T8, 17] }),
  encensoir: kit(11, { 1: [SWORD1, T8, 23], 2: [SWORD2, T8, 23], 3: [SPIN(11), 9, 24], haut: [UP, T6, 21], air: [SPIN(11, { y: 1, feet: [[4.6, 5], [-3.4, 3.4]], lift: 5 }), 8, 25], bas: [DOWN, [0, 0.4, 0.7, 1], 19],
    tenir: [cycle(8, (a) => P0({ y: -2.6 + Math.sin(a) * 0.4, lean: -1, nod: 0.04, feet: [[5, 0], [-5, 0]], hands: [[-1.4 + Math.cos(a) * 1.4, 9.4 + Math.sin(a) * 0.8, 0], [3.4, -4.4, 0]], sway: Math.sin(a) * 1.2, flare: 1.2, lift: 1.4, phase: a, charge: 1, weapon: 11, ang: 200 - a / deg })), 0, 20, true], charge: [SPIN(11, { y: -4 }), 11, 25] }),
  cadran: kit(12, { 1: [SWORD1, T6, 24], 2: [SWORD2, T6, 24], 3: [SPIN(12), 8, 25], haut: [UP, T5, 24], air: [airborne(SWORD2), T6, 25], bas: [DOWN, [0, 0.4, 0.7, 1], 21],
    tenir: [held(12, { ang: 170, hands: [[-6.4, 3.4, 1.6], [4, -2, 0]] }), 0, 10, true], charge: [opens(quick(SWORD1), [[0, 0], [0.41, 0], [0.42, 1], [1, 1]]), T8, 26] }),
  archet: kit(13, { 1: [quick(poke(LANCE1)), T5, 28], 2: [quick(SWORD2), T5, 28], 3: [quick(tiltKeys(poke(LANCE1), 12)), T5, 28], 4: [quick(SWORD1), T5, 28], haut: [quick(UP), T5, 27], air: [airborne(quick(SWORD1)), T5, 29], bas: [DOWN, [0, 0.4, 0.7, 1], 23],
    tenir: [cycle(6, (a) => P0({ y: -0.6 + Math.sin(a) * 0.3, lean: -0.6, nod: 0.24, feet: [[4.4, 0], [-3.6, 0]], hands: [[3.6 + Math.sin(a) * 1.8, 1.2, 1], [6.4, 3.4, 0]], sway: Math.sin(a) * 1.4, flare: 0.6, phase: a, charge: 0.5 + Math.sin(a) * 0.5, weapon: 13, ang: 158 })), 0, 10, true], charge: [lunge(poke(LANCE1), 2.2), T8, 25] }),
};
/** Les coups d'une arme, dans l'ordre de sa planche. */
export const swings = (id) => Object.fromEntries(Object.entries(ARMS_ANIMS[id]).map(([k, a]) => [`${id}-${k}`, a]));
export const ARM_IDS = Object.keys(ARMS_ANIMS);

// ---------------------------------------------------------------- partie 6 : les petits gestes
// Toujours à la fin : les autres planches comptent sur l'ordre des images.
const FRONT = eonModel.yaw, REST = { ...STAND, yaw: FRONT, blink: 0, nod: 0, lean: 0, headX: 0, headY: 0 };
const HALO = { ...REST, y: -0.8, nod: 0.24, hands: [[1.4, -8.6], [6.6, 8.2, 1.6]], sway: -0.9 };
Object.assign(EON_ANIMS, {
  // Demi-tour : l'image est déjà retournée, le corps rattrape son retard.
  turn: { fps: 26, loop: false, frames: [
    pose({ y: -2, lean: 2.6, headY: -0.6, nod: 0.16, feet: [[4.6, 0], [-3.4, 0]], hands: [[-3.2, -6.4, 1.4], [3.4, -7, 1]], sway: 5.4, flare: 1.6, lift: 1.6, phase: 0.6, yaw: 2.3 }),
    pose({ y: -2.8, lean: 3.4, headX: 0.6, headY: -1, nod: 0.2, feet: [[5, 0], [-4.4, 0]], hands: [[0.6, -7.4, 1.6], [-0.6, -7.4, 1.6]], sway: 2.6, flare: 2, lift: 1.8, phase: 1.3, yaw: 1.62 }),
    pose({ y: -1.8, lean: 3, headX: 0.6, headY: -0.6, nod: 0.12, feet: [[4, 0], [-5, 0.4]], hands: [[3, -7.4, 1], [-3.4, -6.4, 1]], sway: -1.6, flare: 1, lift: 1.2, phase: 2, yaw: 1.05 }),
  ] },
  // Freinage : les talons d'abord, le manteau ensuite.
  skid: { fps: 22, loop: false, frames: [
    pose({ y: -3, lean: -3.4, headX: -0.6, headY: -0.6, nod: 0.2, feet: [[8.4, 0.4], [-1.4, 0]], hands: [[4.6, -4.4, 2], [-5.4, -4, 2]], sway: 4.6, flare: 1.8, lift: 1.4, phase: 1 }),
    pose({ y: -3.4, lean: -2.8, headX: -0.4, headY: -0.8, nod: 0.24, feet: [[8, 0], [-2, 0]], hands: [[4.4, -5.4, 1.6], [-4.6, -5, 1.6]], sway: 6, flare: 2.2, lift: 2, phase: 1.7 }),
    pose({ y: -2, lean: -1.2, headY: -0.4, nod: 0.12, feet: [[5.4, 0], [-2.4, 0]], hands: [[3, -7.4, 1], [-2.4, -7.4, 1]], sway: 2.6, flare: 1, lift: 0.8, phase: 2.4 }),
  ] },
  // Penché pour voir plus bas.
  peer: { fps: 14, loop: false, frames: keyed([[0, REST], [1, { ...REST, y: -4.6, lean: 5.2, headX: 2.4, headY: -2.6, nod: 0.62, feet: [[4.4, 0], [-3.4, 0]], hands: [[4.8, -9.4, -1], [-3.4, -6.4, 1]], sway: -1.8, flare: 1, lift: 0.6 }]], even(6)) },
  // Longtemps immobile : il regarde derrière lui, puis redresse son auréole.
  muse: { fps: 9, loop: false, frames: keyed([
    [0, REST], [0.12, { ...REST, yaw: 1.75, nod: -0.06, sway: 0.4 }], [0.19, { ...REST, yaw: 2.1, nod: -0.1, sway: 0.2 }], [0.32, { ...REST, yaw: 2.1, nod: -0.1, sway: -0.4 }], [0.44, REST],
    [0.52, REST], [0.6, HALO], [0.65, { ...HALO, nod: 0.06, headX: -0.5 }], [0.7, { ...HALO, nod: 0.26, headX: 0.4 }], [0.75, { ...HALO, nod: 0.1 }], [0.88, REST], [1, REST]], even(34)) },
});

// La parade : le poing part d'un coup, l'épaule derrière. Dès la première image il est déjà en route.
// (Les hochements de tête sont ceux de `cast` : les coiffes n'ont pas à être refaites.)
Object.assign(EON_ANIMS, {
  parry: { fps: 24, loop: false, frames: keyed([[0, { y: -2.4, lean: 2.2, headX: 0, headY: -0.4, nod: 0.1, feet: [[5, 0], [-5, 0]], hands: [[2.6, 0.6, 2.4], [-3, -5, 1.6]], sway: 2, flare: 1.4, lift: 1.2 }],
    [0.16, { y: -3, lean: 6.4, headX: 1, headY: -0.8, nod: -0.06, feet: [[8.2, 0], [-6.8, 0]], hands: [[12.4, 3.4, -1.4], [-6, -3.4, 2.4]], sway: -7.4, flare: 3.4, lift: 4.2 }],
    [0.52, { y: -2.8, lean: 5.8, headX: 0.9, headY: -0.7, nod: -0.06, feet: [[8, 0], [-6.6, 0]], hands: [[11.8, 3, -1.4], [-5.4, -4, 2.2]], sway: -5, flare: 2.4, lift: 3 }],
    [1, { y: -1, lean: 2, headX: 0.3, nod: 0, feet: [[4.8, 0], [-4.2, 0]], hands: [[5, -5, 0.4], [-2.8, -7, 0.6]], sway: -1.6, flare: 0.7, lift: 0.9 }]], [0, 0.09, 0.16, 0.3, 0.5, 0.7, 0.86, 1]) },
});

// ---------------------------------------------------------------- l'arme portée hors combat
export const CARRY_W = 124, CARRY_H = 100, CARRY_OX = 60, CARRY_OY = 82;
const HAND = (p) => p.slice(24, 27), OTHER = (p) => p.slice(30, 33), BACK = (p) => [p[3] - 4.4, p[4] + 9, 1.6];
/**
 * Une image de la planche `eon`, l'arme en plus. `ang` en degrés, 0 devant, 90 en l'air ;
 * une paire va de l'un à l'autre au fil de l'animation. `slide` fait coulisser la hampe.
 */
function carry(frame, u, weapon, { by = HAND, ang, tilt = 0, slide = 0 }) {
  const params = frame.params.slice(), a = (Array.isArray(ang) ? mix(ang[0], ang[1], Math.min(1, u * 1.4)) : ang) * deg, [x, y, z] = by(params);
  params[46] = weapon; params[47] = a; params[48] = tilt;
  params.splice(51, 3, x + Math.cos(a) * slide, y + Math.sin(a) * slide, z);
  return { ...frame, params };
}
const PORTS = {
  epee: { w: 1, rest: -24, walk: -20, run: 196, up: -38, air: 12, land: -6, trail: 186, back: { ang: -116 }, prayer: { ang: 90 } },
  spectrale: { w: 2, rest: 204, walk: 200, run: 190, up: 214, air: 176, land: 184, trail: 184, back: { ang: -118 }, prayer: { ang: 90 } },
  lance: { w: 3, rest: 80, slide: 11, walk: 66, run: 12, up: 30, air: 24, land: 34, trail: 178, back: { ang: 58, slide: -14 }, prayer: { ang: 90, slide: 12 }, sink: 5 },
  ciseaux: { w: 5, rest: -30, walk: -24, run: 200, up: -40, air: 10, land: -8, trail: 188, back: { ang: -118 }, prayer: { ang: 90 } },
  marteau: { w: 6, rest: 96, slide: 6, walk: 116, run: 146, up: 126, air: 138, land: 144, trail: 172, back: { ang: 62, slide: -12 }, prayer: { ang: 90, slide: 6 }, sink: 3 },
  plume: { w: 7, rest: 206, walk: 202, run: 192, up: 216, air: 178, land: 186, trail: 186, back: { ang: 118, slide: -4 }, prayer: { ang: 90 } },
  ombrelle: { w: 8, rest: -82, slide: -6, walk: -64, run: 194, up: -50, air: -30, land: -70, trail: 186, back: { ang: 116, slide: -8 }, prayer: { ang: 90 } },
  arc: { w: 9, rest: -34, walk: -28, run: 186, up: -40, air: 10, land: -14, trail: 186, back: { ang: 24, slide: -4 }, prayer: { ang: 0 } },
  rivelaine: { w: 10, rest: 98, slide: 6, walk: 118, run: 150, up: 128, air: 140, land: 146, trail: 172, back: { ang: 62, slide: -12 }, prayer: { ang: 90, slide: 6 }, sink: 3 },
  encensoir: { w: 11, rest: -88, walk: [-104, -72], run: 204, up: -100, air: 60, land: -96, trail: 184, back: { ang: -112 }, prayer: { ang: -88, slide: 0 }, sink: 0 },
  cadran: { w: 12, rest: -76, walk: -66, run: 200, up: -60, air: -20, land: -70, trail: 186, back: { ang: -90, slide: -8 }, prayer: { ang: 90 } },
  archet: { w: 13, rest: -36, walk: -28, run: 196, up: -40, air: 8, land: -12, trail: 186, back: { ang: -116 }, prayer: { ang: 90 } },
  faux: { w: 4, rest: 97, slide: 8, walk: 118, run: 150, up: 128, air: 140, land: 146, trail: 170, back: { ang: 64, slide: -14 }, prayer: { ang: 90, slide: 7 }, sink: 3 },
};
/** Toute la planche `eon`, dans le même ordre, avec l'arme `id` : mêmes numéros d'images. */
export function carried(id) {
  const { w, rest, slide = 0, walk, run, up, air, land, trail, back, prayer, sink = 0 } = PORTS[id], dos = { by: BACK, ...back };
  const how = {
    idle: { ang: rest, slide }, gaze: { ang: rest, slide }, turn: { ang: rest, slide }, skid: { ang: [land, rest], slide: slide * 0.7 }, peer: { ang: rest, slide }, muse: { ang: rest, slide }, walk: { ang: walk, slide: slide * 0.6 }, run: { ang: run }, land: { ang: [land, rest], slide: slide * 0.7 },
    jump: { ang: up }, apex: { ang: (up + air) / 2 }, fall: { ang: air }, double: { ang: 6 }, dash: { ang: trail }, dodge: dos,
    hurt: { ang: [60, 20] }, death: { ang: [50, 2] }, reach: { by: OTHER, ang: rest, slide }, cast: { by: OTHER, ang: trail }, claw: { by: OTHER, ang: trail }, parry: { by: OTHER, ang: trail },
    kneel: { ang: [rest, prayer.ang], slide: (prayer.slide ?? 0) + sink }, focus: prayer,
  };
  return Object.fromEntries(Object.entries(EON_ANIMS).map(([k, a]) => [k, { ...a, frames: a.frames.map((f, i) => carry(f, i / Math.max(1, a.frames.length - 1), w, how[k] ?? dos)) }]));
}

/** Les armes seules, en diagonale : HUD, équipement, autels. */
export const ARM_ICONS = { model: { name: 'armes', yaw: 0, pitch: 0, glsl: `${eonModel.glsl.replace('vec2 map(vec3 p){', 'vec2 body(vec3 p){')}`.replace('void surface(', 'vec2 map(vec3 p){return arm(p);}\nvoid surface(') },
  bakes: Object.fromEntries([['epee', 1, 16, 38, 54], ['spectrale', 2, 15, 40, 54], ['lance', 3, 24, 32, 56], ['faux', 4, 20, 38, 56], ['ciseaux', 5, 17, 38, 54], ['marteau', 6, 18, 40, 56], ['plume', 7, 15, 40, 56], ['ombrelle', 8, 17, 38, 56], ['arc', 9, 26, 32, 58], ['rivelaine', 10, 17, 40, 58], ['encensoir', 11, 15, 41, 56], ['cadran', 12, 19, 36, 56], ['archet', 13, 13, 42, 58]].map(([k, w, ox, oy, size]) => {
    const params = new Array(55).fill(0); params[46] = w; params[47] = ({ faux: 62, marteau: 50 }[k] ?? 45) * deg; params[43] = 1; if (k === 'ciseaux') params[54] = 0.5; if (k === 'ombrelle') params[54] = 0.22; return [`arme-${k}`, { w: size, h: size, ox, oy, params }];
  })) };
{ const params = new Array(51).fill(0); params[46] = 1; params[47] = -84 * deg; params[43] = 1; ARM_ICONS.bakes['epee-plantee'] = { w: 24, h: 54, ox: 12, oy: 16, params }; }
