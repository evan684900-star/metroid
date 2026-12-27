// Ce que la 4.8 ajoute au monde : les reliques des quatre pouvoirs neufs, et la dalle que le Glas défonce.
import { M } from './props-model.js';
import { ramp } from './ramps.js';

export const ARTS_PROPS = [
  M('reliques-arts', /* glsl */`
vec2 map(vec3 p){float k=uP[0];vec2 r=vec2(1e3,0);
 if(k<.5){ // la Gerbe : cinq cordes qui jaillissent d'un socle, une note au bout de chacune
  r=vec2(max(length(p.xz)-6.+(p.y+13.)*.5,abs(p.y+12.)-2.4),BRONZE);r=U(r,vec2(torus(p+vec3(0,9.6,0),4.4,1.),GOLD));
  for(float i=-2.;i<3.;i++){vec3 a=vec3(i*.9,-10.,0),b=vec3(i*2.6,2.-abs(i)*1.6,(mod(i+2.,2.)-.5)*3.),c=vec3(i*5.1,10.-i*i*2.2,0);r=U(r,vec2(min(cone2(p,a,b,1.1,.8),cone2(p,b,c,.8,.7)),GOLD));r=U(r,vec2(length(p-c)-2.5,GLASS));}}
 else if(k<1.5){ // le Glas : une cloche qui tombe la bouche la première, et l'air qu'elle fend
  vec3 q=p-vec3(0,2.,0);float w=mix(9.6,3.8,smoothstep(-8.,5.,q.y)),R=length(q.xz);r=vec2(max(max(R-w,-(R-w+1.6)),abs(q.y+1.)-7.4),GOLD);r=U(r,vec2(max(R-4.,abs(q.y-6.6)-1.2),GOLD));r=U(r,vec2(torus(q-vec3(0,10.,0),2.2,.8),BRONZE));r=U(r,vec2(torus(q+vec3(0,7.6,0),9.6,1.),BRONZE));r=U(r,vec2(torus(q+vec3(0,.4,0),7.4,.7),BRONZE));r=U(r,vec2(length(q+vec3(0,10.4,0))-2.8,RED));
  for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(cone2(p,vec3(s*11.6,-6.,0),vec3(s*10.,9.,0),1.,.1),GLASS));}
 else if(k<2.5){ // la Faille : une boutonnière dans l'air, une aiguille en travers
  float e=length(p.xy-vec2(9.,0))-16.4,f=length(p.xy+vec2(9.,0))-16.4,d=max(e,f);r=vec2(max(abs(d+.8)-1.5,abs(p.z)-1.8),GLASS);r=U(r,vec2(max(d+1.6,abs(p.z)-.8),VOID));
  for(float i=-1.;i<2.;i++)r=U(r,vec2(caps(p,vec3(-8.4+abs(i)*2.,i*6.-1.,2.),vec3(8.4-abs(i)*2.,i*6.+1.,2.),.8),RED));r=U(r,vec2(cone2(p,vec3(-12.,-11.,4.),vec3(11.,11.,4.),.5,1.3),BONE));r=U(r,vec2(torus(p-vec3(11.6,11.6,4.),1.7,.6),BONE));}
 else{ // le Ricochet : une bille de lumière, et deux flèches qui s'en vont chacune de son côté
  p.xy=rot(-.7)*p.xy;r=vec2(length(p)-5.2,GLASS);r=U(r,vec2(torus(p.xzy,7.4,.8),GOLD));for(float s=-1.;s<2.;s+=2.){r=U(r,vec2(caps(p,vec3(s*7.4,0,0),vec3(s*11.,0,0),1.2),GOLD));r=U(r,vec2(max(cone2(p,vec3(s*10.,0,0),vec3(s*17.,0,0),4.8,.2),abs(p.z)-2.4),GOLD));}}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==GLASS)L=L*.45+.5;if(m==VOID)L=.1;}`,
  Object.fromEntries(['gerbe', 'glas', 'faille', 'ricochet'].map((k, i) => [`relique-${k}`, { w: 36, h: 38, ox: 18, oy: 19, params: [i], yaw: 0.2, pitch: 0.14 }]))),

  // Une dalle qui n'attend que ça : fendue de part en part, une cloche gravée au milieu.
  M('dalle-fendue', /* glsl */`
float cleft(vec2 q){float d=abs(q.y+sin(q.x*.34)*2.6+sin(q.x*.9+1.)*1.1);d=min(d,abs(q.x-6.-sin(q.y*.6)*2.)+max(0.,q.y)*.6);return min(d,abs(q.x+9.+sin(q.y*.7)*1.6)+max(0.,-q.y)*.6);}
vec2 map(vec3 p){vec3 q=p-vec3(0,8.,0);float d=rbox(q,vec3(23.6,7.6,9.),.9)+(noise(p*.32)-.5)*1.2;d=max(d,-(cleft(q.xy)-.75+max(0.,8.-q.z)*.5));vec2 r=vec2(d*.8,STONE);
 vec3 b=q-vec3(0,-.6,9.);float w=mix(5.4,2.,smoothstep(-3.6,3.4,b.y));r=U(r,vec2(max(max(abs(b.x)-w,abs(b.y)-3.8),abs(b.z)-.7),GOLD));r=U(r,vec2(max(length(b.xy+vec2(0,5.))-1.3,abs(b.z)-.7),GOLD));
 for(float s=-1.;s<2.;s+=2.)r=U(r,vec2(rbox(q-vec3(s*21.,0,0),vec3(1.6,8.4,10.),.4),IRON));return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){if(m==STONE)L+=(noise(p*.6)-.5)*.3+smoothstep(12.,16.,p.y)*.14;if(m==IRON&&fbm(p*.4)>.5)m=BRONZE;}`,
  { 'dalle-fendue': { w: 56, h: 30, oy: 24, yaw: 0, pitch: 0.2, seed: 4, ramps: { 1: ramp('0a0a14 191a28 2c2d3e 454658 65667a 8c8c9c b8b6bc dedad4'), 4: ramp('120a0c 2c1614 4c241a 7a3c22 aa602e d4934c f0c884') } } }),
];
