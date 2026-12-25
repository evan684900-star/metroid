// Moteur de sculpture : rend un volume (fonction de distance, en GLSL) puis le
// convertit en pixel art. 1 unité du monde = 1 pixel du jeu.
import { RAMPS as PALETTES } from './ramps.js';

const COMMON = /* glsl */`#version 300 es
precision highp float;
uniform vec2 uRes, uCenter; uniform float uStep, uYaw, uPitch, uSeed; uniform vec3 uKey; uniform float uP[96];
out vec4 outColor;
#define PI 3.14159265
float hash(float n){return fract(sin(n*127.1+uSeed*3.7)*43758.5453);}
float hash3(vec3 p){p=fract(p*.3183099+vec3(.1,.17,.13)+uSeed*.013);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x),mix(hash3(i+vec3(0,1,1)),hash3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return noise(p)*.55+noise(p*2.03)*.28+noise(p*4.1)*.17;}
float crack(vec3 x){vec3 i=floor(x),f=fract(x);float a=9.,b=9.;for(int k=-1;k<=1;k++)for(int j=-1;j<=1;j++)for(int n=-1;n<=1;n++){vec3 g=vec3(n,j,k);
 vec3 r=g+vec3(hash3(i+g),hash3(i+g+31.),hash3(i+g+57.))-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(b)-sqrt(a);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float box(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
float rbox(vec3 p,vec3 b,float r){return box(p,b-r)-r;}
float caps(vec3 p,vec3 a,vec3 b,float r){vec3 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.))-r;}
float cone2(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 q=p-a,d=b-a;float h=clamp(dot(q,d)/dot(d,d),0.,1.);return (length(q-d*h)-mix(r1,r2,h))*.85;}
float ell(vec3 p,vec3 r){float k=length(p/r);return k*(k-1.)/length(p/(r*r));}
float cyl(vec3 p,float r,float h){vec2 d=abs(vec2(length(p.xz),p.y))-vec2(r,h);return min(max(d.x,d.y),0.)+length(max(d,0.));}
float torus(vec3 p,float R,float r){return length(vec2(length(p.xy)-R,p.z))-r;}
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
vec2 S(vec2 a,vec2 b,float k){return vec2(smin(a.x,b.x,k),a.x<b.x?a.y:b.y);}
// Matières (indices des palettes)
#define STONE 1.
#define RUIN 2.
#define MOSS 3.
#define BRONZE 4.
#define VERDI 5.
#define IRON 6.
#define RED 7.
#define CLOAK 8.
#define BONE 9.
#define GOLD 10.
#define WOOD 11.
#define VOID 12.
#define EYE 13.
#define GLASS 14.
#define RUNE 15.
#define BOOT 16.
#define WAX 17.
#define FLAMEM 18.
#define CLOAK2 19.
#define SKIN 20.
#define FUNGUS 21.
#define AMBER 22.
#define ROSE 23.
`;
const MAIN = /* glsl */`
vec3 nrm(vec3 p){vec2 e=vec2(.12,0);return normalize(vec3(map(p+e.xyy).x-map(p-e.xyy).x,map(p+e.yxy).x-map(p-e.yxy).x,map(p+e.yyx).x-map(p-e.yyx).x));}
void main(){
 vec2 q=(gl_FragCoord.xy-.5*uRes)*uStep+uCenter;
 mat3 R=mat3(1);{mat2 a=rot(uPitch);R[1][1]=a[0][0];R[1][2]=a[0][1];R[2][1]=a[1][0];R[2][2]=a[1][1];}
 mat3 Y=mat3(1);{mat2 a=rot(uYaw);Y[0][0]=a[0][0];Y[0][2]=a[0][1];Y[2][0]=a[1][0];Y[2][2]=a[1][1];}
 mat3 M=Y*R;
 vec3 ro=M*vec3(q,260.),rd=M*vec3(0,0,-1.),key=normalize(M*uKey);
 float t=0.;vec2 h=vec2(1);bool hit=false;
 for(int i=0;i<230;i++){h=map(ro+rd*t);if(h.x<.03){hit=true;break;}t+=h.x*.8;if(t>560.)break;}
 if(!hit){outColor=vec4(0);return;}
 vec3 p=ro+rd*t,n=nrm(p);float m=h.y;
 float ao=0.;for(int i=1;i<=5;i++){float d=float(i)*float(i)*.55;ao+=(d-map(p+n*d).x)/d*(.34-.045*float(i));}ao=clamp(1.-ao,0.,1.);
 float sh=1.,s=1.2;for(int i=0;i<34;i++){float d=map(p+n*.4+key*s).x;sh=min(sh,6.*d/s);s+=clamp(d,.6,7.);if(sh<.01||s>90.)break;}sh=clamp(sh,0.,1.);
 float dif=max(dot(n,key),0.);
 vec3 back=normalize(M*vec3(.75,.35,-.55));
 float rim=pow(1.-max(dot(n,-rd),0.),2.5)*max(dot(n,back),0.);
 float L=.20*(.55+.45*dot(n,normalize(M*vec3(0,1,.35))))*ao+.13*ao+dif*sh*.72*(.45+.55*ao)+rim*.5*ao;
 surface(p,n,m,L);
 outColor=vec4(m/64.,clamp(L,0.,1.),clamp((260.-t)/255.+.5,0.,1.),1.);
}`;

