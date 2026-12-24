// Le chevalier : armure, tabard, cape, heaume et espadon. Ses cousins en changent des morceaux.
export const KNIGHT = /* glsl */`
#define HATE 29.
vec3 J(int i){return vec3(uP[i*3],uP[i*3+1],uP[i*3+2]);}
#define PH uP[36]
#define ANG uP[37]
#define TILTW uP[38]
#define NOD uP[39]
#define FALLEN uP[40]
#define GLOWS uP[41]
#define CAPE uP[42]
vec2 map(vec3 p){
 vec3 pel=J(0),che=J(1),hea=J(2);vec2 r=vec2(1e3,0);
 for(int s=0;s<2;s++){float z=s==0?3.6:-3.6;vec3 hip=pel+vec3(0,0,z),k=J(3+s*2),f=J(4+s*2);
  r=U(r,vec2(cone2(p,hip,k,3.9,3.1),IRON));r=U(r,vec2(ell(p-k-vec3(.8,0,0),vec3(3.6,3.5,3.4)),IRON));r=U(r,vec2(cone2(p,k-vec3(0,2.4,0),f+vec3(0,3,0),3.3,2.5),IRON));
  vec3 q=p-f;r=U(r,vec2(max(ell(q-vec3(1.8,1.6,0),vec3(5.4,3.,3.1)),-q.y),IRON));r=U(r,vec2(torus((q-vec3(0,5.4,0)).xzy,3.2,.55),GOLD));}
 // buste bombé, ventre creux
 {vec3 q=p-che;float d=ell(q,vec3(7.6,8.2,8.6));float in_=ell(q-vec3(3.4,-7.4,0),vec3(5.4,4.6,5.));d=smax(d,-in_,.8);r=U(r,vec2(d,IRON));r=U(r,vec2(ell(q-vec3(-.4,-5.6,0),vec3(5.,5.,5.4)),VOID));r=U(r,vec2(abs(q.z)<.6?max(ell(q,vec3(8.2,8.8,9.)),abs(q.z)-.55):1e3,GOLD));}
 r=U(r,vec2(torus((p-pel-vec3(0,2.4,0)).xzy,5.,1.4),BOOT));
 // tabard en lambeaux
 {vec3 q=p-pel-vec3(0,2,0);float t=clamp(-q.y/17.,0.,1.);q.x-=t*1.2+sin(PH-t*3.)*t*1.4;float a=atan(q.z,q.x);float w=5.8+t*2.+sin(a*7.+PH)*.5*t;float d=abs(length(q.xz)-w)-.55;d=max(d,-17.+noise(vec3(a*3.,1.,1.))*9.-q.y);d=max(d,q.y);d=max(d,(abs(abs(a)-1.57)-1.57+.62)*w*-1.);r=U(r,vec2(d*.6,RED));}
 // cape
 {vec3 q=p-che-vec3(-5.4,5,0);float t=clamp(-q.y/34.,0.,1.);q.x+=t*(4.+CAPE*7.)+sin(PH-t*4.)*1.5*t;float d=rbox(vec3(q.x+cos(q.z*.55+t)*.8,q.y+17.,q.z),vec3(.8,17.,6.8+t*2.6),.4);d=max(d,-33.+noise(vec3(q.z*.45,2.,3.))*17.-q.y);r=U(r,vec2(d*.55,RED));}
 // épaulières et bras
 for(int s=0;s<2;s++){float z=s==0?1.:-1.;vec3 sh=che+vec3(0,3.6,z*8.8),e=J(7+s*2),h=J(8+s*2);
  float d=ell(p-sh-vec3(0,1.2,z*1.2),vec3(5.6,4.8,5.2));d=max(d,-(p.y-sh.y+2.4));r=U(r,vec2(d,IRON));vec3 q=p-sh-vec3(0,.2,z*2.);d=ell(q,vec3(6.4,4.6,5.8));d=max(d,-(q.y+1.2));d=max(d,q.y-1.4);r=U(r,vec2(d,GOLD));
  r=U(r,vec2(cone2(p,sh+vec3(0,4.4,z*2.),sh+vec3(-1.6,10.,z*4.),1.3,.2),BONE));
  r=U(r,vec2(cone2(p,sh,e,2.7,2.3),BOOT));r=U(r,vec2(cone2(p,e,h,3.,2.3),IRON));r=U(r,vec2(length(p-h)-2.5,IRON));}
 // heaume fendu, une lueur à la place du visage
 {vec3 q=p-hea;q.xy=rot(-NOD)*q.xy;float d=max(length(q.xz*vec2(.94,1.05))-5.2+max(0.,q.y-2.)*.3,abs(q.y)-6.2);d=max(d,-(length(q-vec3(0,-.4,0))-4.4));float slit=max(abs(q.y-1.2)-.85,-q.x);d=max(d,-slit);d=max(d,-max(abs(q.z)-.6,max(-q.x,q.y-1.)));r=U(r,vec2(d*.8,IRON));r=U(r,vec2(max(length(q.xz)-5.7,abs(q.y-3.2)-.6),GOLD));r=U(r,vec2(ell(q,vec3(4.1,5.,4.1)),VOID));for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(length(q-vec3(3.8,1.2,s*1.7))-1.05*GLOWS,HATE));
  r=U(r,vec2(cone2(q,vec3(-1,6,0),vec3(-9.,8.5+sin(PH)*.8,0),1.7,.4),RED));}
 // espadon
 {vec3 q=p-J(8);q.xy=rot(ANG)*q.xy;q.xz=rot(TILTW)*q.xz;float t=clamp((q.x-5.)/44.,0.,1.);float w=mix(3.9,3.,t)*(1.-smoothstep(.86,1.,t)*.96);w-=max(0.,noise(vec3(q.x*.3,sign(q.y)*7.,1.))-.56)*5.;
  r=U(r,vec2(max(max(abs(q.y)-w,abs(q.z)-1.4+abs(q.y)*.22),max(4.-q.x,q.x-49.))*.75,BONE));r=U(r,vec2(caps(q,vec3(-8,0,0),vec3(4,0,0),1.2),BOOT));r=U(r,vec2(length(q-vec3(-9,0,0))-2.2,BRONZE));r=U(r,vec2(rbox(q-vec3(4.4,0,0),vec3(1.3,7.4,1.8),.5),BRONZE));}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){vec3 q=p-J(8);q.xy=rot(ANG)*q.xy;
 if(m==IRON){L=L*.92+.03+(noise(p*.4)-.5)*.2;L-=smoothstep(.06,.0,crack(p*.12+2.))*.2;if(fbm(p*.13+5.)>.66)m=VERDI;}
 if(m==BONE&&q.x>4.5&&abs(q.y)<5.){m=IRON;L=L*.45+.42;if(abs(q.y)<1.1&&q.x<36.)L-=.24;L-=max(0.,noise(p*.5)-.55)*.7;}
 if(m==RED){L=L*.85-.02+(noise(p*vec3(.8,.1,.8))-.5)*.2;}if(m==HATE)L=.9;if(m==GOLD)L*=.72;}`;