const canvas = document.createElement('canvas');
const gl = canvas.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false, premultipliedAlpha: false });
const programs = new Map();

function program(model) {
  if (programs.has(model.name)) return programs.get(model.name);
  const compile = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(`${model.name}: ${gl.getShaderInfoLog(s)}`);
    return s;
  };
  const p = gl.createProgram();
  gl.attachShader(p, compile(gl.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0,1);}'));
  gl.attachShader(p, compile(gl.FRAGMENT_SHADER, COMMON + model.glsl + (model.glsl.includes('void surface') ? '' : 'void surface(vec3 p,vec3 n,inout float m,inout float L){}') + MAIN));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = (n) => gl.getUniformLocation(p, n);
  const entry = { p, u: Object.fromEntries(['uRes', 'uCenter', 'uStep', 'uYaw', 'uPitch', 'uSeed', 'uKey', 'uP'].map((n) => [n, u(n)])) };
  programs.set(model.name, entry);
  return entry;
}



/** Rend `model` dans une image w×h ; le point (0,0,0) tombe en (ox, oy) depuis le coin haut-gauche. */
export function sculpt(model, { w, h, ox = w / 2, oy = h - 1, yaw = model.yaw ?? 0, pitch = model.pitch ?? 0.12, seed = 1, params = [], key = [-0.55, 0.75, 0.6], outline = true, gain = 1, lift = 0, rough = 0.55, ss: SS = 4, ramps, hole }) {
  const W = w * SS, H = h * SS;
  canvas.width = W; canvas.height = H;
  gl.viewport(0, 0, W, H);
  const { p, u } = program(model);
  gl.useProgram(p);
  gl.uniform2f(u.uRes, W, H);
  gl.uniform2f(u.uCenter, w / 2 - ox, oy - h / 2);
  gl.uniform1f(u.uStep, 1 / SS);
  gl.uniform1f(u.uYaw, yaw);
  gl.uniform1f(u.uPitch, pitch);
  gl.uniform1f(u.uSeed, seed);
  gl.uniform3f(u.uKey, ...key);
  const P = new Float32Array(96); P.set(params);
  gl.uniform1fv(u.uP, P);
  // Bandes horizontales : évite les blocages du pilote sur les grandes images.
  gl.enable(gl.SCISSOR_TEST);
  for (let y = 0; y < H; y += 64) { gl.scissor(0, y, W, 64); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.finish(); }
  gl.disable(gl.SCISSOR_TEST);
  const raw = new Uint8Array(W * H * 4);
  gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, raw);
  return pixelate(raw, w, h, { seed, outline, gain, lift, rough, SS, hole, RAMPS: ramps ? { ...PALETTES, ...ramps } : PALETTES });
}

export function vnoise(x, y, s) {
  const r = (i, j) => { let n = (Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(s | 0, 1274126177)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j;
  const a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g);
  return (r(i, j) * (1 - a) + r(i + 1, j) * a) * (1 - b) + (r(i, j + 1) * (1 - a) + r(i + 1, j + 1) * a) * b;
}

function pixelate(raw, w, h, { seed, outline, gain, lift, rough, SS, hole, RAMPS }) {
  const W = w * SS;
  const mat = new Uint8Array(w * h), lum = new Float32Array(w * h), dep = new Float32Array(w * h);
  const votes = new Map();
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      votes.clear();
      let cover = 0, depth = 0;
      for (let j = 0; j < SS; j++) for (let i = 0; i < SS; i++) {
        const k = (((h - 1 - y) * SS + j) * W + x * SS + i) * 4;
        if (!raw[k + 3]) continue;
        cover++; depth += raw[k + 2];
        const m = Math.round(raw[k] / 255 * 64);
        const v = votes.get(m) ?? [0, 0]; v[0] += (RAMPS[m]?.weight ?? 1); v[1] += raw[k + 1] / 255 * (RAMPS[m]?.weight ?? 1); votes.set(m, v);
      }
      if (cover < SS * SS * 0.42) continue;
      let best = null, id = 0;
      for (const [m, v] of votes) if (!best || v[0] > best[0]) { best = v; id = m; }
      const o = y * w + x;
      mat[o] = id; lum[o] = best[1] / best[0]; dep[o] = depth / cover;
    }
  }
  // Une matière « trou » cache ce qu'elle recouvre sans rien dessiner elle-même.
  if (hole) for (let o = 0; o < mat.length; o++) if (mat[o] === hole) mat[o] = 0;
  // Tons : le seuil ondule doucement, ce qui dessine des aplats organiques.
  const tone = new Int8Array(w * h).fill(-1);
  for (let y = 0, o = 0; y < h; y++) for (let x = 0; x < w; x++, o++) {
    if (!mat[o]) continue;
    const ramp = RAMPS[mat[o]];
    const n = (vnoise(x / 2.6, y / 2.6, seed) * 0.6 + vnoise(x / 6, y / 6, seed + 9) * 0.4 - 0.5) * rough;
    const v = ramp.flat ? ramp.flat : (lum[o] * gain + lift) * (ramp.colors.length - 0.2) + n;
    tone[o] = Math.max(0, Math.min(ramp.colors.length - 1, Math.floor(v)));
  }
  const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? -1 : y * w + x);
  const out = tone.slice();
  for (let y = 0, o = 0; y < h; y++) for (let x = 0; x < w; x++, o++) {
    if (!mat[o] || RAMPS[mat[o]].flat || RAMPS[mat[o]].glow) continue;
    const N = [at(x, y - 1), at(x - 1, y), at(x + 1, y), at(x, y + 1)];
    // Pixels isolés : on nettoie, comme à la main.
    const same = N.filter((k) => k >= 0 && mat[k] === mat[o]);
    if (same.length >= 3) {
      const t0 = tone[same[0]];
      if (same.every((k) => tone[k] === t0) && Math.abs(tone[o] - t0) === 1) out[o] = t0;
    }
    // Rupture de profondeur : trait d'ombre sous ce qui dépasse.
    let cut = 0;
    for (const k of N) if (k >= 0 && mat[k] && dep[k] - dep[o] > 2.6) cut = Math.max(cut, dep[k] - dep[o] > 6 ? 2 : 1);
    out[o] = Math.max(0, out[o] - cut);
    if (outline) {
      const open = (k) => k < 0 || !mat[k];
      if (open(N[0]) || open(N[1])) out[o] = Math.min(RAMPS[mat[o]].colors.length - 1, out[o] + (tone[o] > 1 ? 1 : 0));
      else if (open(N[3]) || open(N[2])) out[o] = Math.max(0, out[o] - 1);
    }
  }
  const image = new ImageData(w, h);
  const px = new Uint32Array(image.data.buffer);
  for (let o = 0; o < px.length; o++) {
    if (!mat[o]) continue;
    const c = RAMPS[mat[o]].colors[out[o]];
    px[o] = (0xff000000 | ((c & 255) << 16) | (c & 0xff00) | (c >> 16)) >>> 0;
  }
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  c.getContext('2d').putImageData(image, 0, 0);
  return c;
}
